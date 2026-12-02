import { query, withTransaction, queryWithConn } from '../db.js';
import { allow, studentScope } from '../middleware/auth.js';
import { validatedRouter } from '../validation.js';
import { logAudit } from '../audit.js';

const router = validatedRouter('fees');

router.get('/heads', async (req, res) => {
  const tenantId = req.tenantId || 1;
  res.json(await query('SELECT * FROM fee_heads WHERE tenant_id = ?', [tenantId]));
});

router.get('/structure', async (req, res) => {
  const tenantId = req.tenantId || 1;
  const rows = await query(
    `SELECT fs.*, c.name AS class_name, fh.name AS head, fh.frequency
     FROM fee_structures fs
     JOIN classes c ON c.id = fs.class_id
     JOIN fee_heads fh ON fh.id = fs.fee_head_id
     WHERE fs.tenant_id = ?
     ORDER BY c.sort_order, fh.name`,
    [tenantId]
  );
  res.json(rows);
});

router.get('/structures', async (req, res) => {
  const tenantId = req.tenantId || 1;
  const rows = await query(
    `SELECT fs.*, c.name AS class_name, fh.name AS head, fh.frequency
     FROM fee_structures fs
     JOIN classes c ON c.id = fs.class_id
     JOIN fee_heads fh ON fh.id = fs.fee_head_id
     WHERE fs.tenant_id = ?
     ORDER BY c.sort_order, fh.name`,
    [tenantId]
  );
  res.json(rows);
});

router.post('/heads', allow('admin', 'accountant'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const { name, frequency } = req.body || {};
  if (!name) return res.status(400).json({ error: 'Fee head name is required' });
  const freq = frequency || 'annual';
  const r = await query(
    'INSERT INTO fee_heads (name, frequency, tenant_id) VALUES (?, ?, ?)',
    [name.trim(), freq, tenantId]
  );
  res.status(201).json({ id: r.insertId, name: name.trim(), frequency: freq });
});

const handleSaveStructure = async (req, res) => {
  const tenantId = req.tenantId || 1;
  const { class_id, fee_head_id, fee_head_name, frequency, amount, academic_year_id } = req.body || {};
  if (!class_id) return res.status(400).json({ error: 'Class is required' });
  if (!amount || Number(amount) <= 0) return res.status(400).json({ error: 'Valid amount is required' });

  let headId = fee_head_id;
  if (!headId && fee_head_name) {
    const existing = (await query('SELECT id FROM fee_heads WHERE name = ? AND tenant_id = ?', [fee_head_name.trim(), tenantId]))[0];
    if (existing) {
      headId = existing.id;
    } else {
      const newHead = await query('INSERT INTO fee_heads (name, frequency, tenant_id) VALUES (?, ?, ?)', [
        fee_head_name.trim(), frequency || 'annual', tenantId
      ]);
      headId = newHead.insertId;
    }
  }
  if (!headId) return res.status(400).json({ error: 'Fee category / head is required' });

  let yearId = academic_year_id;
  if (!yearId) {
    const curYear = (await query('SELECT id FROM academic_years WHERE tenant_id = ? AND is_current = 1 LIMIT 1', [tenantId]))[0];
    yearId = curYear?.id || 1;
  }

  const existingStruct = (await query(
    'SELECT id FROM fee_structures WHERE class_id = ? AND fee_head_id = ? AND tenant_id = ?',
    [class_id, headId, tenantId]
  ))[0];

  if (existingStruct) {
    await query('UPDATE fee_structures SET amount = ?, academic_year_id = ? WHERE id = ? AND tenant_id = ?', [
      amount, yearId, existingStruct.id, tenantId
    ]);
    res.json({ id: existingStruct.id, updated: true, message: 'Fee structure updated successfully' });
  } else {
    const r = await query(
      'INSERT INTO fee_structures (class_id, fee_head_id, amount, academic_year_id, tenant_id) VALUES (?, ?, ?, ?, ?)',
      [class_id, headId, amount, yearId, tenantId]
    );
    res.status(201).json({ id: r.insertId, created: true, message: 'Fee structure created successfully' });
  }
};

router.post('/structures', allow('admin', 'accountant'), handleSaveStructure);
router.post('/structure', allow('admin', 'accountant'), handleSaveStructure);

