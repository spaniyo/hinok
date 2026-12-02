import bcrypt from 'bcryptjs';
import { query } from '../db.js';
import { parseCsv, toCsv } from '../csv.js';
import { HttpError, validateCsvRows, validatedRouter } from '../validation.js';

const router = validatedRouter('io');

async function classId(name, tenantId = 1) {
  if (!name) return null;
  const rows = await query('SELECT id FROM classes WHERE name = ? AND tenant_id = ?', [name, tenantId]);
  return rows[0]?.id || null;
}
async function sectionId(className, sectionName, tenantId = 1) {
  const cid = await classId(className, tenantId);
  if (!cid || !sectionName) return { cid, sid: null };
  const rows = await query('SELECT id FROM sections WHERE class_id = ? AND name = ? AND tenant_id = ?', [cid, sectionName, tenantId]);
  return { cid, sid: rows[0]?.id || null };
}
async function studentId(adm, tenantId = 1) {
  if (!adm) return null;
  const rows = await query('SELECT id FROM students WHERE admission_no = ? AND tenant_id = ?', [adm, tenantId]);
  return rows[0]?.id || null;
}
async function subjectId(name, tenantId = 1) {
  const rows = await query('SELECT id FROM subjects WHERE (name = ? OR code = ?) AND tenant_id = ?', [name, name, tenantId]);
  return rows[0]?.id || null;
}
async function staffId(emailOrEmp, tenantId = 1) {
  const rows = await query(
    `SELECT st.id FROM staff st JOIN users u ON u.id = st.user_id WHERE (u.email = ? OR st.employee_id = ?) AND st.tenant_id = ?`,
    [emailOrEmp, emailOrEmp, tenantId]
  );
  return rows[0]?.id || null;
}

async function validateRelations(resource, rows, tenantId = 1) {
  const fields = {};
  const invalid = (row, field, message) => {
    fields[`rows.${row + 2}.${field}`] = message;
  };
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    if (resource === 'students' && r.class_name) {
      const relation = await sectionId(r.class_name, r.section_name || 'A', tenantId);
      if (!relation.cid) invalid(i, 'class_name', 'Class does not exist');
      else if (!relation.sid) invalid(i, 'section_name', 'Section does not exist in this class');
    }
    if (['attendance', 'fees', 'transport', 'hostel', 'discipline', 'certificates', 'exams'].includes(resource)
      && !(await studentId(r.admission_no, tenantId))) invalid(i, 'admission_no', 'Student does not exist');
    if (['homework', 'academics', 'timetable'].includes(resource) && !(await classId(r.class_name, tenantId))) {
      invalid(i, 'class_name', 'Class does not exist');
    }
    if (resource === 'homework' && !(await subjectId(r.subject_name, tenantId))) invalid(i, 'subject_name', 'Subject does not exist');
    if (resource === 'fees' && !(await query('SELECT id FROM fee_heads WHERE name = ? AND tenant_id = ?', [r.head, tenantId]))[0]) {
      invalid(i, 'head', 'Fee head does not exist');
    }
    if (resource === 'transport') {
      const route = (await query('SELECT id FROM routes WHERE name = ? AND tenant_id = ?', [r.route_name, tenantId]))[0];
      if (!route) invalid(i, 'route_name', 'Route does not exist');
      else if (r.stop_name && !(await query(
        'SELECT id FROM route_stops WHERE route_id = ? AND name = ? AND tenant_id = ?', [route.id, r.stop_name, tenantId]
      ))[0]) invalid(i, 'stop_name', 'Stop does not exist on this route');
    }
    if (resource === 'hostel' && !(await query(
      `SELECT r.id FROM hostel_rooms r JOIN hostels h ON h.id = r.hostel_id
       WHERE h.name = ? AND r.room_no = ? AND h.tenant_id = ?`, [r.hostel_name, r.room_no, tenantId]
    ))[0]) invalid(i, 'room_no', 'Room does not exist in this hostel');
    if (resource === 'leaves' && !(await query(
      'SELECT id FROM users WHERE (email = ? OR name = ?) AND tenant_id = ?', [r.email, r.name, tenantId]
    ))[0]) invalid(i, 'email', 'User does not exist');
    if (resource === 'exams') {
      if (!(await query('SELECT id FROM exams WHERE name = ? AND tenant_id = ?', [r.exam_name, tenantId]))[0]) invalid(i, 'exam_name', 'Exam does not exist');
      if (!(await subjectId(r.subject_name, tenantId))) invalid(i, 'subject_name', 'Subject does not exist');
    }
    if (resource === 'timetable') {
      const relation = await sectionId(r.class_name, r.section_name, tenantId);
      if (relation.cid && !relation.sid) invalid(i, 'section_name', 'Section does not exist in this class');
      if (!(await query('SELECT id FROM periods WHERE name = ? AND tenant_id = ?', [r.period_name, tenantId]))[0]) invalid(i, 'period_name', 'Period does not exist');
      if (r.subject_name && !(await subjectId(r.subject_name, tenantId))) invalid(i, 'subject_name', 'Subject does not exist');
    }
  }
  if (Object.keys(fields).length) throw new HttpError(400, 'CSV contains invalid relations', fields);
}

