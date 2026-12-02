import { Router } from 'express';
import { query, withTransaction, queryWithConn } from '../db.js';
import { allow } from '../middleware/auth.js';

const router = Router();

// GET /api/payroll/runs - List all payroll runs
router.get('/runs', allow('admin', 'accountant'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const runs = await query(`
    SELECT pr.*, u.name as processed_by_name
    FROM payroll_runs pr
    LEFT JOIN users u ON u.id = pr.processed_by
    WHERE pr.tenant_id = ?
    ORDER BY pr.month DESC
  `, [tenantId]);

  const stats = (await query(`
    SELECT 
      COALESCE(SUM(net_amount), 0) as total_disbursed_all_time,
      COUNT(*) as total_runs,
      (SELECT net_amount FROM payroll_runs WHERE tenant_id = ? ORDER BY month DESC LIMIT 1) as last_month_payout
    FROM payroll_runs
    WHERE tenant_id = ?
  `, [tenantId, tenantId]))[0];

  res.json({
    runs,
    stats: {
      total_disbursed: Number(stats?.total_disbursed_all_time || 0),
      total_runs: Number(stats?.total_runs || 0),
      last_month_payout: Number(stats?.last_month_payout || 0),
    }
  });
});

// GET /api/payroll/runs/:id - Details of a single run with staff list
router.get('/runs/:id', allow('admin', 'accountant'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const run = (await query('SELECT * FROM payroll_runs WHERE id = ? AND tenant_id = ?', [req.params.id, tenantId]))[0];
  if (!run) return res.status(404).json({ error: 'Payroll run not found' });

  const items = await query(`
    SELECT 
      pi.*,
      s.employee_id, s.department, s.designation,
      u.name as staff_name, u.email as staff_email
    FROM payroll_items pi
    JOIN staff s ON s.id = pi.staff_id
    JOIN users u ON u.id = s.user_id
    WHERE pi.run_id = ? AND pi.tenant_id = ?
    ORDER BY u.name ASC
  `, [req.params.id, tenantId]);

  res.json({ run, items });
});

// POST /api/payroll/generate - 1-Click monthly salary computation
router.post('/generate', allow('admin', 'accountant'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const { month, title } = req.body || {};

  const targetMonth = month || new Date().toISOString().slice(0, 7); // e.g. '2026-08'
  const runTitle = title || `${targetMonth} Monthly Staff Payroll`;

  // Check if run already exists
  const existing = (await query('SELECT id FROM payroll_runs WHERE tenant_id = ? AND month = ?', [tenantId, targetMonth]))[0];
  if (existing) {
    return res.status(400).json({ error: `A payroll run for month ${targetMonth} already exists.` });
  }

  // Fetch active staff with their base salaries
  const staffList = await query(`
    SELECT s.id, s.salary, s.department, s.designation, u.name, u.email
    FROM staff s
    JOIN users u ON u.id = s.user_id
    WHERE s.tenant_id = ? AND s.status = 'active'
  `, [tenantId]);

  if (!staffList.length) {
    return res.status(400).json({ error: 'No active staff found to process payroll.' });
  }

  let totalGross = 0;
  let totalDeductions = 0;
  let totalNet = 0;

  const computedItems = staffList.map((st) => {
    const basic = Number(st.salary) || 50000;
    const allowances = Math.round(basic * 0.20); // 20% HRA/Allowance
    const pfDeduction = Math.round(basic * 0.12); // 12% PF / Tax
    const net = basic + allowances - pfDeduction;

    totalGross += (basic + allowances);
    totalDeductions += pfDeduction;
    totalNet += net;

    return {
      staff_id: st.id,
      basic,
      allowances,
      deductions: pfDeduction,
      net,
    };
  });

  try {
    let runId;
    await withTransaction(async (conn) => {
      const r = await queryWithConn(conn, `
        INSERT INTO payroll_runs (
          tenant_id, month, title, total_staff, gross_amount,
          deductions_amount, net_amount, status, processed_at, processed_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 'processed', NOW(), ?)
      `, [
        tenantId, targetMonth, runTitle, staffList.length, totalGross,
        totalDeductions, totalNet, req.user?.id || null
      ]);

      runId = r.insertId;

      for (const item of computedItems) {
        await queryWithConn(conn, `
          INSERT INTO payroll_items (
            tenant_id, run_id, staff_id, basic_salary, allowances,
            deductions, net_salary, leave_days, unpaid_leave_days,
            payment_method, status, paid_on
          ) VALUES (?, ?, ?, ?, ?, ?, ?, 0, 0, 'bank_transfer', 'paid', CURDATE())
        `, [
          tenantId, runId, item.staff_id, item.basic, item.allowances,
          item.deductions, item.net
        ]);
      }
    });

    res.status(201).json({
      ok: true,
      run_id: runId,
      message: `Successfully processed payroll for ${staffList.length} staff members with total payout of ₹${totalNet.toLocaleString('en-IN')}.`,
    });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to generate payroll' });
  }
});

// GET /api/payroll/payslip/:itemId - Individual printable payslip data
router.get('/payslip/:itemId', allow('admin', 'accountant', 'teacher'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const item = (await query(`
    SELECT 
      pi.*,
      pr.month, pr.title as run_title,
      s.employee_id, s.department, s.designation, s.joining_date,
      u.id as user_id, u.name as staff_name, u.email as staff_email, u.phone as staff_phone,
      sch.name as school_name, sch.address as school_address, sch.city as school_city, sch.logo_url
    FROM payroll_items pi
    JOIN payroll_runs pr ON pr.id = pi.run_id
    JOIN staff s ON s.id = pi.staff_id
    JOIN users u ON u.id = s.user_id
    LEFT JOIN school_settings sch ON sch.tenant_id = pi.tenant_id
    WHERE pi.id = ? AND pi.tenant_id = ?
  `, [req.params.itemId, tenantId]))[0];

  if (!item) return res.status(404).json({ error: 'Payslip record not found' });

  if (req.user.role === 'teacher' && Number(item.user_id) !== Number(req.user.id)) {
    return res.status(403).json({ error: 'Access denied: You can only view your own payslip' });
  }

  res.json(item);
});

export default router;
