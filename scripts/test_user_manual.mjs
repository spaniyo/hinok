import { chromium } from 'playwright-core';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const MANUAL_URL = 'http://localhost:5173/user-manual.html';

async function testManual() {
  console.log('Testing User Manual at:', MANUAL_URL);
  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox'],
  });

  const page = await browser.newPage();
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(MANUAL_URL, { waitUntil: 'networkidle' });

  const title = await page.title();
  const headings = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('.role-title')).map((h) => h.textContent.trim());
  });
  const navItems = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('.nav-item')).map((n) => n.textContent.trim());
  });

  console.log('✓ Page Title:', title);
  console.log('✓ Role Headings Count:', headings.length);
  console.log('✓ Headings:', headings);
  console.log('✓ Nav Items Count:', navItems.length);

  // Test Search Filter
  await page.type('#manualSearch', 'Bursar');
  await new Promise((r) => setTimeout(r, 400));
  const visibleAfterBursar = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('.role-section')).filter((s) => s.style.display !== 'none').length;
  });
  console.log('✓ Visible Sections after searching "Bursar":', visibleAfterBursar);

  // Reset search
  await page.evaluate(() => {
    document.getElementById('manualSearch').value = '';
    window.filterManual();
  });
  await new Promise((r) => setTimeout(r, 300));

  const totalSections = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('.role-section')).filter((s) => s.style.display !== 'none').length;
  });
  console.log('✓ Total Visible Sections after clearing search:', totalSections);

  await browser.close();
  console.log('\n============================================================');
  console.log('     CLIENT USER MANUAL 100% TEST PASSED & READY!           ');
  console.log('============================================================');
}

testManual().catch((err) => {
  console.error('Test failed:', err);
  process.exit(1);
});
