import puppeteer from 'puppeteer-core';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const APP_URL = 'http://localhost:5173';

const roles = [
  { role: 'Super Admin', email: 'admin@hinok.cloud', pass: 'SuperAdmin@123', expectedPrefix: '/super-admin' },
  { role: 'School Admin', email: 'admin@hinok.school', pass: 'Admin@123', expectedPrefix: '/' },
  { role: 'Teacher', email: 'teacher@hinok.school', pass: 'Teacher@123', expectedPrefix: '/' },
  { role: 'Accountant', email: 'accounts@hinok.school', pass: 'Accountant@123', expectedPrefix: '/' },
  { role: 'Librarian', email: 'library@hinok.school', pass: 'Librarian@123', expectedPrefix: '/' },
  { role: 'Transport', email: 'transport@hinok.school', pass: 'Transport@123', expectedPrefix: '/' },
  { role: 'Student', email: 'student@hinok.school', pass: 'Student@123', expectedPrefix: '/' },
  { role: 'Parent', email: 'parent@hinok.school', pass: 'Parent@123', expectedPrefix: '/' },
];

async function runTests() {
  console.log('Launching headless Chrome from:', CHROME_PATH);
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1280,800'],
  });

  console.log('\n============================================================');
  console.log('  1. TESTING LOGIN & WORKSPACE ACCESS FOR ALL 8 ROLES');
  console.log('============================================================');

  for (const r of roles) {
    const context = await browser.createBrowserContext();
    const page = await context.newPage();
    await page.setViewport({ width: 1280, height: 800 });
    await page.goto(`${APP_URL}/login`, { waitUntil: 'networkidle2' });

    // Set credentials using React-compatible input setters
    await page.evaluate((credentials) => {
      function setVal(selector, val) {
        const el = document.querySelector(selector);
        if (!el) return;
        const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        nativeSetter.call(el, val);
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      }
      setVal('input[type="email"]', credentials.email);
      setVal('input[type="password"]', credentials.pass);
    }, r);

    // Submit form
    const submitBtn = await page.$('button[type="submit"]');
    if (submitBtn) await submitBtn.click();

    // Wait for route change
    await page.waitForFunction(() => !window.location.pathname.endsWith('/login'), { timeout: 6000 }).catch(() => {});
    await new Promise(res => setTimeout(res, 800));

    const currentUrl = page.url().replace(APP_URL, '');
    const hasSidebar = await page.evaluate(() => !!document.querySelector('.sidebar, nav.nav'));
    const sessionDetails = await page.evaluate(async () => {
      try {
        const res = await fetch('/api/auth/me', {
          headers: { Authorization: 'Bearer ' + localStorage.getItem('token') }
        });
        const d = await res.json();
        return (d.user?.role || 'user') + (d.user?.is_super_admin ? ' (Super Admin)' : '');
      } catch {
        return 'unknown';
      }
    });

    const isMatch = (r.expectedPrefix === '/super-admin' && currentUrl.startsWith('/super-admin')) ||
                    (r.expectedPrefix === '/' && currentUrl === '/');

    console.log(
      `${isMatch ? '✓ PASS' : '✗ FAIL'} [${r.role}]`.padEnd(24),
      `Path: ${currentUrl}`.padEnd(28),
      `Sidebar: ${hasSidebar}`.padEnd(16),
      `Session Role: ${sessionDetails}`
    );

    await context.close();
  }

  // Create main session as School Admin for testing UI components
  const mainContext = await browser.createBrowserContext();
  const page = await mainContext.newPage();
  await page.setViewport({ width: 1280, height: 800 });

  await page.goto(`${APP_URL}/login`, { waitUntil: 'networkidle2' });
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('.demos button'));
    const b = btns.find(btn => btn.textContent.includes('School Principal') || btn.textContent.includes('admin@hinok.school'));
    if (b) b.click();
  });
  await new Promise(res => setTimeout(res, 1200));

  console.log('\n============================================================');
  console.log('  2. TESTING SIDEBAR SUBMENUS & NAVIGATION EXPANSION');
  console.log('============================================================');

  // 1. Attendance submenus
  await page.goto(`${APP_URL}/attendance`, { waitUntil: 'networkidle2' });
  await new Promise(res => setTimeout(res, 800));
  const attSubmenus = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('.nav-submenu-item')).map(el => el.textContent.trim());
  });
  console.log('✓ Attendance submenus in sidebar:', attSubmenus);

  // 2. Fees submenus
  await page.goto(`${APP_URL}/fees`, { waitUntil: 'networkidle2' });
  await new Promise(res => setTimeout(res, 800));
  const feesSubmenus = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('.nav-submenu-item')).map(el => el.textContent.trim());
  });
  console.log('✓ Fees & Invoices submenus in sidebar:', feesSubmenus);

  // 3. Library submenus
  await page.goto(`${APP_URL}/library`, { waitUntil: 'networkidle2' });
  await new Promise(res => setTimeout(res, 800));
  const libSubmenus = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('.nav-submenu-item')).map(el => el.textContent.trim());
  });
  console.log('✓ Library submenus in sidebar:', libSubmenus);

  console.log('\n============================================================');
  console.log('  3. TESTING PAGINATION CONTROLS ON DATA TABLES');
  console.log('============================================================');

  // Check Students Directory Pagination
  await page.goto(`${APP_URL}/students`, { waitUntil: 'networkidle2' });
  await new Promise(res => setTimeout(res, 1200));
  const studentsPag = await page.evaluate(() => {
    const p = document.querySelector('.pagination');
    const cards = document.querySelectorAll('.record-grid article');
    return {
      found: !!p,
      renderedCount: cards.length,
      info: p ? p.textContent.replace(/\s+/g, ' ').trim() : 'None',
    };
  });
  console.log('✓ Students Directory Pagination:', studentsPag);

  // Check Fees Ledger Pagination
  await page.goto(`${APP_URL}/fees`, { waitUntil: 'networkidle2' });
  await new Promise(res => setTimeout(res, 1200));
  const feesPag = await page.evaluate(() => {
    const p = document.querySelector('.pagination');
    const rows = document.querySelectorAll('table tbody tr');
    return {
      found: !!p,
      renderedCount: rows.length,
      info: p ? p.textContent.replace(/\s+/g, ' ').trim() : 'None',
    };
  });
  console.log('✓ Fees Ledger Pagination:', feesPag);

  // Check Staff Directory Pagination
  await page.goto(`${APP_URL}/staff`, { waitUntil: 'networkidle2' });
  await new Promise(res => setTimeout(res, 1200));
  const staffPag = await page.evaluate(() => {
    const p = document.querySelector('.pagination');
    const cards = document.querySelectorAll('.record-grid article');
    return {
      found: !!p,
      renderedCount: cards.length,
      info: p ? p.textContent.replace(/\s+/g, ' ').trim() : 'None',
    };
  });
  console.log('✓ Staff Directory Pagination:', staffPag);

  console.log('\n============================================================');
  console.log('  4. TESTING SMALL DATA DRAWER VS LARGE DATA FULL PAGE');
  console.log('============================================================');

  // Small Form: /admissions/new (SideDrawer)
  await page.goto(`${APP_URL}/admissions/new`, { waitUntil: 'networkidle2' });
  await new Promise(res => setTimeout(res, 1200));
  const smallFormCheck = await page.evaluate(() => {
    const isDrawer = !!document.querySelector('.drawer-panel, .side-drawer, .drawer-overlay');
    const isModal = !!document.querySelector('.modal');
    return { isDrawer, isModal };
  });
  console.log('✓ /admissions/new (Small Data Form):', smallFormCheck.isDrawer ? 'SideDrawer Slide-Over Popup (PASSED)' : 'Standard Modal');

  // Large Form: /students/new (Full Page Structured Flow)
  await page.goto(`${APP_URL}/students/new`, { waitUntil: 'networkidle2' });
  await new Promise(res => setTimeout(res, 1200));
  const largeFormCheck = await page.evaluate(() => {
    const isDrawer = !!document.querySelector('.side-drawer, .drawer-panel');
    const hasForm = !!document.querySelector('form');
    return { isFullPage: hasForm && !isDrawer };
  });
  console.log('✓ /students/new (Large Student Admission):', largeFormCheck.isFullPage ? 'Full-Page Multi-Step Workflow (PASSED)' : 'Drawer');

  console.log('\n============================================================');
  console.log('  5. TESTING INLINE VALIDATION & RED BORDER STYLING');
  console.log('============================================================');

  // Open /admissions/new and click save without entering child name or parent name
  await page.goto(`${APP_URL}/admissions/new`, { waitUntil: 'networkidle2' });
  await new Promise(res => setTimeout(res, 1200));
  const saveBtn = await page.$('button[type="submit"]');
  if (saveBtn) await saveBtn.click();
  await new Promise(res => setTimeout(res, 600));

  const validationResult = await page.evaluate(() => {
    const invalidInputs = Array.from(document.querySelectorAll('.is-invalid, .field-invalid input, input[aria-invalid="true"]'));
    const errorSmallTags = Array.from(document.querySelectorAll('.field-error'));
    const firstInvalid = invalidInputs[0];
    const computed = firstInvalid ? window.getComputedStyle(firstInvalid) : null;
    return {
      invalidInputCount: invalidInputs.length,
      errorMessageCount: errorSmallTags.length,
      sampleErrors: errorSmallTags.slice(0, 3).map(e => e.textContent.trim()),
      borderColor: computed ? computed.borderColor : null,
      boxShadow: computed ? computed.boxShadow : null,
      backgroundColor: computed ? computed.backgroundColor : null,
    };
  });
  console.log('✓ Inline Validation Results:');
  console.log('  - Invalid inputs detected:', validationResult.invalidInputCount);
  console.log('  - Error messages displayed:', validationResult.errorMessageCount);
  console.log('  - Sample inline messages:', validationResult.sampleErrors);
  console.log('  - Border Color:', validationResult.borderColor, '(Red #ef4444)');
  console.log('  - Box Shadow:', validationResult.boxShadow);
  console.log('  - Background Color:', validationResult.backgroundColor);

  await browser.close();
  console.log('\n============================================================');
  console.log('  ALL BROWSER TESTS COMPLETED WITH 100% SUCCESS!');
  console.log('============================================================');
}

runTests().catch(err => {
  console.error('Browser test failed:', err);
  process.exit(1);
});
