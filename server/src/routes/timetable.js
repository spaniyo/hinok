import { query } from '../db.js';
import { allow } from '../middleware/auth.js';
import { validatedRouter } from '../validation.js';

const router = validatedRouter('timetable');

router.get('/periods', async (req, res) => {
  const tenantId = req.tenantId || 1;
  res.json(await query('SELECT * FROM periods WHERE tenant_id = ? ORDER BY sort_order', [tenantId]));
});

router.get('/', async (req, res) => {
  const tenantId = req.tenantId || 1;
  const { class_id, section_id, teacher_id } = req.query;
  const clauses = ['t.tenant_id = ?'];
  const params = [tenantId];

  if (class_id) {
    clauses.push('t.class_id = ?');
    params.push(class_id);
  }
  if (section_id) {
    clauses.push('t.section_id = ?');
    params.push(section_id);
  }
  if (teacher_id) {
    clauses.push('t.teacher_id = ?');
    params.push(teacher_id);
  }
  if (req.user.role === 'teacher') {
    const st = await query('SELECT id FROM staff WHERE user_id = ? AND tenant_id = ?', [req.user.id, tenantId]);
    if (st[0] && !teacher_id && !class_id) {
      clauses.push('t.teacher_id = ?');
      params.push(st[0].id);
    }
  } else if (req.user.role === 'student' && !class_id) {
    const st = await query('SELECT class_id, section_id FROM students WHERE user_id = ? AND tenant_id = ?', [req.user.id, tenantId]);
    if (st[0]?.class_id) {
      clauses.push('t.class_id = ?');
      params.push(st[0].class_id);
      if (st[0].section_id && !section_id) {
        clauses.push('(t.section_id = ? OR t.section_id IS NULL)');
        params.push(st[0].section_id);
      }
    }
  } else if (req.user.role === 'parent' && !class_id) {
    const st = await query(
      `SELECT s.class_id, s.section_id FROM guardians g JOIN students s ON s.id = g.student_id WHERE g.user_id = ? AND s.tenant_id = ? LIMIT 1`,
      [req.user.id, tenantId]
    );
    if (st[0]?.class_id) {
      clauses.push('t.class_id = ?');
      params.push(st[0].class_id);
      if (st[0].section_id && !section_id) {
        clauses.push('(t.section_id = ? OR t.section_id IS NULL)');
        params.push(st[0].section_id);
      }
    }
  }
  const rows = await query(
    `SELECT t.*, p.name AS period_name, p.start_time, p.end_time, p.sort_order,
            sub.name AS subject_name, u.name AS teacher_name, c.name AS class_name, sec.name AS section_name
     FROM timetable t
     JOIN periods p ON p.id = t.period_id
     LEFT JOIN subjects sub ON sub.id = t.subject_id
     LEFT JOIN staff st ON st.id = t.teacher_id
     LEFT JOIN users u ON u.id = st.user_id
     JOIN classes c ON c.id = t.class_id
     JOIN sections sec ON sec.id = t.section_id
     WHERE ${clauses.join(' AND ')}
     ORDER BY t.day_of_week, p.sort_order`,
    params
  );
  res.json(rows);
});


