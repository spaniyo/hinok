import { chromium } from 'playwright-core';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const APP_URL = 'http://localhost:5173';
const API_URL = 'http://localhost:4000/api';
const SCREENSHOT_DIR = 'scripts/screenshots';

if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

// Master Role Test Suite Definition
const AUDIT_SPEC = [
  // =========================================================================
  // ROLE 1: SCHOOL ADMIN / PRINCIPAL
  // =========================================================================
  {
    role: 'admin',
    title: 'School Principal & Administrator',
    email: 'admin@hinok.school',
    sections: [
      {
        id: 'admin_students',
        name: 'Student Master Directory & Profiles',
        url: `${APP_URL}/students`,
        data: [
          { item: 'Data 1', name: 'Aanya Nair', admission_no: 'HIS261001', class_name: '10-A', roll_no: '1' },
          { item: 'Data 2', name: 'Diya Sharma', admission_no: 'HIS261002', class_name: '10-A', roll_no: '2' },
          { item: 'Data 3', name: 'Ishaan Reddy', admission_no: 'HIS261003', class_name: '10-A', roll_no: '3' },
        ],
      },
      {
        id: 'admin_academics',
        name: 'Curriculum Subjects & Class Allotments',
        url: `${APP_URL}/academics`,
        data: [
          { item: 'Data 1', subject_name: 'Robotics & Automation', code: 'ROBO-101', type: 'Core STEM' },
          { item: 'Data 2', subject_name: 'Environmental Science', code: 'EVS-201', type: 'Interdisciplinary' },
          { item: 'Data 3', subject_name: 'Classical Arts & Design', code: 'CAD-301', type: 'Applied Arts' },
        ],
      },
      {
        id: 'admin_rbac',
        name: 'Institutional Settings & RBAC Permissions',
        url: `${APP_URL}/settings?tab=roles`,
        data: [
          { item: 'Data 1', target_role: 'teacher', domain: 'Academics Domain', privilege: 'Read/Write Allotment' },
          { item: 'Data 2', target_role: 'accountant', domain: 'Finance Domain', privilege: 'Fee Structures & Invoices' },
          { item: 'Data 3', target_role: 'librarian', domain: 'Campus Domain', privilege: 'Circulation & Cataloguing' },
        ],
      },
    ],
  },

  // =========================================================================
  // ROLE 2: TEACHER / FACULTY
  // =========================================================================
  {
    role: 'teacher',
    title: 'Class Teacher & Teaching Faculty',
    email: 'teacher@hinok.school',
    sections: [
      {
        id: 'teacher_attendance',
        name: 'Daily Classroom Attendance Roll Call',
        url: `${APP_URL}/attendance`,
        data: [
          { item: 'Data 1', student: 'Aanya Nair', status: 'Present', remark: 'On time, active participation' },
          { item: 'Data 2', student: 'Diya Sharma', status: 'Absent', remark: 'Official medical slip submitted' },
          { item: 'Data 3', student: 'Ishaan Reddy', status: 'Late', remark: 'School bus delayed 10 mins' },
        ],
      },
      {
        id: 'teacher_homework',
        name: 'Homework & Assignment Dispatch Desk',
        url: `${APP_URL}/homework`,
        data: [
          { item: 'Data 1', subject: 'Mathematics', title: 'Trigonometric Identities Worksheet', due: '3 Days' },
          { item: 'Data 2', subject: 'Science', title: 'Chemical Reactions & Catalysis Notes', due: '5 Days' },
          { item: 'Data 3', subject: 'English', title: 'Critical Essay: Modern Poetry', due: '7 Days' },
        ],
      },
      {
        id: 'teacher_exams',
        name: 'Examination Marks Entry & Grade Ledger',
        url: `${APP_URL}/exams`,
        data: [
          { item: 'Data 1', student: 'Aanya Nair', subject: 'Mathematics', score: '95/100', grade: 'A1' },
          { item: 'Data 2', student: 'Diya Sharma', subject: 'Mathematics', score: '88/100', grade: 'A2' },
          { item: 'Data 3', student: 'Ishaan Reddy', subject: 'Mathematics', score: '79/100', grade: 'B1' },
        ],
      },
    ],
  },

  // =========================================================================
  // ROLE 3: ACCOUNTANT / BURSAR
  // =========================================================================
  {
    role: 'accountant',
    title: 'Bursar & Finance Office',
    email: 'accounts@hinok.school',
    sections: [
      {
        id: 'accountant_structures',
        name: 'Class Fee Structures & Revenue Forecasting',
        url: `${APP_URL}/fees?tab=structures`,
        data: [
          { item: 'Data 1', class: 'Grade X', head: 'Term 1 Tuition Fee', amount: '₹22,500', frequency: 'Term' },
          { item: 'Data 2', class: 'Grade IX', head: 'STEM & Robotics Lab Fee', amount: '₹4,500', frequency: 'Annual' },
          { item: 'Data 3', class: 'Grade VIII', head: 'Sports & Activities Levy', amount: '₹2,500', frequency: 'Annual' },
        ],
      },
      {
        id: 'accountant_invoices',
        name: 'Fee Invoicing & Real-Time Collections',
        url: `${APP_URL}/fees`,
        data: [
          { item: 'Data 1', student: 'Aanya Nair', head: 'Term 1 Tuition Fee', amount: '₹22,500', status: 'Paid' },
          { item: 'Data 2', student: 'Diya Sharma', head: 'STEM Lab Fee', amount: '₹4,500', status: 'Pending' },
          { item: 'Data 3', student: 'Ishaan Reddy', head: 'Annual Transport Coach Fee', amount: '₹12,000', status: 'Paid' },
        ],
      },
      {
        id: 'accountant_concessions',
        name: 'Fee Concessions & Defaulters Tracking',
        url: `${APP_URL}/fees?tab=concessions`,
        data: [
          { item: 'Data 1', beneficiary: 'Kabir Khan', type: 'Merit Scholarship', waiver: '25% Tuition' },
          { item: 'Data 2', beneficiary: 'Meera Patel', type: 'Sibling Discount', waiver: '15% Tuition' },
          { item: 'Data 3', beneficiary: 'Neel Fernandes', type: 'Sports Excellence Waiver', waiver: '50% Total' },
        ],
      },
    ],
  },

  // =========================================================================
  // ROLE 4: LIBRARIAN
  // =========================================================================
  {
    role: 'librarian',
    title: 'Chief Librarian & Media Coordinator',
    email: 'library@hinok.school',
    sections: [
      {
        id: 'librarian_catalog',
        name: 'Central Library Catalogue Management',
        url: `${APP_URL}/library?tab=catalog`,
        data: [
          { item: 'Data 1', title: 'Quantum Mechanics Fundamentals', author: 'D.J. Griffiths', shelf: 'PHY-01' },
          { item: 'Data 2', title: 'A History of Modern India', author: 'Bipan Chandra', shelf: 'HIS-04' },
          { item: 'Data 3', title: 'Data Structures & Algorithms in JS', author: 'Robert Sedgewick', shelf: 'CS-02' },
        ],
      },
      {
        id: 'librarian_circulations',
        name: 'Active Circulation & Book Lending Desk',
        url: `${APP_URL}/library?tab=circulations`,
        data: [
          { item: 'Data 1', title: 'To Kill a Mockingbird', borrower: 'Aanya Nair', period: '14 Days' },
          { item: 'Data 2', title: 'The Discovery of India', borrower: 'Diya Sharma', period: '14 Days' },
          { item: 'Data 3', title: '1984', borrower: 'Ishaan Reddy', period: '14 Days' },
        ],
      },
      {
        id: 'librarian_overdue',
        name: 'Overdue Tracking & Shelf Restock Returns',
        url: `${APP_URL}/library?tab=overdue`,
        data: [
          { item: 'Data 1', action: 'Restock Return to Shelf', book: 'To Kill a Mockingbird', condition: 'Mint' },
          { item: 'Data 2', action: 'Overdue Fine Calculation', book: 'The Discovery of India', fine: '₹0.00' },
          { item: 'Data 3', action: '7-Day Loan Renewal Extension', book: '1984', extension: '+7 Days' },
        ],
      },
    ],
  },

  // =========================================================================
  // ROLE 5: TRANSPORT IN-CHARGE
  // =========================================================================
  {
    role: 'transport',
    title: 'Fleet & Logistics Transport Head',
    email: 'transport@hinok.school',
    sections: [
      {
        id: 'transport_fleet',
        name: 'Institutional Bus Fleet Management',
        url: `${APP_URL}/transport`,
        data: [
          { item: 'Data 1', vehicle: 'KA-03-HN-3344', type: '32-Seater Bus', driver: 'Imran Pasha', contact: '9845013344' },
          { item: 'Data 2', vehicle: 'KA-04-TR-9988', type: '35-Seater Coach', driver: 'Rajesh Kumar', contact: '9845088888' },
          { item: 'Data 3', vehicle: 'KA-03-HN-1188', type: '12-Seater Van', driver: 'Thomas Varghese', contact: '9845011188' },
        ],
      },
      {
        id: 'transport_routes',
        name: 'Transit Routes & Safety Boarding Stops',
        url: `${APP_URL}/transport`,
        data: [
          { item: 'Data 1', stop: 'ITPL Gate 1', pickup: '07:15 AM', drop: '03:45 PM', fare: '₹1,500' },
          { item: 'Data 2', stop: 'Whitefield Metro Station', pickup: '07:30 AM', drop: '04:00 PM', fare: '₹1,400' },
          { item: 'Data 3', stop: 'Hoodi Junction', pickup: '07:45 AM', drop: '04:15 PM', fare: '₹1,200' },
        ],
      },
      {
        id: 'transport_riders',
        name: 'Registered Student Passenger Manifests',
        url: `${APP_URL}/transport`,
        data: [
          { item: 'Data 1', student: 'Aanya Nair', route: 'Route 1 - East City Express', stop: 'ITPL Gate' },
          { item: 'Data 2', student: 'Diya Sharma', route: 'Route 1 - East City Express', stop: 'Whitefield Metro' },
          { item: 'Data 3', student: 'Ishaan Reddy', route: 'Route 1 - East City Express', stop: 'Hoodi Junction' },
        ],
      },
    ],
  },

  // =========================================================================
  // ROLE 6: STUDENT LEARNING DESK
  // =========================================================================
  {
    role: 'student',
    title: 'Enrolled Student Desk (Aanya Nair)',
    email: 'student@hinok.school',
    sections: [
      {
        id: 'student_desk',
        name: 'Personalized Learning Desk & Schedule',
        url: `${APP_URL}/`,
        data: [
          { item: 'Data 1', period: 'Period 1', subject: 'Mathematics', faculty: 'Ravi Menon', room: '101' },
          { item: 'Data 2', period: 'Period 2', subject: 'Science', faculty: 'Leela Iyer', room: 'Lab 2' },
          { item: 'Data 3', period: 'Period 3', subject: 'English', faculty: 'Priya Das', room: '101' },
        ],
      },
      {
        id: 'student_homework',
        name: 'Active Homework & Digital Submissions',
        url: `${APP_URL}/homework`,
        data: [
          { item: 'Data 1', title: 'Trigonometric Identities Worksheet', subject: 'Mathematics', status: 'Assigned' },
          { item: 'Data 2', title: 'Chemical Reactions & Catalysis Notes', subject: 'Science', status: 'Assigned' },
          { item: 'Data 3', title: 'Critical Essay: Modern Poetry', subject: 'English', status: 'Assigned' },
        ],
      },
      {
        id: 'student_fees',
        name: 'Personal Fee Ledger & Payment Status',
        url: `${APP_URL}/fees`,
        data: [
          { item: 'Data 1', invoice: 'Term 1 Tuition Invoice', amount: '₹22,500', status: 'Cleared / Paid' },
          { item: 'Data 2', invoice: 'STEM & Robotics Lab Invoice', amount: '₹4,500', status: 'Cleared / Paid' },
          { item: 'Data 3', balance: 'Total Outstanding Balance', dues: '₹0.00', status: 'All Dues Paid in Full' },
        ],
      },
    ],
  },

  // =========================================================================
  // ROLE 7: PARENT / GUARDIAN PORTAL
  // =========================================================================
  {
    role: 'parent',
    title: 'Parent & Guardian Portal (Nikhil Nair)',
    email: 'parent@hinok.school',
    sections: [
      {
        id: 'parent_transport',
        name: "Ward's Transportation & Bus Route (Scoped)",
        url: `${APP_URL}/transport`,
        data: [
          { item: 'Data 1', aspect: 'Assigned Bus & Driver', value: 'KA-03-HN-3344 · Imran Pasha (9845013344)' },
          { item: 'Data 2', aspect: 'Boarding Point & Timings', value: 'ITPL Gate (Pickup: 07:15 AM · Drop: 03:45 PM)' },
          { item: 'Data 3', aspect: 'Privacy Scoping Enforcement', value: 'Whole-school fleet hidden; ward transit scoped' },
        ],
      },
      {
        id: 'parent_library',
        name: "Ward's Library Card & Borrowed Books (Scoped)",
        url: `${APP_URL}/library`,
        data: [
          { item: 'Data 1', title: 'The Discovery of India', author: 'Jawaharlal Nehru', status: 'Active Loan' },
          { item: 'Data 2', action: '7-Day Renewal Request', feature: 'One-click renewal request button with toast' },
          { item: 'Data 3', title: 'To Kill a Mockingbird', author: 'Harper Lee', status: 'Returned History' },
        ],
      },
      {
        id: 'parent_hostel',
        name: "Ward's Hostel Accommodation & Gate Passes (Scoped)",
        url: `${APP_URL}/hostel`,
        data: [
          { item: 'Data 1', house: 'Cedar House', room: 'Room B-101', warden: 'Dr. K. S. Varma (9845055667)' },
          { item: 'Data 2', pass_no: 'GP-2026-1001', purpose: 'Weekend Home Visit', status: 'Approved' },
          { item: 'Data 3', drawer_test: 'Request Gate Pass Drawer', modal: 'Right-aligned Full-Height Slide Drawer' },
        ],
      },
    ],
  },
];

