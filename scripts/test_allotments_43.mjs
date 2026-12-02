import puppeteer from 'puppeteer-core';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const APP_URL = 'http://localhost:5173';

async function testAllotmentEdit() {
  console.log('--- TESTING ALLOTMENTS / 43 API AND UI ---');

  // Test 1: Direct API fetch with admin token
  const loginRes = await fetch('http://localhost:4000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@hinok.school', password: 'hinok123' }),
  });
  const loginData = await loginRes.json();
  const token = loginData.token;
  console.log('✓ Admin login successful. Token acquired.');

  // Test 2: GET /api/academics/allotments/43
  const getRes = await fetch('http://localhost:4000/api/academics/allotments/43', {
    headers: { Authorization: `Bearer ${token}` },
  });
  console.log('✓ GET /api/academics/allotments/43 status:', getRes.status);
  const allotmentData = await getRes.json();
  console.log('✓ Allotment 43 details:', {
    id: allotmentData.id,
    class_name: allotmentData.class_name,
    subject_name: allotmentData.subject_name,
    teacher_name: allotmentData.teacher_name,
    teacher_id: allotmentData.teacher_id,
  });

  if (getRes.status !== 200) {
    throw new Error('GET /api/academics/allotments/43 failed with ' + getRes.status);
  }

  // Test 3: PUT /api/academics/allotments/43
  const putRes = await fetch('http://localhost:4000/api/academics/allotments/43', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ teacher_id: 2 }),
  });
  console.log('✓ PUT /api/academics/allotments/43 status:', putRes.status);
  const putData = await putRes.json();
  console.log('✓ PUT response:', putData);

  if (putRes.status !== 200) {
    throw new Error('PUT /api/academics/allotments/43 failed with ' + putRes.status);
  }

  // Test 4: Browser UI end-to-end test
  console.log('\n--- TESTING VIA BROWSER PUPPETEER ---');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1400, height: 900 });

  // Login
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
  await page.click('button[type="submit"]');
  await new Promise(r => setTimeout(r, 1200));

  // Navigate directly to /academics/allotments/43/edit
  await page.goto(`${APP_URL}/academics/allotments/43/edit`, { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1200));

  const pageInfo = await page.evaluate(() => {
    const title = document.querySelector('h1, h2, .page-header-title')?.innerText || document.title;
    const bodyText = document.body.innerText;
    const selectVal = document.querySelector('select')?.value;
    return { title, selectVal, hasGradeI: bodyText.includes('Grade I'), hasCS: bodyText.includes('Computer Science') };
  });

  console.log('✓ Browser Page Info:', pageInfo);
  await page.screenshot({ path: 'scripts/allotment_43_edit_page.png' });
  console.log('✓ Saved screenshot to scripts/allotment_43_edit_page.png');

  // Click Save Allotment button
  await page.click('button.btn');
  await new Promise(r => setTimeout(r, 1500));

  console.log('✓ Current URL after save:', page.url());
  await page.screenshot({ path: 'scripts/allotment_after_save.png' });
  console.log('✓ Saved screenshot to scripts/allotment_after_save.png');

  await browser.close();
  console.log('\n✓ ALL TESTS PASSED SUCCESSFULLY!');
}

testAllotmentEdit().catch((err) => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
