import { query } from '../db.js';
import { allow, studentScope } from '../middleware/auth.js';
import { validatedRouter } from '../validation.js';

const router = validatedRouter('campus');

router.get('/incidents', async (req, res) => {
  const tenantId = req.tenantId || 1;
  const scope = await studentScope(req.user);
  const extra = Array.isArray(scope)
    ? `AND i.student_id IN (${scope.join(',') || 0})`
    : scope
      ? `AND i.student_id = ${Number(scope)}`
      : '';
  res.json(
    await query(
      `SELECT i.*, u.name, s.admission_no
       FROM incidents i JOIN students s ON s.id = i.student_id JOIN users u ON u.id = s.user_id
       WHERE i.tenant_id = ? ${extra} ORDER BY i.occurred_at DESC`,
      [tenantId]
    )
  );
});

router.get('/incidents/:id', async (req, res) => {
  const tenantId = req.tenantId || 1;
  const row = (await query(
    `SELECT i.*, u.name FROM incidents i JOIN students s ON s.id = i.student_id JOIN users u ON u.id = s.user_id WHERE i.id = ? AND i.tenant_id = ?`,
    [req.params.id, tenantId]
  ))[0];
  if (!row) return res.status(404).json({ error: 'Incident not found' });
  res.json(row);
});

router.put('/incidents/:id', allow('admin', 'teacher'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const b = req.body || {};
  await query(
    'UPDATE incidents SET student_id=?, type=?, description=?, action=?, occurred_at=? WHERE id=? AND tenant_id=?',
    [b.student_id, b.type, b.description, b.action, b.occurred_at, req.params.id, tenantId]
  );
  res.json({ ok: true });
});

router.post('/incidents', allow('admin', 'teacher'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const b = req.body || {};
  const r = await query(
    `INSERT INTO incidents (tenant_id, student_id, type, description, action, reported_by, occurred_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [tenantId, b.student_id, b.type, b.description, b.action, req.user.id, b.occurred_at]
  );
  res.status(201).json({ id: r.insertId });
});

router.get('/inventory', allow('admin', 'accountant', 'teacher'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  res.json(await query('SELECT * FROM inventory_items WHERE tenant_id = ? ORDER BY category, name', [tenantId]));
});

router.get('/inventory/low-stock', allow('admin', 'accountant', 'teacher'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  res.json(await query('SELECT * FROM inventory_items WHERE tenant_id = ? AND quantity <= reorder_level ORDER BY quantity ASC', [tenantId]));
});

router.get('/inventory/:id', allow('admin', 'accountant', 'teacher'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const row = (await query('SELECT * FROM inventory_items WHERE id = ? AND tenant_id = ?', [req.params.id, tenantId]))[0];
  if (!row) return res.status(404).json({ error: 'Item not found' });
  res.json(row);
});

router.put('/inventory/:id', allow('admin', 'accountant'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const b = req.body || {};
  const current = (await query('SELECT * FROM inventory_items WHERE id = ? AND tenant_id = ?', [req.params.id, tenantId]))[0];
  if (!current) return res.status(404).json({ error: 'Item not found' });

  const name = b.name ?? current.name;
  const category = b.category ?? current.category;
  const quantity = b.quantity !== undefined ? Number(b.quantity) : current.quantity;
  const unit = b.unit ?? current.unit;
  const reorder_level = b.reorder_level !== undefined ? Number(b.reorder_level) : current.reorder_level;
  const location = b.location ?? current.location;

  await query(
    'UPDATE inventory_items SET name=?, category=?, quantity=?, unit=?, reorder_level=?, location=? WHERE id=? AND tenant_id=?',
    [name, category, quantity, unit, reorder_level, location, req.params.id, tenantId]
  );
  res.json({ ok: true });
});

router.delete('/inventory/:id', allow('admin'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  await query('DELETE FROM inventory_items WHERE id = ? AND tenant_id = ?', [req.params.id, tenantId]);
  res.json({ ok: true });
});

router.post('/inventory', allow('admin', 'accountant'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const b = req.body || {};
  const r = await query(
    `INSERT INTO inventory_items (tenant_id, name, category, quantity, unit, reorder_level, location)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [tenantId, b.name, b.category, b.quantity || 0, b.unit || 'pcs', b.reorder_level || 5, b.location]
  );
  res.status(201).json({ id: r.insertId });
});

