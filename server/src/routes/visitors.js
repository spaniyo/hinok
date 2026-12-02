import { Router } from 'express';
import { query } from '../db.js';
import { allow } from '../middleware/auth.js';

const router = Router();

// GET /api/visitors - list visitors
router.get('/', allow('admin', 'teacher', 'transport', 'accountant'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const { status, q } = req.query;

  const clauses = ['tenant_id = ?'];
  const params = [tenantId];

  if (status) {
    clauses.push('status = ?');
    params.push(status);
  }
  if (q) {
    clauses.push('(name LIKE ? OR phone LIKE ? OR badge_number LIKE ? OR visiting_person_name LIKE ?)');
    params.push(`%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`);
  }

  const rows = await query(
    `SELECT * FROM visitors WHERE ${clauses.join(' AND ')} ORDER BY check_in DESC`,
    params
  );

  const stats = (await query(`
    SELECT 
      COUNT(*) as total_today,
      SUM(CASE WHEN status = 'checked_in' THEN 1 ELSE 0 END) as active_now,
      SUM(CASE WHEN status = 'checked_out' THEN 1 ELSE 0 END) as checked_out_today
    FROM visitors 
    WHERE tenant_id = ? AND DATE(check_in) = CURDATE()
  `, [tenantId]))[0];

  res.json({
    rows,
    stats: {
      total_today: Number(stats?.total_today || 0),
      active_now: Number(stats?.active_now || 0),
      checked_out_today: Number(stats?.checked_out_today || 0),
    }
  });
});

// POST /api/visitors/check-in - register visitor
router.post('/check-in', allow('admin', 'teacher', 'transport', 'accountant'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const b = req.body || {};

  if (!b.name || !b.phone || !b.purpose) {
    return res.status(400).json({ error: 'Name, phone number, and purpose are required.' });
  }

  const randomSeq = Math.floor(1000 + Math.random() * 9000);
  const badgeNumber = b.badge_number || `V-${new Date().getFullYear()}-${randomSeq}`;

  const result = await query(`
    INSERT INTO visitors (
      tenant_id, name, phone, email, id_proof_type, id_proof_number,
      visiting_person_type, visiting_person_id, visiting_person_name,
      purpose, vehicle_number, badge_number, check_in, status, photo_url
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), 'checked_in', ?)
  `, [
    tenantId,
    b.name,
    b.phone,
    b.email || null,
    b.id_proof_type || 'National ID',
    b.id_proof_number || null,
    b.visiting_person_type || 'staff',
    b.visiting_person_id || null,
    b.visiting_person_name || 'Front Office',
    b.purpose,
    b.vehicle_number || null,
    badgeNumber,
    b.photo_url || null
  ]);

  res.status(201).json({
    ok: true,
    id: result.insertId,
    badge_number: badgeNumber,
    message: `Visitor ${b.name} checked in successfully. Badge #${badgeNumber} issued.`,
  });
});

// PUT /api/visitors/:id/check-out - check out visitor
router.put('/:id/check-out', allow('admin', 'teacher', 'transport', 'accountant'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  await query(`
    UPDATE visitors 
    SET status = 'checked_out', check_out = NOW() 
    WHERE id = ? AND tenant_id = ?
  `, [req.params.id, tenantId]);

  res.json({ ok: true, message: 'Visitor marked as checked out.' });
});

export default router;