router.delete('/structures/:id', allow('admin', 'accountant'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  await query('DELETE FROM fee_structures WHERE id = ? AND tenant_id = ?', [req.params.id, tenantId]);
  res.json({ ok: true, message: 'Fee structure deleted' });
});

router.get('/forecast', allow('admin', 'accountant'), async (req, res) => {
  const tenantId = req.tenantId || 1;

  const classes = await query(
    `SELECT c.id, c.name, c.sort_order,
            COUNT(s.id) AS enrolled_students
     FROM classes c
     LEFT JOIN students s ON s.class_id = c.id AND s.tenant_id = c.tenant_id AND s.status = 'active'
     WHERE c.tenant_id = ?
     GROUP BY c.id, c.name, c.sort_order
     ORDER BY c.sort_order`,
    [tenantId]
  );

  const structures = await query(
    `SELECT fs.*, fh.name AS head_name, fh.frequency
     FROM fee_structures fs
     JOIN fee_heads fh ON fh.id = fs.fee_head_id
     WHERE fs.tenant_id = ?`,
    [tenantId]
  );

  const actuals = await query(
    `SELECT s.class_id,
            SUM(fi.amount) AS total_invoiced,
            SUM(CASE WHEN fi.status = 'paid' THEN fi.amount ELSE 0 END) AS total_collected,
            SUM(CASE WHEN fi.status != 'paid' THEN fi.amount ELSE 0 END) AS total_pending,
            COUNT(fi.id) AS total_invoices_count
     FROM fee_invoices fi
     JOIN students s ON s.id = fi.student_id
     WHERE fi.tenant_id = ?
     GROUP BY s.class_id`,
    [tenantId]
  );

  const actualsMap = {};
  for (const a of actuals) {
    actualsMap[a.class_id] = a;
  }

  const structsByClass = {};
  for (const st of structures) {
    if (!structsByClass[st.class_id]) structsByClass[st.class_id] = [];
    structsByClass[st.class_id].push(st);
  }

  let grandProjected = 0;
  let grandInvoiced = 0;
  let grandCollected = 0;
  let grandPending = 0;
  let totalStudents = 0;

  const classForecasts = classes.map((c) => {
    const classStructs = structsByClass[c.id] || [];
    const feePerStudent = classStructs.reduce((acc, st) => acc + Number(st.amount || 0), 0);
    const enrolled = Number(c.enrolled_students || 0);
    const projectedRevenue = enrolled * feePerStudent;

    const act = actualsMap[c.id] || {};
    const invoiced = Number(act.total_invoiced || 0);
    const collected = Number(act.total_collected || 0);
    const pending = Number(act.total_pending || 0);

    grandProjected += projectedRevenue;
    grandInvoiced += invoiced;
    grandCollected += collected;
    grandPending += pending;
    totalStudents += enrolled;

    return {
      class_id: c.id,
      class_name: c.name,
      enrolled_students: enrolled,
      fee_structures: classStructs,
      fee_per_student: feePerStudent,
      projected_revenue: projectedRevenue,
      actual_invoiced: invoiced,
      actual_collected: collected,
      actual_pending: pending,
      collection_efficiency_pct: invoiced > 0 ? Math.round((collected / invoiced) * 100) : 0,
    };
  });

  res.json({
    summary: {
      total_students: totalStudents,
      grand_projected_revenue: grandProjected,
      grand_invoiced: grandInvoiced,
      grand_collected: grandCollected,
      grand_pending: grandPending,
      collection_efficiency_pct: grandInvoiced > 0 ? Math.round((grandCollected / grandInvoiced) * 100) : 0,
    },
    classes: classForecasts,
  });
});

