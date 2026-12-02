const BASE = 'http://localhost:4000/api';

async function run() {
  console.log('========================================================================');
  console.log('       EXHAUSTIVE 117-ENDPOINT AUDIT & DEEP VERIFICATION SUITE          ');
  console.log('========================================================================\n');

  let passed = 0;
  let failed = 0;
  let error500List = [];
  let token = '';

  async function call(method, path, body = null, desc = '') {
    const start = Date.now();
    try {
      const headers = {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      };
      const options = {
        method,
        headers,
        ...(body ? { body: JSON.stringify(body) } : {}),
      };
      const res = await fetch(`${BASE}${path}`, options);
      const duration = Date.now() - start;
      let resBody;
      try {
        resBody = await res.json();
      } catch (e) {
        resBody = '<non-json>';
      }

      if (res.status >= 500) {
        failed++;
        error500List.push({ method, path, status: res.status, body: resBody, desc });
        console.log(`❌ [500 ERROR] ${method.padEnd(6)} ${path} (${duration}ms) — ${desc}`);
        console.log(`   Response:`, JSON.stringify(resBody).slice(0, 160));
        return { ok: false, status: res.status, body: resBody };
      } else if (res.status >= 400) {
        console.log(`⚠️  [${res.status}] ${method.padEnd(6)} ${path} (${duration}ms) — ${desc}`);
        console.log(`   Client Info:`, JSON.stringify(resBody).slice(0, 140));
        return { ok: false, status: res.status, body: resBody };
      } else {
        passed++;
        console.log(`✅ [${res.status}] ${method.padEnd(6)} ${path} (${duration}ms) — ${desc}`);
        return { ok: true, status: res.status, body: resBody };
      }
    } catch (err) {
      failed++;
      error500List.push({ method, path, status: 'EXCEPTION', error: err.message, desc });
      console.log(`❌ [NETWORK FAIL] ${method.padEnd(6)} ${path} — ${err.message}`);
      return { ok: false, error: err };
    }
  }

  // 1. AUTH
  console.log('\n--- 1. AUTHENTICATION ---');
  const login = await call('POST', '/auth/login', { email: 'admin@hinok.school', password: 'hinok123' }, 'Login Admin');
  if (login.body?.token) token = login.body.token;
  await call('GET', '/auth/me', null, 'Session Validation');

  // 2. DASHBOARD & REPORTS
  console.log('\n--- 2. DASHBOARD & REPORTS ---');
  await call('GET', '/dashboard', null, 'Executive Dashboard KPIs');
  await call('GET', '/reports', null, 'Compliance & Performance Reports');

  // 3. ACADEMICS
  console.log('\n--- 3. ACADEMICS & CURRICULUM ---');
  const classesRes = await call('GET', '/academics/classes', null, 'Classes and Sections');
  await call('GET', '/academics/subjects', null, 'Curriculum Subjects');
  await call('GET', '/academics/class-subjects', null, 'Class-Subject Mappings');
  const classId = classesRes.body?.classes?.[0]?.id || 1;
  const sectionId = classesRes.body?.sections?.[0]?.id || 1;
  await call('PUT', `/academics/sections/${sectionId}`, { name: 'A', capacity: 40 }, 'Update Section Capacity');
  await call('PUT', '/academics/subjects/1', { name: 'Mathematics', code: 'MATH101', kind: 'core' }, 'Update Subject Details');
  await call('PUT', '/academics/class-subjects/1', { class_id: classId, subject_id: 1 }, 'Update Class Subject Allotment');
  const newSub = await call('POST', '/academics/subjects', { name: 'Test Robotics', code: 'ROB101', kind: 'elective' }, 'Create New Subject');
  const newCls = await call('POST', '/academics/classes', { name: 'Test Class', grade_level: 13, sort_order: 15 }, 'Create New Class');
  const newSec = await call('POST', '/academics/sections', { class_id: newCls.body?.id || 1, name: 'T1', capacity: 30 }, 'Create New Section');
  await call('POST', '/academics/class-subjects', { class_id: newCls.body?.id || 1, subject_id: newSub.body?.id || 1 }, 'Assign Subject to Class');

  // 4. STUDENTS
  console.log('\n--- 4. STUDENTS DIRECTORY ---');
  const students = await call('GET', '/students', null, 'List Students');
  const stId = students.body?.[0]?.id || 1;
  await call('GET', `/students/${stId}`, null, 'Student 360 Profile');
  await call('GET', `/students/${stId}/report`, null, 'Term Report Card');
  await call('GET', `/students/${stId}/id-card`, null, 'Student ID Card Data');
  await call('PUT', `/students/${stId}`, { blood_group: 'O+', category: 'General' }, 'Update Student Profile');
  const uniqueRoll = `ADM-TST-${Date.now().toString().slice(-4)}`;
  const uniqueEmail = `test.student.${Date.now()}@hinok.school`;
  await call('POST', '/students', {
    name: 'Test Student',
    email: uniqueEmail,
    admission_no: uniqueRoll,
    class_id: classId,
    section_id: sectionId,
    dob: '2012-05-15',
    gender: 'female',
    guardian_name: 'Test Parent',
    guardian_phone: '9845099999',
  }, 'Admit New Student');

  // 5. STAFF
  console.log('\n--- 5. STAFF & FACULTY ---');
  const staff = await call('GET', '/staff', null, 'List Faculty & Staff');
  const staffId = staff.body?.[0]?.id || 1;
  await call('GET', `/staff/${staffId}`, null, 'Staff Profile Details');
  await call('PUT', `/staff/${staffId}`, { designation: 'Senior Faculty' }, 'Update Staff Record');
  const staffEmail = `test.staff.${Date.now()}@hinok.school`;
  await call('POST', '/staff', {
    name: 'Test Educator',
    email: staffEmail,
    employee_id: `EMP-TST-${Date.now().toString().slice(-4)}`,
    department: 'Science',
    designation: 'Faculty',
    qualification: 'MSc BEd',
    role: 'teacher',
  }, 'Onboard New Staff Member');

  // 6. ADMISSIONS CRM
  console.log('\n--- 6. ADMISSIONS CRM ---');
  const adms = await call('GET', '/admissions', null, 'Admissions Enquiries List');
  const admId = adms.body?.[0]?.id || 1;
  await call('GET', `/admissions/${admId}`, null, 'Admissions Enquiry Detail');
  await call('PUT', `/admissions/${admId}`, { status: 'contacted', notes: 'Parent contacted via phone' }, 'Update Lead Stage');
  await call('POST', '/admissions', {
    child_name: 'Test Lead Child',
    parent_name: 'Lead Parent',
    phone: '9845012345',
    email: 'lead@example.com',
    applying_class: 'Grade 5',
    source: 'Website',
    status: 'new',
  }, 'Record New Admission Lead');

  // 7. ATTENDANCE & BIOMETRICS
  console.log('\n--- 7. ATTENDANCE & BIOMETRICS ---');
  await call('GET', '/attendance?date=2026-08-21', null, 'Daily Student Attendance Register');
  await call('GET', `/attendance/sheet?date=2026-08-21&class_id=${classId}`, null, 'Class Attendance Sheet');
  await call('POST', '/attendance/mark', {
    date: '2026-08-21',
    entries: [{ student_id: stId, status: 'present' }],
  }, 'Mark Batch Student Attendance');
  await call('GET', '/attendance/staff?date=2026-08-21', null, 'Staff Daily Attendance Log');
  await call('POST', '/attendance/staff/mark', {
    staff_id: staffId,
    date: '2026-08-21',
    status: 'present',
    check_in_time: '08:30 AM',
    punch_source: 'biometric',
  }, 'Mark Staff Attendance Punch');
  await call('POST', '/attendance/biometric/sync', { date: '2026-08-21' }, 'Sync Biometric Terminal Punches');

  // 8. TIMETABLE & SCHEDULING
  console.log('\n--- 8. TIMETABLE & SCHEDULING ---');
  await call('GET', '/timetable/periods', null, 'Bell Schedule Periods');
  const tt = await call('GET', `/timetable?class_id=${classId}`, null, 'Class Timetable Matrix');
  const slotId = tt.body?.[0]?.id || 1;
  await call('GET', `/timetable/${slotId}`, null, 'Timetable Slot Detail');
  await call('PUT', `/timetable/${slotId}`, { room: 'Room 204', force: true }, 'Update Timetable Slot');
  await call('POST', '/timetable/generate', { class_id: classId, section_id: sectionId }, 'Auto-Generate Timetable Grid');
  await call('POST', '/timetable', {
    class_id: classId,
    section_id: sectionId,
    day_of_week: 5,
    period_id: 1,
    subject_id: 1,
    teacher_id: staffId,
    room: 'Room 101',
  }, 'Create Timetable Slot');

  // 9. EXAMINATIONS & GRADEBOOK
  console.log('\n--- 9. EXAMINATIONS & GRADEBOOK ---');
  const exams = await call('GET', '/exams', null, 'Examinations List');
  const examId = exams.body?.[0]?.id || 1;
  await call('GET', `/exams/${examId}`, null, 'Exam Details');
  await call('GET', `/exams/${examId}/marks`, null, 'Tabulation Sheet');
  await call('PUT', `/exams/${examId}`, { name: 'Term 1 Midterm Exam' }, 'Update Exam Assessment');
  await call('POST', `/exams/${examId}/marks`, {
    entries: [{ student_id: stId, subject_id: 1, marks_obtained: 88, max_marks: 100 }],
  }, 'Record Tabulation Marks');
  const newExam = await call('POST', '/exams', {
    name: 'Unit Test 2',
    term: 'Term 1',
    start_date: '2026-09-01',
    end_date: '2026-09-10',
  }, 'Schedule New Examination');

  // 10. HOMEWORK
  console.log('\n--- 10. HOMEWORK & SUBMISSIONS ---');
  const hws = await call('GET', '/homework', null, 'Homework Assignments');
  const hwId = hws.body?.[0]?.id || 1;
  await call('GET', `/homework/${hwId}`, null, 'Homework Details');
  await call('GET', `/homework/${hwId}/submissions`, null, 'Homework Submissions List');
  await call('PUT', `/homework/${hwId}`, { title: 'Algebra Equations Chapter 4' }, 'Update Homework');
  await call('POST', `/homework/${hwId}/submit`, { student_id: stId, content: 'Attached solutions pdf.' }, 'Submit Homework Response');
  await call('POST', '/homework', {
    class_id: classId,
    section_id: sectionId,
    subject_id: 1,
    title: 'Geometry Proofs Worksheet',
    description: 'Solve problems 1 to 10 on page 45',
    due_date: '2026-08-30',
  }, 'Assign New Homework');

  // 11. FEES & PAYMENTS
  console.log('\n--- 11. FINANCE & FEES ---');
  await call('GET', '/fees/heads', null, 'Fee Ledger Heads');
  await call('GET', '/fees/structure', null, 'Fee Structure Schedules');
  await call('GET', '/fees/structures', null, 'Fee Structure Schedules (Alias)');
  const invs = await call('GET', '/fees/invoices', null, 'Fee Invoices Ledger');
  const invId = invs.body?.[0]?.id || 1;
  await call('GET', `/fees/invoices/${invId}`, null, 'Invoice Details');
  await call('PUT', `/fees/invoices/${invId}`, { amount: 15000, status: 'pending' }, 'Update Invoice Amount');
  await call('GET', '/fees/payments', null, 'Payment Receipts Log');
  await call('POST', '/fees/pay', { invoice_id: invId, amount: 500, method: 'upi', txn_ref: 'UPI-TEST-12345' }, 'Collect Fee Payment');

  // 12. TRANSPORT & FLEET
  console.log('\n--- 12. CAMPUS: TRANSPORT & FLEET ---');
  const vhs = await call('GET', '/transport/vehicles', null, 'Fleet Vehicles');
  const vhId = vhs.body?.[0]?.id || 1;
  await call('PUT', `/transport/vehicles/${vhId}`, { vehicle_no: 'KA-04-TR-9988', capacity: 35 }, 'Update Vehicle Fleet Data');
  const rts = await call('GET', '/transport/routes', null, 'Transport Routes');
  const rtId = rts.body?.[0]?.id || 1;
  await call('PUT', `/transport/routes/${rtId}`, { name: 'Route 1 - East City Express' }, 'Update Bus Route');
  await call('GET', '/transport/assignments', null, 'Bus Rider Assignments');
  await call('PUT', '/transport/assignments/1', { route_id: rtId, stop_id: 1, student_id: stId }, 'Update Rider Stop');
  const newVh = await call('POST', '/transport/vehicles', {
    vehicle_no: `KA-01-BUS-${Date.now().toString().slice(-4)}`,
    driver_name: 'Rajesh Driver',
    driver_phone: '9845088888',
    capacity: 40,
  }, 'Add Fleet Vehicle');
  const newRt = await call('POST', '/transport/routes', {
    vehicle_id: newVh.body?.id || vhId,
    name: 'New Suburban Route',
    start_point: 'Whitefield',
    end_point: 'School Campus',
    pickup_time: '07:30 AM',
    drop_time: '03:45 PM',
  }, 'Add Bus Route');
  if (newRt.body?.id) {
    await call('POST', `/transport/routes/${newRt.body.id}/stops`, {
      stop_name: 'Hope Farm Junction',
      pickup_time: '07:45 AM',
      drop_time: '03:30 PM',
      sort_order: 1,
    }, 'Add Route Stop');
    await call('DELETE', `/transport/routes/${newRt.body.id}`, null, 'Delete Temporary Route');
  }
  await call('POST', '/transport/assign', { student_id: stId, route_id: rtId, stop_id: 1 }, 'Assign Student to Bus Route');

  // 13. HOSTEL & BOARDING
  console.log('\n--- 13. CAMPUS: HOSTEL & BOARDING ---');
  await call('GET', '/hostel', null, 'Hostel & Room Overview');
  await call('GET', '/hostel/hostels', null, 'Hostel Buildings');
  const rms = await call('GET', '/hostel/rooms', null, 'Hostel Room Grid');
  const rmId = rms.body?.[0]?.id || 1;
  await call('PUT', `/hostel/rooms/${rmId}`, { room_no: 'B-101', capacity: 4, occupancy: 2 }, 'Update Room Capacity');
  const allocs = await call('GET', '/hostel/allocations', null, 'Boarder Bed Allocations');
  const allocId = allocs.body?.[0]?.id || 1;
  await call('PUT', `/hostel/allocations/${allocId}`, { room_id: rmId, status: 'active', from_date: '2026-06-01' }, 'Update Boarder Allocation');
  await call('POST', '/hostel/allocate', { student_id: stId, room_id: rmId }, 'Allocate Boarder Bed');

  // 14. INVENTORY & STORES
  console.log('\n--- 14. CAMPUS: INVENTORY & STORES ---');
  const invItems = await call('GET', '/campus/inventory', null, 'Inventory Items');
  const invItemId = invItems.body?.[0]?.id || 1;
  await call('GET', `/campus/inventory/${invItemId}`, null, 'Inventory Item Detail');
  await call('GET', '/campus/inventory/low-stock', null, 'Low Stock Items Alert');
  await call('PUT', `/campus/inventory/${invItemId}`, { quantity: 100, reorder_level: 20 }, 'Update Inventory Stock');
  const newInv = await call('POST', '/campus/inventory', {
    name: 'A4 Printing Paper Reams',
    category: 'Stationery',
    quantity: 50,
    unit: 'reams',
    reorder_level: 10,
    location: 'Main Store Room B',
  }, 'Add Inventory Asset');
  if (newInv.body?.id) {
    await call('DELETE', `/campus/inventory/${newInv.body.id}`, null, 'Delete Temporary Inventory Item');
  }

  // 15. LIBRARY
  console.log('\n--- 15. CAMPUS: LIBRARY & RESOURCES ---');
  await call('GET', '/library/stats', null, 'Library KPIs & Statistics');
  const bks = await call('GET', '/library/books', null, 'Books Catalog');
  const bkId = bks.body?.[0]?.id || 1;
  await call('GET', `/library/books/${bkId}`, null, 'Book Details');
  await call('PUT', `/library/books/${bkId}`, { title: 'To Kill a Mockingbird', copies: 6, available: 4 }, 'Update Book Entry');
  await call('GET', '/library/issues', null, 'Book Issues & Active Loans');
  const newBk = await call('POST', '/library/books', {
    title: 'Computer Science with Python',
    author: 'Sumita Arora',
    isbn: `978-0-${Date.now().toString().slice(-6)}`,
    category: 'Computer Science',
    copies: 10,
    shelf: 'CS-02',
  }, 'Add Book to Library');
  await call('POST', '/library/issue', { book_id: bkId, student_id: stId, due_date: '2026-09-15' }, 'Issue Book to Student');
  await call('POST', '/library/return/1', null, 'Return Issued Book');

  // 16. COMMUNITY & COMMS
  console.log('\n--- 16. COMMUNITY & COMMS ---');
  const notices = await call('GET', '/comms/notices', null, 'Notice Board Circulars');
  const noticeId = notices.body?.[0]?.id || 1;
  await call('GET', `/comms/notices/${noticeId}`, null, 'Notice Detail');
  await call('PUT', `/comms/notices/${noticeId}`, { title: 'Updated Circular Title', audience: 'all' }, 'Update Circular Notice');
  await call('POST', '/comms/notices', {
    title: 'Annual Sports Meet 2026',
    body: 'Registrations are open for track and field events.',
    audience: 'all',
  }, 'Publish Notice Circular');
  const events = await call('GET', '/comms/events', null, 'Academic Calendar Events');
  const eventId = events.body?.[0]?.id || 1;
  await call('GET', `/comms/events/${eventId}`, null, 'Event Detail');
  await call('PUT', `/comms/events/${eventId}`, { title: 'Science Exhibition Day' }, 'Update Calendar Event');
  await call('POST', '/comms/events', {
    title: 'Parent-Teacher Meeting (PTM 2)',
    start_time: '2026-09-20 09:00:00',
    end_time: '2026-09-20 14:00:00',
    location: 'Main Auditorium',
  }, 'Create Calendar Event');
  await call('GET', '/comms/messages', null, 'Direct Messages Inbox');
  await call('GET', '/comms/people', null, 'People Directory');
  await call('POST', '/comms/messages', { to_user_id: 2, subject: 'Staff Meeting Agenda', body: 'Please review the agenda.' }, 'Send Direct Message');
  await call('POST', '/comms/broadcast', {
    channel: 'whatsapp',
    audience: 'all',
    title: 'Campus Weather Update',
    message: 'Classes resume normally tomorrow at 08:30 AM.',
  }, 'Dispatch Multi-Channel Broadcast');

  // 17. DISCIPLINE, LEAVES & CERTIFICATES
  console.log('\n--- 17. DISCIPLINE, LEAVES & CERTIFICATES ---');
  const incs = await call('GET', '/campus/incidents', null, 'Incidents List');
  const incId = incs.body?.[0]?.id || 1;
  await call('GET', `/campus/incidents/${incId}`, null, 'Incident Details');
  await call('PUT', `/campus/incidents/${incId}`, { student_id: stId, type: 'Late Arrival', description: 'Arrived after bell', action: 'Warning recorded', occurred_at: '2026-08-20' }, 'Update Incident');
  await call('POST', '/campus/incidents', {
    student_id: stId,
    type: 'Uniform Non-Compliance',
    description: 'Missing blazer',
    action: 'Counseled',
    occurred_at: '2026-08-22',
  }, 'Log Discipline Incident');
  const leaves = await call('GET', '/campus/leaves', null, 'Leave Applications');
  const leaveId = leaves.body?.[0]?.id || 1;
  await call('PUT', `/campus/leaves/${leaveId}`, { status: 'approved' }, 'Approve/Reject Leave');
  await call('POST', '/campus/leaves', {
    from_date: '2026-09-05',
    to_date: '2026-09-07',
    reason: 'Family wedding event',
  }, 'Submit Leave Application');
  const certs = await call('GET', '/campus/certificates', null, 'Certificates Ledger');
  const certId = certs.body?.[0]?.id || 1;
  await call('PUT', `/campus/certificates/${certId}`, { status: 'issued' }, 'Update Certificate Status');
  await call('POST', '/campus/certificates', {
    student_id: stId,
    type: 'Transfer Certificate',
    remarks: 'Relocating to another city',
  }, 'Issue New Student Certificate');

  // 18. SETTINGS
  console.log('\n--- 18. INSTITUTIONAL SETTINGS ---');
  await call('GET', '/settings', null, 'School Settings');
  await call('GET', '/settings/school', null, 'School Profile & Years');
  await call('PUT', '/settings/school', {
    name: 'Hinok International Academy',
    motto: 'Rooted learning. Quiet excellence.',
    address: '12 Cypress Grove, Whitefield',
    city: 'Bengaluru',
    phone: '+91 80 4500 2100',
    email: 'office@hinok.school',
    affiliation: 'CBSE',
    principal: 'Dr. Meera Nambiar',
  }, 'Update School Identity Settings');

  // 19. EXPENSES, INCOMES, CASHFLOW, WEBHOOK, & LIBRARY HOLDS
  console.log('\n--- 19. EXPENSES, INCOMES, CASHFLOW, WEBHOOK & LIBRARY HOLDS ---');
  await call('GET', '/fees/expense-heads', null, 'List Expense Categories');
  await call('GET', '/fees/expenses', null, 'List Operating Expenses');
  await call('POST', '/fees/expenses', {
    expense_head_id: 1,
    name: 'Campus High-Speed Internet Leased Line',
    amount: 12500,
    date: '2026-10-27',
    invoice_number: 'AIRTEL-FIBER-901',
    description: '1 Gbps dedicated leased line'
  }, 'Record Operating Expense');
  await call('GET', '/fees/income-heads', null, 'List Income Heads');
  await call('GET', '/fees/incomes', null, 'List Non-Fee Incomes');
  await call('POST', '/fees/incomes', {
    income_head_id: 1,
    name: 'Corporate CSR Science Lab Grant',
    amount: 50000,
    date: '2026-10-27',
    description: 'Annual STEM promotion grant'
  }, 'Record Non-Fee Income');
  await call('GET', '/fees/finance-summary', null, 'Institutional Cashflow Summary');
  await call('POST', '/fees/webhook', {
    invoice_id: 1,
    amount: 15000,
    txn_id: 'PG-AUDIT-VERIFY-101',
    method: 'online_gateway'
  }, 'Payment Gateway Webhook');
  await call('GET', '/library/reservations', null, 'Book Hold Queue');
  await call('POST', '/library/reserve', {
    book_id: 2,
    student_id: stId,
    notes: 'Audit reservation test'
  }, 'Place Book Hold');
  await call('POST', '/homework/1/submit', {
    student_id: stId,
    submission_text: 'Submitted final chemistry dissertation with references.',
    attachment_url: 'https://docs.google.com/document/d/sample-dissertation'
  }, 'Submit Homework with Attachment');

  console.log('\n========================================================================');
  console.log(`AUDIT RESULTS: Total: ${passed + failed} | Passed: ${passed} | 500 Errors: ${error500List.length}`);
  console.log('========================================================================\n');

  if (error500List.length > 0) {
    console.log('LIST OF 500 INTERNAL SERVER ERRORS FOUND:');
    error500List.forEach((e, idx) => {
      console.log(`${idx + 1}. [${e.status}] ${e.method} ${e.path} — ${e.desc}`);
      console.log(`   Error:`, JSON.stringify(e.body || e.error));
    });
  } else {
    console.log('🎉 ZERO 500 INTERNAL SERVER ERRORS DETECTED!');
  }
}

run();
