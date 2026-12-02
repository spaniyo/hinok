import bcrypt from 'bcryptjs';
import { query, withTransaction, queryWithConn } from '../db.js';
import { allow, studentScope } from '../middleware/auth.js';
import { validatedRouter } from '../validation.js';

const router = validatedRouter('students');

const whereScope = (scope) => {
  if (scope === null) return '';
  if (Array.isArray(scope)) return `AND s.id IN (${scope.length ? scope.join(',') : '0'})`;
  return `AND s.id = ${Number(scope)}`;
};

router.get('/', async (req, res) => {
  const tenantId = req.tenantId || 1;
  const scope = await studentScope(req.user);
  const { class_id, section_id, q } = req.query;
  const clauses = ['s.tenant_id = ?'];
  const params = [tenantId];

  if (class_id) {
    clauses.push('s.class_id = ?');
    params.push(class_id);
  }
  if (section_id) {
    clauses.push('s.section_id = ?');
    params.push(section_id);
  }
  if (q) {
    clauses.push('(u.name LIKE ? OR s.admission_no LIKE ? OR u.phone LIKE ?)');
    params.push(`%${q}%`, `%${q}%`, `%${q}%`);
  }
  if (scope !== null) {
    clauses.push(Array.isArray(scope) ? `s.id IN (${scope.length ? scope.join(',') : '0'})` : `s.id = ${Number(scope)}`);
  }

  const rows = await query(
    `SELECT s.*, u.name, u.email, u.phone, c.name AS class_name, sec.name AS section_name
     FROM students s
     JOIN users u ON u.id = s.user_id
     LEFT JOIN classes c ON c.id = s.class_id
     LEFT JOIN sections sec ON sec.id = s.section_id
     WHERE ${clauses.join(' AND ')}
     ORDER BY c.sort_order, sec.name, s.roll_no`,
    params
  );
  res.json(rows);
});

router.get('/parents', allow('admin', 'teacher', 'accountant', 'transport'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const { q, class_id, section_id } = req.query;
  const clauses = ['g.tenant_id = ?'];
  const params = [tenantId];

  if (class_id) {
    clauses.push('s.class_id = ?');
    params.push(class_id);
  }
  if (section_id) {
    clauses.push('s.section_id = ?');
    params.push(section_id);
  }
  if (q) {
    clauses.push(
      '(g.name LIKE ? OR pu.name LIKE ? OR su.name LIKE ? OR g.email LIKE ? OR pu.email LIKE ? OR g.phone LIKE ? OR pu.phone LIKE ? OR s.admission_no LIKE ?)'
    );
    params.push(`%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`);
  }

  const rows = await query(
    `SELECT 
       g.id,
       g.student_id,
       g.user_id,
       COALESCE(NULLIF(g.name, ''), pu.name, 'Parent Guardian') AS name,
       COALESCE(NULLIF(g.relation, ''), 'Parent') AS relation,
       g.is_primary,
       g.occupation,
       COALESCE(NULLIF(g.phone, ''), pu.phone) AS phone,
       COALESCE(NULLIF(g.email, ''), pu.email) AS email,
       pu.email AS portal_login_email,
       s.admission_no,
       s.roll_no,
       su.name AS student_name,
       c.id AS class_id,
       c.name AS class_name,
       sec.id AS section_id,
       sec.name AS section_name
     FROM guardians g
     JOIN students s ON s.id = g.student_id
     JOIN users su ON su.id = s.user_id
     LEFT JOIN classes c ON c.id = s.class_id
     LEFT JOIN sections sec ON sec.id = s.section_id
     LEFT JOIN users pu ON pu.id = g.user_id
     WHERE ${clauses.join(' AND ')}
     ORDER BY c.sort_order, sec.name, s.roll_no, g.is_primary DESC, g.name`,
    params
  );

  const enriched = rows.map((r) => ({
    ...r,
    wards: [
      {
        student_id: r.student_id,
        name: r.student_name,
        admission_no: r.admission_no,
        class_name: r.class_name,
        section_name: r.section_name,
        relation: r.relation,
        occupation: r.occupation,
      },
    ],
  }));

  res.json(enriched);
});

