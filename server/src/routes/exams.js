import { query } from '../db.js';
import { allow, studentScope } from '../middleware/auth.js';
import { validatedRouter } from '../validation.js';

const router = validatedRouter('exams');

router.get('/', async (req, res) => {
  const tenantId = req.tenantId || 1;
  res.json(await query('SELECT * FROM exams WHERE tenant_id = ? ORDER BY start_date DESC', [tenantId]));
});

router.get('/:id', async (req, res) => {
  const tenantId = req.tenantId || 1;
  const exam = (await query('SELECT * FROM exams WHERE id = ? AND tenant_id = ?', [req.params.id, tenantId]))[0];
  if (!exam) return res.status(404).json({ error: 'Exam not found' });
  const schedule = await query(
    `SELECT es.*, c.name AS class_name, sub.name AS subject_name
     FROM exam_schedules es
     JOIN classes c ON c.id = es.class_id
     JOIN subjects sub ON sub.id = es.subject_id
     WHERE es.exam_id = ? AND es.tenant_id = ? ORDER BY es.exam_date, sub.name`,
    [req.params.id, tenantId]
  );
  res.json({ ...exam, schedule });
});

router.put('/:id', allow('admin', 'teacher'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const b = req.body || {};
  await query(
    'UPDATE exams SET name=?, term=?, start_date=?, end_date=?, status=? WHERE id=? AND tenant_id=?',
    [b.name, b.term, b.start_date, b.end_date, b.status, req.params.id, tenantId]
  );
  res.json({ ok: true });
});

router.post('/', allow('admin', 'teacher'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const b = req.body || {};
  const r = await query(
    `INSERT INTO exams (tenant_id, name, term, academic_year_id, start_date, end_date, status) VALUES (?, ?, ?, 1, ?, ?, ?)`,
    [tenantId, b.name, b.term, b.start_date, b.end_date, b.status || 'scheduled']
  );
  res.status(201).json({ id: r.insertId });
});

router.get('/:id/marks', async (req, res) => {
  const tenantId = req.tenantId || 1;
  const scope = await studentScope(req.user);
  const extra = Array.isArray(scope)
    ? `AND m.student_id IN (${scope.join(',') || 0})`
    : scope
      ? `AND m.student_id = ${Number(scope)}`
      : '';
  const rows = await query(
    `SELECT m.*, u.name, s.admission_no, s.roll_no, c.name AS class_name, sec.name AS section_name, sub.name AS subject_name
     FROM marks m
     JOIN students s ON s.id = m.student_id
     JOIN users u ON u.id = s.user_id
     JOIN subjects sub ON sub.id = m.subject_id
     LEFT JOIN classes c ON c.id = s.class_id
     LEFT JOIN sections sec ON sec.id = s.section_id
     WHERE m.exam_id = ? AND m.tenant_id = ? ${extra}
     ORDER BY c.sort_order, s.roll_no, sub.name`,
    [req.params.id, tenantId]
  );
  res.json(rows);
});

router.post('/:id/marks', allow('admin', 'teacher'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const { entries } = req.body || {};
  if (!Array.isArray(entries)) return res.status(400).json({ error: 'entries required' });
  for (const e of entries) {
    const pct = (Number(e.marks_obtained) / Number(e.max_marks || 80)) * 100;
    const g = pct >= 90 ? 'A1' : pct >= 80 ? 'A2' : pct >= 70 ? 'B1' : pct >= 60 ? 'B2' : pct >= 50 ? 'C1' : pct >= 40 ? 'C2' : 'D';
    await query(
      `INSERT INTO marks (tenant_id, exam_id, student_id, subject_id, marks_obtained, max_marks, grade, remarks)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE marks_obtained=VALUES(marks_obtained), max_marks=VALUES(max_marks), grade=VALUES(grade), remarks=VALUES(remarks)`,
      [tenantId, req.params.id, e.student_id, e.subject_id, e.marks_obtained, e.max_marks || 80, g, e.remarks || null]
    );
  }
  res.json({ ok: true });
});