router.get('/leaves', async (req, res) => {
  const tenantId = req.tenantId || 1;
  const extra = req.user.role === 'admin' ? '' : 'AND l.user_id = ' + Number(req.user.id);
  res.json(
    await query(
      `SELECT l.*, u.name, u.role FROM leaves l JOIN users u ON u.id = l.user_id WHERE l.tenant_id = ? ${extra} ORDER BY l.created_at DESC`,
      [tenantId]
    )
  );
});

router.post('/leaves', async (req, res) => {
  const tenantId = req.tenantId || 1;
  const b = req.body || {};
  const r = await query(
    'INSERT INTO leaves (tenant_id, user_id, from_date, to_date, reason) VALUES (?, ?, ?, ?, ?)',
    [tenantId, req.user.id, b.from_date, b.to_date, b.reason]
  );
  res.status(201).json({ id: r.insertId });
});

router.put('/leaves/:id', async (req, res) => {
  const tenantId = req.tenantId || 1;
  const b = req.body || {};
  const row = (await query('SELECT * FROM leaves WHERE id = ? AND tenant_id = ?', [req.params.id, tenantId]))[0];
  if (!row) return res.status(404).json({ error: 'Leave not found' });

  const formatDate = (val) => {
    if (!val) return null;
    if (val instanceof Date) return val.toISOString().slice(0, 10);
    if (typeof val === 'string') return val.slice(0, 10);
    return val;
  };

  const from_date = formatDate(b.from_date) || formatDate(row.from_date);
  const to_date = formatDate(b.to_date) || formatDate(row.to_date);
  const reason = b.reason !== undefined ? b.reason : row.reason;
  const status = b.status || row.status;
  const approved_by = (b.status === 'approved' || b.status === 'rejected') ? req.user.id : row.approved_by;

  if (req.user.role === 'admin' || req.user.role === 'teacher') {
    await query(
      'UPDATE leaves SET from_date=?, to_date=?, reason=?, status=?, approved_by=? WHERE id=? AND tenant_id=?',
      [from_date, to_date, reason, status, approved_by, req.params.id, tenantId]
    );
  } else if (Number(row.user_id) === Number(req.user.id) && row.status === 'pending') {
    await query('UPDATE leaves SET from_date=?, to_date=?, reason=? WHERE id=? AND tenant_id=?', [
      from_date, to_date, reason, req.params.id, tenantId,
    ]);
  } else {
    return res.status(403).json({ error: 'You do not have permission to update this leave record' });
  }
  res.json({ ok: true });
});

router.get('/certificates', async (req, res) => {
  const tenantId = req.tenantId || 1;
  const scope = await studentScope(req.user);
  const extra = Array.isArray(scope)
    ? `AND c.student_id IN (${scope.join(',') || 0})`
    : scope
      ? `AND c.student_id = ${Number(scope)}`
      : '';
  res.json(
    await query(
      `SELECT c.*, u.name, s.admission_no
       FROM certificates c JOIN students s ON s.id = c.student_id JOIN users u ON u.id = s.user_id
       WHERE c.tenant_id = ? ${extra} ORDER BY c.issued_on DESC`,
      [tenantId]
    )
  );
});

router.put('/certificates/:id', allow('admin'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const b = req.body || {};
  const current = (await query('SELECT * FROM certificates WHERE id = ? AND tenant_id = ?', [req.params.id, tenantId]))[0];
  if (!current) return res.status(404).json({ error: 'Certificate not found' });
  const type = b.type ?? current.type;
  const remarks = b.remarks !== undefined ? b.remarks : current.remarks;
  const issued_on = b.issued_on ?? current.issued_on;
  await query('UPDATE certificates SET type=?, remarks=?, issued_on=? WHERE id=? AND tenant_id=?', [
    type, remarks, issued_on, req.params.id, tenantId,
  ]);
  res.json({ ok: true });
});

router.post('/certificates', allow('admin'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const b = req.body || {};
  const serial = `HIS-${(b.type || 'DOC').slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-6)}`;
  const r = await query(
    'INSERT INTO certificates (tenant_id, student_id, type, serial_no, issued_on, remarks) VALUES (?, ?, ?, ?, CURDATE(), ?)',
    [tenantId, b.student_id, b.type, serial, b.remarks]
  );
  res.status(201).json({ id: r.insertId, serial_no: serial });
});

export default router;
