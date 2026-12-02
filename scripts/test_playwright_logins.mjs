import { chromium } from 'playwright-core';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const APP_URL = 'http://localhost:5173';

const ROLES = [
  { role: 'Admin', email: 'admin@hinok.school' },
  { role: 'Teacher', email: 'teacher@hinok.school' },
  { role: 'Accountant', email: 'accounts@hinok.school' },
  { role: 'Librarian', email: 'library@hinok.school' },
  { role: 'Transport', email: 'transport@hinok.school' },
  { role: 'Student', email: 'student@hinok.school' },
  { role: 'Parent', email: 'parent@hinok.school' },
];

async function testAllRoleLogins() {
  console.log('Testing Playwright quick logins across 7 roles...');
  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
  });

  const page = await browser.newPage();

  for (const r of ROLES) {
    await page.goto(`${APP_URL}/login`, { waitUntil: 'networkidle' });
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
    await page.reload({ waitUntil: 'networkidle' });

    // Click role button
    const clicked = await page.evaluate((targetEmail) => {
      const btns = Array.from(document.querySelectorAll('.demos button'));
      const b = btns.find((btn) => btn.innerText.includes(targetEmail));
      if (b) {
        b.click();
        return true;
      }
      return false;
    }, r.email);

    await page.waitForTimeout(1500);
    const userJson = await page.evaluate(() => localStorage.getItem('hinok_user'));
    const user = userJson ? JSON.parse(userJson) : null;
    const url = page.url();
    const passed = user && user.email === r.email;
    console.log(`[${passed ? '✅ PASS' : '❌ FAIL'}] Role ${r.role} (${r.email}): User Role = ${user?.role}, URL = ${url}`);
  }

  await browser.close();
}

testAllRoleLogins().catch(console.error);