router.get('/:id/admit-card', async (req, res) => {
  const tenantId = req.tenantId || 1;
  const examId = req.params.id;
  const studentId = req.query.student_id;

  if (!studentId) {
    return res.status(400).json({ error: 'student_id query parameter is required' });
  }

  const scope = await studentScope(req.user);
  if (scope !== null) {
    const allowed = Array.isArray(scope) ? scope.map(Number) : [Number(scope)];
    if (!allowed.includes(Number(studentId))) {
      return res.status(403).json({ error: 'Access denied: You are not authorized to view this admit card' });
    }
  }

  // 1. Fetch exam info
  const exam = (
    await query(
      `SELECT e.*, ay.name AS year_name
       FROM exams e
       LEFT JOIN academic_years ay ON ay.id = e.academic_year_id
       WHERE e.id = ? AND e.tenant_id = ?`,
      [examId, tenantId]
    )
  )[0];

  if (!exam) return res.status(404).json({ error: 'Exam not found' });

  // 2. Fetch student info
  const student = (
    await query(
      `SELECT s.*, u.name, u.email, c.name AS class_name, sec.name AS section_name
       FROM students s
       JOIN users u ON u.id = s.user_id
       LEFT JOIN classes c ON c.id = s.class_id
       LEFT JOIN sections sec ON sec.id = s.section_id
       WHERE s.id = ? AND s.tenant_id = ?`,
      [studentId, tenantId]
    )
  )[0];

  if (!student) return res.status(404).json({ error: 'Student not found' });

  // 3. Fetch exam papers schedule for this student's class
  const papers = await query(
    `SELECT es.*, sub.name AS subject_name, sub.code AS subject_code
     FROM exam_schedules es
     JOIN subjects sub ON sub.id = es.subject_id
     WHERE es.exam_id = ? AND es.class_id = ? AND es.tenant_id = ?
     ORDER BY es.exam_date, es.start_time`,
    [examId, student.class_id, tenantId]
  );

  // 4. Fetch school settings
  const school = (
    await query('SELECT * FROM school_settings WHERE tenant_id = ? LIMIT 1', [tenantId])
  )[0] || {
    name: 'Hinok International Academy',
    affiliation: 'CBSE Affiliation No: 830491',
    address: 'Survey 42, Varthur Main Road',
    city: 'Bengaluru, Karnataka - 560087',
    principal: 'Dr. Evelyn Reed, M.Ed.',
  };

  res.json({
    exam: {
      id: exam.id,
      name: exam.name,
      term: exam.term,
      start_date: exam.start_date,
      end_date: exam.end_date,
      academic_year: exam.year_name || '2026-27',
    },
    school,
    student: {
      id: student.id,
      name: student.name,
      admission_no: student.admission_no,
      roll_no: student.roll_no || '—',
      class_name: student.class_name,
      section_name: student.section_name,
      dob: student.dob,
      gender: student.gender,
      father_name: student.father_name,
    },
    papers,
    rules: [
      'Candidates must carry this official Admit Card and Institutional Photo ID into the examination hall.',
      'Report to the designated examination hall at least 15 minutes prior to the commencement of the paper.',
      'Strictly no electronic equipment, smartwatches, or mobile phones are permitted in the examination venue.',
      'No candidate will be allowed to leave the examination room before half the scheduled duration has elapsed.',
      'Maintain strict silence and institutional decorum throughout the assessment period.',
    ],
  });
});