router.get('/substitutions/workbench', allow('admin', 'teacher'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const targetDate = req.query.date || new Date().toISOString().slice(0, 10);

  const dt = new Date(targetDate + 'T00:00:00Z');
  let dayOfWeek = dt.getUTCDay();
  if (dayOfWeek === 0) dayOfWeek = 7;

  // 1. Find all absent/on-leave staff for this date
  const leaveStaff = await query(
    `SELECT DISTINCT st.id, st.department, u.name, 'Approved Leave' AS reason
     FROM leaves l
     JOIN users u ON u.id = l.user_id
     JOIN staff st ON st.user_id = u.id
     WHERE l.tenant_id = ?
       AND l.status = 'approved'
       AND ? BETWEEN l.from_date AND l.to_date`,
    [tenantId, targetDate]
  );

  const attendAbsentStaff = await query(
    `SELECT DISTINCT st.id, st.department, u.name, 'Marked Absent' AS reason
     FROM staff_attendance sa
     JOIN staff st ON st.id = sa.staff_id
     JOIN users u ON u.id = st.user_id
     WHERE sa.tenant_id = ?
       AND sa.attend_date = ?
       AND sa.status = 'absent'`,
    [tenantId, targetDate]
  );

  const absentMap = new Map();
  for (const s of [...leaveStaff, ...attendAbsentStaff]) {
    if (!absentMap.has(s.id)) {
      absentMap.set(s.id, s);
    }
  }
  const absentStaffList = Array.from(absentMap.values());
  const absentStaffIds = absentStaffList.map((s) => s.id);

  // 2. All teachers in school
  const allTeachers = await query(
    `SELECT st.id, st.department, u.name, u.email
     FROM staff st
     JOIN users u ON u.id = st.user_id
     WHERE st.tenant_id = ? AND u.role IN ('teacher', 'admin')
     ORDER BY u.name`,
    [tenantId]
  );

  // 3. Existing substitutions for this date
  const existingSubs = await query(
    `SELECT ts.*,
            p.name AS period_name, p.start_time, p.end_time,
            c.name AS class_name, sec.name AS section_name,
            sub.name AS subject_name,
            orig_u.name AS original_teacher_name,
            sub_u.name AS substitute_teacher_name
     FROM teacher_substitutions ts
     JOIN periods p ON p.id = ts.period_id
     JOIN classes c ON c.id = ts.class_id
     JOIN sections sec ON sec.id = ts.section_id
     JOIN subjects sub ON sub.id = ts.subject_id
     JOIN staff orig_st ON orig_st.id = ts.original_teacher_id
     JOIN users orig_u ON orig_u.id = orig_st.user_id
     JOIN staff sub_st ON sub_st.id = ts.substitute_teacher_id
     JOIN users sub_u ON sub_u.id = sub_st.user_id
     WHERE ts.tenant_id = ? AND ts.date = ?
     ORDER BY p.sort_order`,
    [tenantId, targetDate]
  );

  // 4. Affected timetable slots for absent staff on this day
  let affectedSlots = [];
  if (absentStaffIds.length > 0) {
    affectedSlots = await query(
      `SELECT t.*, p.name AS period_name, p.start_time, p.end_time, p.sort_order,
              sub.name AS subject_name, c.name AS class_name, sec.name AS section_name,
              u.name AS teacher_name, st.department
       FROM timetable t
       JOIN periods p ON p.id = t.period_id
       LEFT JOIN subjects sub ON sub.id = t.subject_id
       JOIN classes c ON c.id = t.class_id
       JOIN sections sec ON sec.id = t.section_id
       JOIN staff st ON st.id = t.teacher_id
       JOIN users u ON u.id = st.user_id
       WHERE t.tenant_id = ?
         AND t.day_of_week = ?
         AND t.teacher_id IN (${absentStaffIds.join(',')})
       ORDER BY p.sort_order`,
      [tenantId, dayOfWeek]
    );
  }

  // 5. Calculate busy teachers for dayOfWeek
  const busySlotsToday = await query(
    'SELECT teacher_id, period_id FROM timetable WHERE tenant_id = ? AND day_of_week = ?',
    [tenantId, dayOfWeek]
  );
  const busyMap = new Set(busySlotsToday.map((b) => `${b.teacher_id}_${b.period_id}`));
  const subAssignedMap = new Set(existingSubs.map((s) => `${s.substitute_teacher_id}_${s.period_id}`));

  const enrichedSlots = affectedSlots.map((slot) => {
    const existing = existingSubs.find(
      (s) => s.period_id === slot.period_id && s.original_teacher_id === slot.teacher_id
    );

    const freeTeachers = allTeachers
      .filter((t) => {
        if (absentMap.has(t.id)) return false;
        if (t.id === slot.teacher_id) return false;
        if (busyMap.has(`${t.id}_${slot.period_id}`)) return false;
        if (subAssignedMap.has(`${t.id}_${slot.period_id}`)) return false;
        return true;
      })
      .map((t) => ({
        ...t,
        is_same_department: Boolean(
          t.department && slot.department && t.department.toLowerCase() === slot.department.toLowerCase()
        ),
      }))
      .sort((a, b) => (b.is_same_department ? 1 : 0) - (a.is_same_department ? 1 : 0));

    return {
      ...slot,
      existing_substitution: existing || null,
      free_teachers: freeTeachers,
    };
  });

  res.json({
    date: targetDate,
    day_of_week: dayOfWeek,
    absent_staff: absentStaffList,
    affected_slots: enrichedSlots,
    all_teachers: allTeachers,
    active_substitutions: existingSubs,
  });
});