router.post('/generate', allow('admin', 'accountant'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const { class_id, fee_head_id, amount, due_date, academic_year_id } = req.body || {};
  if (!class_id) return res.status(400).json({ error: 'Class is required' });
  if (!fee_head_id) return res.status(400).json({ error: 'Fee category is required' });
  if (!due_date) return res.status(400).json({ error: 'Due date is required' });

  let baseAmount = amount ? Number(amount) : null;
  if (!baseAmount) {
    const struct = (await query(
      'SELECT amount FROM fee_structures WHERE class_id = ? AND fee_head_id = ? AND tenant_id = ?',
      [class_id, fee_head_id, tenantId]
    ))[0];
    baseAmount = struct ? Number(struct.amount) : null;
  }
  if (!baseAmount || baseAmount <= 0) {
    return res.status(400).json({ error: 'Please specify a fee amount greater than 0' });
  }

  const students = await query(
    `SELECT s.id, s.admission_no, u.name
     FROM students s
     JOIN users u ON u.id = s.user_id
     WHERE s.class_id = ? AND s.tenant_id = ? AND s.status = 'active'`,
    [class_id, tenantId]
  );

  if (students.length === 0) {
    return res.status(400).json({ error: 'No active students found in this class to bill' });
  }

  const concessions = await query(
    `SELECT student_id, type, value FROM fee_concessions WHERE fee_head_id = ? AND tenant_id = ?`,
    [fee_head_id, tenantId]
  );
  const concMap = {};
  for (const c of concessions) {
    concMap[c.student_id] = c;
  }

  let yearId = academic_year_id;
  if (!yearId) {
    const curYear = (await query('SELECT id FROM academic_years WHERE tenant_id = ? AND is_current = 1 LIMIT 1', [tenantId]))[0];
    yearId = curYear?.id || 1;
  }

  let generatedCount = 0;
  let totalBilled = 0;

  for (const st of students) {
    let studentAmount = baseAmount;
    const conc = concMap[st.id];
    if (conc) {
      if (conc.type === 'percentage') {
        studentAmount = Math.max(0, baseAmount - (baseAmount * Number(conc.value)) / 100);
      } else if (conc.type === 'fixed') {
        studentAmount = Math.max(0, baseAmount - Number(conc.value));
      }
    }

    const dup = (await query(
      `SELECT id FROM fee_invoices
       WHERE student_id = ? AND fee_head_id = ? AND due_date = ? AND tenant_id = ?`,
      [st.id, fee_head_id, due_date, tenantId]
    ))[0];

    if (!dup) {
      await query(
        `INSERT INTO fee_invoices (tenant_id, student_id, fee_head_id, amount, due_date, status, academic_year_id)
         VALUES (?, ?, ?, ?, ?, 'pending', ?)`,
        [tenantId, st.id, fee_head_id, studentAmount, due_date, yearId]
      );
      generatedCount++;
      totalBilled += studentAmount;
    }
  }

  res.json({
    ok: true,
    generated_count: generatedCount,
    total_billed: totalBilled,
    students_count: students.length,
    message: `Successfully generated ${generatedCount} fee invoices totaling ₹${totalBilled.toLocaleString('en-IN')}.`,
  });
});

router.get('/invoices', async (req, res) => {
  const tenantId = req.tenantId || 1;
  const scope = await studentScope(req.user);
  const { status } = req.query;
  const clauses = ['fi.tenant_id = ?'];
  const params = [tenantId];

  if (status) {
    clauses.push('fi.status = ?');
    params.push(status);
  }
  if (Array.isArray(scope)) {
    clauses.push(`s.id IN (${scope.join(',') || 0})`);
  } else if (scope) {
    clauses.push(`s.id = ${Number(scope)}`);
  }

  const rows = await query(
    `SELECT fi.*, fh.name AS head, u.name, s.admission_no, c.name AS class_name
     FROM fee_invoices fi
     JOIN fee_heads fh ON fh.id = fi.fee_head_id
     JOIN students s ON s.id = fi.student_id
     JOIN users u ON u.id = s.user_id
     LEFT JOIN classes c ON c.id = s.class_id
     WHERE ${clauses.join(' AND ')}
     ORDER BY fi.due_date DESC, u.name
     LIMIT 500`,
    params
  );
  res.json(rows);
});

router.put('/invoices/:id', allow('admin', 'accountant'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const b = req.body || {};
  await query('UPDATE fee_invoices SET amount=?, due_date=?, status=? WHERE id=? AND tenant_id=?', [
    b.amount, b.due_date, b.status, req.params.id, tenantId,
  ]);
  res.json({ ok: true });
});