router.get('/:id/report-card', async (req, res) => {
  const tenantId = req.tenantId || 1;
  const examId = req.params.id;
  const studentId = req.query.student_id;

  if (!studentId) {
    return res.status(400).json({ error: 'student_id query parameter is required' });
  }

  const scope = await studentScope(req.user);
  if (scope !== null) {
    const allowed = Array.isArray(scope) ? scope.map(Number) : [Number(scope)];
    if (!allowed.includes(Number(studentId))) {
      return res.status(403).json({ error: 'Access denied: You are not authorized to view this report card' });
    }
  }

  // 1. Exam & School info
  const exam = (
    await query(
      `SELECT e.*, ay.name AS year_name
       FROM exams e
       LEFT JOIN academic_years ay ON ay.id = e.academic_year_id
       WHERE e.id = ? AND e.tenant_id = ?`,
      [examId, tenantId]
    )
  )[0];

  if (!exam) return res.status(404).json({ error: 'Exam not found' });

  const school = (
    await query('SELECT * FROM school_settings WHERE tenant_id = ? LIMIT 1', [tenantId])
  )[0] || {
    name: 'Hinok International Academy',
    affiliation: 'CBSE Affiliated · School Code: 45012',
    address: 'Survey 42, Varthur Main Road, Bengaluru',
    principal: 'Dr. Evelyn Reed, M.Ed.',
  };

  // 2. Student details
  const student = (
    await query(
      `SELECT s.*, u.name, u.email, c.name AS class_name, sec.name AS section_name
       FROM students s
       JOIN users u ON u.id = s.user_id
       LEFT JOIN classes c ON c.id = s.class_id
       LEFT JOIN sections sec ON sec.id = s.section_id
       WHERE s.id = ? AND s.tenant_id = ?`,
      [studentId, tenantId]
    )
  )[0];

  if (!student) return res.status(404).json({ error: 'Student not found' });

  // 3. Tabulated marks for this student
  const marks = await query(
    `SELECT m.*, sub.name AS subject_name, sub.code AS subject_code
     FROM marks m
     JOIN subjects sub ON sub.id = m.subject_id
     WHERE m.exam_id = ? AND m.student_id = ? AND m.tenant_id = ?
     ORDER BY sub.name`,
    [examId, studentId, tenantId]
  );

  let totalObtained = 0;
  let totalMax = 0;

  const getCbseGrade = (pct) => {
    if (pct >= 91) return { grade: 'A1', gp: 10.0, desc: 'Outstanding' };
    if (pct >= 81) return { grade: 'A2', gp: 9.0, desc: 'Excellent' };
    if (pct >= 71) return { grade: 'B1', gp: 8.0, desc: 'Very Good' };
    if (pct >= 61) return { grade: 'B2', gp: 7.0, desc: 'Good' };
    if (pct >= 51) return { grade: 'C1', gp: 6.0, desc: 'Fair' };
    if (pct >= 41) return { grade: 'C2', gp: 5.0, desc: 'Average' };
    if (pct >= 33) return { grade: 'D', gp: 4.0, desc: 'Pass' };
    return { grade: 'E', gp: 0.0, desc: 'Needs Improvement' };
  };

  const subjectsBreakdown = marks.map((m) => {
    const obtained = Number(m.marks_obtained);
    const max = Number(m.max_marks || 100);
    totalObtained += obtained;
    totalMax += max;
    const pct = max > 0 ? (obtained / max) * 100 : 0;
    const g = getCbseGrade(pct);

    return {
      subject_id: m.subject_id,
      subject_name: m.subject_name,
      subject_code: m.subject_code,
      marks_obtained: obtained,
      max_marks: max,
      percentage: Math.round(pct),
      grade: m.grade || g.grade,
      grade_point: g.gp,
      remarks: m.remarks || g.desc,
    };
  });

  const overallPct = totalMax > 0 ? Math.round((totalObtained / totalMax) * 100) : 0;
  const overallGrade = getCbseGrade(overallPct);

  // 4. Attendance record
  const attRows = await query(
    `SELECT COUNT(*) AS total_days,
            SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) AS present_days
     FROM attendance
     WHERE tenant_id = ? AND student_id = ?`,
    [tenantId, studentId]
  );
  const totalDays = attRows[0]?.total_days || 0;
  const presentDays = attRows[0]?.present_days || 0;
  const attPct = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 100;

  res.json({
    exam: {
      id: exam.id,
      name: exam.name,
      term: exam.term,
      academic_year: exam.year_name || '2026-27',
    },
    school,
    student: {
      id: student.id,
      name: student.name,
      admission_no: student.admission_no,
      roll_no: student.roll_no || '—',
      class_name: student.class_name,
      section_name: student.section_name,
      dob: student.dob,
      gender: student.gender,
      father_name: student.father_name,
      mother_name: student.mother_name,
    },
    scholastic: subjectsBreakdown,
    summary: {
      total_obtained: totalObtained,
      total_max: totalMax,
      percentage: overallPct,
      grade: overallGrade.grade,
      cgpa: overallGrade.gp,
      result: overallPct >= 33 ? 'QUALIFIED / PROMOTED' : 'NEEDS IMPROVEMENT',
    },
    attendance: {
      total_days: totalDays,
      present_days: presentDays,
      percentage: attPct,
    },
    co_scholastic: [
      { area: 'Work Education (Computer / Craft)', grade: 'A' },
      { area: 'Art Education', grade: 'A' },
      { area: 'Health & Physical Education', grade: 'A' },
      { area: 'Scientific Attitude & Discipline', grade: 'A' },
    ],
    grading_scale: [
      { marks_range: '91 - 100', grade: 'A1', grade_point: '10.0' },
      { marks_range: '81 - 90', grade: 'A2', grade_point: '9.0' },
      { marks_range: '71 - 80', grade: 'B1', grade_point: '8.0' },
      { marks_range: '61 - 70', grade: 'B2', grade_point: '7.0' },
      { marks_range: '51 - 60', grade: 'C1', grade_point: '6.0' },
      { marks_range: '41 - 50', grade: 'C2', grade_point: '5.0' },
      { marks_range: '33 - 40', grade: 'D', grade_point: '4.0' },
      { marks_range: '32 & Below', grade: 'E', grade_point: 'Failed' },
    ],
  });
});

export default router;
