import { query, withTransaction, queryWithConn } from '../db.js';
import { allow } from '../middleware/auth.js';
import { validatedRouter } from '../validation.js';

const router = validatedRouter('academics');

router.get('/classes', async (req, res) => {
  const tenantId = req.tenantId || 1;
  const classes = await query('SELECT * FROM classes WHERE tenant_id = ? ORDER BY sort_order', [tenantId]);
  const sections = await query(
    `SELECT sec.*, c.name AS class_name, u.name AS teacher_name
     FROM sections sec
     JOIN classes c ON c.id = sec.class_id
     LEFT JOIN staff st ON st.id = sec.class_teacher_id
     LEFT JOIN users u ON u.id = st.user_id
     WHERE sec.tenant_id = ?
     ORDER BY c.sort_order, sec.name`,
    [tenantId]
  );
  res.json({ classes, sections });
});

router.get('/subjects', async (req, res) => {
  const tenantId = req.tenantId || 1;
  const subjects = await query('SELECT * FROM subjects WHERE tenant_id = ? ORDER BY name', [tenantId]);
  const map = await query(
    `SELECT cs.*, sub.name AS subject_name, sub.code AS subject_code, sub.kind AS subject_kind, c.name AS class_name, c.sort_order, u.name AS teacher_name, st.department, u.email AS teacher_email
     FROM class_subjects cs
     JOIN subjects sub ON sub.id = cs.subject_id
     JOIN classes c ON c.id = cs.class_id
     LEFT JOIN staff st ON st.id = cs.teacher_id
     LEFT JOIN users u ON u.id = st.user_id
     WHERE cs.tenant_id = ?
     ORDER BY c.sort_order, sub.name`,
    [tenantId]
  );
  res.json({ subjects, map });
});

router.get('/class-subjects', async (req, res) => {
  const tenantId = req.tenantId || 1;
  const map = await query(
    `SELECT cs.*, sub.name AS subject_name, sub.code AS subject_code, sub.kind AS subject_kind, c.name AS class_name, c.sort_order, u.name AS teacher_name, st.department, u.email AS teacher_email
     FROM class_subjects cs
     JOIN subjects sub ON sub.id = cs.subject_id
     JOIN classes c ON c.id = cs.class_id
     LEFT JOIN staff st ON st.id = cs.teacher_id
     LEFT JOIN users u ON u.id = st.user_id
     WHERE cs.tenant_id = ?
     ORDER BY c.sort_order, sub.name`,
    [tenantId]
  );
  res.json(map);
});

router.get('/allotments', async (req, res) => {
  const tenantId = req.tenantId || 1;
  const map = await query(
    `SELECT cs.*, sub.name AS subject_name, sub.code AS subject_code, sub.kind AS subject_kind, c.name AS class_name, c.sort_order, u.name AS teacher_name, st.department, u.email AS teacher_email
     FROM class_subjects cs
     JOIN subjects sub ON sub.id = cs.subject_id
     JOIN classes c ON c.id = cs.class_id
     LEFT JOIN staff st ON st.id = cs.teacher_id
     LEFT JOIN users u ON u.id = st.user_id
     WHERE cs.tenant_id = ?
     ORDER BY c.sort_order, sub.name`,
    [tenantId]
  );
  res.json(map);
});

const handleGetAllotment = async (req, res) => {
  const tenantId = req.tenantId || 1;
  const rows = await query(
    `SELECT cs.*, sub.name AS subject_name, sub.code AS subject_code, sub.kind AS subject_kind,
            c.name AS class_name, c.sort_order, u.name AS teacher_name, st.department, u.email AS teacher_email
     FROM class_subjects cs
     JOIN subjects sub ON sub.id = cs.subject_id
     JOIN classes c ON c.id = cs.class_id
     LEFT JOIN staff st ON st.id = cs.teacher_id
     LEFT JOIN users u ON u.id = st.user_id
     WHERE cs.id = ? AND cs.tenant_id = ?`,
    [req.params.id, tenantId]
  );
  if (!rows[0]) return res.status(404).json({ error: 'Allotment not found' });
  res.json(rows[0]);
};