router.get('/invoices/:id', async (req, res) => {
  const tenantId = req.tenantId || 1;
  const scope = await studentScope(req.user);
  const extra = Array.isArray(scope)
    ? `AND s.id IN (${scope.join(',') || 0})`
    : scope
      ? `AND s.id = ${Number(scope)}`
      : '';
  const row = (await query(
    `SELECT fi.*, fh.name AS head, u.name, s.admission_no
     FROM fee_invoices fi JOIN fee_heads fh ON fh.id = fi.fee_head_id
     JOIN students s ON s.id = fi.student_id JOIN users u ON u.id = s.user_id
     WHERE fi.id = ? AND fi.tenant_id = ? ${extra}`,
    [req.params.id, tenantId]
  ))[0];
  if (!row) return res.status(404).json({ error: 'Invoice not found' });
  res.json(row);
});

router.post('/pay', allow('admin', 'accountant'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const { invoice_id, amount, method, txn_ref } = req.body || {};

  try {
    const result = await withTransaction(async (conn) => {
      const inv = (await queryWithConn(conn, 'SELECT * FROM fee_invoices WHERE id = ? AND tenant_id = ?', [invoice_id, tenantId]))[0];
      if (!inv) throw new Error('Invoice not found');

      await queryWithConn(
        conn,
        `INSERT INTO fee_payments (tenant_id, invoice_id, amount, method, txn_ref, received_by) VALUES (?, ?, ?, ?, ?, ?)`,
        [tenantId, invoice_id, amount, method || 'upi', txn_ref || null, req.user.id]
      );

      const paidRows = await queryWithConn(
        conn,
        'SELECT COALESCE(SUM(amount),0) AS n FROM fee_payments WHERE invoice_id = ? AND tenant_id = ?',
        [invoice_id, tenantId]
      );
      const paid = paidRows[0]?.n || 0;
      const status = Number(paid) >= Number(inv.amount) ? 'paid' : 'partial';

      await queryWithConn(conn, 'UPDATE fee_invoices SET status = ? WHERE id = ? AND tenant_id = ?', [status, invoice_id, tenantId]);
      return { ok: true, status, paid };
    });

    res.json(result);
  } catch (err) {
    res.status(err.message === 'Invoice not found' ? 404 : 500).json({ error: err.message || 'Payment processing failed' });
  }
});

router.get('/payments', allow('admin', 'accountant'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const rows = await query(
    `SELECT p.*, u.name, fh.name AS head, fi.amount AS invoice_amount
     FROM fee_payments p
     JOIN fee_invoices fi ON fi.id = p.invoice_id
     JOIN fee_heads fh ON fh.id = fi.fee_head_id
     JOIN students s ON s.id = fi.student_id
     JOIN users u ON u.id = s.user_id
     WHERE p.tenant_id = ?
     ORDER BY p.paid_at DESC LIMIT 200`,
    [tenantId]
  );
  res.json(rows);
});


router.get('/defaulters', allow('admin', 'accountant'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const rows = await query(
    `SELECT fi.*, u.name AS student_name, s.admission_no, s.roll_no,
            c.name AS class_name, sec.name AS section_name,
            fh.name AS head,
            DATEDIFF(CURDATE(), fi.due_date) AS days_overdue,
            COALESCE(g.phone, s.father_phone, s.mother_phone) AS parent_phone,
            COALESCE(g.email, s.father_email, s.mother_email) AS parent_email,
            COALESCE(g.name, s.father_name, s.mother_name) AS parent_name
     FROM fee_invoices fi
     JOIN students s ON s.id = fi.student_id
     JOIN users u ON u.id = s.user_id
     JOIN fee_heads fh ON fh.id = fi.fee_head_id
     LEFT JOIN classes c ON c.id = s.class_id
     LEFT JOIN sections sec ON sec.id = s.section_id
     LEFT JOIN guardians g ON g.student_id = s.id AND g.is_primary = 1
     WHERE fi.tenant_id = ?
       AND fi.status IN ('pending', 'partial', 'overdue')
       AND fi.due_date < CURDATE()
     ORDER BY days_overdue DESC, fi.amount DESC`,
    [tenantId]
  );
  res.json(rows);
});

