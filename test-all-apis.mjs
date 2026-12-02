const BASE = 'http://localhost:4000/api';

async function run() {
  console.log('========================================================================');
  console.log('          HINOK SCHOOL OS — COMPREHENSIVE API TEST SUITE                ');
  console.log('========================================================================\n');

  let passed = 0;
  let failed = 0;
  let token = '';

  async function test(name, path, options = {}, expectStatus = 200) {
    const start = Date.now();
    try {
      const headers = {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      };
      const res = await fetch(`${BASE}${path}`, { ...options, headers });
      const duration = Date.now() - start;
      const statusOk = Array.isArray(expectStatus) ? expectStatus.includes(res.status) : res.status === expectStatus;

      let body = null;
      try {
        body = await res.json();
      } catch (e) {
        body = '<non-json>';
      }

      if (statusOk) {
        passed++;
        console.log(`[PASS] ${res.status} (${duration}ms) — ${name}`);
        return { ok: true, status: res.status, body };
      } else {
        failed++;
        console.log(`[FAIL] Expected ${expectStatus} but got ${res.status} (${duration}ms) — ${name}`);
        console.log(`       Error Body:`, JSON.stringify(body).slice(0, 160));
        return { ok: false, status: res.status, body };
      }
    } catch (err) {
      failed++;
      console.log(`[FAIL] Network/Runtime Exception — ${name}: ${err.message}`);
      return { ok: false, error: err };
    }
  }

  // 1. AUTHENTICATION
  console.log('\n--- MODULE: AUTHENTICATION ---');
  const loginRes = await test(
    'POST /auth/login (Admin Credentials)',
    '/auth/login',
    {
      method: 'POST',
      body: JSON.stringify({ email: 'admin@hinok.school', password: 'hinok123' }),
    },
    200
  );
  if (loginRes.body?.token) {
    token = loginRes.body.token;
  }
  await test('GET /auth/me (Current Session)', '/auth/me');

  // 2. DASHBOARD & OVERVIEW
  console.log('\n--- MODULE: DASHBOARD & REPORTS ---');
  await test('GET /dashboard (Institutional Pulse Stats)', '/dashboard');
  await test('GET /reports (Compliance & Analytics Data)', '/reports');

  // 3. STUDENTS & DIRECTORY
  console.log('\n--- MODULE: STUDENTS DIRECTORY ---');
  const studentsRes = await test('GET /students (Active Students Roll)', '/students');
  const sampleStudentId = studentsRes.body?.[0]?.id || 1;
  await test(`GET /students/${sampleStudentId} (Student Profile)`, `/students/${sampleStudentId}`);
  await test(`GET /students/${sampleStudentId}/report (Term Report Card)`, `/students/${sampleStudentId}/report`);
  await test(`GET /students/${sampleStudentId}/id-card (Digital Student ID)`, `/students/${sampleStudentId}/id-card`);

  // 4. STAFF & FACULTY
  console.log('\n--- MODULE: STAFF & FACULTY ---');
  const staffRes = await test('GET /staff (All Faculty & Admin Staff)', '/staff');
  const sampleStaffId = staffRes.body?.[0]?.id || 1;
  await test(`GET /staff/${sampleStaffId} (Staff Profile)`, `/staff/${sampleStaffId}`);

  // 5. ADMISSIONS CRM
  console.log('\n--- MODULE: ADMISSIONS CRM ---');
  await test('GET /admissions (Pipeline & Enquiries List)', '/admissions');

  // 6. ACADEMICS & CURRICULUM
  console.log('\n--- MODULE: ACADEMICS & CURRICULUM ---');
  const classesRes = await test('GET /academics/classes (Classes & Sections Meta)', '/academics/classes');
  await test('GET /academics/subjects (Subject Catalog)', '/academics/subjects');
  await test('GET /academics/class-subjects (Class-Subject Allotments)', '/academics/class-subjects');

  // 7. ATTENDANCE & BIOMETRICS
  console.log('\n--- MODULE: ATTENDANCE & BIOMETRICS ---');
  await test('GET /attendance (Student Roll Records)', '/attendance?date=2026-08-21');
  const classId = classesRes.body?.classes?.[0]?.id || 1;
  await test(`GET /attendance/sheet (Class Roll Sheet)`, `/attendance/sheet?date=2026-08-21&class_id=${classId}`);
  await test('GET /attendance/staff (Staff Attendance & Punch Times)', '/attendance/staff?date=2026-08-21');
  await test(
    'POST /attendance/biometric/sync (Biometric Hardware Sync)',
    '/attendance/biometric/sync',
    {
      method: 'POST',
      body: JSON.stringify({ date: '2026-08-21' }),
    },
    200
  );

  // 8. TIMETABLE & SCHEDULING
  console.log('\n--- MODULE: CLASS TIMETABLE ---');
  await test('GET /timetable/periods (Bell Schedule Periods)', '/timetable/periods');
  const timetableRes = await test('GET /timetable (Master Timetable Matrix)', `/timetable?class_id=${classId}`);
  const sampleSlotId = timetableRes.body?.[0]?.id || 1;
  await test(`GET /timetable/${sampleSlotId} (Slot Details)`, `/timetable/${sampleSlotId}`);
  await test(
    `PUT /timetable/${sampleSlotId} (Update Slot with Conflict Override)`,
    `/timetable/${sampleSlotId}`,
    {
      method: 'PUT',
      body: JSON.stringify({ room: 'Room 101', force: true }),
    },
    200
  );

  // 9. EXAMINATIONS & GRADEBOOK
  console.log('\n--- MODULE: EXAMINATIONS & GRADEBOOK ---');
  const examsRes = await test('GET /exams (All Examinations)', '/exams');
  const sampleExamId = examsRes.body?.[0]?.id || 1;
  await test(`GET /exams/${sampleExamId} (Exam Assessment Details)`, `/exams/${sampleExamId}`);
  await test(`GET /exams/${sampleExamId}/marks (Marks Tabulation Sheet)`, `/exams/${sampleExamId}/marks`);

  // 10. HOMEWORK & TASKS
  console.log('\n--- MODULE: HOMEWORK & TASKS ---');
  const hwRes = await test('GET /homework (Assigned Homework List)', '/homework');
  if (hwRes.body?.[0]?.id) {
    await test(`GET /homework/${hwRes.body[0].id} (Homework Detail & Submissions)`, `/homework/${hwRes.body[0].id}`);
  }

  // 11. FINANCE & INVOICES
  console.log('\n--- MODULE: FINANCE & INVOICES ---');
  await test('GET /fees/invoices (Fee Invoices & Defaulters)', '/fees/invoices');
  await test('GET /fees/structures (Fee Structure Heads)', '/fees/structures');
  await test('GET /fees/heads (Ledger Categories)', '/fees/heads');

  // 12. CAMPUS FACILITIES: TRANSPORT
  console.log('\n--- MODULE: CAMPUS: TRANSPORT & FLEET ---');
  await test('GET /transport/vehicles (Fleet Vehicles)', '/transport/vehicles');
  await test('GET /transport/routes (Routes & Stops Timeline)', '/transport/routes');
  await test('GET /transport/assignments (Student Riders Allocation)', '/transport/assignments');

  // 13. CAMPUS FACILITIES: HOSTEL
  console.log('\n--- MODULE: CAMPUS: HOSTEL & BOARDING ---');
  await test('GET /hostel/hostels (Hostel House Blocks)', '/hostel/hostels');
  await test('GET /hostel/rooms (Bed & Room Matrix)', '/hostel/rooms');
  await test('GET /hostel/allocations (Boarder Allocations)', '/hostel/allocations');

  // 14. CAMPUS FACILITIES: INVENTORY
  console.log('\n--- MODULE: CAMPUS: INVENTORY & STORES ---');
  await test('GET /campus/inventory (Asset Catalog)', '/campus/inventory');
  await test('GET /campus/inventory/low-stock (Low Stock Alerts)', '/campus/inventory/low-stock');
  await test(
    'PUT /campus/inventory/4 (Update Inventory Item Stock)',
    '/campus/inventory/4',
    {
      method: 'PUT',
      body: JSON.stringify({ quantity: 45 }),
    },
    200
  );

  // 15. CAMPUS FACILITIES: LIBRARY
  console.log('\n--- MODULE: CAMPUS: LIBRARY & RESOURCE CENTRE ---');
  await test('GET /library/books (Book Catalog)', '/library/books');
  await test('GET /library/issues (Active & Overdue Book Loans)', '/library/issues');
  await test('GET /library/stats (Library KPIs)', '/library/stats');

  // 16. COMMUNITY & COMMS
  console.log('\n--- MODULE: COMMUNITY & COMMS ---');
  await test('GET /comms/notices (Notice Board Announcements)', '/comms/notices');
  await test('GET /comms/events (Calendar Events)', '/comms/events');
  await test('GET /comms/messages (Direct Messages Inbox)', '/comms/messages');
  await test('GET /comms/people (Active User Directory)', '/comms/people');
  await test(
    'POST /comms/broadcast (Dispatch SMS & WhatsApp Broadcast)',
    '/comms/broadcast',
    {
      method: 'POST',
      body: JSON.stringify({
        channel: 'sms',
        audience: 'staff',
        title: 'API Test Broadcast',
        message: 'System test circular verification.',
      }),
    },
    200
  );

  // 17. DISCIPLINE & LEAVES & CERTIFICATES
  console.log('\n--- MODULE: DISCIPLINE, LEAVES & CERTIFICATES ---');
  await test('GET /campus/incidents (Discipline Logs)', '/campus/incidents');
  await test('GET /campus/leaves (Staff & Student Leave Applications)', '/campus/leaves');
  await test('GET /campus/certificates (Official Certificates Ledger)', '/campus/certificates');

  // 18. SETTINGS
  console.log('\n--- MODULE: INSTITUTIONAL SETTINGS ---');
  await test('GET /settings (School Identity Settings)', '/settings');

  console.log('\n========================================================================');
  console.log(`TEST SUMMARY: Total Tested: ${passed + failed} | Passed: ${passed} | Failed: ${failed}`);
  console.log('========================================================================\n');
}

run();