router.get('/allotments/:id', handleGetAllotment);
router.get('/class-subjects/:id', handleGetAllotment);

router.put('/sections/:id', allow('admin'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const b = req.body || {};
  await query('UPDATE sections SET name=?, capacity=?, class_teacher_id=? WHERE id=? AND tenant_id=?', [
    b.name, b.capacity, b.class_teacher_id || null, req.params.id, tenantId,
  ]);
  res.json({ ok: true });
});

router.put('/subjects/:id', allow('admin'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const b = req.body || {};
  await query('UPDATE subjects SET name=?, code=?, kind=? WHERE id=? AND tenant_id=?', [b.name, b.code, b.kind, req.params.id, tenantId]);
  res.json({ ok: true });
});

const handleUpdateAllotment = async (req, res) => {
  const tenantId = req.tenantId || 1;
  const b = req.body || {};
  const current = (await query('SELECT * FROM class_subjects WHERE id = ? AND tenant_id = ?', [req.params.id, tenantId]))[0];
  if (!current) return res.status(404).json({ error: 'Allotment not found' });

  const classId = b.class_id !== undefined ? (b.class_id ? Number(b.class_id) : current.class_id) : current.class_id;
  const subjectId = b.subject_id !== undefined ? (b.subject_id ? Number(b.subject_id) : current.subject_id) : current.subject_id;
  const teacherId = b.teacher_id !== undefined ? (b.teacher_id ? Number(b.teacher_id) : null) : current.teacher_id;

  await query('UPDATE class_subjects SET class_id=?, subject_id=?, teacher_id=? WHERE id=? AND tenant_id=?', [
    classId, subjectId, teacherId, req.params.id, tenantId,
  ]);
  res.json({ ok: true });
};

router.put('/allotments/:id', allow('admin'), handleUpdateAllotment);
router.put('/class-subjects/:id', allow('admin'), handleUpdateAllotment);

const handleDeleteAllotment = async (req, res) => {
  const tenantId = req.tenantId || 1;
  await query('DELETE FROM class_subjects WHERE id = ? AND tenant_id = ?', [req.params.id, tenantId]);
  res.json({ ok: true });
};

router.delete('/allotments/:id', allow('admin'), handleDeleteAllotment);
router.delete('/class-subjects/:id', allow('admin'), handleDeleteAllotment);

router.post('/classes', allow('admin'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const { name, grade_level, sort_order } = req.body || {};
  if (!name) return res.status(400).json({ error: 'Class name is required' });
  const gl = Number(grade_level) || 1;
  const so = Number(sort_order) || gl;
  const r = await query('INSERT INTO classes (tenant_id, name, grade_level, sort_order) VALUES (?, ?, ?, ?)', [
    tenantId, name, gl, so,
  ]);
  res.status(201).json({ id: r.insertId, name });
});

router.post('/sections', allow('admin'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const { class_id, name, capacity, class_teacher_id } = req.body || {};
  if (!class_id || !name) return res.status(400).json({ error: 'Class and section name are required' });
  const r = await query(
    'INSERT INTO sections (tenant_id, class_id, name, capacity, class_teacher_id) VALUES (?, ?, ?, ?, ?)',
    [tenantId, class_id, name, Number(capacity) || 40, class_teacher_id || null]
  );
  res.status(201).json({ id: r.insertId });
});

router.post('/subjects', allow('admin'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const { name, code, kind } = req.body || {};
  const cleanCode = code && code.trim() ? code.trim() : (name || 'SUB').replace(/[^a-zA-Z0-9]/g, '').slice(0, 4).toUpperCase();
  const r = await query('INSERT INTO subjects (tenant_id, name, code, kind) VALUES (?, ?, ?, ?)', [
    tenantId,
    name,
    cleanCode,
    kind || 'core',
  ]);
  res.status(201).json({ id: r.insertId, name, code: cleanCode, kind: kind || 'core' });
});

