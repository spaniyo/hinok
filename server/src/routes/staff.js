import bcrypt from 'bcryptjs';
import { query, withTransaction, queryWithConn } from '../db.js';
import { allow } from '../middleware/auth.js';
import { validatedRouter } from '../validation.js';

const router = validatedRouter('staff');

router.get('/me', async (req, res) => {
  if (!req.user) return res.status(401).json({ error: 'Sign in required' });
  const tenantId = req.tenantId || 1;
  const rows = await query(
    `SELECT st.*, u.name, u.email, u.phone, u.role, u.permissions
     FROM staff st JOIN users u ON u.id = st.user_id WHERE st.user_id = ? AND st.tenant_id = ?`,
    [req.user.id, tenantId]
  );
  if (!rows[0]) {
    // If admin has no staff profile entry, return basic user info
    const u = (await query('SELECT id, name, email, role, phone, permissions FROM users WHERE id=? AND tenant_id=?', [req.user.id, tenantId]))[0];
    return res.json({ user: u, staff: null, subjects: [], homeroom: null });
  }
  const staff = rows[0];
  if (typeof staff.permissions === 'string') {
    try { staff.permissions = JSON.parse(staff.permissions); } catch { staff.permissions = {}; }
  }
  const subjects = await query(
    `SELECT cs.*, sub.name AS subject_name, c.name AS class_name, c.id AS class_id
     FROM class_subjects cs
     JOIN subjects sub ON sub.id = cs.subject_id
     JOIN classes c ON c.id = cs.class_id
     WHERE cs.teacher_id = ? AND cs.tenant_id = ?`,
    [staff.id, tenantId]
  );
  const homeroom = (await query(
    `SELECT sec.*, c.name AS class_name FROM sections sec JOIN classes c ON c.id = sec.class_id WHERE sec.class_teacher_id = ? AND sec.tenant_id = ?`,
    [staff.id, tenantId]
  ))[0] || null;

  res.json({ staff, subjects, homeroom });
});

router.get('/', async (req, res) => {
  const tenantId = req.tenantId || 1;
  const isAdmin = req.user?.role === 'admin' || req.user?.role === 'accountant';
  const rows = await query(
    `SELECT st.*, u.name, u.email, u.phone, u.role, u.permissions
     FROM staff st JOIN users u ON u.id = st.user_id
     WHERE st.tenant_id = ?
     ORDER BY st.employee_id`,
    [tenantId]
  );

  // Fetch all homeroom sections for this tenant
  const sections = await query(
    `SELECT sec.id, sec.name, sec.class_id, sec.class_teacher_id, c.name AS class_name
     FROM sections sec
     JOIN classes c ON c.id = sec.class_id
     WHERE sec.tenant_id = ? AND sec.class_teacher_id IS NOT NULL`,
    [tenantId]
  );

  // Fetch all assigned class_subjects for this tenant
  const subjects = await query(
    `SELECT cs.id, cs.teacher_id, cs.class_id, cs.subject_id, sub.name AS subject_name, c.name AS class_name
     FROM class_subjects cs
     JOIN subjects sub ON sub.id = cs.subject_id
     JOIN classes c ON c.id = cs.class_id
     WHERE cs.tenant_id = ? AND cs.teacher_id IS NOT NULL`,
    [tenantId]
  );

  const sectionsByTeacher = {};
  for (const sec of sections) {
    if (!sectionsByTeacher[sec.class_teacher_id]) sectionsByTeacher[sec.class_teacher_id] = [];
    sectionsByTeacher[sec.class_teacher_id].push({
      id: sec.id,
      name: sec.name,
      class_id: sec.class_id,
      class_name: sec.class_name,
      label: `Grade ${sec.class_name} - Section ${sec.name}`,
    });
  }

  const subjectsByTeacher = {};
  for (const cs of subjects) {
    if (!subjectsByTeacher[cs.teacher_id]) subjectsByTeacher[cs.teacher_id] = [];
    subjectsByTeacher[cs.teacher_id].push({
      id: cs.id,
      class_id: cs.class_id,
      subject_id: cs.subject_id,
      subject_name: cs.subject_name,
      class_name: cs.class_name,
      label: `${cs.subject_name} (${cs.class_name})`,
    });
  }

  const sanitized = rows.map((r) => {
    let perms = r.permissions;
    if (typeof perms === 'string') {
      try { perms = JSON.parse(perms); } catch { perms = {}; }
    }
    const myHomerooms = sectionsByTeacher[r.id] || [];
    const mySubjects = subjectsByTeacher[r.id] || [];
    return {
      ...r,
      permissions: perms || {},
      salary: isAdmin ? r.salary : undefined,
      homeroom: myHomerooms[0] || null,
      homeroom_sections: myHomerooms,
      homeroom_name: myHomerooms.map((h) => h.label).join(', ') || null,
      teaching_subjects: mySubjects,
      subjects: mySubjects,
      subjects_summary: mySubjects.map((s) => s.label).join(', ') || null,
    };
  });
  res.json(sanitized);
});

