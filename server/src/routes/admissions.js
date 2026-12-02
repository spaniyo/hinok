import { query } from '../db.js';
import { allow } from '../middleware/auth.js';
import { validatedRouter } from '../validation.js';

const router = validatedRouter('admissions');

router.get('/', allow('admin', 'teacher', 'accountant'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const { status } = req.query;
  const clauses = ['ae.tenant_id = ?'];
  const params = [tenantId];
  if (status) {
    clauses.push('ae.status = ?');
    params.push(status);
  }
  const rows = await query(
    `SELECT ae.*,
            s.admission_no AS enrolled_admission_no,
            u.name AS enrolled_student_name,
            c.name AS enrolled_class_name,
            sec.name AS enrolled_section_name
     FROM admission_enquiries ae
     LEFT JOIN students s ON s.id = ae.student_id
     LEFT JOIN users u ON u.id = s.user_id
     LEFT JOIN classes c ON c.id = s.class_id
     LEFT JOIN sections sec ON sec.id = s.section_id
     WHERE ${clauses.join(' AND ')}
     ORDER BY ae.created_at DESC`,
    params
  );
  const counts = await query(
    'SELECT status, COUNT(*) AS n FROM admission_enquiries WHERE tenant_id = ? GROUP BY status',
    [tenantId]
  );
  res.json({ rows, counts });
});

router.get('/:id', allow('admin', 'teacher', 'accountant'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const row = (
    await query(
      `SELECT ae.*,
              s.admission_no AS enrolled_admission_no,
              u.name AS enrolled_student_name
       FROM admission_enquiries ae
       LEFT JOIN students s ON s.id = ae.student_id
       LEFT JOIN users u ON u.id = s.user_id
       WHERE ae.id = ? AND ae.tenant_id = ?`,
      [req.params.id, tenantId]
    )
  )[0];
  if (!row) return res.status(404).json({ error: 'Enquiry not found' });
  res.json(row);
});

router.post('/', allow('admin', 'teacher'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const b = req.body || {};
  const countRes = await query('SELECT COUNT(*) as cnt FROM admission_enquiries WHERE tenant_id = ?', [tenantId]);
  const enquiryNo = b.enquiry_no || `ENQ-2026-${String(Number(countRes[0]?.cnt || 0) + 1).padStart(4, '0')}`;

  const docStatus = typeof b.documents_status === 'object' ? JSON.stringify(b.documents_status) : b.documents_status || null;

  const r = await query(
    `INSERT INTO admission_enquiries (tenant_id, enquiry_no, child_name, dob, gender, applying_class, parent_name, phone, email, status, source, notes, previous_school, documents_status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      tenantId,
      enquiryNo,
      b.child_name,
      b.dob || null,
      b.gender || 'other',
      b.applying_class || null,
      b.parent_name || null,
      b.phone || null,
      b.email || null,
      b.status || 'new',
      b.source || 'Direct Walk-in',
      b.notes || null,
      b.previous_school || null,
      docStatus,
    ]
  );
  res.status(201).json({ id: r.insertId, enquiry_no: enquiryNo });
});

router.put('/:id', allow('admin', 'teacher'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const b = req.body || {};
  const docStatus = typeof b.documents_status === 'object' ? JSON.stringify(b.documents_status) : b.documents_status || null;

  await query(
    `UPDATE admission_enquiries
     SET child_name=?, dob=?, gender=?, applying_class=?, parent_name=?, phone=?, email=?,
         status=?, source=?, notes=?, previous_school=?, documents_status=?, student_id=?
     WHERE id=? AND tenant_id=?`,
    [
      b.child_name,
      b.dob || null,
      b.gender || 'other',
      b.applying_class || null,
      b.parent_name || null,
      b.phone || null,
      b.email || null,
      b.status,
      b.source || null,
      b.notes || null,
      b.previous_school || null,
      docStatus,
      b.student_id || null,
      req.params.id,
      tenantId,
    ]
  );
  res.json({ ok: true });
});

export default router;