const handleCreateAllotment = async (req, res) => {
  const tenantId = req.tenantId || 1;
  const { class_id, subject_id, teacher_id } = req.body || {};
  const r = await query(
    'INSERT INTO class_subjects (tenant_id, class_id, subject_id, teacher_id) VALUES (?, ?, ?, ?)',
    [tenantId, class_id, subject_id, teacher_id || null]
  );
  res.status(201).json({ id: r.insertId });
};

router.post('/allotments', allow('admin'), handleCreateAllotment);
router.post('/class-subjects', allow('admin'), handleCreateAllotment);


router.get('/academic-years', async (req, res) => {
  const tenantId = req.tenantId || 1;
  const years = await query(
    'SELECT * FROM academic_years WHERE tenant_id = ? ORDER BY start_date DESC',
    [tenantId]
  );
  res.json(years);
});

router.post('/academic-years', allow('admin'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const { name, start_date, end_date, is_current } = req.body || {};
  if (!name || !start_date || !end_date) {
    return res.status(400).json({ error: 'Name, start date, and end date are required' });
  }

  const r = await query(
    'INSERT INTO academic_years (tenant_id, name, start_date, end_date, is_current) VALUES (?, ?, ?, ?, ?)',
    [tenantId, name, start_date, end_date, is_current ? 1 : 0]
  );

  if (is_current) {
    await query('UPDATE academic_years SET is_current = 0 WHERE tenant_id = ? AND id != ?', [tenantId, r.insertId]);
    await query('UPDATE school_settings SET academic_year_id = ? WHERE tenant_id = ?', [r.insertId, tenantId]);
  }

  res.status(201).json({ id: r.insertId, name });
});

router.put('/academic-years/:id/set-current', allow('admin'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const yearId = Number(req.params.id);

  await query('UPDATE academic_years SET is_current = 0 WHERE tenant_id = ?', [tenantId]);
  await query('UPDATE academic_years SET is_current = 1 WHERE tenant_id = ? AND id = ?', [tenantId, yearId]);
  await query('UPDATE school_settings SET academic_year_id = ? WHERE tenant_id = ?', [yearId, tenantId]);

  res.json({ ok: true, active_year_id: yearId });
});

router.get('/promotions/candidates', allow('admin', 'teacher'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const { class_id, section_id } = req.query;
  if (!class_id) {
    return res.status(400).json({ error: 'class_id query parameter is required' });
  }

  const params = [tenantId, class_id];
  let sectionFilter = '';
  if (section_id) {
    sectionFilter = 'AND s.section_id = ?';
    params.push(section_id);
  }

  const students = await query(
    `SELECT s.id, s.admission_no, s.roll_no, s.class_id, s.section_id, s.status,
            u.name, u.email,
            c.name AS class_name, sec.name AS section_name
     FROM students s
     JOIN users u ON u.id = s.user_id
     JOIN classes c ON c.id = s.class_id
     LEFT JOIN sections sec ON sec.id = s.section_id
     WHERE s.tenant_id = ? AND s.class_id = ? ${sectionFilter} AND s.status = 'active'
     ORDER BY s.roll_no ASC, u.name ASC`,
    params
  );

  const studentIds = students.map((st) => st.id);
  let attendanceMap = {};
  let marksMap = {};

  if (studentIds.length > 0) {
    const attRows = await query(
      `SELECT student_id,
              COUNT(*) AS total_days,
              SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) AS present_days
       FROM attendance
       WHERE tenant_id = ? AND student_id IN (${studentIds.join(',')})
       GROUP BY student_id`,
      [tenantId]
    );
    attRows.forEach((r) => {
      const pct = r.total_days > 0 ? Math.round((r.present_days / r.total_days) * 100) : 100;
      attendanceMap[r.student_id] = pct;
    });

    const markRows = await query(
      `SELECT student_id,
              AVG((marks_obtained / NULLIF(max_marks, 0)) * 100) AS avg_score
       FROM marks
       WHERE tenant_id = ? AND student_id IN (${studentIds.join(',')})
       GROUP BY student_id`,
      [tenantId]
    );
    markRows.forEach((r) => {
      marksMap[r.student_id] = r.avg_score != null ? Math.round(Number(r.avg_score)) : null;
    });
  }

  const results = students.map((st) => ({
    ...st,
    attendance_pct: attendanceMap[st.id] ?? null,
    avg_marks_pct: marksMap[st.id] ?? null,
  }));

  res.json(results);
});

