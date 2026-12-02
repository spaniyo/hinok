import bcrypt from 'bcryptjs';
import { query } from './db.js';

function grade(score, max) {
  const pct = (Number(score) / Number(max)) * 100;
  if (pct >= 90) return 'A1';
  if (pct >= 80) return 'A2';
  if (pct >= 70) return 'B1';
  if (pct >= 60) return 'B2';
  if (pct >= 50) return 'C1';
  if (pct >= 40) return 'C2';
  return 'D';
}

export async function seedIfEmpty() {
  const existing = await query('SELECT COUNT(*) AS n FROM users');
  if (existing[0].n > 0) return false;

  const hash = await bcrypt.hash('hinok123', 10);

  await query(
    `INSERT INTO academic_years (name, start_date, end_date, is_current)
     VALUES ('2026-27', '2026-04-01', '2027-03-31', 1)`
  );
  const yearId = 1;

  await query(
    `INSERT INTO school_settings (name, motto, address, city, phone, email, affiliation, principal, academic_year_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      'Hinok International School',
      'Rooted learning. Quiet excellence.',
      '12 Cypress Grove, Whitefield',
      'Bengaluru',
      '+91 80 4500 2100',
      'office@hinok.school',
      'CBSE',
      'Dr. Meera Nambiar',
      yearId,
    ]
  );

  const classRows = [
    ['Nursery', 0, 0],
    ['LKG', 0, 1],
    ['UKG', 0, 2],
    ['I', 1, 3],
    ['II', 2, 4],
    ['III', 3, 5],
    ['IV', 4, 6],
    ['V', 5, 7],
    ['VI', 6, 8],
    ['VII', 7, 9],
    ['VIII', 8, 10],
    ['IX', 9, 11],
    ['X', 10, 12],
    ['XI', 11, 13],
    ['XII', 12, 14],
  ];
  for (const [name, gradeLevel, sort] of classRows) {
    await query(
      'INSERT INTO classes (name, grade_level, sort_order) VALUES (?, ?, ?)',
      [name, gradeLevel, sort]
    );
  }

  const staffPeople = [
    ['Asha Rao', 'admin@hinok.school', 'admin', '9845011001', 'HIS-ADM-01', 'Administration', 'Principal', 'PhD Education', 180000],
    ['Ravi Menon', 'teacher@hinok.school', 'teacher', '9845011002', 'HIS-TCH-01', 'Mathematics', 'PGT Mathematics', 'MSc, BEd', 72000],
    ['Leela Iyer', 'leela@hinok.school', 'teacher', '9845011003', 'HIS-TCH-02', 'Science', 'PGT Physics', 'MSc Physics', 70000],
    ['Farhan Qureshi', 'farhan@hinok.school', 'teacher', '9845011004', 'HIS-TCH-03', 'English', 'TGT English', 'MA English', 58000],
    ['Priya Das', 'priya@hinok.school', 'teacher', '9845011005', 'HIS-TCH-04', 'Social Science', 'TGT SST', 'MA History', 56000],
    ['Anita Kulkarni', 'accounts@hinok.school', 'accountant', '9845011006', 'HIS-ACC-01', 'Accounts', 'Finance Officer', 'MCom', 65000],
    ['Suresh Bhat', 'library@hinok.school', 'librarian', '9845011007', 'HIS-LIB-01', 'Library', 'Librarian', 'MLISc', 48000],
    ['Joseph Dsouza', 'transport@hinok.school', 'transport', '9845011008', 'HIS-TRN-01', 'Transport', 'Transport In-charge', 'Diploma', 42000],
  ];

  const staffIds = [];
  for (const [name, email, role, phone, emp, dept, desig, qual, salary] of staffPeople) {
    const u = await query(
      'INSERT INTO users (name, email, password_hash, role, phone) VALUES (?, ?, ?, ?, ?)',
      [name, email, hash, role, phone]
    );
    const s = await query(
      `INSERT INTO staff (user_id, employee_id, department, designation, joining_date, qualification, salary)
       VALUES (?, ?, ?, ?, '2019-06-01', ?, ?)`,
      [u.insertId, emp, dept, desig, qual, salary]
    );
    staffIds.push(s.insertId);
  }

  const classMap = {};
  const classes = await query('SELECT * FROM classes');
  for (const c of classes) classMap[c.name] = c.id;

  for (const cls of ['VIII', 'IX', 'X', 'XI', 'XII']) {
    for (const sec of ['A', 'B']) {
      const teacherId = sec === 'A' ? staffIds[1] : staffIds[2];
      await query(
        'INSERT INTO sections (class_id, name, capacity, class_teacher_id) VALUES (?, ?, 36, ?)',
        [classMap[cls], sec, teacherId]
      );
    }
  }
  for (const cls of ['Nursery', 'LKG', 'UKG', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII']) {
    await query(
      'INSERT INTO sections (class_id, name, capacity, class_teacher_id) VALUES (?, "A", 30, ?)',
      [classMap[cls], staffIds[3]]
    );
  }

  const subjects = [
    ['English', 'ENG', 'language'],
    ['Hindi', 'HIN', 'language'],
    ['Mathematics', 'MAT', 'core'],
    ['Physics', 'PHY', 'core'],
    ['Chemistry', 'CHE', 'core'],
    ['Biology', 'BIO', 'core'],
    ['Science', 'SCI', 'core'],
    ['Social Science', 'SST', 'core'],
    ['Computer Science', 'CSC', 'elective'],
    ['Physical Education', 'PED', 'elective'],
    ['Art', 'ART', 'elective'],
  ];
  for (const [name, code, kind] of subjects) {
    await query('INSERT INTO subjects (name, code, kind) VALUES (?, ?, ?)', [name, code, kind]);
  }
  const subjectRows = await query('SELECT * FROM subjects');
  const subMap = Object.fromEntries(subjectRows.map((s) => [s.name, s.id]));

  const ixId = classMap.IX;
  const xId = classMap.X;
  const mapping = [
    [ixId, 'English', staffIds[3]],
    [ixId, 'Mathematics', staffIds[1]],
    [ixId, 'Science', staffIds[2]],
    [ixId, 'Social Science', staffIds[4]],
    [ixId, 'Hindi', staffIds[3]],
    [ixId, 'Computer Science', staffIds[1]],
    [xId, 'English', staffIds[3]],
    [xId, 'Mathematics', staffIds[1]],
    [xId, 'Science', staffIds[2]],
    [xId, 'Social Science', staffIds[4]],
    [xId, 'Computer Science', staffIds[1]],
  ];
  for (const [cid, sname, tid] of mapping) {
    await query(
      'INSERT INTO class_subjects (class_id, subject_id, teacher_id) VALUES (?, ?, ?)',
      [cid, subMap[sname], tid]
    );
  }

  const ixA = await query('SELECT id FROM sections WHERE class_id = ? AND name = "A"', [ixId]);
  const ixB = await query('SELECT id FROM sections WHERE class_id = ? AND name = "B"', [ixId]);
  const xA = await query('SELECT id FROM sections WHERE class_id = ? AND name = "A"', [xId]);

  const first = [
    'Aanya', 'Diya', 'Ishaan', 'Kabir', 'Meera', 'Neel', 'Pari', 'Reyansh',
    'Sana', 'Vihaan', 'Zara', 'Arjun', 'Kiara', 'Omar', 'Tara', 'Advait',
    'Anika', 'Dev', 'Myra', 'Rohan', 'Sara', 'Yash', 'Inaaya', 'Kabira',
  ];
  const last = ['Nair', 'Sharma', 'Reddy', 'Khan', 'Patel', 'Fernandes', 'Iyer', 'Das', 'Gowda', 'Menon', 'Joshi', 'Kapoor'];

  const studentIds = [];
  let roll = 1;
  const placements = [
    ...Array(12).fill([ixId, ixA[0].id]),
    ...Array(8).fill([ixId, ixB[0].id]),
    ...Array(8).fill([xId, xA[0].id]),
  ];

  for (let i = 0; i < placements.length; i++) {
    const [cid, sid] = placements[i];
    const name = `${first[i % first.length]} ${last[i % last.length]}`;
    const email = `student${i + 1}@hinok.school`;
    const u = await query(
      'INSERT INTO users (name, email, password_hash, role, phone) VALUES (?, ?, ?, "student", ?)',
      [name, email, hash, `98450${12000 + i}`]
    );
    const adm = `HIS26${String(1001 + i)}`;
    const gender = i % 2 === 0 ? 'female' : 'male';
    const st = await query(
      `INSERT INTO students (user_id, admission_no, roll_no, class_id, section_id, dob, gender, blood_group, category, address, city, state, pincode, admission_date, medical_notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'General', ?, 'Bengaluru', 'Karnataka', '560066', '2024-04-02', NULL)`,
      [
        u.insertId,
        adm,
        (i % 12) + 1,
        cid,
        sid,
        `2011-0${(i % 8) + 1}-${String((i % 27) + 1).padStart(2, '0')}`,
        gender,
        ['O+', 'A+', 'B+', 'AB+'][i % 4],
        `${12 + i} Maple Lane, Whitefield`,
      ]
    );
    studentIds.push(st.insertId);
    roll += 1;
  }

  const demoStudentUser = await query('SELECT user_id FROM students WHERE id = ?', [studentIds[0]]);
  await query('UPDATE users SET email = "student@hinok.school" WHERE id = ?', [demoStudentUser[0].user_id]);

  const parentUser = await query(
    'INSERT INTO users (name, email, password_hash, role, phone) VALUES (?, ?, ?, "parent", ?)',
    ['Nikhil Nair', 'parent@hinok.school', hash, '9845099001']
  );
  for (const sid of studentIds.slice(0, 2)) {
    const stu = await query('SELECT * FROM students s JOIN users u ON u.id = s.user_id WHERE s.id = ?', [sid]);
    await query(
      `INSERT INTO guardians (student_id, user_id, name, relation, phone, email, occupation, is_primary)
       VALUES (?, ?, 'Nikhil Nair', 'Father', '9845099001', 'parent@hinok.school', 'Architect', 1)`,
      [sid, parentUser.insertId]
    );
    await query(
      `INSERT INTO guardians (student_id, name, relation, phone, occupation, is_primary)
       VALUES (?, ?, 'Mother', '9845099002', 'Paediatrician', 0)`,
      [sid, stu[0].name.includes('Aanya') ? 'Radhika Nair' : 'Parent Guardian']
    );
  }
  for (const sid of studentIds.slice(2)) {
    await query(
      `INSERT INTO guardians (student_id, name, relation, phone, occupation, is_primary)
       VALUES (?, 'Guardian', 'Father', '9845088000', 'Professional', 1)`,
      [sid]
    );
  }

  const enquiries = [
    ['Aditi Rao', '2019-03-12', 'female', 'I', 'Kavitha Rao', 'new', 'Website'],
    ['Milan Shah', '2012-07-04', 'male', 'IX', 'Pooja Shah', 'scheduled', 'Walk-in'],
    ['Harini G', '2011-11-21', 'female', 'X', 'Gopal G', 'offered', 'Referral'],
    ['Ibrahim Ali', '2018-01-09', 'male', 'II', 'Fatima Ali', 'contacted', 'Website'],
    ['Nisha Verma', '2010-05-16', 'female', 'XI', 'Rohit Verma', 'waitlisted', 'Open day'],
    ['Leo Dsouza', '2013-09-02', 'male', 'VIII', 'Maria Dsouza', 'admitted', 'Transfer'],
  ];
  for (const [child, dob, gender, cls, parent, status, source] of enquiries) {
    await query(
      `INSERT INTO admission_enquiries (child_name, dob, gender, applying_class, parent_name, phone, email, status, source, notes)
       VALUES (?, ?, ?, ?, ?, '9845070000', ?, ?, ?, 'Follow-up in office hours')`,
      [child, dob, gender, cls, parent, `${child.split(' ')[0].toLowerCase()}@mail.test`, status, source]
    );
  }

  const dates = [];
  for (let d = 3; d <= 21; d++) {
    const dt = new Date(2026, 7, d);
    if (dt.getDay() !== 0 && dt.getDay() !== 6) dates.push(`2026-08-${String(d).padStart(2, '0')}`);
  }
  for (const sid of studentIds) {
    for (const dt of dates) {
      const r = (sid + Number(dt.slice(-2))) % 17;
      const status = r === 0 ? 'absent' : r === 1 ? 'late' : r === 2 ? 'leave' : 'present';
      await query(
        'INSERT INTO attendance (student_id, attend_date, status, marked_by) VALUES (?, ?, ?, 2)',
        [sid, dt, status]
      );
    }
  }

  const periodDefs = [
    ['Homeroom', '08:00', '08:15'],
    ['Period 1', '08:20', '09:00'],
    ['Period 2', '09:05', '09:45'],
    ['Period 3', '09:50', '10:30'],
    ['Break', '10:30', '10:50'],
    ['Period 4', '10:50', '11:30'],
    ['Period 5', '11:35', '12:15'],
    ['Period 6', '12:20', '13:00'],
    ['Lunch', '13:00', '13:40'],
    ['Period 7', '13:40', '14:20'],
    ['Period 8', '14:25', '15:05'],
  ];
  for (let i = 0; i < periodDefs.length; i++) {
    const [name, start, end] = periodDefs[i];
    await query(
      'INSERT INTO periods (name, start_time, end_time, sort_order) VALUES (?, ?, ?, ?)',
      [name, start, end, i + 1]
    );
  }
  const periods = await query('SELECT * FROM periods WHERE name LIKE "Period%"');
  const weekSubjects = ['English', 'Mathematics', 'Science', 'Social Science', 'Hindi', 'Computer Science', 'Mathematics', 'English'];
  const sectionIXA = ixA[0].id;
  for (let day = 1; day <= 5; day++) {
    for (let p = 0; p < periods.length; p++) {
      const sname = weekSubjects[(day + p) % weekSubjects.length];
      const teacher =
        sname === 'Mathematics' || sname === 'Computer Science'
          ? staffIds[1]
          : sname === 'Science'
            ? staffIds[2]
            : sname === 'Social Science'
              ? staffIds[4]
              : staffIds[3];
      await query(
        `INSERT INTO timetable (class_id, section_id, day_of_week, period_id, subject_id, teacher_id, room)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [ixId, sectionIXA, day, periods[p].id, subMap[sname], teacher, `B-${100 + p}`]
      );
    }
  }

  await query(
    `INSERT INTO exams (name, term, academic_year_id, start_date, end_date, status)
     VALUES ('Mid-Term Assessment', 'Term 1', ?, '2026-09-08', '2026-09-18', 'completed'),
            ('Pre-Board', 'Term 2', ?, '2026-12-01', '2026-12-12', 'scheduled')`,
    [yearId, yearId]
  );
  const examSubjects = ['English', 'Mathematics', 'Science', 'Social Science', 'Computer Science'];
  for (const sname of examSubjects) {
    await query(
      `INSERT INTO exam_schedules (exam_id, class_id, subject_id, exam_date, max_marks, start_time)
       VALUES (1, ?, ?, '2026-09-10', 80, '09:00:00')`,
      [ixId, subMap[sname]]
    );
  }
  for (const sid of studentIds.filter((_, i) => i < 20)) {
    for (const sname of examSubjects) {
      const max = 80;
      const score = 48 + ((sid * subMap[sname]) % 32);
      await query(
        `INSERT INTO marks (exam_id, student_id, subject_id, marks_obtained, max_marks, grade)
         VALUES (1, ?, ?, ?, ?, ?)`,
        [sid, subMap[sname], score, max, grade(score, max)]
      );
    }
  }

  await query(
    `INSERT INTO assignments (class_id, section_id, subject_id, teacher_id, title, description, due_date)
     VALUES (?, ?, ?, ?, 'Quadratic equations worksheet', 'Complete exercise 4.3 and 4.4. Show working.', '2026-08-28'),
            (?, ?, ?, ?, 'Lab: Ohm’s law', 'Record observations and plot V-I graph.', '2026-08-26'),
            (?, ?, ?, ?, 'Poetry recitation', 'Prepare any two poems from Beehive.', '2026-08-30')`,
    [ixId, sectionIXA, subMap.Mathematics, staffIds[1], ixId, sectionIXA, subMap.Science, staffIds[2], ixId, sectionIXA, subMap.English, staffIds[3]]
  );
  for (const sid of studentIds.slice(0, 12)) {
    await query(
      `INSERT INTO assignment_submissions (assignment_id, student_id, submitted_at, status, score)
       VALUES (1, ?, ?, ?, ?)`,
      [sid, sid % 3 === 0 ? null : '2026-08-22 18:10:00', sid % 3 === 0 ? 'pending' : 'submitted', sid % 3 === 0 ? null : 8]
    );
  }

  const heads = [
    ['Tuition', 'term'],
    ['Transport', 'monthly'],
    ['Lab', 'annual'],
    ['Library', 'annual'],
    ['Examination', 'term'],
  ];
  for (const [name, freq] of heads) {
    await query('INSERT INTO fee_heads (name, frequency) VALUES (?, ?)', [name, freq]);
  }
  const amounts = { Tuition: 28500, Transport: 2200, Lab: 3500, Library: 1200, Examination: 1800 };
  const headRows = await query('SELECT * FROM fee_heads');
  for (const h of headRows) {
    await query(
      'INSERT INTO fee_structures (class_id, fee_head_id, amount, academic_year_id) VALUES (?, ?, ?, ?)',
      [ixId, h.id, amounts[h.name], yearId]
    );
    await query(
      'INSERT INTO fee_structures (class_id, fee_head_id, amount, academic_year_id) VALUES (?, ?, ?, ?)',
      [xId, h.id, amounts[h.name] + 1500, yearId]
    );
  }
  for (const sid of studentIds) {
    for (const h of headRows) {
      const amt = amounts[h.name];
      const status = sid % 5 === 0 && h.name === 'Tuition' ? 'overdue' : sid % 4 === 0 ? 'pending' : 'paid';
      const inv = await query(
        `INSERT INTO fee_invoices (student_id, fee_head_id, amount, due_date, status, academic_year_id)
         VALUES (?, ?, ?, '2026-08-10', ?, ?)`,
        [sid, h.id, amt, status, yearId]
      );
      if (status === 'paid') {
        await query(
          `INSERT INTO fee_payments (invoice_id, amount, method, txn_ref, received_by)
           VALUES (?, ?, 'upi', ?, 6)`,
          [inv.insertId, amt, `UPI${900000 + sid + h.id}`]
        );
      }
    }
  }

  const books = [
    ['To Kill a Mockingbird', 'Harper Lee', 'Fiction', 'A-12'],
    ['The Discovery of India', 'Jawaharlal Nehru', 'History', 'B-04'],
    ['NCERT Mathematics IX', 'NCERT', 'Textbook', 'T-01'],
    ['A Brief History of Time', 'Stephen Hawking', 'Science', 'C-09'],
    ['Wings of Fire', 'A.P.J. Abdul Kalam', 'Biography', 'B-11'],
    ['The Night Diary', 'Veera Hiranandani', 'Fiction', 'A-18'],
    ['Sapiens', 'Yuval Noah Harari', 'Non-fiction', 'C-02'],
    ['Harry Potter and the Philosopher’s Stone', 'J.K. Rowling', 'Fiction', 'A-01'],
  ];
  for (const [title, author, cat, shelf] of books) {
    await query(
      'INSERT INTO books (title, author, isbn, category, copies, available, shelf) VALUES (?, ?, ?, ?, 6, 4, ?)',
      [title, author, `978-${100000000 + title.length}`, cat, shelf]
    );
  }
  await query(
    `INSERT INTO book_issues (book_id, student_id, issue_date, due_date, status)
     VALUES (1, ?, '2026-08-12', '2026-08-26', 'issued'),
            (5, ?, '2026-08-04', '2026-08-18', 'overdue'),
            (3, ?, '2026-07-20', '2026-08-03', 'returned')`,
    [studentIds[0], studentIds[1], studentIds[2]]
  );
  await query('UPDATE book_issues SET return_date = "2026-08-02" WHERE status = "returned"');
  await query('UPDATE books SET available = available - 1 WHERE id IN (1,5)');

  await query(
    `INSERT INTO vehicles (number, type, capacity, driver_name, driver_phone) VALUES
     ('KA-03-HN-2211', 'Bus', 40, 'Ramesh Gowda', '9845012211'),
     ('KA-03-HN-3344', 'Bus', 32, 'Imran Pasha', '9845013344'),
     ('KA-03-HN-1188', 'Van', 12, 'Thomas', '9845011188')`
  );
  await query(
    `INSERT INTO routes (name, vehicle_id, morning_start, evening_start) VALUES
     ('Whitefield Loop', 1, '07:10:00', '15:20:00'),
     ('Indiranagar Line', 2, '07:00:00', '15:30:00')`
  );
  await query(
    `INSERT INTO route_stops (route_id, name, pickup_time, drop_time, fare, sort_order) VALUES
     (1, 'ITPL Gate', '07:15:00', '15:45:00', 2200, 1),
     (1, 'Hope Farm', '07:22:00', '15:38:00', 2200, 2),
     (1, 'Hinok Campus', '07:50:00', '15:20:00', 0, 3),
     (2, '100 Feet Road', '07:05:00', '16:00:00', 2500, 1),
     (2, 'Domlur', '07:18:00', '15:50:00', 2500, 2)`
  );
  await query(
    `INSERT INTO student_transport (student_id, route_id, stop_id) VALUES (?, 1, 1), (?, 1, 2), (?, 2, 4)`,
    [studentIds[0], studentIds[1], studentIds[3]]
  );

  await query(
    `INSERT INTO hostels (name, kind, warden, capacity) VALUES
     ('Cypress House', 'girls', 'Ms. Leela Iyer', 48),
     ('Cedar House', 'boys', 'Mr. Farhan Qureshi', 48)`
  );
  for (let i = 1; i <= 6; i++) {
    await query(
      'INSERT INTO hostel_rooms (hostel_id, room_no, occupancy, capacity) VALUES (1, ?, ?, 4), (2, ?, ?, 4)',
      [`G-${100 + i}`, i <= 2 ? 2 : 0, `B-${200 + i}`, i <= 2 ? 1 : 0]
    );
  }
  await query(
    `INSERT INTO hostel_allocations (student_id, room_id, from_date, status)
     VALUES (?, 1, '2026-04-01', 'active'), (?, 7, '2026-04-01', 'active')`,
    [studentIds[0], studentIds[1]]
  );
  await query('UPDATE hostel_rooms SET occupancy = 2 WHERE id = 1');
  await query('UPDATE hostel_rooms SET occupancy = 1 WHERE id = 7');

  await query(
    `INSERT INTO notices (title, body, audience, pinned, created_by) VALUES
     ('Independence Day assembly', 'Entire school gathers at the cedar court at 8:00 am. White and green dress code.', 'all', 1, 1),
     ('Mid-term mark entry deadline', 'Teachers to complete Term 1 marks by Friday 5 pm.', 'staff', 0, 1),
     ('Fee reminder — Term 1', 'Families with overdue tuition will receive a reminder SMS this week.', 'parents', 0, 1),
     ('Library week', 'Book fair in the atrium. Students may issue two extra titles.', 'students', 0, 1)`
  );

  await query(
    `INSERT INTO events (title, description, start_at, end_at, venue, kind) VALUES
     ('Investiture ceremony', 'Badge ceremony for the student council.', '2026-08-28 09:00:00', '2026-08-28 11:00:00', 'Cedar Court', 'Ceremony'),
     ('Inter-house science fair', 'Project displays and viva.', '2026-09-04 10:00:00', '2026-09-04 15:00:00', 'Lab Block', 'Academic'),
     ('Parent teacher meeting', 'IX and X families.', '2026-09-12 09:00:00', '2026-09-12 13:00:00', 'Classrooms', 'PTM'),
     ('Annual day rehearsals', 'Choir and drama.', '2026-09-20 14:00:00', '2026-09-20 17:00:00', 'Auditorium', 'Culture')`
  );

  await query(
    `INSERT INTO incidents (student_id, type, description, action, reported_by, occurred_at)
     VALUES (?, 'Late arrival', 'Reached school after homeroom three days this week.', 'Counsellor meeting scheduled', 2, '2026-08-19'),
            (?, 'Uniform', 'Sports shoes on a regular working day.', 'Verbal warning', 4, '2026-08-14')`,
    [studentIds[4], studentIds[7]]
  );

  await query(
    `INSERT INTO inventory_items (name, category, quantity, unit, reorder_level, location) VALUES
     ('A4 paper reams', 'Stationery', 42, 'ream', 10, 'Store A'),
     ('Lab beakers 250ml', 'Science', 18, 'pcs', 12, 'Chem lab'),
     ('Football', 'Sports', 9, 'pcs', 6, 'Sports store'),
     ('Projector bulb', 'ICT', 3, 'pcs', 4, 'AV room'),
     ('First-aid kits', 'Medical', 8, 'kit', 5, 'Infirmary')`
  );

  await query(
    `INSERT INTO leaves (user_id, from_date, to_date, reason, status, approved_by)
     VALUES (2, '2026-08-25', '2026-08-26', 'Family function', 'approved', 1),
            (?, '2026-08-27', '2026-08-28', 'Fever', 'pending', NULL)`,
    [demoStudentUser[0].user_id]
  );

  await query(
    `INSERT INTO certificates (student_id, type, serial_no, issued_on, remarks)
     VALUES (?, 'Bonafide', 'HIS-BON-2601', '2026-07-12', 'Visa documentation'),
            (?, 'Transfer Certificate', 'HIS-TC-2598', '2026-03-28', 'Relieving student — archived copy')`,
    [studentIds[0], studentIds[27] || studentIds[0]]
  );

  await query(
    `INSERT INTO messages (from_user_id, to_user_id, subject, body)
     VALUES (1, 2, 'Timetable lock', 'Please review IX-A periods before we publish to families.'),
            (2, 9, 'Math support', 'Aanya, extra help is on Thursday after Period 8 in B-204.')`
  );

  return true;
}
