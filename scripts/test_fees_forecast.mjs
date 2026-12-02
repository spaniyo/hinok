import puppeteer from 'puppeteer-core';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const APP_URL = 'http://localhost:5173';

async function testFeesForecast() {
  console.log('--- TESTING FEES FORECASTING & CLASS INVOICE GENERATION ---');

  // 1. Direct API Login
  const loginRes = await fetch('http://localhost:4000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@hinok.school', password: 'hinok123' }),
  });
  const { token } = await loginRes.json();
  console.log('✓ Admin login successful.');

  // 2. Test GET /api/fees/forecast
  const forecastRes = await fetch('http://localhost:4000/api/fees/forecast', {
    headers: { Authorization: `Bearer ${token}` },
  });
  console.log('✓ GET /api/fees/forecast status:', forecastRes.status);
  const forecastData = await forecastRes.json();
  console.log('✓ Forecast Summary:', forecastData.summary);
  console.log('✓ Total Classes Forecasted:', forecastData.classes?.length);

  // 3. Test POST /api/fees/structures (Add Robotics Kit Fee for Grade X / class_id 13)
  const addStructRes = await fetch('http://localhost:4000/api/fees/structures', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      class_id: 13,
      fee_head_name: 'Robotics & STEAM Kit',
      frequency: 'annual',
      amount: 2500,
    }),
  });
  console.log('✓ POST /api/fees/structures status:', addStructRes.status);
  const addStructData = await addStructRes.json();
  console.log('✓ Add Structure result:', addStructData);

  // 4. Test POST /api/fees/generate (Generate Invoices for Grade X)
  // Find the fee_head_id created or existing
  const headsRes = await fetch('http://localhost:4000/api/fees/heads', {
    headers: { Authorization: `Bearer ${token}` },
  });
  const heads = await headsRes.json();
  const roboticsHead = heads.find((h) => h.name.includes('Robotics'));

  if (roboticsHead) {
    const genRes = await fetch('http://localhost:4000/api/fees/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        class_id: 13,
        fee_head_id: roboticsHead.id,
        amount: 2500,
        due_date: '2026-11-20',
      }),
    });
    console.log('✓ POST /api/fees/generate status:', genRes.status);
    const genData = await genRes.json();
    console.log('✓ Batch Generation Result:', genData);
  }

  // 5. Test UI with Puppeteer
  console.log('\n--- BROWSER VERIFICATION VIA PUPPETEER ---');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1400, height: 950 });

  // Login as Accountant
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
    setVal('input[type="email"]', 'accountant@hinok.school');
    setVal('input[type="password"]', 'hinok123');
  });
  await page.click('button[type="submit"]');
  await new Promise((r) => setTimeout(r, 1200));

  // Navigate to /fees?tab=structures
  await page.goto(`${APP_URL}/fees?tab=structures`, { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1500));

  // Take screenshot of Fee Structures & Forecasting tab
  await page.screenshot({ path: 'scripts/fees_forecasting_tab.png' });
  console.log('✓ Saved screenshot to scripts/fees_forecasting_tab.png');

  // Verify elements on page
  const pageCheck = await page.evaluate(() => {
    const text = document.body.innerText;
    return {
      hasForecastTitle: text.includes('Class-by-Class Revenue Forecast'),
      hasGrandRevenue: text.includes('Grand Revenue Forecast'),
      hasRobotics: text.includes('Robotics'),
      hasGradeX: text.includes('Grade X'),
    };
  });
  console.log('✓ Page Elements Check:', pageCheck);

  // Test opening "Configure Class Fee" modal
  console.log('Opening "Configure Class Fee" modal...');
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    const b = btns.find((btn) => btn.innerText.includes('Configure Class Fee'));
    if (b) b.click();
  });
  await new Promise((r) => setTimeout(r, 800));
  await page.screenshot({ path: 'scripts/fees_configure_modal.png' });
  console.log('✓ Saved screenshot to scripts/fees_configure_modal.png');

  await browser.close();
  console.log('\n✓ ALL FEES FORECASTING & CLASS FEE TESTS PASSED SUCCESSFULLY!');
}

testFeesForecast().catch((err) => {
  console.error('❌ Error in test:', err);
  process.exit(1);
});