router.get('/:id', async (req, res) => {
  const tenantId = req.tenantId || 1;
  const scope = await studentScope(req.user);
  const rows = await query(
    `SELECT s.*, u.name, u.email, u.phone, c.name AS class_name, sec.name AS section_name
     FROM students s
     JOIN users u ON u.id = s.user_id
     LEFT JOIN classes c ON c.id = s.class_id
     LEFT JOIN sections sec ON sec.id = s.section_id
     WHERE s.id = ? AND s.tenant_id = ? ${whereScope(scope)}`,
    [req.params.id, tenantId]
  );
  if (!rows[0]) return res.status(404).json({ error: 'Student not found' });
  const guardians = await query('SELECT * FROM guardians WHERE student_id = ?', [req.params.id]);
  const attendance = await query(
    `SELECT status, COUNT(*) n FROM attendance WHERE student_id = ? AND tenant_id = ? GROUP BY status`,
    [req.params.id, tenantId]
  );
  const fees = await query(
    `SELECT fi.*, fh.name AS head FROM fee_invoices fi JOIN fee_heads fh ON fh.id = fi.fee_head_id
     WHERE fi.student_id = ? AND fi.tenant_id = ? ORDER BY fi.due_date DESC`,
    [req.params.id, tenantId]
  );
  const marks = await query(
    `SELECT m.*, e.name AS exam_name, sub.name AS subject_name
     FROM marks m JOIN exams e ON e.id = m.exam_id JOIN subjects sub ON sub.id = m.subject_id
     WHERE m.student_id = ? AND m.tenant_id = ? ORDER BY e.start_date, sub.name`,
    [req.params.id, tenantId]
  );
  res.json({ ...rows[0], guardians, attendance, fees, marks });
});

router.get('/:id/report', async (req, res) => {
  const tenantId = req.tenantId || 1;
  const scope = await studentScope(req.user);
  const rows = await query(
    `SELECT s.*, u.name, u.email, u.phone, c.name AS class_name, sec.name AS section_name
     FROM students s
     JOIN users u ON u.id = s.user_id
     LEFT JOIN classes c ON c.id = s.class_id
     LEFT JOIN sections sec ON sec.id = s.section_id
     WHERE s.id = ? AND s.tenant_id = ? ${whereScope(scope)}`,
    [req.params.id, tenantId]
  );
  if (!rows[0]) return res.status(404).json({ error: 'Student not found' });
  const marks = await query(
    `SELECT m.*, e.name AS exam_name, sub.name AS subject_name
     FROM marks m JOIN exams e ON e.id = m.exam_id JOIN subjects sub ON sub.id = m.subject_id
     WHERE m.student_id = ? AND m.tenant_id = ? ORDER BY e.start_date, sub.name`,
    [req.params.id, tenantId]
  );
  res.json({ student: rows[0], marks, term: 'Term 1 · AY 2026-27' });
});

router.get('/:id/id-card', async (req, res) => {
  const tenantId = req.tenantId || 1;
  const scope = await studentScope(req.user);
  const rows = await query(
    `SELECT s.*, u.name, u.email, u.phone, c.name AS class_name, sec.name AS section_name
     FROM students s
     JOIN users u ON u.id = s.user_id
     LEFT JOIN classes c ON c.id = s.class_id
     LEFT JOIN sections sec ON sec.id = s.section_id
     WHERE s.id = ? AND s.tenant_id = ? ${whereScope(scope)}`,
    [req.params.id, tenantId]
  );
  if (!rows[0]) return res.status(404).json({ error: 'Student not found' });
  res.json({
    student: rows[0],
    school: req.tenant?.name || 'Hinok International Academy',
    valid_until: '2027-03-31',
    qr_data: `https://verify.hinok.school/student/${rows[0].admission_no}`,
  });
});