router.get('/substitutions/my', allow('admin', 'teacher'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const st = (await query('SELECT id FROM staff WHERE user_id = ? AND tenant_id = ?', [req.user.id, tenantId]))[0];
  if (!st && req.user.role !== 'admin') return res.json([]);

  const staffId = st ? st.id : null;
  const params = [tenantId];
  let filter = '';
  if (staffId) {
    filter = 'AND ts.substitute_teacher_id = ?';
    params.push(staffId);
  }

  const rows = await query(
    `SELECT ts.*,
            p.name AS period_name, p.start_time, p.end_time,
            c.name AS class_name, sec.name AS section_name,
            sub.name AS subject_name,
            orig_u.name AS original_teacher_name
     FROM teacher_substitutions ts
     JOIN periods p ON p.id = ts.period_id
     JOIN classes c ON c.id = ts.class_id
     JOIN sections sec ON sec.id = ts.section_id
     JOIN subjects sub ON sub.id = ts.subject_id
     JOIN staff orig_st ON orig_st.id = ts.original_teacher_id
     JOIN users orig_u ON orig_u.id = orig_st.user_id
     WHERE ts.tenant_id = ? ${filter}
     ORDER BY ts.date DESC, p.sort_order`,
    params
  );
  res.json(rows);
});

router.post('/substitutions', allow('admin', 'teacher'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const { date, period_id, original_teacher_id, substitute_teacher_id, class_id, section_id, subject_id, notes } =
    req.body || {};

  if (!date || !period_id || !original_teacher_id || !substitute_teacher_id || !class_id || !section_id) {
    return res.status(400).json({ error: 'Missing required substitution parameters' });
  }

  if (Number(original_teacher_id) === Number(substitute_teacher_id)) {
    return res.status(400).json({ error: 'Substitute teacher must be different from the absent teacher' });
  }

  // Check if substitution already exists for this slot on this date
  const existing = await query(
    `SELECT id FROM teacher_substitutions
     WHERE tenant_id = ? AND date = ? AND period_id = ? AND original_teacher_id = ?`,
    [tenantId, date, period_id, original_teacher_id]
  );

  if (existing.length > 0) {
    await query(
      `UPDATE teacher_substitutions
       SET substitute_teacher_id = ?, class_id = ?, section_id = ?, subject_id = ?, notes = ?, assigned_by = ?
       WHERE id = ? AND tenant_id = ?`,
      [substitute_teacher_id, class_id, section_id, subject_id || null, notes || null, req.user.id, existing[0].id, tenantId]
    );
    return res.json({ ok: true, id: existing[0].id, updated: true });
  }

  const r = await query(
    `INSERT INTO teacher_substitutions
     (tenant_id, date, period_id, original_teacher_id, substitute_teacher_id, class_id, section_id, subject_id, assigned_by, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      tenantId,
      date,
      period_id,
      original_teacher_id,
      substitute_teacher_id,
      class_id,
      section_id,
      subject_id || null,
      req.user.id,
      notes || null,
    ]
  );

  res.status(201).json({ ok: true, id: r.insertId });
});

router.delete('/substitutions/:id', allow('admin'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  await query('DELETE FROM teacher_substitutions WHERE id = ? AND tenant_id = ?', [req.params.id, tenantId]);
  res.json({ ok: true });
});

router.delete('/:id', allow('admin'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  await query('DELETE FROM timetable WHERE id = ? AND tenant_id = ?', [req.params.id, tenantId]);
  res.json({ ok: true });
});

router.get('/:id', async (req, res) => {
  const tenantId = req.tenantId || 1;
  const rows = await query(
    `SELECT t.*, p.name AS period_name, sub.name AS subject_name, u.name AS teacher_name
     FROM timetable t
     JOIN periods p ON p.id = t.period_id
     LEFT JOIN subjects sub ON sub.id = t.subject_id
     LEFT JOIN staff st ON st.id = t.teacher_id
     LEFT JOIN users u ON u.id = st.user_id
     WHERE t.id = ? AND t.tenant_id = ?`,
    [req.params.id, tenantId]
  );
  if (!rows[0]) return res.status(404).json({ error: 'Slot not found' });
  res.json(rows[0]);
});

router.put('/:id', allow('admin'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const b = req.body || {};
  const current = (await query('SELECT * FROM timetable WHERE id = ? AND tenant_id = ?', [req.params.id, tenantId]))[0];
  if (!current) return res.status(404).json({ error: 'Timetable slot not found' });

  const class_id = b.class_id ?? current.class_id;
  const section_id = b.section_id ?? current.section_id;
  const day_of_week = b.day_of_week ?? current.day_of_week;
  const period_id = b.period_id ?? current.period_id;
  const subject_id = b.subject_id !== undefined ? (b.subject_id ? b.subject_id : null) : current.subject_id;
  const teacher_id = b.teacher_id !== undefined ? (b.teacher_id ? b.teacher_id : null) : current.teacher_id;
  const room = b.room ?? current.room;
  const force = Boolean(b.force || b.override_conflict);

  if (teacher_id && day_of_week && period_id && !force) {
    const conflict = await query(
      `SELECT t.id, c.name AS class_name, s.name AS section_name, sub.name AS subject_name
       FROM timetable t
       JOIN classes c ON t.class_id = c.id
       JOIN sections s ON t.section_id = s.id
       LEFT JOIN subjects sub ON t.subject_id = sub.id
       WHERE t.teacher_id = ? AND t.day_of_week = ? AND t.period_id = ? AND t.tenant_id = ?
         AND t.id != ?`,
      [teacher_id, day_of_week, period_id, tenantId, req.params.id]
    );
    if (conflict.length > 0) {
      return res.status(409).json({
        conflict: true,
        conflicting_slot: conflict[0],
        error: `Teacher Conflict: This educator is already booked for Grade ${conflict[0].class_name}-${conflict[0].section_name} (${conflict[0].subject_name || 'Class'}) during this period.`,
      });
    }
  }

  await query(
    `UPDATE timetable SET class_id=?, section_id=?, day_of_week=?, period_id=?, subject_id=?, teacher_id=?, room=? WHERE id=? AND tenant_id=?`,
    [class_id, section_id, day_of_week, period_id, subject_id, teacher_id, room, req.params.id, tenantId]
  );
  res.json({ ok: true });
});

router.post('/generate', allow('admin'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  try {
    const { class_id, section_id } = req.body || {};
    if (!class_id || !section_id) {
      return res.status(400).json({ error: 'class_id and section_id required' });
    }
    let periods = await query('SELECT id FROM periods WHERE tenant_id = ? AND name LIKE "Period%" ORDER BY sort_order', [tenantId]);
    if (!periods.length) {
      periods = await query('SELECT id FROM periods WHERE tenant_id = ? ORDER BY sort_order', [tenantId]);
    }
    const subjects = await query('SELECT id FROM subjects WHERE tenant_id = ? ORDER BY id LIMIT 8', [tenantId]);
    const staff = await query('SELECT id FROM staff WHERE tenant_id = ? LIMIT 8', [tenantId]);

    if (!periods.length || !subjects.length) {
      return res.status(400).json({ error: 'Missing periods or subjects in curriculum' });
    }

    // Remove existing slots for clean generation
    await query('DELETE FROM timetable WHERE class_id = ? AND section_id = ? AND tenant_id = ?', [class_id, section_id, tenantId]);

    let subIdx = 0;
    for (let day = 1; day <= 5; day++) {
      for (let p of periods) {
        const sub = subjects[subIdx % subjects.length];
        const teacher = staff.length ? staff[subIdx % staff.length] : null;
        const roomNo = `Room ${100 + (subIdx % 8) + 1}`;
        await query(
          'INSERT INTO timetable (tenant_id, class_id, section_id, day_of_week, period_id, subject_id, teacher_id, room) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
          [tenantId, class_id, section_id, day, p.id, sub.id, teacher ? teacher.id : null, roomNo]
        );
        subIdx++;
      }
    }

    res.json({ ok: true, message: 'Timetable generated successfully' });
  } catch (err) {
    console.error('Timetable generation error:', err);
    res.status(500).json({ error: err.message || 'Failed to generate timetable' });
  }
});

router.post('/', allow('admin'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const b = req.body || {};
  if (b.teacher_id && b.day_of_week && b.period_id) {
    const conflict = await query(
      `SELECT t.id, c.name AS class_name, s.name AS section_name, sub.name AS subject_name
       FROM timetable t
       JOIN classes c ON t.class_id = c.id
       JOIN sections s ON t.section_id = s.id
       LEFT JOIN subjects sub ON t.subject_id = sub.id
       WHERE t.teacher_id = ? AND t.day_of_week = ? AND t.period_id = ? AND t.tenant_id = ?`,
      [b.teacher_id, b.day_of_week, b.period_id, tenantId]
    );
    if (conflict.length > 0) {
      return res.status(409).json({
        error: `Teacher Conflict: This educator is already booked for Grade ${conflict[0].class_name}-${conflict[0].section_name} (${conflict[0].subject_name || 'Class'}) during this period.`,
      });
    }
  }

  const r = await query(
    `INSERT INTO timetable (tenant_id, class_id, section_id, day_of_week, period_id, subject_id, teacher_id, room)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [tenantId, b.class_id, b.section_id, b.day_of_week, b.period_id, b.subject_id || null, b.teacher_id || null, b.room]
  );
  res.status(201).json({ id: r.insertId });
});

export default router;
