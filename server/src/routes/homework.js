import { query } from '../db.js';
import { allow, studentScope } from '../middleware/auth.js';
import { HttpError, validatedRouter } from '../validation.js';

const router = validatedRouter('homework');

router.get('/', async (req, res) => {
  const tenantId = req.tenantId || 1;
  const scope = await studentScope(req.user);
  const clauses = ['a.tenant_id = ?'];
  const params = [tenantId];

  if (['student', 'parent'].includes(req.user.role) && scope) {
    const studentIds = Array.isArray(scope) ? scope : [scope];
    if (studentIds.length > 0) {
      const studentClasses = await query(
        'SELECT DISTINCT class_id, section_id FROM students WHERE id IN (?) AND tenant_id = ?',
        [studentIds, tenantId]
      );
      if (studentClasses.length > 0) {
        const conds = [];
        for (const sc of studentClasses) {
          conds.push('(a.class_id = ? AND (a.section_id IS NULL OR a.section_id = ?))');
          params.push(sc.class_id, sc.section_id);
        }
        clauses.push(`(${conds.join(' OR ')})`);
      } else {
        clauses.push('1 = 0');
      }
    } else {
      clauses.push('1 = 0');
    }
  }
  const rows = await query(
    `SELECT a.*, sub.name AS subject_name, c.name AS class_name, sec.name AS section_name, u.name AS teacher_name
     FROM assignments a
     JOIN subjects sub ON sub.id = a.subject_id
     JOIN classes c ON c.id = a.class_id
     LEFT JOIN sections sec ON sec.id = a.section_id
     LEFT JOIN staff st ON st.id = a.teacher_id
     LEFT JOIN users u ON u.id = st.user_id
     WHERE ${clauses.join(' AND ')}
     ORDER BY a.due_date DESC`,
    params
  );
  res.json(rows);
});

router.get('/:id', async (req, res) => {
  const tenantId = req.tenantId || 1;
  const row = (await query(
    `SELECT a.*, sub.name AS subject_name, c.name AS class_name
     FROM assignments a JOIN subjects sub ON sub.id = a.subject_id JOIN classes c ON c.id = a.class_id
     WHERE a.id = ? AND a.tenant_id = ?`,
    [req.params.id, tenantId]
  ))[0];
  if (!row) return res.status(404).json({ error: 'Assignment not found' });
  res.json(row);
});

router.put('/:id', allow('admin', 'teacher'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const b = req.body || {};
  const current = (await query('SELECT * FROM assignments WHERE id = ? AND tenant_id = ?', [req.params.id, tenantId]))[0];
  if (!current) return res.status(404).json({ error: 'Assignment not found' });

  const class_id = b.class_id ?? current.class_id;
  const subject_id = b.subject_id ?? current.subject_id;
  const title = b.title ?? current.title;
  const description = b.description ?? current.description;
  const due_date = b.due_date ?? current.due_date;

  await query(
    'UPDATE assignments SET class_id=?, subject_id=?, title=?, description=?, due_date=? WHERE id=? AND tenant_id=?',
    [class_id, subject_id, title, description, due_date, req.params.id, tenantId]
  );
  res.json({ ok: true });
});

router.post('/', allow('admin', 'teacher'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const b = req.body || {};
  const r = await query(
    `INSERT INTO assignments (tenant_id, class_id, section_id, subject_id, teacher_id, title, description, due_date)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [tenantId, b.class_id, b.section_id || null, b.subject_id, b.teacher_id || null, b.title, b.description, b.due_date]
  );
  res.status(201).json({ id: r.insertId });
});

router.get('/:id/submissions', async (req, res) => {
  const tenantId = req.tenantId || 1;
  const scope = await studentScope(req.user);
  const extra = Array.isArray(scope)
    ? `AND subm.student_id IN (${scope.join(',') || 0})`
    : scope
      ? `AND subm.student_id = ${Number(scope)}`
      : '';
  const rows = await query(
    `SELECT subm.*, u.name, s.roll_no
     FROM assignment_submissions subm
     JOIN students s ON s.id = subm.student_id
     JOIN users u ON u.id = s.user_id
     WHERE subm.assignment_id = ? AND s.tenant_id = ? ${extra}`,
    [req.params.id, tenantId]
  );
  res.json(rows);
});

router.post('/:id/submit', allow('student', 'admin', 'teacher'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const scope = await studentScope(req.user);
  const studentIds = Array.isArray(scope) ? scope : [scope].filter(Boolean);

  let studentId = req.body.student_id;
  if (req.user.role === 'student') {
    studentId = studentIds[0];
    if (!studentId) throw new HttpError(403, 'No active student record found for this account');
  } else if (!studentId) {
    throw new HttpError(400, 'Validation failed', { student_id: 'Select a student' });
  }
  const { submission_text, attachment_url } = req.body || {};

  await query(
    `INSERT INTO assignment_submissions (tenant_id, assignment_id, student_id, submitted_at, status, submission_text, attachment_url)
     VALUES (?, ?, ?, NOW(), 'submitted', ?, ?)
     ON DUPLICATE KEY UPDATE submitted_at = NOW(), status = 'submitted',
       submission_text = COALESCE(VALUES(submission_text), submission_text),
       attachment_url = COALESCE(VALUES(attachment_url), attachment_url)`,
    [tenantId, req.params.id, studentId, submission_text || null, attachment_url || null]
  );
  res.json({ ok: true, message: 'Homework submitted successfully' });
});


router.put('/:id/grade', allow('admin', 'teacher'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const { submission_id, score, remarks } = req.body || {};
  if (!submission_id) return res.status(400).json({ error: 'submission_id required' });

  await query(
    `UPDATE assignment_submissions
     SET score = ?, remarks = ?, status = 'graded'
     WHERE id = ? AND assignment_id = ? AND tenant_id = ?`,
    [score != null ? Number(score) : null, remarks || null, submission_id, req.params.id, tenantId]
  );
  res.json({ ok: true });
});

export default router;