// GET /api/students/:id/admission-slip - Official Admission Confirmation Slip & Welcome Kit
router.get('/:id/admission-slip', async (req, res) => {
  const tenantId = req.tenantId || 1;
  const scope = await studentScope(req.user);
  const rows = await query(
    `SELECT s.*, u.name, u.email, u.phone, c.name AS class_name, sec.name AS section_name,
            tu.name AS class_teacher_name
     FROM students s
     JOIN users u ON u.id = s.user_id
     LEFT JOIN classes c ON c.id = s.class_id
     LEFT JOIN sections sec ON sec.id = s.section_id
     LEFT JOIN staff st ON st.id = sec.class_teacher_id
     LEFT JOIN users tu ON tu.id = st.user_id
     WHERE s.id = ? AND s.tenant_id = ? ${whereScope(scope)}`,
    [req.params.id, tenantId]
  );
  if (!rows[0]) return res.status(404).json({ error: 'Student not found' });
  const student = rows[0];

  const guardians = await query('SELECT * FROM guardians WHERE student_id = ? ORDER BY is_primary DESC, id ASC', [student.id]);
  const invoices = await query(
    `SELECT fi.*, fh.name AS head
     FROM fee_invoices fi
     JOIN fee_heads fh ON fh.id = fi.fee_head_id
     WHERE fi.student_id = ? AND fi.tenant_id = ? ORDER BY fi.id ASC`,
    [student.id, tenantId]
  );

  const school = (await query('SELECT * FROM school_settings WHERE tenant_id = ? LIMIT 1', [tenantId]))[0] || {
    name: req.tenant?.name || 'Hinok International Academy',
    motto: 'Rooted learning. Quiet excellence.',
    city: 'Bengaluru',
    affiliation: 'CBSE Affiliation No. 1930482',
    phone: '+91 80 2987 6543',
    email: 'admissions@hinok.school',
    address: '42 Knowledge Park, Sarjapur Road',
    principal: 'Dr. Meera Nambiar',
  };

  const primaryParent = guardians.find((g) => g.is_primary) || guardians[0];

  res.json({
    student,
    school,
    guardians,
    invoices,
    credentials: {
      student_email: student.email,
      parent_email: primaryParent?.email || student.father_email || student.mother_email || 'Not configured',
      default_password: 'hinok123',
    },
    generated_at: new Date().toISOString(),
  });
});