router.post('/defaulters/remind', allow('admin', 'accountant'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const { invoice_ids, message } = req.body || {};

  let targetIds = invoice_ids;
  if (!Array.isArray(targetIds) || targetIds.length === 0) {
    const overdue = await query(
      `SELECT id FROM fee_invoices WHERE tenant_id = ? AND status IN ('pending', 'partial', 'overdue') AND due_date < CURDATE()`,
      [tenantId]
    );
    targetIds = overdue.map((r) => r.id);
  }

  if (targetIds.length === 0) {
    return res.json({ ok: true, reminded_count: 0, message: 'No overdue fee accounts to remind.' });
  }

  // Fetch overdue debt total
  const stats = (
    await query(
      `SELECT COUNT(DISTINCT student_id) AS student_count, SUM(amount) AS total_debt
       FROM fee_invoices
       WHERE tenant_id = ? AND id IN (${targetIds.join(',')})`,
      [tenantId]
    )
  )[0];

  // Record an institutional notification circular
  await query(
    `INSERT INTO notices (tenant_id, title, body, audience, created_by, created_at)
     VALUES (?, ?, ?, 'parent', ?, NOW())`,
    [
      tenantId,
      'Institutional Notice: Outstanding Fee Clearance Reminder',
      message ||
        'Dear Parents, please ensure all pending academic fee dues are cleared promptly to avoid automated late fee surcharges.',
      req.user.id,
    ]
  );

  res.json({
    ok: true,
    reminded_count: stats.student_count || targetIds.length,
    invoices_reminded: targetIds.length,
    total_debt: stats.total_debt || 0,
    message: `Dispatched fee payment reminder circular to ${stats.student_count || targetIds.length} parent accounts.`,
  });
});

router.get('/concessions', allow('admin', 'accountant'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const { student_id } = req.query;
  const params = [tenantId];
  let filter = '';
  if (student_id) {
    filter = 'AND fc.student_id = ?';
    params.push(student_id);
  }

  const rows = await query(
    `SELECT fc.*, u.name AS student_name, s.admission_no, c.name AS class_name, fh.name AS fee_head_name
     FROM fee_concessions fc
     JOIN students s ON s.id = fc.student_id
     JOIN users u ON u.id = s.user_id
     LEFT JOIN classes c ON c.id = s.class_id
     LEFT JOIN fee_heads fh ON fh.id = fc.fee_head_id
     WHERE fc.tenant_id = ? ${filter}
     ORDER BY fc.created_at DESC`,
    params
  );
  res.json(rows);
});

router.post('/concessions', allow('admin', 'accountant'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const { student_id, fee_head_id, name, type, value, reason } = req.body || {};

  if (!student_id || !name || !value) {
    return res.status(400).json({ error: 'student_id, concession name, and value are required' });
  }

  const r = await query(
    `INSERT INTO fee_concessions (tenant_id, student_id, fee_head_id, name, type, value, reason, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
    [tenantId, student_id, fee_head_id || null, name, type || 'percentage', Number(value), reason || null]
  );

  res.status(201).json({ ok: true, id: r.insertId });
});

router.delete('/concessions/:id', allow('admin', 'accountant'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  await query('DELETE FROM fee_concessions WHERE id = ? AND tenant_id = ?', [req.params.id, tenantId]);
  res.json({ ok: true });
});


// ==========================================
// INSTITUTIONAL EXPENSES & ACCOUNTS
// ==========================================

router.get('/expense-heads', allow('admin', 'accountant'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const rows = await query('SELECT * FROM expense_heads WHERE tenant_id = ? ORDER BY name ASC', [tenantId]);
  res.json(rows);
});

router.get('/expenses', allow('admin', 'accountant'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const { head_id, from_date, to_date } = req.query;
  const clauses = ['e.tenant_id = ?'];
  const params = [tenantId];

  if (head_id) {
    clauses.push('e.expense_head_id = ?');
    params.push(head_id);
  }
  if (from_date) {
    clauses.push('e.date >= ?');
    params.push(from_date);
  }
  if (to_date) {
    clauses.push('e.date <= ?');
    params.push(to_date);
  }

  const rows = await query(
    `SELECT e.*, eh.name AS head_name
     FROM expenses e
     LEFT JOIN expense_heads eh ON eh.id = e.expense_head_id
     WHERE ${clauses.join(' AND ')}
     ORDER BY e.date DESC, e.id DESC`,
    params
  );

  const totalSum = rows.reduce((acc, r) => acc + (Number(r.amount) || 0), 0);
  res.json({ rows, total_amount: totalSum });
});

router.post('/expenses', allow('admin', 'accountant'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const { expense_head_id, name, amount, date, invoice_number, description } = req.body || {};

  if (!expense_head_id || !name || !amount || !date) {
    return res.status(400).json({ error: 'expense_head_id, name, amount, and date are required' });
  }

  const r = await query(
    `INSERT INTO expenses (tenant_id, expense_head_id, name, amount, date, invoice_number, description)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [tenantId, expense_head_id, name, Number(amount), date, invoice_number || null, description || null]
  );

  await logAudit(req, {
    action: 'CREATE',
    entity: 'EXPENSE',
    entity_id: r.insertId,
    details: { name, amount: Number(amount), date, invoice_number }
  });

  res.status(201).json({ ok: true, id: r.insertId, message: 'Expense recorded successfully' });
});

