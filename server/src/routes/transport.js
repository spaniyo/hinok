import { query } from '../db.js';
import { allow, studentScope } from '../middleware/auth.js';
import { validatedRouter } from '../validation.js';

const router = validatedRouter('transport');

router.get('/vehicles', async (req, res) => {
  const tenantId = req.tenantId || 1;
  res.json(await query('SELECT * FROM vehicles WHERE tenant_id = ?', [tenantId]));
});

router.get('/routes', async (req, res) => {
  const tenantId = req.tenantId || 1;
  const routes = await query(
    `SELECT r.*, v.number AS vehicle_number, v.driver_name
     FROM routes r LEFT JOIN vehicles v ON v.id = r.vehicle_id
     WHERE r.tenant_id = ?`,
    [tenantId]
  );
  const stops = await query('SELECT * FROM route_stops WHERE tenant_id = ? ORDER BY route_id, sort_order', [tenantId]);
  res.json({ routes, stops });
});

router.get('/assignments', async (req, res) => {
  const tenantId = req.tenantId || 1;
  const scope = await studentScope(req.user);
  const extra = Array.isArray(scope)
    ? `AND stt.student_id IN (${scope.join(',') || 0})`
    : scope
      ? `AND stt.student_id = ${Number(scope)}`
      : '';
  const rows = await query(
    `SELECT stt.*, u.name, s.admission_no, r.name AS route_name, rs.name AS stop_name, v.number AS vehicle_number
     FROM student_transport stt
     JOIN students s ON s.id = stt.student_id
     JOIN users u ON u.id = s.user_id
     JOIN routes r ON r.id = stt.route_id
     LEFT JOIN route_stops rs ON rs.id = stt.stop_id
     LEFT JOIN vehicles v ON v.id = r.vehicle_id
     WHERE stt.tenant_id = ? ${extra}`,
    [tenantId]
  );
  res.json(rows);
});

router.put('/vehicles/:id', allow('admin', 'transport'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const b = req.body || {};
  await query(
    'UPDATE vehicles SET number=?, type=?, capacity=?, driver_name=?, driver_phone=? WHERE id=? AND tenant_id=?',
    [b.number || b.vehicle_no, b.type, b.capacity, b.driver_name, b.driver_phone, req.params.id, tenantId]
  );
  res.json({ ok: true });
});

router.post('/vehicles', allow('admin', 'transport'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const b = req.body || {};
  const r = await query(
    'INSERT INTO vehicles (tenant_id, number, type, capacity, driver_name, driver_phone) VALUES (?, ?, ?, ?, ?, ?)',
    [tenantId, b.number || b.vehicle_no, b.type || 'bus', b.capacity || 30, b.driver_name, b.driver_phone]
  );
  res.status(201).json({ id: r.insertId });
});

router.post('/routes', allow('admin', 'transport'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const b = req.body || {};
  const r = await query(
    'INSERT INTO routes (tenant_id, name, vehicle_id, morning_start, evening_start) VALUES (?, ?, ?, ?, ?)',
    [tenantId, b.name, b.vehicle_id || null, b.morning_start || '07:30', b.evening_start || '15:30']
  );
  res.status(201).json({ id: r.insertId });
});

router.put('/routes/:id', allow('admin', 'transport'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const b = req.body || {};
  await query(
    'UPDATE routes SET name=?, vehicle_id=?, morning_start=?, evening_start=? WHERE id=? AND tenant_id=?',
    [b.name, b.vehicle_id || null, b.morning_start, b.evening_start, req.params.id, tenantId]
  );
  res.json({ ok: true });
});

router.delete('/routes/:id', allow('admin', 'transport'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  await query('DELETE FROM route_stops WHERE route_id = ? AND tenant_id = ?', [req.params.id, tenantId]);
  await query('DELETE FROM routes WHERE id = ? AND tenant_id = ?', [req.params.id, tenantId]);
  res.json({ ok: true });
});

router.post('/routes/:id/stops', allow('admin', 'transport'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const b = req.body || {};
  const stopName = b.name || b.stop_name || 'Stop';
  const r = await query(
    'INSERT INTO route_stops (tenant_id, route_id, name, pickup_time, drop_time, fare, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [tenantId, req.params.id, stopName, b.pickup_time || '07:45', b.drop_time || '16:00', b.fare || 1000, b.sort_order || 0]
  );
  res.status(201).json({ id: r.insertId });
});

router.put('/assignments/:id', allow('admin', 'transport'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const b = req.body || {};
  await query('UPDATE student_transport SET student_id=?, route_id=?, stop_id=? WHERE id=? AND tenant_id=?', [
    b.student_id, b.route_id, b.stop_id, req.params.id, tenantId,
  ]);
  res.json({ ok: true });
});

router.post('/assign', allow('admin', 'transport'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const { student_id, route_id, stop_id } = req.body || {};
  await query(
    'INSERT INTO student_transport (tenant_id, student_id, route_id, stop_id) VALUES (?, ?, ?, ?)',
    [tenantId, student_id, route_id, stop_id]
  );
  res.json({ ok: true });
});

export default router;