router.post('/', allow('admin', 'teacher'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const b = req.body || {};
  if (!b.name || !b.email) return res.status(400).json({ error: 'Name and email required' });
  const studentHash = await bcrypt.hash(b.password || 'hinok123', 10);

  const docsJson = typeof b.documents_submitted === 'object' ? JSON.stringify(b.documents_submitted) : b.documents_submitted || null;

  try {
    const studentId = await withTransaction(async (conn) => {
      const u = await queryWithConn(
        conn,
        'INSERT INTO users (tenant_id, name, email, password_hash, role, phone) VALUES (?, ?, ?, ?, "student", ?)',
        [tenantId, b.name, b.email, studentHash, b.phone || null]
      );
      const st = await queryWithConn(
        conn,
        `INSERT INTO students (
          tenant_id, user_id, admission_no, roll_no, class_id, section_id,
          dob, gender, blood_group, category, address, city, state, pincode, admission_date,
          previous_school, previous_class, tc_number, tc_date,
          father_name, father_phone, father_email, father_occupation,
          mother_name, mother_phone, mother_email, mother_occupation,
          documents_submitted, admission_enquiry_id
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          tenantId,
          u.insertId,
          b.admission_no,
          b.roll_no || null,
          b.class_id || null,
          b.section_id || null,
          b.dob || null,
          b.gender || 'other',
          b.blood_group || null,
          b.category || 'General',
          b.address || null,
          b.city || null,
          b.state || null,
          b.pincode || null,
          b.admission_date || new Date().toISOString().slice(0, 10),
          b.previous_school || null,
          b.previous_class || null,
          b.tc_number || null,
          b.tc_date || null,
          b.father_name || null,
          b.father_phone || null,
          b.father_email || null,
          b.father_occupation || null,
          b.mother_name || null,
          b.mother_phone || null,
          b.mother_email || null,
          b.mother_occupation || null,
          docsJson,
          b.admission_enquiry_id || b.enquiry_id || null,
        ]
      );

      // Primary Guardian (Father, Mother, or designated Guardian)
      if (b.guardian_name || b.guardian_email || b.father_name || b.mother_name) {
        const guardianName = b.guardian_name || b.father_name || b.mother_name || 'Primary Guardian';
        const guardianEmail = b.guardian_email || b.father_email || b.mother_email;
        const guardianPhone = b.guardian_phone || b.father_phone || b.mother_phone;
        const guardianRelation = b.guardian_relation || (b.father_name ? 'Father' : b.mother_name ? 'Mother' : 'Parent');

        let parentUserId = null;
        if (guardianEmail) {
          const existingParent = (await queryWithConn(conn, 'SELECT id FROM users WHERE email = ? AND tenant_id = ?', [guardianEmail, tenantId]))[0];
          if (existingParent) {
            parentUserId = existingParent.id;
          } else {
            const parentHash = await bcrypt.hash(b.guardian_password || 'hinok123', 10);
            const pUser = await queryWithConn(
              conn,
              'INSERT INTO users (tenant_id, name, email, password_hash, role, phone) VALUES (?, ?, ?, ?, "parent", ?)',
              [tenantId, guardianName, guardianEmail, parentHash, guardianPhone || null]
            );
            parentUserId = pUser.insertId;
          }
        }

        await queryWithConn(
          conn,
          `INSERT INTO guardians (student_id, user_id, name, relation, phone, email, occupation, is_primary)
           VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
          [
            st.insertId,
            parentUserId,
            guardianName,
            guardianRelation,
            guardianPhone || null,
            guardianEmail || null,
            b.guardian_occupation || b.father_occupation || b.mother_occupation || null,
          ]
        );
      }

      // Add secondary guardian records if provided
      if (b.father_name && b.guardian_name !== b.father_name && b.guardian_relation !== 'Father') {
        await queryWithConn(
          conn,
          `INSERT INTO guardians (student_id, user_id, name, relation, phone, email, occupation, is_primary)
           VALUES (?, NULL, ?, 'Father', ?, ?, ?, 0)`,
          [st.insertId, b.father_name, b.father_phone || null, b.father_email || null, b.father_occupation || null]
        );
      }
      if (b.mother_name && b.guardian_name !== b.mother_name && b.guardian_relation !== 'Mother') {
        await queryWithConn(
          conn,
          `INSERT INTO guardians (student_id, user_id, name, relation, phone, email, occupation, is_primary)
           VALUES (?, NULL, ?, 'Mother', ?, ?, ?, 0)`,
          [st.insertId, b.mother_name, b.mother_phone || null, b.mother_email || null, b.mother_occupation || null]
        );
      }

      // Sync Admission Enquiry status if linked
      const enqId = b.admission_enquiry_id || b.enquiry_id;
      if (enqId) {
        await queryWithConn(
          conn,
          'UPDATE admission_enquiries SET status = "admitted", student_id = ? WHERE id = ? AND tenant_id = ?',
          [st.insertId, enqId, tenantId]
        );
      }

      // Auto-generate Initial Admission Fee Invoice if requested
      if (b.create_fee_invoice) {
        let headId = b.fee_head_id;
        if (!headId) {
          const head = (await queryWithConn(conn, 'SELECT id FROM fee_heads WHERE tenant_id = ? ORDER BY id ASC LIMIT 1', [tenantId]))[0];
          headId = head ? head.id : null;
        }
        if (headId) {
          const amount = Number(b.invoice_amount) || 25000;
          const dueDate = b.invoice_due_date || new Date(Date.now() + 15 * 86400000).toISOString().slice(0, 10);
          await queryWithConn(
            conn,
            'INSERT INTO fee_invoices (tenant_id, student_id, fee_head_id, amount, due_date, status) VALUES (?, ?, ?, ?, ?, "unpaid")',
            [tenantId, st.insertId, headId, amount, dueDate]
          );
        }
      }

      return st.insertId;
    });

    res.status(201).json({ id: studentId, message: 'Student successfully admitted & enrolled' });
  } catch (e) {
    res.status(500).json({ error: e.message || 'Failed to admit student' });
  }
});