const catalog = {
  students: {
    roles: ['admin', 'teacher', 'accountant'],
    export: (_user, tenantId = 1) =>
      query(
        `SELECT s.admission_no, u.name, u.email, u.phone, c.name AS class_name, sec.name AS section_name,
                s.roll_no, s.gender, s.dob, s.blood_group, s.status, s.address, s.city
         FROM students s JOIN users u ON u.id = s.user_id
         LEFT JOIN classes c ON c.id = s.class_id LEFT JOIN sections sec ON sec.id = s.section_id
         WHERE s.tenant_id = ?
         ORDER BY s.admission_no`,
        [tenantId]
      ),
    import: async (rows, _user, tenantId = 1) => {
      const hash = await bcrypt.hash('hinok123', 10);
      let n = 0;
      for (const r of rows) {
        if (!r.admission_no || !r.name) continue;
        const { cid, sid } = await sectionId(r.class_name, r.section_name || 'A', tenantId);
        const existing = await query('SELECT s.id, s.user_id FROM students s WHERE admission_no = ? AND tenant_id = ?', [r.admission_no, tenantId]);
        if (existing[0]) {
          await query(
            `UPDATE students SET roll_no=?, class_id=?, section_id=?, gender=?, dob=?, blood_group=?, status=?, address=?, city=? WHERE id=? AND tenant_id=?`,
            [r.roll_no || null, cid, sid, r.gender || 'other', r.dob || null, r.blood_group || null, r.status || 'active', r.address || null, r.city || null, existing[0].id, tenantId]
          );
          await query('UPDATE users SET name=?, email=COALESCE(?, email), phone=? WHERE id=? AND tenant_id=?', [
            r.name, r.email || null, r.phone || null, existing[0].user_id, tenantId
          ]);
        } else {
          const email = r.email || `${r.admission_no.toLowerCase()}@hinok.school`;
          const u = await query(
            'INSERT INTO users (tenant_id, name, email, password_hash, role, phone) VALUES (?, ?, ?, ?, "student", ?)',
            [tenantId, r.name, email, hash, r.phone || null]
          );
          await query(
            `INSERT INTO students (tenant_id, user_id, admission_no, roll_no, class_id, section_id, gender, dob, blood_group, status, address, city, admission_date)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURDATE())`,
            [tenantId, u.insertId, r.admission_no, r.roll_no || null, cid, sid, r.gender || 'other', r.dob || null, r.blood_group || null, r.status || 'active', r.address || null, r.city || null]
          );
        }
        n++;
      }
      return n;
    },
  },
  staff: {
    roles: ['admin'],
    export: (_user, tenantId = 1) =>
      query(
        `SELECT st.employee_id, u.name, u.email, u.phone, u.role, st.department, st.designation, st.salary, st.status
         FROM staff st JOIN users u ON u.id = st.user_id
         WHERE st.tenant_id = ?
         ORDER BY st.employee_id`,
        [tenantId]
      ),
    import: async (rows, _user, tenantId = 1) => {
      const hash = await bcrypt.hash('hinok123', 10);
      let n = 0;
      for (const r of rows) {
        if (!r.employee_id || !r.name) continue;
        const existing = await query('SELECT * FROM staff WHERE employee_id = ? AND tenant_id = ?', [r.employee_id, tenantId]);
        if (existing[0]) {
          await query(
            'UPDATE staff SET department=?, designation=?, salary=?, status=? WHERE id=? AND tenant_id=?',
            [r.department, r.designation, r.salary || 0, r.status || 'active', existing[0].id, tenantId]
          );
          await query('UPDATE users SET name=?, email=COALESCE(?, email), phone=?, role=? WHERE id=? AND tenant_id=?', [
            r.name, r.email || null, r.phone || null, r.role || 'teacher', existing[0].user_id, tenantId
          ]);
        } else {
          const u = await query(
            'INSERT INTO users (tenant_id, name, email, password_hash, role, phone) VALUES (?, ?, ?, ?, ?, ?)',
            [tenantId, r.name, r.email, hash, r.role || 'teacher', r.phone || null]
          );
          await query(
            'INSERT INTO staff (tenant_id, user_id, employee_id, department, designation, salary) VALUES (?, ?, ?, ?, ?, ?)',
            [tenantId, u.insertId, r.employee_id, r.department, r.designation, r.salary || 0]
          );
        }
        n++;
      }
      return n;
    },
  },
  admissions: {
    roles: ['admin', 'teacher', 'accountant'],
    export: (_user, tenantId = 1) => query('SELECT child_name, dob, gender, applying_class, parent_name, phone, email, status, source, notes FROM admission_enquiries WHERE tenant_id = ? ORDER BY id', [tenantId]),
    import: async (rows, _user, tenantId = 1) => {
      let n = 0;
      for (const r of rows) {
        if (!r.child_name) continue;
        await query(
          `INSERT INTO admission_enquiries (tenant_id, child_name, dob, gender, applying_class, parent_name, phone, email, status, source, notes)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [tenantId, r.child_name, r.dob || null, r.gender || 'other', r.applying_class, r.parent_name, r.phone, r.email, r.status || 'new', r.source, r.notes]
        );
        n++;
      }
      return n;
    },
  },
  attendance: {
    roles: ['admin', 'teacher'],
    export: (_user, tenantId = 1) =>
      query(
        `SELECT s.admission_no, u.name, a.attend_date, a.status, c.name AS class_name
         FROM attendance a JOIN students s ON s.id = a.student_id JOIN users u ON u.id = s.user_id
         LEFT JOIN classes c ON c.id = s.class_id
         WHERE a.tenant_id = ?
         ORDER BY a.attend_date, s.admission_no`,
        [tenantId]
      ),
    import: async (rows, user, tenantId = 1) => {
      let n = 0;
      for (const r of rows) {
        const sid = await studentId(r.admission_no, tenantId);
        if (!sid || !r.attend_date) continue;
        await query(
          `INSERT INTO attendance (tenant_id, student_id, attend_date, status, marked_by)
           VALUES (?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE status = VALUES(status)`,
          [tenantId, sid, r.attend_date, r.status || 'present', user.id]
        );
        n++;
      }
      return n;
    },
  },
  homework: {
    roles: ['admin', 'teacher'],
    export: (_user, tenantId = 1) =>
      query(
        `SELECT a.title, a.description, a.due_date, c.name AS class_name, sub.name AS subject_name
         FROM assignments a JOIN classes c ON c.id = a.class_id JOIN subjects sub ON sub.id = a.subject_id
         WHERE a.tenant_id = ?`,
        [tenantId]
      ),
    import: async (rows, _user, tenantId = 1) => {
      let n = 0;
      for (const r of rows) {
        const cid = await classId(r.class_name, tenantId);
        const sub = await subjectId(r.subject_name, tenantId);
        if (!cid || !sub || !r.title) continue;
        await query(
          'INSERT INTO assignments (tenant_id, class_id, subject_id, title, description, due_date) VALUES (?, ?, ?, ?, ?, ?)',
          [tenantId, cid, sub, r.title, r.description, r.due_date || null]
        );
        n++;
      }
      return n;
    },
  },
  fees: {
    roles: ['admin', 'accountant'],
    export: (_user, tenantId = 1) =>
      query(
        `SELECT s.admission_no, u.name, fh.name AS head, fi.amount, fi.due_date, fi.status
         FROM fee_invoices fi JOIN students s ON s.id = fi.student_id JOIN users u ON u.id = s.user_id
         JOIN fee_heads fh ON fh.id = fi.fee_head_id
         WHERE fi.tenant_id = ?
         ORDER BY s.admission_no`,
        [tenantId]
      ),
    import: async (rows, _user, tenantId = 1) => {
      let n = 0;
      for (const r of rows) {
        const sid = await studentId(r.admission_no, tenantId);
        const head = (await query('SELECT id FROM fee_heads WHERE name = ? AND tenant_id = ?', [r.head, tenantId]))[0];
        if (!sid || !head) continue;
        await query(
          `INSERT INTO fee_invoices (tenant_id, student_id, fee_head_id, amount, due_date, status, academic_year_id)
           VALUES (?, ?, ?, ?, ?, ?, 1)`,
          [tenantId, sid, head.id, r.amount || 0, r.due_date || null, r.status || 'pending']
        );
        n++;
      }
      return n;
    },
  },
  library: {
    roles: ['admin', 'librarian', 'teacher'],
    export: (_user, tenantId = 1) => query('SELECT title, author, isbn, category, copies, available, shelf FROM books WHERE tenant_id = ? ORDER BY title', [tenantId]),
    import: async (rows, _user, tenantId = 1) => {
      let n = 0;
      for (const r of rows) {
        if (!r.title) continue;
        const existing = r.isbn ? await query('SELECT id FROM books WHERE isbn = ? AND tenant_id = ?', [r.isbn, tenantId]) : [];
        if (existing[0]) {
          await query(
            'UPDATE books SET title=?, author=?, category=?, copies=?, available=?, shelf=? WHERE id=? AND tenant_id=?',
            [r.title, r.author, r.category, r.copies || 1, r.available || r.copies || 1, r.shelf, existing[0].id, tenantId]
          );
        } else {
          await query(
            'INSERT INTO books (tenant_id, title, author, isbn, category, copies, available, shelf) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [tenantId, r.title, r.author, r.isbn, r.category, r.copies || 1, r.available || r.copies || 1, r.shelf]
          );
        }
        n++;
      }
      return n;
    },
  },
  transport: {
    roles: ['admin', 'transport'],
    export: (_user, tenantId = 1) =>
      query(
        `SELECT u.name, s.admission_no, r.name AS route_name, rs.name AS stop_name, v.number AS vehicle_number
         FROM student_transport stt
         JOIN students s ON s.id = stt.student_id JOIN users u ON u.id = s.user_id
         JOIN routes r ON r.id = stt.route_id
         LEFT JOIN route_stops rs ON rs.id = stt.stop_id
         LEFT JOIN vehicles v ON v.id = r.vehicle_id
         WHERE stt.tenant_id = ?`,
        [tenantId]
      ),
    import: async (rows, _user, tenantId = 1) => {
      let n = 0;
      for (const r of rows) {
        const sid = await studentId(r.admission_no, tenantId);
        const route = (await query('SELECT id FROM routes WHERE name = ? AND tenant_id = ?', [r.route_name, tenantId]))[0];
        if (!sid || !route) continue;
        const stop = r.stop_name
          ? (await query('SELECT id FROM route_stops WHERE route_id = ? AND name = ? AND tenant_id = ?', [route.id, r.stop_name, tenantId]))[0]
          : null;
        await query('INSERT INTO student_transport (tenant_id, student_id, route_id, stop_id) VALUES (?, ?, ?, ?)', [
          tenantId, sid, route.id, stop?.id || null,
        ]);
        n++;
      }
      return n;
    },
  },
  hostel: {
    roles: ['admin'],
    export: (_user, tenantId = 1) =>
      query(
        `SELECT u.name, s.admission_no, h.name AS hostel_name, r.room_no, a.from_date, a.status
         FROM hostel_allocations a
         JOIN students s ON s.id = a.student_id JOIN users u ON u.id = s.user_id
         JOIN hostel_rooms r ON r.id = a.room_id JOIN hostels h ON h.id = r.hostel_id
         WHERE a.tenant_id = ?`,
        [tenantId]
      ),
    import: async (rows, _user, tenantId = 1) => {
      let n = 0;
      for (const r of rows) {
        const sid = await studentId(r.admission_no, tenantId);
        const room = (await query(
          `SELECT r.id FROM hostel_rooms r JOIN hostels h ON h.id = r.hostel_id WHERE h.name = ? AND r.room_no = ? AND h.tenant_id = ?`,
          [r.hostel_name, r.room_no, tenantId]
        ))[0];
        if (!sid || !room) continue;
        await query(
          `INSERT INTO hostel_allocations (tenant_id, student_id, room_id, from_date, status) VALUES (?, ?, ?, ?, ?)`,
          [tenantId, sid, room.id, r.from_date || new Date().toISOString().slice(0, 10), r.status || 'active']
        );
        n++;
      }
      return n;
    },
  },
  notices: {
    roles: ['admin', 'teacher'],
    export: (_user, tenantId = 1) => query('SELECT title, body, audience, pinned, created_at FROM notices WHERE tenant_id = ? ORDER BY id', [tenantId]),
    import: async (rows, user, tenantId = 1) => {
      let n = 0;
      for (const r of rows) {
        if (!r.title) continue;
        await query(
          'INSERT INTO notices (tenant_id, title, body, audience, pinned, created_by) VALUES (?, ?, ?, ?, ?, ?)',
          [tenantId, r.title, r.body, r.audience || 'all', r.pinned === '1' || r.pinned === 'true' ? 1 : 0, user.id]
        );
        n++;
      }
      return n;
    },
  },
  events: {
    roles: ['admin', 'teacher'],
    export: (_user, tenantId = 1) => query('SELECT title, description, start_at, end_at, venue, kind FROM events WHERE tenant_id = ? ORDER BY start_at', [tenantId]),
    import: async (rows, _user, tenantId = 1) => {
      let n = 0;
      for (const r of rows) {
        if (!r.title) continue;
        await query(
          'INSERT INTO events (tenant_id, title, description, start_at, end_at, venue, kind) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [tenantId, r.title, r.description, r.start_at || null, r.end_at || null, r.venue, r.kind]
        );
        n++;
      }
      return n;
    },
  },
  discipline: {
    roles: ['admin', 'teacher'],
    export: (_user, tenantId = 1) =>
      query(
        `SELECT s.admission_no, u.name, i.type, i.description, i.action, i.occurred_at
         FROM incidents i JOIN students s ON s.id = i.student_id JOIN users u ON u.id = s.user_id
         WHERE i.tenant_id = ?`,
        [tenantId]
      ),
    import: async (rows, user, tenantId = 1) => {
      let n = 0;
      for (const r of rows) {
        const sid = await studentId(r.admission_no, tenantId);
        if (!sid) continue;
        await query(
          'INSERT INTO incidents (tenant_id, student_id, type, description, action, reported_by, occurred_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [tenantId, sid, r.type, r.description, r.action, user.id, r.occurred_at || null]
        );
        n++;
      }
      return n;
    },
  },
  inventory: {
    roles: ['admin', 'accountant', 'teacher'],
    export: (_user, tenantId = 1) => query('SELECT name, category, quantity, unit, reorder_level, location FROM inventory_items WHERE tenant_id = ? ORDER BY name', [tenantId]),
    import: async (rows, _user, tenantId = 1) => {
      let n = 0;
      for (const r of rows) {
        if (!r.name) continue;
        const existing = await query('SELECT id FROM inventory_items WHERE name = ? AND tenant_id = ?', [r.name, tenantId]);
        if (existing[0]) {
          await query(
            'UPDATE inventory_items SET category=?, quantity=?, unit=?, reorder_level=?, location=? WHERE id=? AND tenant_id=?',
            [r.category, r.quantity || 0, r.unit || 'pcs', r.reorder_level || 5, r.location, existing[0].id, tenantId]
          );
        } else {
          await query(
            'INSERT INTO inventory_items (tenant_id, name, category, quantity, unit, reorder_level, location) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [tenantId, r.name, r.category, r.quantity || 0, r.unit || 'pcs', r.reorder_level || 5, r.location]
          );
        }
        n++;
      }
      return n;
    },
  },
  leaves: {
    roles: ['admin', 'teacher', 'student'],
    export: (_user, tenantId = 1) =>
      query(
        `SELECT u.name, u.email, l.from_date, l.to_date, l.reason, l.status
         FROM leaves l JOIN users u ON u.id = l.user_id
         WHERE l.tenant_id = ?`,
        [tenantId]
      ),
    import: async (rows, _user, tenantId = 1) => {
      let n = 0;
      for (const r of rows) {
        const user = (await query('SELECT id FROM users WHERE (email = ? OR name = ?) AND tenant_id = ?', [r.email, r.name, tenantId]))[0];
        if (!user || !r.from_date) continue;
        await query(
          'INSERT INTO leaves (tenant_id, user_id, from_date, to_date, reason, status) VALUES (?, ?, ?, ?, ?, ?)',
          [tenantId, user.id, r.from_date, r.to_date, r.reason, r.status || 'pending']
        );
        n++;
      }
      return n;
    },
  },
  certificates: {
    roles: ['admin'],
    export: (_user, tenantId = 1) =>
      query(
        `SELECT c.serial_no, s.admission_no, u.name, c.type, c.issued_on, c.remarks
         FROM certificates c JOIN students s ON s.id = c.student_id JOIN users u ON u.id = s.user_id
         WHERE c.tenant_id = ?`,
        [tenantId]
      ),
    import: async (rows, _user, tenantId = 1) => {
      let n = 0;
      for (const r of rows) {
        const sid = await studentId(r.admission_no, tenantId);
        if (!sid || !r.type) continue;
        await query(
          'INSERT INTO certificates (tenant_id, student_id, type, serial_no, issued_on, remarks) VALUES (?, ?, ?, ?, ?, ?)',
          [tenantId, sid, r.type, r.serial_no || `HIS-IMP-${Date.now()}`, r.issued_on || new Date().toISOString().slice(0, 10), r.remarks]
        );
        n++;
      }
      return n;
    },
  },
  academics: {
    roles: ['admin', 'teacher'],
    export: (_user, tenantId = 1) =>
      query(
        `SELECT c.name AS class_name, sub.name AS subject_name, sub.code, u.name AS teacher_name
         FROM class_subjects cs
         JOIN classes c ON c.id = cs.class_id JOIN subjects sub ON sub.id = cs.subject_id
         LEFT JOIN staff st ON st.id = cs.teacher_id LEFT JOIN users u ON u.id = st.user_id
         WHERE cs.tenant_id = ?`,
        [tenantId]
      ),
    import: async (rows, _user, tenantId = 1) => {
      let n = 0;
      for (const r of rows) {
        const cid = await classId(r.class_name, tenantId);
        let sub = await subjectId(r.subject_name, tenantId);
        if (!sub && r.subject_name) {
          const ins = await query('INSERT INTO subjects (tenant_id, name, code, kind) VALUES (?, ?, ?, "core")', [
            tenantId, r.subject_name, r.code || r.subject_name.slice(0, 3).toUpperCase(),
          ]);
          sub = ins.insertId;
        }
        const tid = r.teacher_name ? await staffId(r.teacher_email || r.teacher_name, tenantId) : null;
        if (!cid || !sub) continue;
        await query('INSERT INTO class_subjects (tenant_id, class_id, subject_id, teacher_id) VALUES (?, ?, ?, ?)', [tenantId, cid, sub, tid]);
        n++;
      }
      return n;
    },
  },
  exams: {
    roles: ['admin', 'teacher'],
    export: (_user, tenantId = 1) =>
      query(
        `SELECT e.name AS exam_name, s.admission_no, u.name, sub.name AS subject_name, m.marks_obtained, m.max_marks, m.grade
         FROM marks m JOIN exams e ON e.id = m.exam_id JOIN students s ON s.id = m.student_id
         JOIN users u ON u.id = s.user_id JOIN subjects sub ON sub.id = m.subject_id
         WHERE m.tenant_id = ?`,
        [tenantId]
      ),
    import: async (rows, _user, tenantId = 1) => {
      let n = 0;
      for (const r of rows) {
        const exam = (await query('SELECT id FROM exams WHERE name = ? AND tenant_id = ?', [r.exam_name, tenantId]))[0];
        const sid = await studentId(r.admission_no, tenantId);
        const sub = await subjectId(r.subject_name, tenantId);
        if (!exam || !sid || !sub) continue;
        const max = r.max_marks || 80;
        const score = r.marks_obtained;
        const pct = (Number(score) / Number(max)) * 100;
        const g = r.grade || (pct >= 90 ? 'A1' : pct >= 80 ? 'A2' : pct >= 70 ? 'B1' : pct >= 60 ? 'B2' : pct >= 50 ? 'C1' : pct >= 40 ? 'C2' : 'D');
        await query(
          `INSERT INTO marks (tenant_id, exam_id, student_id, subject_id, marks_obtained, max_marks, grade)
           VALUES (?, ?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE marks_obtained=VALUES(marks_obtained), max_marks=VALUES(max_marks), grade=VALUES(grade)`,
          [tenantId, exam.id, sid, sub, score, max, g]
        );
        n++;
      }
      return n;
    },
  },
  timetable: {
    roles: ['admin', 'teacher'],
    export: (_user, tenantId = 1) =>
      query(
        `SELECT c.name AS class_name, sec.name AS section_name, t.day_of_week, p.name AS period_name,
                sub.name AS subject_name, u.name AS teacher_name, t.room
         FROM timetable t JOIN classes c ON c.id = t.class_id JOIN sections sec ON sec.id = t.section_id
         JOIN periods p ON p.id = t.period_id
         LEFT JOIN subjects sub ON sub.id = t.subject_id
         LEFT JOIN staff st ON st.id = t.teacher_id LEFT JOIN users u ON u.id = st.user_id
         WHERE t.tenant_id = ?`,
        [tenantId]
      ),
    import: async (rows, _user, tenantId = 1) => {
      let n = 0;
      for (const r of rows) {
        const { cid, sid } = await sectionId(r.class_name, r.section_name, tenantId);
        const period = (await query('SELECT id FROM periods WHERE name = ? AND tenant_id = ?', [r.period_name, tenantId]))[0];
        const sub = await subjectId(r.subject_name, tenantId);
        const tid = await staffId(r.teacher_name, tenantId);
        if (!cid || !sid || !period) continue;
        await query(
          `INSERT INTO timetable (tenant_id, class_id, section_id, day_of_week, period_id, subject_id, teacher_id, room)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [tenantId, cid, sid, r.day_of_week || 1, period.id, sub, tid, r.room]
        );
        n++;
      }
      return n;
    },
  },
  messages: {
    roles: ['admin', 'teacher', 'student', 'parent'],
    export: async (user, tenantId = 1) =>
      query(
        `SELECT fu.name AS from_name, tu.name AS to_name, m.subject, m.body, m.created_at
         FROM messages m JOIN users fu ON fu.id = m.from_user_id JOIN users tu ON tu.id = m.to_user_id
         WHERE m.tenant_id = ? AND (m.from_user_id = ? OR m.to_user_id = ?)`,
        [tenantId, user.id, user.id]
      ),
    import: async () => {
      throw new Error('Messages cannot be imported');
    },
  },
  settings: {
    roles: ['admin'],
    export: (_user, tenantId = 1) =>
      query('SELECT name, motto, address, city, phone, email, affiliation, principal FROM school_settings WHERE tenant_id = ?', [tenantId]),
    import: async (rows, _user, tenantId = 1) => {
      const r = rows[0];
      if (!r || !r.name) return 0;
      await query(
        'UPDATE school_settings SET name=?, motto=?, address=?, city=?, phone=?, email=?, affiliation=?, principal=? WHERE tenant_id=?',
        [r.name, r.motto, r.address, r.city, r.phone, r.email, r.affiliation, r.principal, tenantId]
      );
      return 1;
    },
  },
};

router.get('/:resource', async (req, res, next) => {
  try {
    const spec = catalog[req.params.resource];
    if (!spec) return res.status(404).json({ error: 'Unknown export' });
    if (req.user.role !== 'admin' && !spec.roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Not allowed' });
    }
    const tenantId = req.tenantId || req.user.tenant_id || 1;
    const rows = await spec.export(req.user, tenantId);
    const csv = toCsv(rows);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="hinok-${req.params.resource}.csv"`);
    res.send(csv || 'id\n');
  } catch (e) {
    next(e);
  }
});

router.post('/:resource', async (req, res, next) => {
  try {
    const spec = catalog[req.params.resource];
    if (!spec) return res.status(404).json({ error: 'Unknown import' });
    if (req.user.role !== 'admin' && !spec.roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Not allowed' });
    }
    const tenantId = req.tenantId || req.user.tenant_id || 1;
    const rows = parseCsv(req.body.csv || '');
    validateCsvRows(req.params.resource, rows);
    await validateRelations(req.params.resource, rows, tenantId);
    const count = await spec.import(rows, req.user, tenantId);
    res.json({ ok: true, count });
  } catch (e) {
    next(e);
  }
});

export default router;
