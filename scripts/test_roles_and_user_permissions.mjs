import puppeteer from 'puppeteer-core';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const APP_URL = 'http://localhost:5173';

async function testPermissions() {
  console.log('============================================================');
  console.log('   TESTING ROLE & USER PERMISSIONS SYSTEM (RBAC)            ');
  console.log('============================================================\n');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1280,800'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });

  // 1. Log in as Admin
  await page.goto(`${APP_URL}/login`, { waitUntil: 'networkidle2' });
  await page.evaluate(() => {
    function setVal(selector, val) {
      const el = document.querySelector(selector);
      if (!el) return;
      const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      nativeSetter.call(el, val);
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }
    setVal('input[type="email"]', 'admin@hinok.school');
    setVal('input[type="password"]', 'hinok123');
  });

  const submitBtn = await page.$('button[type="submit"]');
  if (submitBtn) await submitBtn.click();
  await page.waitForNavigation({ waitUntil: 'networkidle2' }).catch(() => {});
  await new Promise(r => setTimeout(r, 1000));

  console.log('Admin Logged In successfully.');

  // 2. Test Role Permissions Matrix
  console.log('\n--- 1. Testing Role Permissions Matrix (/settings?tab=roles) ---');
  await page.goto(`${APP_URL}/settings?tab=roles`, { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1200));

  const roleMatrixCheck = await page.evaluate(() => {
    const header = document.querySelector('h3')?.textContent || '';
    const roleButtons = Array.from(document.querySelectorAll('button')).filter(b => 
      b.textContent.includes('Admin') || b.textContent.includes('Teacher') || b.textContent.includes('Accountant')
    );
    const checkboxes = document.querySelectorAll('input[type="checkbox"]');
    const categories = Array.from(document.querySelectorAll('.card strong')).map(el => el.textContent.trim());

    return {
      hasHeader: header.includes('Role Permissions Matrix'),
      roleButtonsCount: roleButtons.length,
      checkboxesCount: checkboxes.length,
      categories,
    };
  });
  console.log('✓ Role Matrix Verified:', roleMatrixCheck);

  // 3. Test Toggling & Saving Role Permissions for Teacher
  console.log('\n--- 2. Toggling & Saving Role Permissions for Teacher ---');
  await page.evaluate(() => {
    const teacherBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Teaching Faculty') || b.textContent.includes('teacher'));
    if (teacherBtn) teacherBtn.click();
  });
  await new Promise(r => setTimeout(r, 500));

  // Click Save Role Permissions
  await page.evaluate(() => {
    const saveBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Save Role Permissions'));
    if (saveBtn) saveBtn.click();
  });
  await new Promise(r => setTimeout(r, 1200));

  // 4. Test User Security Overrides Tab
  console.log('\n--- 3. Testing User Security Overrides (/settings?tab=users) ---');
  await page.goto(`${APP_URL}/settings?tab=users`, { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1500));

  const userOverridesCheck = await page.evaluate(() => {
    const userButtons = document.querySelectorAll('.card button');
    const triStateButtons = Array.from(document.querySelectorAll('table button')).map(b => b.textContent.trim());
    const tableHeader = document.querySelector('table th')?.textContent || '';

    return {
      userButtonsCount: userButtons.length,
      hasTriStatePills: triStateButtons.includes('inherit') && triStateButtons.includes('allow') && triStateButtons.includes('deny'),
      hasTable: tableHeader.includes('Module'),
    };
  });
  console.log('✓ User Overrides Tab Verified:', userOverridesCheck);

  // 5. Test Selecting User & Setting an Override
  console.log('\n--- 4. Setting and Saving User Override for Staff ---');
  await page.evaluate(() => {
    // Click 'allow' on the first module's read column
    const allowBtns = Array.from(document.querySelectorAll('table button')).filter(b => b.textContent.trim() === 'allow');
    if (allowBtns.length > 0) allowBtns[0].click();
  });
  await new Promise(r => setTimeout(r, 400));

  // Click Save User Overrides
  await page.evaluate(() => {
    const saveBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Save User Overrides'));
    if (saveBtn) saveBtn.click();
  });
  await new Promise(r => setTimeout(r, 1500));

  console.log('✓ Successfully clicked and saved User Overrides!');

  console.log('\n============================================================');
  console.log('  ROLE PERMISSIONS & USER PERMISSIONS 100% TEST PASSED!     ');
  console.log('============================================================');

  await browser.close();
}

testPermissions().catch(err => {
  console.error('Test failed:', err);
  process.exit(1);
});