router.delete('/expenses/:id', allow('admin', 'accountant'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  await query('DELETE FROM expenses WHERE id = ? AND tenant_id = ?', [req.params.id, tenantId]);
  await logAudit(req, {
    action: 'DELETE',
    entity: 'EXPENSE',
    entity_id: req.params.id
  });
  res.json({ ok: true });
});

// ==========================================
// INSTITUTIONAL NON-FEE INCOMES
// ==========================================

router.get('/income-heads', allow('admin', 'accountant'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const rows = await query('SELECT * FROM income_heads WHERE tenant_id = ? ORDER BY name ASC', [tenantId]);
  res.json(rows);
});

router.get('/incomes', allow('admin', 'accountant'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const { head_id, from_date, to_date } = req.query;
  const clauses = ['i.tenant_id = ?'];
  const params = [tenantId];

  if (head_id) {
    clauses.push('i.income_head_id = ?');
    params.push(head_id);
  }
  if (from_date) {
    clauses.push('i.date >= ?');
    params.push(from_date);
  }
  if (to_date) {
    clauses.push('i.date <= ?');
    params.push(to_date);
  }

  const rows = await query(
    `SELECT i.*, ih.name AS head_name
     FROM incomes i
     LEFT JOIN income_heads ih ON ih.id = i.income_head_id
     WHERE ${clauses.join(' AND ')}
     ORDER BY i.date DESC, i.id DESC`,
    params
  );

  const totalSum = rows.reduce((acc, r) => acc + (Number(r.amount) || 0), 0);
  res.json({ rows, total_amount: totalSum });
});

