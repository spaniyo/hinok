import puppeteer from 'puppeteer-core';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const APP_URL = 'http://localhost:5173';

async function testStaffDirectory() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1400, height: 1000 });

  // 1. Login as Admin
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
  await new Promise(r => setTimeout(r, 1200));

  // 2. Navigate to /staff
  await page.goto(`${APP_URL}/staff`, { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1500));

  // Extract all cards on current page
  const cardData = await page.evaluate(() => {
    const cards = Array.from(document.querySelectorAll('.person-card'));
    return cards.map(c => {
      const name = c.querySelector('.person b')?.innerText?.trim() || '';
      const designation = c.querySelector('.person small')?.innerText?.trim() || '';
      const meta = {};
      c.querySelectorAll('.record-meta > div').forEach(div => {
        const dt = div.querySelector('dt')?.innerText?.trim();
        const dd = div.querySelector('dd')?.innerText?.trim();
        if (dt) meta[dt] = dd;
      });
      return { name, designation, meta };
    });
  });

  console.log('--- ALL VISIBLE CARDS ON PAGE 1 ---');
  console.log(JSON.stringify(cardData, null, 2));

  // Let's take a high-res screenshot of the staff directory
  await page.screenshot({ path: 'scripts/staff_directory_full.png', fullPage: true });
  console.log('✓ Saved full page screenshot to scripts/staff_directory_full.png');

  await browser.close();
}

testStaffDirectory().catch(console.error);