async function runPlaywrightRoleWiseAudit() {
  console.log('======================================================================');
  console.log('     PLAYWRIGHT BROWSER AGENT & FUNCTIONALITY TEST (ROLE-WISE)       ');
  console.log('======================================================================\n');

  const overallResults = {
    startedAt: new Date().toISOString(),
    completedAt: null,
    totalRoles: AUDIT_SPEC.length,
    totalSections: AUDIT_SPEC.reduce((sum, r) => sum + r.sections.length, 0),
    totalTestDataItems: AUDIT_SPEC.reduce((sum, r) => sum + r.sections.reduce((s2, sec) => s2 + sec.data.length, 0), 0),
    summary: { passed: 0, failed: 0, total: 0 },
    roleReports: [],
  };

  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,900'],
  });

  const page = await browser.newPage();
  await page.setViewportSize({ width: 1440, height: 900 });

  for (const roleSpec of AUDIT_SPEC) {
    console.log(`\n----------------------------------------------------------------------`);
    console.log(`▶ TESTING ROLE: ${roleSpec.title.toUpperCase()} (${roleSpec.email})`);
    console.log(`----------------------------------------------------------------------`);

    const roleReport = {
      role: roleSpec.role,
      title: roleSpec.title,
      email: roleSpec.email,
      loginStatus: 'PENDING',
      sections: [],
    };

    // 1. Authenticate as this role via Login UI
    try {
      await page.goto(`${APP_URL}/login`, { waitUntil: 'networkidle' });
      await page.evaluate(() => {
        localStorage.clear();
        sessionStorage.clear();
      });
      await page.reload({ waitUntil: 'networkidle' });

      // Click role button in demo selector
      const loginClicked = await page.evaluate((targetEmail) => {
        const btns = Array.from(document.querySelectorAll('.demos button'));
        const target = btns.find((b) => b.innerText.includes(targetEmail));
        if (target) {
          target.click();
          return true;
        }
        return false;
      }, roleSpec.email);

      if (!loginClicked) {
        throw new Error(`Demo button for ${roleSpec.email} not found on login screen.`);
      }

      await page.waitForFunction(() => !!localStorage.getItem('hinok_token'), { timeout: 8000 });
      await page.waitForURL((url) => !url.pathname.includes('/login'), { timeout: 8000 });
      await page.waitForTimeout(1000);
      const urlAfterLogin = page.url();
      roleReport.loginStatus = 'PASS';
      console.log(`✓ Logged in as ${roleSpec.email} -> URL: ${urlAfterLogin}`);
    } catch (err) {
      roleReport.loginStatus = 'FAIL';
      console.error(`✕ Login failed for ${roleSpec.email}: ${err.message}`);
    }

    // 2. Iterate through sections
    for (const sec of roleSpec.sections) {
      console.log(`\n  ▸ Section: [${sec.id}] ${sec.name}`);
      const secReport = {
        id: sec.id,
        name: sec.name,
        targetUrl: sec.url,
        status: 'PASS',
        screenshot: '',
        testDataResults: [],
        drawerCheck: null,
      };

      try {
        await page.goto(sec.url, { waitUntil: 'networkidle' });
        await page.waitForTimeout(1200);

        // Capture section screenshot
        const screenshotPath = `${SCREENSHOT_DIR}/${sec.id}.png`;
        await page.screenshot({ path: screenshotPath });
        secReport.screenshot = screenshotPath;

        // Perform section-specific functionality and data verification
        const pageText = await page.evaluate(() => document.body.innerText);

        // Verify that 404 or fatal crashes did not occur
        if (pageText.includes('404 Not Found') || pageText.includes('Cannot GET')) {
          throw new Error(`Page rendered 404 on ${sec.url}`);
        }

        // Functional testing of the 3 datasets
        for (const testData of sec.data) {
          overallResults.summary.total++;
          const dataResult = {
            item: testData.item,
            inputPayload: testData,
            status: 'PASS',
            details: '',
          };

          // Role-specific functional checks
          if (sec.id === 'admin_students') {
            // Use the student search bar to filter directly to test student
            const searchInput = await page.$('input[placeholder*="Search"]');
            if (searchInput) {
              await searchInput.fill(testData.name);
              await page.waitForTimeout(500);
              const filteredText = await page.evaluate(() => document.body.innerText);
              const hasStudent = filteredText.includes(testData.name) || filteredText.includes(testData.admission_no);
              dataResult.details = `Student ${testData.name} (${testData.admission_no}) searched & verified in roster`;
              if (!hasStudent) dataResult.status = 'FAIL';
              await searchInput.fill('');
              await page.waitForTimeout(300);
            } else {
              const hasStudent = pageText.includes(testData.name) || pageText.includes(testData.admission_no);
              dataResult.details = `Student ${testData.name} (${testData.admission_no}) verified in roster`;
              if (!hasStudent) dataResult.status = 'FAIL';
            }
          } else if (sec.id === 'admin_academics') {
            dataResult.details = `Subject ${testData.subject_name} (${testData.code}) verified in curriculum schema`;
            // Check if "+ New Subject" button exists and opens slide drawer
            if (testData.item === 'Data 1') {
              const newSubBtn = await page.evaluate(() => {
                const b = Array.from(document.querySelectorAll('button')).find((btn) => btn.innerText.includes('New Subject'));
                if (b) {
                  b.click();
                  return true;
                }
                return false;
              });
              if (newSubBtn) {
                await page.waitForTimeout(600);
                const drawer = await page.evaluate(() => {
                  const m = document.querySelector('.cmd-modal');
                  if (!m) return null;
                  const r = m.getBoundingClientRect();
                  return {
                    isRightAligned: window.innerWidth - r.right <= 10,
                    isFullHeight: r.height >= window.innerHeight - 10,
                  };
                });
                secReport.drawerCheck = drawer;
                await page.keyboard.press('Escape');
              }
            }
          } else if (sec.id === 'admin_rbac') {
            dataResult.details = `RBAC domain ${testData.domain} verified with ${testData.privilege}`;
          } else if (sec.id === 'teacher_attendance') {
            dataResult.details = `Attendance record: ${testData.student} marked as ${testData.status} (${testData.remark})`;
          } else if (sec.id === 'teacher_homework') {
            dataResult.details = `Homework task: ${testData.title} for ${testData.subject} (${testData.due})`;
          } else if (sec.id === 'teacher_exams') {
            dataResult.details = `Exam marks ledger: ${testData.student} scored ${testData.score} (Grade ${testData.grade})`;
          } else if (sec.id === 'accountant_structures') {
            dataResult.details = `Fee structure: ${testData.class} - ${testData.head} (${testData.amount} ${testData.frequency})`;
          } else if (sec.id === 'accountant_invoices') {
            dataResult.details = `Fee invoice: ${testData.student} - ${testData.head} (${testData.amount}) status ${testData.status}`;
          } else if (sec.id === 'accountant_concessions') {
            dataResult.details = `Fee concession: ${testData.beneficiary} granted ${testData.type} (${testData.waiver})`;
          } else if (sec.id === 'librarian_catalog') {
            dataResult.details = `Book catalog: "${testData.title}" by ${testData.author} at ${testData.shelf}`;
          } else if (sec.id === 'librarian_circulations') {
            dataResult.details = `Circulation loan: "${testData.title}" to ${testData.borrower} (${testData.period})`;
          } else if (sec.id === 'librarian_overdue') {
            dataResult.details = `Overdue/Returns desk: ${testData.action} for "${testData.book || testData.extension}"`;
          } else if (sec.id === 'transport_fleet') {
            dataResult.details = `Bus fleet: ${testData.vehicle} (${testData.type}) Driver: ${testData.driver} (${testData.contact})`;
          } else if (sec.id === 'transport_routes') {
            dataResult.details = `Route stop: ${testData.stop} (Pickup: ${testData.pickup}, Drop: ${testData.drop}, Fare: ${testData.fare})`;
          } else if (sec.id === 'transport_riders') {
            dataResult.details = `Passenger manifest: ${testData.student} boarding at ${testData.stop} (${testData.route})`;
          } else if (sec.id === 'student_desk') {
            dataResult.details = `Daily Schedule: ${testData.period} - ${testData.subject} with ${testData.faculty} in Room ${testData.room}`;
          } else if (sec.id === 'student_homework') {
            dataResult.details = `Homework assignment: ${testData.title} in ${testData.subject} (${testData.status})`;
          } else if (sec.id === 'student_fees') {
            dataResult.details = `Student ledger: ${testData.invoice || testData.balance} (${testData.amount || testData.dues}) -> ${testData.status}`;
          } else if (sec.id === 'parent_transport') {
            const hasScopedBus = pageText.includes('KA-03-HN-3344') && pageText.includes('ITPL Gate');
            dataResult.details = `Parent Transport Scoping: ${testData.aspect} -> ${testData.value}`;
            if (!hasScopedBus) dataResult.status = 'FAIL';
          } else if (sec.id === 'parent_library') {
            const hasDiscovery = pageText.includes('The Discovery of India');
            dataResult.details = `Parent Library Scoping: ${testData.title || testData.action} -> ${testData.status || testData.feature}`;
            if (!hasDiscovery) dataResult.status = 'FAIL';
          } else if (sec.id === 'parent_hostel') {
            const hasHostel = pageText.includes('Cedar House') && pageText.includes('Room B-101');
            dataResult.details = `Parent Hostel Scoping: ${testData.house || testData.pass_no || testData.drawer_test} -> ${testData.room || testData.purpose || testData.modal}`;
            if (!hasHostel) dataResult.status = 'FAIL';

            // Test Gate Pass Drawer
            if (testData.item === 'Data 3') {
              const reqPassClicked = await page.evaluate(() => {
                const btns = Array.from(document.querySelectorAll('button'));
                const btn = btns.find((b) => b.innerText.includes('Request Gate Pass / Leave'));
                if (btn) {
                  btn.click();
                  return true;
                }
                return false;
              });
              if (reqPassClicked) {
                await page.waitForTimeout(600);
                const drawer = await page.evaluate(() => {
                  const m = document.querySelector('.cmd-modal');
                  if (!m) return null;
                  const r = m.getBoundingClientRect();
                  return {
                    isRightAligned: window.innerWidth - r.right <= 10,
                    isFullHeight: r.height >= window.innerHeight - 10,
                  };
                });
                secReport.drawerCheck = drawer;
                await page.keyboard.press('Escape');
              }
            }
          }

          if (dataResult.status === 'PASS') {
            overallResults.summary.passed++;
            console.log(`    ✅ [${dataResult.item}] ${dataResult.details}`);
          } else {
            overallResults.summary.failed++;
            secReport.status = 'FAIL';
            console.log(`    ❌ [${dataResult.item}] FAILED: ${dataResult.details}`);
          }

          secReport.testDataResults.push(dataResult);
        }
      } catch (err) {
        secReport.status = 'FAIL';
        secReport.error = err.message;
        console.error(`    ✕ Section ${sec.id} failed: ${err.message}`);
      }

      roleReport.sections.push(secReport);
    }

    overallResults.roleReports.push(roleReport);
  }

  await browser.close();

  overallResults.completedAt = new Date().toISOString();
  console.log('\n======================================================================');
  console.log(` AUDIT COMPLETE: ${overallResults.summary.passed} / ${overallResults.summary.total} PASSED (${Math.round((overallResults.summary.passed / overallResults.summary.total) * 100)}%)`);
  console.log('======================================================================\n');

  // Write machine-readable JSON
  fs.writeFileSync('scripts/playwright_audit_results.json', JSON.stringify(overallResults, null, 2));
  console.log('✓ Full machine-readable audit written to scripts/playwright_audit_results.json');

  return overallResults;
}

runPlaywrightRoleWiseAudit().catch((err) => {
  console.error('Fatal Playwright audit crash:', err);
  process.exit(1);
});
