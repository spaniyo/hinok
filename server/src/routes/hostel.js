import { query, withTransaction, queryWithConn } from '../db.js';
import { allow, studentScope } from '../middleware/auth.js';
import { HttpError, validatedRouter } from '../validation.js';

const router = validatedRouter('hostel');

router.get('/', async (req, res) => {
  const tenantId = req.tenantId || 1;
  const hostels = await query('SELECT * FROM hostels WHERE tenant_id = ?', [tenantId]);
  const rooms = await query(
    `SELECT r.*, h.name AS hostel_name, h.kind
     FROM hostel_rooms r JOIN hostels h ON h.id = r.hostel_id
     WHERE r.tenant_id = ? ORDER BY h.name, r.room_no`,
    [tenantId]
  );
  res.json({ hostels, rooms });
});

router.get('/hostels', async (req, res) => {
  const tenantId = req.tenantId || 1;
  res.json(await query('SELECT * FROM hostels WHERE tenant_id = ?', [tenantId]));
});

router.get('/rooms', async (req, res) => {
  const tenantId = req.tenantId || 1;
  const rooms = await query(
    `SELECT r.*, h.name AS hostel_name, h.kind
     FROM hostel_rooms r JOIN hostels h ON h.id = r.hostel_id
     WHERE r.tenant_id = ? ORDER BY h.name, r.room_no`,
    [tenantId]
  );
  res.json(rooms);
});

router.get('/allocations', async (req, res) => {
  const tenantId = req.tenantId || 1;
  const scope = await studentScope(req.user);
  const extra = Array.isArray(scope)
    ? `AND a.student_id IN (${scope.join(',') || 0})`
    : scope
      ? `AND a.student_id = ${Number(scope)}`
      : '';
  const rows = await query(
    `SELECT a.*, u.name, s.admission_no, r.room_no, h.name AS hostel_name, h.kind
     FROM hostel_allocations a
     JOIN students s ON s.id = a.student_id
     JOIN users u ON u.id = s.user_id
     JOIN hostel_rooms r ON r.id = a.room_id
     JOIN hostels h ON h.id = r.hostel_id
     WHERE a.tenant_id = ? ${extra}`,
    [tenantId]
  );
  res.json(rows);
});

router.put('/rooms/:id', allow('admin'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const b = req.body || {};
  await query('UPDATE hostel_rooms SET room_no=?, capacity=?, occupancy=? WHERE id=? AND tenant_id=?', [
    b.room_no, b.capacity, b.occupancy, req.params.id, tenantId,
  ]);
  res.json({ ok: true });
});

router.put('/allocations/:id', allow('admin'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const b = req.body || {};

  await withTransaction(async (conn) => {
    const current = (await queryWithConn(conn, 'SELECT room_id, status FROM hostel_allocations WHERE id = ? AND tenant_id = ?', [req.params.id, tenantId]))[0];
    if (!current) throw new HttpError(404, 'Allocation not found');

    if (Number(current.room_id) !== Number(b.room_id) && b.status === 'active') {
      const room = (await queryWithConn(conn, 'SELECT capacity, occupancy FROM hostel_rooms WHERE id = ? AND tenant_id = ?', [b.room_id, tenantId]))[0];
      if (!room) throw new HttpError(400, 'Related record is invalid', { room_id: 'Select an existing room' });
      if (Number(room.occupancy) >= Number(room.capacity)) {
        throw new HttpError(409, 'Room is full', { room_id: 'Select a room with available capacity' });
      }
    }
    await queryWithConn(conn, 'UPDATE hostel_allocations SET room_id=?, status=?, from_date=? WHERE id=? AND tenant_id=?', [
      b.room_id, b.status, b.from_date, req.params.id, tenantId,
    ]);
    if (current.status === 'active' && (b.status !== 'active' || Number(current.room_id) !== Number(b.room_id))) {
      await queryWithConn(conn, 'UPDATE hostel_rooms SET occupancy = GREATEST(occupancy - 1, 0) WHERE id = ? AND tenant_id = ?', [current.room_id, tenantId]);
    }
    if (b.status === 'active' && (current.status !== 'active' || Number(current.room_id) !== Number(b.room_id))) {
      await queryWithConn(conn, 'UPDATE hostel_rooms SET occupancy = occupancy + 1 WHERE id = ? AND tenant_id = ?', [b.room_id, tenantId]);
    }
  });

  res.json({ ok: true });
});

