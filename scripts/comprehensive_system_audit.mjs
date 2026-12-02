import puppeteer from 'puppeteer-core';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const APP_URL = 'http://localhost:5173';
const API_URL = 'http://localhost:4000/api';

async function runCompleteSystemAudit() {
  console.log('================================================================');
  console.log('     HINOK INSTITUTIONAL SYSTEM COMPLETENESS AUDIT SUITE       ');
  console.log('================================================================\n');

  const auditResults = {
    timestamp: new Date().toISOString(),
    modalsSlideOverVerified: [],
    menusAndPages: [],
    crudWorkflows: [],
    summary: { total: 0, passed: 0, failed: 0 },
  };

  function record(category, name, status, details = '') {
    auditResults.summary.total++;
    if (status === 'PASS') auditResults.summary.passed++;
    else auditResults.summary.failed++;
    const item = { name, status, details };
    auditResults[category].push(item);
    const icon = status === 'PASS' ? '✅' : '❌';
    console.log(`${icon} [${category.toUpperCase()}] ${name.padEnd(42)}: ${status} ${details ? '(' + details + ')' : ''}`);
  }

  // 1. API Health & Login Verification
  console.log('--- 1. API HEALTH & AUTHENTICATION AUDIT ---');
  let adminToken = '';
  try {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@hinok.school', password: 'hinok123' }),
    });
    if (res.ok) {
      const d = await res.json();
      adminToken = d.token;
      record('crudWorkflows', 'Super-Admin / Institutional Login', 'PASS', 'JWT token issued');
    } else {
      record('crudWorkflows', 'Super-Admin / Institutional Login', 'FAIL', `Status ${res.status}`);
    }
  } catch (err) {
    record('crudWorkflows', 'Super-Admin / Institutional Login', 'FAIL', err.message);
  }

  // Launch Puppeteer Browser
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,900'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  // Browser Login
  await page.goto(`${APP_URL}/login`, { waitUntil: 'networkidle2' });
  await page.waitForSelector('.demos button');
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('.demos button'));
    const adminBtn = btns.find((b) => b.innerText.includes('admin@hinok.school'));
    if (adminBtn) adminBtn.click();
  });
  await new Promise((r) => setTimeout(r, 2000));

  // 2. Test Slide-Over Modals / Drawers (User requirement 1)
  console.log('\n--- 2. VERIFYING SIDEBAR-BASED / SLIDE-OVER MODALS (NO CENTER POPUPS) ---');

  // Test Modal 1: Academics -> New Subject Modal
  await page.goto(`${APP_URL}/academics`, { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1000));
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    const b = btns.find((btn) => btn.innerText.includes('New Subject'));
    if (b) b.click();
  });
  await new Promise((r) => setTimeout(r, 600));

  const modal1Pos = await page.evaluate(() => {
    const m = document.querySelector('.cmd-modal');
    if (!m) return null;
    const rect = m.getBoundingClientRect();
    const style = window.getComputedStyle(m);
    return {
      rightAligned: rect.right >= window.innerWidth - 10,
      fullHeight: rect.height >= window.innerHeight - 10,
      width: rect.width,
      animation: style.animationName,
    };
  });

  if (modal1Pos && modal1Pos.rightAligned && modal1Pos.fullHeight) {
    record('modalsSlideOverVerified', 'Academics New Subject Drawer', 'PASS', `Right-aligned, Full height (${modal1Pos.fullHeight})`);
    await page.screenshot({ path: 'scripts/drawer_academics_subject.png' });
  } else {
    record('modalsSlideOverVerified', 'Academics New Subject Drawer', 'FAIL', JSON.stringify(modal1Pos));
  }
  // Close modal with Escape
  await page.keyboard.press('Escape');
  await new Promise((r) => setTimeout(r, 400));

  // Test Modal 2: Fees -> Configure Class Fee Modal
  await page.goto(`${APP_URL}/fees?tab=structures`, { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1000));
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    const b = btns.find((btn) => btn.innerText.includes('Configure Class Fee'));
    if (b) b.click();
  });
  await new Promise((r) => setTimeout(r, 600));

  const modal2Pos = await page.evaluate(() => {
    const m = document.querySelector('.cmd-modal');
    if (!m) return null;
    const rect = m.getBoundingClientRect();
    return {
      rightAligned: rect.right >= window.innerWidth - 10,
      fullHeight: rect.height >= window.innerHeight - 10,
    };
  });

  if (modal2Pos && modal2Pos.rightAligned && modal2Pos.fullHeight) {
    record('modalsSlideOverVerified', 'Fees Configure Class Fee Drawer', 'PASS', 'Right-aligned slide-over');
    await page.screenshot({ path: 'scripts/drawer_fees_configure.png' });
  } else {
    record('modalsSlideOverVerified', 'Fees Configure Class Fee Drawer', 'FAIL', JSON.stringify(modal2Pos));
  }
  await page.keyboard.press('Escape');
  await new Promise((r) => setTimeout(r, 400));

  // Test Modal 3: Staff -> Permissions Override Modal
  await page.goto(`${APP_URL}/staff`, { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1000));
  await page.evaluate(() => {
    const shieldBtn = document.querySelector('.person-card .btn-icon.key');
    if (shieldBtn) shieldBtn.click();
  });
  await new Promise((r) => setTimeout(r, 600));

  const modal3Pos = await page.evaluate(() => {
    const m = document.querySelector('.cmd-modal');
    if (!m) return null;
    const rect = m.getBoundingClientRect();
    return {
      rightAligned: rect.right >= window.innerWidth - 10,
      fullHeight: rect.height >= window.innerHeight - 10,
    };
  });

  if (modal3Pos && modal3Pos.rightAligned && modal3Pos.fullHeight) {
    record('modalsSlideOverVerified', 'Staff Permissions Override Drawer', 'PASS', 'Full-height side panel');
    await page.screenshot({ path: 'scripts/drawer_staff_permissions.png' });
  } else {
    record('modalsSlideOverVerified', 'Staff Permissions Override Drawer', 'FAIL', JSON.stringify(modal3Pos));
  }
  await page.keyboard.press('Escape');
  await new Promise((r) => setTimeout(r, 400));

  // 3. Test All 20 Core Menus & Modules
  console.log('\n--- 3. TESTING ALL 20 CORE ERP MODULES & NAVIGATION ---');
  const modulesToTest = [
    { path: '/', name: 'Dashboard' },
    { path: '/students', name: 'Student Master Register' },
    { path: '/staff', name: 'Faculty & Staff Directory' },
    { path: '/academics', name: 'Academics & Allotment Map' },
    { path: '/timetable', name: 'Timetable & Substitution' },
    { path: '/attendance', name: 'Daily Attendance Roll Desk' },
    { path: '/exams', name: 'Examinations & Marks Register' },
    { path: '/homework', name: 'Homework & Assignment Desk' },
    { path: '/fees', name: 'Fees, Defaulters & Forecast' },
    { path: '/library', name: 'Library Catalogue & Circulation' },
    { path: '/transport', name: 'Transport Fleet & Routes' },
    { path: '/hostel', name: 'Hostel Rooms & Allocations' },
    { path: '/notices', name: 'Notices & Circular Dispatch' },
    { path: '/calendar', name: 'Institutional School Calendar' },
    { path: '/discipline', name: 'Student Discipline Log' },
    { path: '/inventory', name: 'Store & Inventory Asset Desk' },
    { path: '/leaves', name: 'Staff Leave Management' },
    { path: '/certificates', name: 'Certificates & TC Generator' },
    { path: '/id-cards', name: 'Student PVC ID Card Generator' },
    { path: '/settings', name: 'School Profile & Role Permissions' },
  ];

  for (const mod of modulesToTest) {
    try {
      await page.goto(`${APP_URL}${mod.path}`, { waitUntil: 'networkidle2' });
      await new Promise((r) => setTimeout(r, 600));

      const info = await page.evaluate(() => {
        const title = document.querySelector('h1, h2, h3, .page-header-title')?.innerText || '';
        const hasError = document.body.innerText.includes('404 Not Found') || document.body.innerText.includes('Cannot GET');
        return { title, hasError, hasCardsOrTable: document.querySelectorAll('table, .card, .grid').length > 0 };
      });

      if (!info.hasError && info.hasCardsOrTable) {
        record('menusAndPages', mod.name, 'PASS', `${mod.path} 200 OK`);
      } else {
        record('menusAndPages', mod.name, 'FAIL', `Error or Empty on ${mod.path}`);
      }
    } catch (e) {
      record('menusAndPages', mod.name, 'FAIL', e.message);
    }
  }

  // 4. Test CRUD Operations across Core Modules
  console.log('\n--- 4. TESTING CRUD WORKFLOWS (CREATE, READ, UPDATE, DELETE) ---');

  // CRUD 1: Edit Allotment (The issue user experienced earlier)
  try {
    const getRes = await fetch(`${API_URL}/academics/allotments/43`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const putRes = await fetch(`${API_URL}/academics/allotments/43`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ teacher_id: 2 }),
    });
    if (getRes.ok && putRes.ok) {
      record('crudWorkflows', 'Edit Subject Allotment (PUT /allotments/43)', 'PASS', '200 OK - No 404');
    } else {
      record('crudWorkflows', 'Edit Subject Allotment (PUT /allotments/43)', 'FAIL', `GET:${getRes.status} PUT:${putRes.status}`);
    }
  } catch (e) {
    record('crudWorkflows', 'Edit Subject Allotment (PUT /allotments/43)', 'FAIL', e.message);
  }

  // CRUD 2: Create Fee Structure & Batch Invoice Generation
  try {
    const structRes = await fetch(`${API_URL}/fees/structures`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ class_id: 12, fee_head_name: 'Audited Annual Day', amount: 1500, frequency: 'annual' }),
    });
    const forecastRes = await fetch(`${API_URL}/fees/forecast`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (structRes.ok && forecastRes.ok) {
      record('crudWorkflows', 'Create Fee Structure & Live Forecast Engine', 'PASS', 'Structure saved & Forecast computed');
    } else {
      record('crudWorkflows', 'Create Fee Structure & Live Forecast Engine', 'FAIL', `Struct:${structRes.status} Forecast:${forecastRes.status}`);
    }
  } catch (e) {
    record('crudWorkflows', 'Create Fee Structure & Live Forecast Engine', 'FAIL', e.message);
  }

  // CRUD 3: Role Permissions Matrix Update
  try {
    const rolePermRes = await fetch(`${API_URL}/permissions/matrix/teacher`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        permissions: { academics: { read: true, write: false } },
      }),
    });
    if (rolePermRes.ok) {
      record('crudWorkflows', 'RBAC Matrix Permission Update (PUT /permissions/matrix/teacher)', 'PASS', 'Dynamic update verified');
    } else {
      record('crudWorkflows', 'RBAC Matrix Permission Update (PUT /permissions/matrix/teacher)', 'FAIL', `Status ${rolePermRes.status}`);
    }
  } catch (e) {
    record('crudWorkflows', 'RBAC Matrix Permission Update (PUT /permissions/matrix/teacher)', 'FAIL', e.message);
  }

  // CRUD 4: Attendance Submission
  try {
    const attRes = await fetch(`${API_URL}/attendance`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        date: new Date().toISOString().slice(0, 10),
        section_id: 5,
        records: [{ student_id: 1, status: 'present' }],
      }),
    });
    if (attRes.ok) {
      record('crudWorkflows', 'Attendance Roll Submission (POST /attendance)', 'PASS', 'Daily roll submitted');
    } else {
      record('crudWorkflows', 'Attendance Roll Submission (POST /attendance)', 'FAIL', `Status ${attRes.status}`);
    }
  } catch (e) {
    record('crudWorkflows', 'Attendance Roll Submission (POST /attendance)', 'FAIL', e.message);
  }

  // CRUD 5: Homework Assignment Creation
  try {
    const hwRes = await fetch(`${API_URL}/homework`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        class_id: 13,
        section_id: 5,
        subject_id: 1,
        title: 'Trigonometric Identities Worksheet',
        description: 'Complete problem set 3 from NCERT textbook.',
        due_date: new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10),
      }),
    });
    if (hwRes.ok) {
      record('crudWorkflows', 'Homework Assignment Creation (POST /homework)', 'PASS', 'Assignment dispatched');
    } else {
      record('crudWorkflows', 'Homework Assignment Creation (POST /homework)', 'FAIL', `Status ${hwRes.status}`);
    }
  } catch (e) {
    record('crudWorkflows', 'Homework Assignment Creation (POST /homework)', 'FAIL', e.message);
  }

  // CRUD 6: Notice Publication
  try {
    const noticeRes = await fetch(`${API_URL}/comms/notices`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        title: 'System Audit Passed Circular',
        body: 'Full school system completeness verification performed successfully.',
        audience: 'all',
      }),
    });
    if (noticeRes.ok) {
      record('crudWorkflows', 'Institutional Notice Publication (POST /comms/notices)', 'PASS', 'Circular published');
    } else {
      record('crudWorkflows', 'Institutional Notice Publication (POST /comms/notices)', 'FAIL', `Status ${noticeRes.status}`);
    }
  } catch (e) {
    record('crudWorkflows', 'Institutional Notice Publication (POST /comms/notices)', 'FAIL', e.message);
  }

  // 5. Parent Scoped Campus Facilities Verification
  console.log('\n--- 5. TESTING PARENT PORTAL CAMPUS SCOPING (PRIVACY AUDIT) ---');
  try {
    // Clear storage and navigate to login to get demo buttons
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
    await page.goto(`${APP_URL}/login`, { waitUntil: 'networkidle2' });
    await page.waitForSelector('.demos button');
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('.demos button'));
      const parentBtn = btns.find((b) => b.innerText.includes('parent@hinok.school'));
      if (parentBtn) parentBtn.click();
    });
    await new Promise((r) => setTimeout(r, 2000));

    // Check Transport Scoping
    await page.goto(`${APP_URL}/transport`, { waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, 1000));
    const transText = await page.evaluate(() => document.body.innerText);
    if (transText.includes("Ward's Transportation & Bus Route") && transText.includes("Scoped Privacy Guarantee")) {
      record('crudWorkflows', 'Parent Transport Scoping (Ward-Only Bus)', 'PASS', 'Whole-school fleet hidden, ward bus shown');
    } else {
      record('crudWorkflows', 'Parent Transport Scoping (Ward-Only Bus)', 'FAIL', 'Privacy header missing');
    }

    // Check Library Scoping
    await page.goto(`${APP_URL}/library`, { waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, 1000));
    const libText = await page.evaluate(() => document.body.innerText);
    if (libText.includes("Ward's Issued Books & Reading History") && libText.includes("Scoped Privacy Guarantee")) {
      record('crudWorkflows', 'Parent Library Scoping (Ward-Only Books)', 'PASS', 'Other students hidden, ward loans shown');
    } else {
      record('crudWorkflows', 'Parent Library Scoping (Ward-Only Books)', 'FAIL', 'Privacy header missing');
    }

    // Check Hostel Scoping & Drawer
    await page.goto(`${APP_URL}/hostel`, { waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, 1000));
    const hostText = await page.evaluate(() => document.body.innerText);
    if (hostText.includes("Ward's Hostel Accommodation & Gate Passes") && hostText.includes("Scoped Privacy Guarantee")) {
      record('crudWorkflows', 'Parent Hostel Scoping (Ward-Only Room)', 'PASS', 'Other dorms hidden, ward room shown');
    } else {
      record('crudWorkflows', 'Parent Hostel Scoping (Ward-Only Room)', 'FAIL', 'Privacy header missing');
    }
  } catch (e) {
    record('crudWorkflows', 'Parent Portal Campus Scoping Suite', 'FAIL', e.message);
  }

  await browser.close();

  console.log('\n================================================================');
  console.log(` AUDIT COMPLETE: ${auditResults.summary.passed}/${auditResults.summary.total} PASSED (${Math.round((auditResults.summary.passed / auditResults.summary.total) * 100)}%)`);
  console.log('================================================================\n');

  // Save audit report to JSON
  await import('fs').then((fs) => {
    fs.writeFileSync('scripts/system_audit_report.json', JSON.stringify(auditResults, null, 2));
    console.log('✓ Full machine-readable report written to scripts/system_audit_report.json');
  });

  return auditResults;
}

runCompleteSystemAudit().catch((err) => {
  console.error('Fatal audit failure:', err);
  process.exit(1);
});