router.get('/:id', async (req, res) => {
  const tenantId = req.tenantId || 1;
  const isAdmin = req.user?.role === 'admin' || req.user?.role === 'accountant';
  const rows = await query(
    `SELECT st.*, u.name, u.email, u.phone, u.role, u.permissions
     FROM staff st JOIN users u ON u.id = st.user_id WHERE st.id = ? AND st.tenant_id = ?`,
    [req.params.id, tenantId]
  );
  if (!rows[0]) return res.status(404).json({ error: 'Staff not found' });
  const staff = rows[0];
  if (typeof staff.permissions === 'string') {
    try { staff.permissions = JSON.parse(staff.permissions); } catch { staff.permissions = {}; }
  }
  const subjects = await query(
    `SELECT cs.*, sub.name AS subject_name, c.name AS class_name, c.id AS class_id
     FROM class_subjects cs
     JOIN subjects sub ON sub.id = cs.subject_id
     JOIN classes c ON c.id = cs.class_id
     WHERE cs.teacher_id = ? AND cs.tenant_id = ?`,
    [req.params.id, tenantId]
  );
  const homeroom = (await query(
    `SELECT sec.*, c.name AS class_name FROM sections sec JOIN classes c ON c.id = sec.class_id WHERE sec.class_teacher_id = ? AND sec.tenant_id = ?`,
    [req.params.id, tenantId]
  ))[0] || null;

  if (!isAdmin && req.user?.id !== staff.user_id) {
    staff.salary = undefined;
  }

  res.json({ ...staff, subjects, homeroom });
});

router.put('/:id/permissions', allow('admin'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const st = (await query('SELECT user_id FROM staff WHERE id=? AND tenant_id=?', [req.params.id, tenantId]))[0];
  if (!st) return res.status(404).json({ error: 'Staff not found' });
  const perms = req.body.permissions || {};
  await query('UPDATE users SET permissions=? WHERE id=? AND tenant_id=?', [
    JSON.stringify(perms),
    st.user_id,
    tenantId,
  ]);

  // Sync to unified user_permissions table
  const moduleSyncMap = [
    { key: 'can_manage_fees', module: 'fees' },
    { key: 'can_manage_library', module: 'library' },
    { key: 'can_manage_transport', module: 'transport' },
    { key: 'can_manage_hostel', module: 'hostel' },
    { key: 'can_manage_admissions', module: 'admissions' },
    { key: 'can_manage_certificates', module: 'certificates' },
    { key: 'can_manage_discipline', module: 'discipline' },
  ];

  for (const item of moduleSyncMap) {
    if (perms[item.key] !== undefined) {
      if (perms[item.key]) {
        await query(
          `INSERT INTO user_permissions (user_id, module, action, allowed, denied, school_id)
           VALUES (?, ?, 'write', 1, 0, ?)
           ON DUPLICATE KEY UPDATE allowed = 1, denied = 0`,
          [st.user_id, item.module, tenantId]
        );
        await query(
          `INSERT INTO user_permissions (user_id, module, action, allowed, denied, school_id)
           VALUES (?, ?, 'read', 1, 0, ?)
           ON DUPLICATE KEY UPDATE allowed = 1, denied = 0`,
          [st.user_id, item.module, tenantId]
        );
      } else {
        await query(
          `DELETE FROM user_permissions WHERE user_id = ? AND module = ? AND school_id = ?`,
          [st.user_id, item.module, tenantId]
        );
      }
    }
  }

  res.json({ ok: true, permissions: perms });
});

router.post('/', allow('admin'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const b = req.body || {};
  const hash = await bcrypt.hash(b.password || 'hinok123', 10);

  try {
    const staffId = await withTransaction(async (conn) => {
      const u = await queryWithConn(
        conn,
        'INSERT INTO users (tenant_id, name, email, password_hash, role, phone, permissions) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [tenantId, b.name, b.email, hash, b.role || 'teacher', b.phone || null, JSON.stringify(b.permissions || {})]
      );
      const st = await queryWithConn(
        conn,
        `INSERT INTO staff (tenant_id, user_id, employee_id, department, designation, joining_date, qualification, salary)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [tenantId, u.insertId, b.employee_id, b.department, b.designation, b.joining_date, b.qualification, b.salary || 0]
      );
      return st.insertId;
    });
    res.status(201).json({ id: staffId });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to add staff' });
  }
});

router.put('/:id', allow('admin'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const b = req.body || {};
  await query(
    `UPDATE staff SET department=?, designation=?, qualification=?, salary=?, status=? WHERE id=? AND tenant_id=?`,
    [b.department, b.designation, b.qualification, b.salary, b.status || 'active', req.params.id, tenantId]
  );
  const st = (await query('SELECT user_id FROM staff WHERE id=? AND tenant_id=?', [req.params.id, tenantId]))[0];
  if (st) {
    await query(
      'UPDATE users SET name=COALESCE(?, name), email=COALESCE(?, email), phone=COALESCE(?, phone), role=COALESCE(?, role), permissions=COALESCE(?, permissions) WHERE id=? AND tenant_id=?',
      [b.name || null, b.email || null, b.phone || null, b.role || null, b.permissions ? JSON.stringify(b.permissions) : null, st.user_id, tenantId]
    );
  }
  res.json({ ok: true });
});

export default router;