router.post('/promotions/execute', allow('admin'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const {
    from_academic_year_id,
    to_academic_year_id,
    from_class_id,
    from_section_id,
    to_class_id,
    to_section_id,
    candidates,
  } = req.body || {};

  if (!Array.isArray(candidates) || candidates.length === 0) {
    return res.status(400).json({ error: 'At least one candidate is required for promotion' });
  }

  let processed = 0;

  await withTransaction(async (conn) => {
    for (const c of candidates) {
      const studentId = Number(c.student_id);
      const action = c.action || 'promoted';
      const targetClass = action === 'promoted' ? (c.to_class_id || to_class_id) : action === 'detained' ? from_class_id : null;
      const targetSection = action === 'promoted' ? (c.to_section_id || to_section_id) : action === 'detained' ? (c.to_section_id || from_section_id) : null;
      const targetRoll = c.new_roll_no || null;
      const newStatus = action === 'graduated' ? 'alumni' : action === 'transferred' ? 'transferred' : 'active';

      await queryWithConn(
        conn,
        `INSERT INTO student_promotions
         (tenant_id, student_id, from_academic_year_id, to_academic_year_id, from_class_id, from_section_id,
          to_class_id, to_section_id, previous_roll_no, new_roll_no, action, promoted_by, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          tenantId,
          studentId,
          from_academic_year_id || null,
          to_academic_year_id || null,
          from_class_id || null,
          from_section_id || null,
          targetClass,
          targetSection,
          c.previous_roll_no || null,
          targetRoll,
          action,
          req.user.id,
          c.notes || `Batch session rollover: ${action}`,
        ]
      );

      if (action === 'graduated') {
        await queryWithConn(
          conn,
          'UPDATE students SET status = ? WHERE id = ? AND tenant_id = ?',
          ['alumni', studentId, tenantId]
        );
      } else if (action === 'transferred') {
        await queryWithConn(
          conn,
          'UPDATE students SET status = ? WHERE id = ? AND tenant_id = ?',
          ['transferred', studentId, tenantId]
        );
      } else {
        await queryWithConn(
          conn,
          'UPDATE students SET class_id = ?, section_id = ?, roll_no = ?, status = ? WHERE id = ? AND tenant_id = ?',
          [targetClass, targetSection, targetRoll, newStatus, studentId, tenantId]
        );
      }

      processed++;
    }
  });

  res.json({
    ok: true,
    processed,
    message: `Successfully processed ${processed} student promotion(s).`,
  });
});

router.get('/promotions/history', allow('admin', 'teacher'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const history = await query(
    `SELECT sp.*, u.name AS student_name, s.admission_no,
            fc.name AS from_class_name, tc.name AS to_class_name,
            fsec.name AS from_section_name, tsec.name AS to_section_name,
            ay_from.name AS from_year_name, ay_to.name AS to_year_name
     FROM student_promotions sp
     JOIN students s ON s.id = sp.student_id
     JOIN users u ON u.id = s.user_id
     LEFT JOIN classes fc ON fc.id = sp.from_class_id
     LEFT JOIN classes tc ON tc.id = sp.to_class_id
     LEFT JOIN sections fsec ON fsec.id = sp.from_section_id
     LEFT JOIN sections tsec ON tsec.id = sp.to_section_id
     LEFT JOIN academic_years ay_from ON ay_from.id = sp.from_academic_year_id
     LEFT JOIN academic_years ay_to ON ay_to.id = sp.to_academic_year_id
     WHERE sp.tenant_id = ?
     ORDER BY sp.promoted_at DESC
     LIMIT 100`,
    [tenantId]
  );
  res.json(history);
});

export default router;