router.post('/incomes', allow('admin', 'accountant'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const { income_head_id, name, amount, date, description } = req.body || {};

  if (!income_head_id || !name || !amount || !date) {
    return res.status(400).json({ error: 'income_head_id, name, amount, and date are required' });
  }

  const r = await query(
    `INSERT INTO incomes (tenant_id, income_head_id, name, amount, date, description)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [tenantId, income_head_id, name, Number(amount), date, description || null]
  );

  await logAudit(req, {
    action: 'CREATE',
    entity: 'INCOME',
    entity_id: r.insertId,
    details: { name, amount: Number(amount), date }
  });

  res.status(201).json({ ok: true, id: r.insertId, message: 'Income recorded successfully' });
});

router.delete('/incomes/:id', allow('admin', 'accountant'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  await query('DELETE FROM incomes WHERE id = ? AND tenant_id = ?', [req.params.id, tenantId]);
  await logAudit(req, {
    action: 'DELETE',
    entity: 'INCOME',
    entity_id: req.params.id
  });
  res.json({ ok: true });
});

// ==========================================
// INSTITUTIONAL FINANCE CASHFLOW SUMMARY
// ==========================================

router.get('/finance-summary', allow('admin', 'accountant'), async (req, res) => {
  const tenantId = req.tenantId || 1;

  const [feeRes] = await query('SELECT COALESCE(SUM(amount), 0) AS total_fees FROM fee_payments WHERE tenant_id = ?', [tenantId]);
  const [incRes] = await query('SELECT COALESCE(SUM(amount), 0) AS other_incomes FROM incomes WHERE tenant_id = ?', [tenantId]);
  const [expRes] = await query('SELECT COALESCE(SUM(amount), 0) AS total_expenses FROM expenses WHERE tenant_id = ?', [tenantId]);
  const [payRes] = await query('SELECT COALESCE(SUM(net_amount), 0) AS total_payroll FROM payroll_runs WHERE tenant_id = ? AND status = "disbursed"', [tenantId]);

  const totalFees = Number(feeRes?.total_fees || 0);
  const otherIncomes = Number(incRes?.other_incomes || 0);
  const operatingExpenses = Number(expRes?.total_expenses || 0);
  const payrollExpenses = Number(payRes?.total_payroll || 0);

  const totalInflows = totalFees + otherIncomes;
  const totalOutflows = operatingExpenses + payrollExpenses;
  const netSurplus = totalInflows - totalOutflows;

  res.json({
    total_fees: totalFees,
    other_incomes: otherIncomes,
    operating_expenses: operatingExpenses,
    payroll_expenses: payrollExpenses,
    total_inflows: totalInflows,
    total_outflows: totalOutflows,
    net_surplus: netSurplus,
  });
});

// ==========================================
// ONLINE PAYMENT GATEWAY WEBHOOK (RAZORPAY/STRIPE)
// ==========================================

router.post('/webhook', async (req, res) => {
  const b = req.body || {};
  const invoiceId = b.invoice_id || b.payload?.payment?.entity?.notes?.invoice_id;
  const amount = b.amount || (b.payload?.payment?.entity?.amount ? b.payload.payment.entity.amount / 100 : null);
  const txnRef = b.txn_id || b.payload?.payment?.entity?.id || `PG-${Date.now()}`;
  const method = b.method || 'online_gateway';

  if (!invoiceId) {
    return res.status(400).json({ error: 'Missing invoice_id in payment payload' });
  }

  // Webhook Signature Verification
  const webhookSecret = process.env.PAYMENT_WEBHOOK_SECRET || process.env.RAZORPAY_WEBHOOK_SECRET;
  const incomingSig = req.headers['x-razorpay-signature'] || req.headers['x-webhook-signature'] || req.headers['stripe-signature'];

  if (webhookSecret || process.env.NODE_ENV === 'production') {
    const crypto = await import('crypto');
    if (!incomingSig) {
      return res.status(401).json({ error: 'Unauthorized: Missing payment gateway signature header' });
    }
    if (!webhookSecret) {
      return res.status(500).json({ error: 'Configuration Error: PAYMENT_WEBHOOK_SECRET is required in production' });
    }
    const rawBody = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
    const expected = crypto.createHmac('sha256', webhookSecret).update(rawBody).digest('hex');
    if (incomingSig !== expected) {
      return res.status(403).json({ error: 'Forbidden: Invalid payment gateway signature' });
    }
  } else if (!incomingSig) {
    return res.status(401).json({ error: 'Unauthorized: Missing payment gateway signature header' });
  }

  try {
    const receipt = await withTransaction(async (conn) => {
      // Authoritative tenant isolation: Obtain tenant_id directly from the invoice record
      const inv = (await queryWithConn(conn, 'SELECT * FROM fee_invoices WHERE id = ?', [invoiceId]))[0];
      if (!inv) throw new Error('Invoice not found');
      if (inv.status === 'paid') return { already_paid: true, receipt_no: inv.receipt_no };

      const tenantId = inv.tenant_id;
      const receiptNo = `REC-WEB-${Date.now().toString().slice(-6)}`;
      await queryWithConn(
        conn,
        `INSERT INTO fee_payments (tenant_id, invoice_id, amount, method, txn_ref, paid_on)
         VALUES (?, ?, ?, ?, ?, CURDATE())`,
        [tenantId, invoiceId, amount || inv.amount, method, txnRef]
      );

      await queryWithConn(
        conn,
        'UPDATE fee_invoices SET status = "paid" WHERE id = ? AND tenant_id = ?',
        [invoiceId, tenantId]
      );

      return { already_paid: false, receipt_no: receiptNo, amount: amount || inv.amount };
    });

    await logAudit(req, {
      action: 'PAYMENT_WEBHOOK',
      entity: 'FEE_INVOICE',
      entity_id: invoiceId,
      details: { amount, txn_ref: txnRef, method }
    });

    res.json({ ok: true, status: 'processed', receipt });
  } catch (err) {
    console.error('Payment webhook error:', err);
    res.status(500).json({ error: err.message || 'Webhook processing failed' });
  }
});

export default router;