router.post('/allocate', allow('admin'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const { student_id, room_id } = req.body || {};

  await withTransaction(async (conn) => {
    const room = (await queryWithConn(conn, 'SELECT capacity, occupancy FROM hostel_rooms WHERE id = ? AND tenant_id = ?', [room_id, tenantId]))[0];
    if (!room) throw new HttpError(400, 'Related record is invalid', { room_id: 'Select an existing room' });
    if (Number(room.occupancy) >= Number(room.capacity)) {
      throw new HttpError(409, 'Room is full', { room_id: 'Select a room with available capacity' });
    }
    const existing = (await queryWithConn(
      conn,
      `SELECT id FROM hostel_allocations WHERE student_id = ? AND status = 'active' AND tenant_id = ?`, [student_id, tenantId]
    ))[0];
    if (existing) throw new HttpError(409, 'Student already has a room', { student_id: 'Vacate the current allocation first' });

    await queryWithConn(
      conn,
      `INSERT INTO hostel_allocations (tenant_id, student_id, room_id, from_date, status) VALUES (?, ?, ?, CURDATE(), 'active')`,
      [tenantId, student_id, room_id]
    );
    await queryWithConn(conn, 'UPDATE hostel_rooms SET occupancy = occupancy + 1 WHERE id = ? AND tenant_id = ?', [room_id, tenantId]);
  });

  res.json({ ok: true });
});


router.get('/gate-passes', async (req, res) => {
  const tenantId = req.tenantId || 1;
  const scope = await studentScope(req.user);
  const extra = Array.isArray(scope)
    ? `AND gp.student_id IN (${scope.join(',') || 0})`
    : scope
      ? `AND gp.student_id = ${Number(scope)}`
      : '';

  const rows = await query(
    `SELECT gp.*, u.name AS student_name, s.admission_no,
            c.name AS class_name, hr.room_no, h.name AS hostel_name
     FROM hostel_gate_passes gp
     JOIN students s ON s.id = gp.student_id
     JOIN users u ON u.id = s.user_id
     LEFT JOIN classes c ON c.id = s.class_id
     LEFT JOIN hostel_allocations ha ON ha.student_id = s.id AND ha.tenant_id = ?
     LEFT JOIN hostel_rooms hr ON hr.id = ha.room_id
     LEFT JOIN hostels h ON h.id = hr.hostel_id
     WHERE gp.tenant_id = ? ${extra}
     ORDER BY gp.out_time DESC`,
    [tenantId, tenantId]
  );
  res.json(rows);
});

router.post('/gate-passes', allow('admin', 'teacher', 'student', 'parent'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const scope = await studentScope(req.user);
  const b = req.body || {};
  let studentId = b.student_id;
  if (req.user.role === 'student') {
    studentId = Array.isArray(scope) ? scope[0] : scope;
    if (!studentId) return res.status(403).json({ error: 'No active student record found' });
  } else if (req.user.role === 'parent') {
    const allowed = Array.isArray(scope) ? scope.map(Number) : [Number(scope)];
    if (!studentId || !allowed.includes(Number(studentId))) {
      return res.status(403).json({ error: 'Access denied: You can only apply for your own child' });
    }
  }

  if (!studentId || !b.purpose || !b.destination || !b.out_time || !b.expected_in_time) {
    return res.status(400).json({ error: 'Student, purpose, destination, out time, and expected in time are required' });
  }

  const passNo = `GP-2026-${Date.now().toString().slice(-5)}`;
  const r = await query(
    `INSERT INTO hostel_gate_passes
     (tenant_id, student_id, pass_no, purpose, destination, out_time, expected_in_time, escort_name, escort_phone, status, approved_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      tenantId,
      studentId,
      passNo,
      b.purpose,
      b.destination,
      b.out_time,
      b.expected_in_time,
      b.escort_name || null,
      b.escort_phone || null,
      req.user.role === 'admin' ? 'approved' : 'pending',
      req.user.role === 'admin' ? req.user.id : null,
    ]
  );

  res.status(201).json({ ok: true, id: r.insertId, pass_no: passNo });
});

router.put('/gate-passes/:id', allow('admin', 'teacher'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const b = req.body || {};
  const status = b.status; // 'approved' | 'checked_out' | 'returned' | 'cancelled'
  const actualInTime = b.actual_in_time || (status === 'returned' ? new Date().toISOString().slice(0, 19).replace('T', ' ') : null);

  await query(
    `UPDATE hostel_gate_passes
     SET status = COALESCE(?, status),
         actual_in_time = COALESCE(?, actual_in_time),
         approved_by = COALESCE(?, approved_by)
     WHERE id = ? AND tenant_id = ?`,
    [status || null, actualInTime || null, req.user.id, req.params.id, tenantId]
  );

  res.json({ ok: true });
});

export default router;