router.post('/:id/guardians', allow('admin', 'teacher'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const b = req.body || {};
  if (!b.name) return res.status(400).json({ error: 'Guardian name is required' });

  try {
    const result = await withTransaction(async (conn) => {
      let parentUserId = null;
      if (b.email) {
        const existing = (await queryWithConn(conn, 'SELECT id FROM users WHERE email = ? AND tenant_id = ?', [b.email, tenantId]))[0];
        if (existing) {
          parentUserId = existing.id;
        } else {
          const parentHash = await bcrypt.hash(b.password || 'hinok123', 10);
          const pUser = await queryWithConn(
            conn,
            'INSERT INTO users (tenant_id, name, email, password_hash, role, phone) VALUES (?, ?, ?, ?, "parent", ?)',
            [tenantId, b.name, b.email, parentHash, b.phone || null]
          );
          parentUserId = pUser.insertId;
        }
      }

      const r = await queryWithConn(
        conn,
        `INSERT INTO guardians (student_id, user_id, name, relation, phone, email, occupation, is_primary)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          req.params.id,
          parentUserId,
          b.name,
          b.relation || 'Parent',
          b.phone || null,
          b.email || null,
          b.occupation || null,
          b.is_primary ? 1 : 0,
        ]
      );

      return { id: r.insertId, parent_user_id: parentUserId };
    });

    res.status(201).json(result);
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to add guardian' });
  }
});

router.delete('/:id/guardians/:gid', allow('admin', 'teacher'), async (req, res) => {
  await query('DELETE FROM guardians WHERE id = ? AND student_id = ?', [req.params.gid, req.params.id]);
  res.json({ ok: true });
});

router.put('/:id', allow('admin', 'teacher'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const b = req.body || {};
  const docsJson = typeof b.documents_submitted === 'object' ? JSON.stringify(b.documents_submitted) : b.documents_submitted;

  await query(
    `UPDATE students SET
       roll_no=?, class_id=?, section_id=?, dob=?, gender=?, blood_group=?, category=?,
       address=?, city=?, state=?, pincode=?, status=?, medical_notes=?,
       previous_school=?, previous_class=?, tc_number=?, tc_date=?,
       father_name=?, father_phone=?, father_email=?, father_occupation=?,
       mother_name=?, mother_phone=?, mother_email=?, mother_occupation=?,
       documents_submitted=COALESCE(?, documents_submitted)
     WHERE id=? AND tenant_id=?`,
    [
      b.roll_no,
      b.class_id,
      b.section_id,
      b.dob,
      b.gender,
      b.blood_group,
      b.category,
      b.address,
      b.city,
      b.state,
      b.pincode,
      b.status || 'active',
      b.medical_notes,
      b.previous_school,
      b.previous_class,
      b.tc_number,
      b.tc_date,
      b.father_name,
      b.father_phone,
      b.father_email,
      b.father_occupation,
      b.mother_name,
      b.mother_phone,
      b.mother_email,
      b.mother_occupation,
      docsJson,
      req.params.id,
      tenantId,
    ]
  );

  if (b.name || b.phone || b.email) {
    const s = (await query('SELECT user_id FROM students WHERE id=? AND tenant_id=?', [req.params.id, tenantId]))[0];
    if (s) {
      await query('UPDATE users SET name=COALESCE(?, name), phone=COALESCE(?, phone), email=COALESCE(?, email) WHERE id=? AND tenant_id=?', [
        b.name || null,
        b.phone || null,
        b.email || null,
        s.user_id,
        tenantId,
      ]);
    }
  }
  res.json({ ok: true });
});

export default router;
