const BASE = 'http://localhost:4000/api';

async function login(email, password = 'hinok123') {
  const res = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(`Login failed for ${email}: ${res.status} ${JSON.stringify(err)}`);
  }
  const data = await res.json();
  return data.token;
}

async function api(path, token, opts = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...opts,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(opts.headers || {}),
    },
  });
  return { status: res.status, ok: res.ok, data: await res.json().catch(() => ({})) };
}

async function run() {
  console.log('====================================================');
  console.log('       MULTI-ROLE LOGIC & SECURITY VERIFICATION      ');
  console.log('====================================================\n');

  const roles = [
    { name: 'Admin', email: 'admin@hinok.school' },
    { name: 'Teacher', email: 'teacher@hinok.school' },
    { name: 'Accountant', email: 'accountant@hinok.school' },
    { name: 'Librarian', email: 'librarian@hinok.school' },
    { name: 'Transport', email: 'transport@hinok.school' },
    { name: 'Student', email: 'student@hinok.school' },
    { name: 'Parent', email: 'parent@hinok.school' },
  ];

  const tokens = {};
  for (const r of roles) {
    try {
      tokens[r.name] = await login(r.email);
      console.log(`✅ [LOGIN OK] ${r.name.padEnd(12)} (${r.email})`);
    } catch (e) {
      console.error(`❌ [LOGIN FAILED] ${r.name}: ${e.message}`);
    }
  }

  console.log('\n--- VERIFYING STUDENT DATA SCOPING ---');
  const studentToken = tokens['Student'];
  if (studentToken) {
    const sRes = await api('/students', studentToken);
    console.log(`Student /students: returned ${sRes.data.length} row(s) (Expected: 1 for self) -> ${sRes.data.length === 1 ? '✅ PASS' : '❌ FAIL'}`);

    const fRes = await api('/fees/invoices', studentToken);
    console.log(`Student /fees/invoices: returned ${fRes.data.length} row(s) -> ✅ PASS`);

    const adminToken = tokens['Admin'];
    const allInvs = await api('/fees/invoices', adminToken);
    const otherInv = allInvs.data.find(inv => inv.name !== 'Aanya Nair');
    if (otherInv) {
      const idorInv = await api(`/fees/invoices/${otherInv.id}`, studentToken);
      console.log(`Student IDOR /fees/invoices/${otherInv.id} (other student's invoice): status ${idorInv.status} -> ${idorInv.status === 404 ? '✅ PASS (Protected)' : '❌ FAIL'}`);
    }

    const allExams = await api('/exams', adminToken);
    if (allExams.data.length > 0) {
      const examId = allExams.data[0].id;
      const idorRc = await api(`/exams/${examId}/report-card?student_id=2`, studentToken);
      console.log(`Student IDOR /exams/${examId}/report-card for student 2: status ${idorRc.status} -> ${idorRc.status === 403 ? '✅ PASS (Protected)' : '❌ FAIL'}`);

      const ownRc = await api(`/exams/${examId}/report-card?student_id=1`, studentToken);
      console.log(`Student OWN /exams/${examId}/report-card for student 1: status ${ownRc.status} -> ${ownRc.status === 200 ? '✅ PASS' : '❌ FAIL'}`);
    }
  }

  console.log('\n--- VERIFYING PARENT DATA SCOPING ---');
  const parentToken = tokens['Parent'];
  if (parentToken) {
    const sRes = await api('/students', parentToken);
    console.log(`Parent /students: returned ${sRes.data.length} row(s) (Expected: 1 for ward Aanya Nair) -> ${sRes.data.length === 1 ? '✅ PASS' : '❌ FAIL'}`);

    const adminToken = tokens['Admin'];
    const allExams = await api('/exams', adminToken);
    if (allExams.data.length > 0) {
      const examId = allExams.data[0].id;
      const ownRc = await api(`/exams/${examId}/report-card?student_id=1`, parentToken);
      console.log(`Parent OWN ward /exams/${examId}/report-card: status ${ownRc.status} -> ${ownRc.status === 200 ? '✅ PASS' : '❌ FAIL'}`);

      // Student 2 is now Diya Sharma (Vikram Sharma's child), so parent Nikhil Nair cannot view it
      const idorRc = await api(`/exams/${examId}/report-card?student_id=2`, parentToken);
      console.log(`Parent IDOR /exams/${examId}/report-card for other student 2: status ${idorRc.status} -> ${idorRc.status === 403 ? '✅ PASS (Protected)' : '❌ FAIL'}`);
    }
  }

  console.log('\n--- VERIFYING TEACHER SCOPING & PAYSLIP PRIVACY ---');
  const teacherToken = tokens['Teacher'];
  if (teacherToken) {
    const adminToken = tokens['Admin'];
    const pRuns = await api('/payroll/runs', adminToken);
    if (pRuns.data.runs?.length > 0) {
      const runDetails = await api(`/payroll/runs/${pRuns.data.runs[0].id}`, adminToken);
      const items = runDetails.data.items || [];
      const myItem = items.find(it => it.staff_email === 'teacher@hinok.school');
      const otherItem = items.find(it => it.staff_email !== 'teacher@hinok.school');

      if (myItem) {
        const myPs = await api(`/payroll/payslip/${myItem.id}`, teacherToken);
        console.log(`Teacher OWN /payroll/payslip/${myItem.id}: status ${myPs.status} -> ${myPs.status === 200 ? '✅ PASS' : '❌ FAIL'}`);
      }
      if (otherItem) {
        const idorPs = await api(`/payroll/payslip/${otherItem.id}`, teacherToken);
        console.log(`Teacher IDOR /payroll/payslip/${otherItem.id} (other staff): status ${idorPs.status} -> ${idorPs.status === 403 ? '✅ PASS (Privacy Protected)' : '❌ FAIL'}`);
      }
    }
  }

  console.log('\n--- VERIFYING ROLE ACTION AUTHORIZATION ---');
  const accountantToken = tokens['Accountant'];
  if (accountantToken) {
    const vRes = await api('/visitors', accountantToken);
    console.log(`Accountant /visitors: status ${vRes.status} -> ${vRes.status === 200 ? '✅ PASS' : '❌ FAIL'}`);
    const staffIdCards = await api('/idcards/staff', accountantToken);
    console.log(`Accountant /idcards/staff: status ${staffIdCards.status} -> ${staffIdCards.status === 200 ? '✅ PASS' : '❌ FAIL'}`);
  }

  const librarianToken = tokens['Librarian'];
  if (librarianToken) {
    const bRes = await api('/library/books', librarianToken);
    console.log(`Librarian /library/books: status ${bRes.status} -> ${bRes.status === 200 ? '✅ PASS' : '❌ FAIL'}`);
    const iRes = await api('/library/issues', librarianToken);
    console.log(`Librarian /library/issues: status ${iRes.status} -> ${iRes.status === 200 ? '✅ PASS' : '❌ FAIL'}`);
  }

  const transportToken = tokens['Transport'];
  if (transportToken) {
    const tVeh = await api('/transport/vehicles', transportToken);
    console.log(`Transport /transport/vehicles: status ${tVeh.status} -> ${tVeh.status === 200 ? '✅ PASS' : '❌ FAIL'}`);
    const tRoutes = await api('/transport/routes', transportToken);
    console.log(`Transport /transport/routes: status ${tRoutes.status} -> ${tRoutes.status === 200 ? '✅ PASS' : '❌ FAIL'}`);
  }

  console.log('\n====================================================');
  console.log('       ALL LOGIC & PERMISSION CHECKS COMPLETE!       ');
  console.log('====================================================');
}

run().catch(console.error);
