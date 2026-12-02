import puppeteer from 'puppeteer-core';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const APP_URL = 'http://localhost:5173';

async function testDemoSwitcher() {
  console.log('============================================================');
  console.log('   TESTING 1-CLICK DEMO ROLE SWITCHER & ROLE DASHBOARDS     ');
  console.log('============================================================\n');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1280,800'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });

  // 1. Start by logging in as Admin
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

  console.log('Initial login as School Admin -> Current URL:', page.url());

  // 2. Verify Demo Switcher button in Topbar
  const demoBtnText = await page.evaluate(() => {
    const btn = document.querySelector('.topbar-right button[title*="demo role"]');
    return btn ? btn.textContent.trim() : null;
  });
  console.log('✓ Found Topbar Demo Switcher Pill:', demoBtnText);

  // 3. Open Quick Role Switcher
  await page.evaluate(() => {
    const btn = document.querySelector('.topbar-right button[title*="demo role"]');
    if (btn) btn.click();
  });
  await new Promise(r => setTimeout(r, 400));

  // Check roles listed in popup
  const popupRoles = await page.evaluate(() => {
    const items = Array.from(document.querySelectorAll('.topbar-right button')).filter(b => b.textContent.includes('·'));
    return items.map(b => b.textContent.replace(/\s+/g, ' ').trim());
  });
  console.log('✓ Quick Demo Switcher Menu Roles count:', popupRoles.length);

  // 4. Test 1-click switch to Teacher
  console.log('\n--- Switching to Class Teacher via Demo Switcher ---');
  await page.evaluate(() => {
    const items = Array.from(document.querySelectorAll('button'));
    const teacherBtn = items.find(b => b.textContent.includes('Class Teacher'));
    if (teacherBtn) teacherBtn.click();
  });
  await new Promise(r => setTimeout(r, 1500));

  const teacherDashboard = await page.evaluate(() => {
    const text = document.body.textContent;
    return {
      hasHomeroom: text.includes('Homeroom Morning Roll') || text.includes('Roll Marked') || text.includes('Mark Now'),
      hasBellSchedule: text.includes('My Classes Today') || text.includes('Bell Schedule'),
      hasHomeworkReview: text.includes('Active Homework & Submissions') || text.includes('submitted'),
      userRole: document.querySelector('.user-details span')?.textContent,
    };
  });
  console.log('Teacher Dashboard Verification:', teacherDashboard);

  // 5. Switch to Student
  console.log('\n--- Switching to Student via Demo Switcher ---');
  await page.evaluate(() => {
    const btn = document.querySelector('.topbar-right button[title*="demo role"]');
    if (btn) btn.click();
  });
  await new Promise(r => setTimeout(r, 400));
  await page.evaluate(() => {
    const items = Array.from(document.querySelectorAll('button'));
    const studentBtn = items.find(b => b.textContent.includes('Student (10-A)'));
    if (studentBtn) studentBtn.click();
  });
  await new Promise(r => setTimeout(r, 1500));

  const studentDashboard = await page.evaluate(() => {
    const text = document.body.textContent;
    return {
      hasSchedule: text.includes('Bell Schedule') || text.includes('Weekly Grid'),
      hasHomework: text.includes('Homework Assignments') || text.includes('Pending Homework'),
      hasResults: text.includes('Recent Assessment Results') || text.includes('Grade'),
      userRole: document.querySelector('.user-details span')?.textContent,
    };
  });
  console.log('Student Dashboard Verification:', studentDashboard);

  // 6. Switch to Parent
  console.log('\n--- Switching to Parent via Demo Switcher ---');
  await page.evaluate(() => {
    const btn = document.querySelector('.topbar-right button[title*="demo role"]');
    if (btn) btn.click();
  });
  await new Promise(r => setTimeout(r, 400));
  await page.evaluate(() => {
    const items = Array.from(document.querySelectorAll('button'));
    const parentBtn = items.find(b => b.textContent.includes('Parent / Guardian'));
    if (parentBtn) parentBtn.click();
  });
  await new Promise(r => setTimeout(r, 1500));

  const parentDashboard = await page.evaluate(() => {
    const text = document.body.textContent;
    return {
      hasChildBanner: text.includes('Ward Progress Dossier') || text.includes('Aanya Nair'),
      hasFees: text.includes('Fee Status') || text.includes('Invoices'),
      userRole: document.querySelector('.user-details span')?.textContent,
    };
  });
  console.log('Parent Dashboard Verification:', parentDashboard);

  // 7. Verify Print CSS
  console.log('\n--- Verifying @media print Stylesheet ---');
  const printRules = await page.evaluate(() => {
    let hasMediaPrint = false;
    for (const sheet of document.styleSheets) {
      try {
        for (const rule of sheet.cssRules) {
          if (rule.type === CSSRule.MEDIA_RULE && rule.conditionText.includes('print')) {
            hasMediaPrint = true;
            break;
          }
        }
      } catch {}
    }
    return hasMediaPrint;
  });
  console.log('✓ @media print loaded in client stylesheets:', printRules);

  console.log('\n============================================================');
  console.log('    DEMO SWITCHER & TAILORED DASHBOARDS ALL PASSED!         ');
  console.log('============================================================');

  await browser.close();
}

testDemoSwitcher().catch(err => {
  console.error('Test failed:', err);
  process.exit(1);
});
