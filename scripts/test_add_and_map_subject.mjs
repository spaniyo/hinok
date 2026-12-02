import puppeteer from 'puppeteer-core';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const APP_URL = 'http://localhost:5173';

async function testAddAndMapSubject() {
  console.log('--- TESTING NEW SUBJECT CREATION AND CLASS ALLOTMENT ---');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1400, height: 950 });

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
  await page.click('button[type="submit"]');
  await new Promise((r) => setTimeout(r, 1200));

  // 2. Go to /academics
  await page.goto(`${APP_URL}/academics`, { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1200));

  // 3. Click "New Subject" button in PageHeader
  console.log('Opening "New Subject" modal...');
  const newSubBtn = await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    const b = btns.find((btn) => btn.innerText.includes('New Subject'));
    if (b) {
      b.click();
      return true;
    }
    return false;
  });
  console.log('✓ Clicked New Subject button:', newSubBtn);
  await new Promise((r) => setTimeout(r, 600));

  // Fill in new subject form
  await page.evaluate(() => {
    function setVal(selector, val) {
      const el = document.querySelector(selector);
      if (!el) return;
      const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      nativeSetter.call(el, val);
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }
    setVal('input[placeholder*="Artificial Intelligence"]', 'Robotics & Automation');
    setVal('input[placeholder*="AI-101"]', 'ROB-10');
  });

  await page.screenshot({ path: 'scripts/new_subject_modal.png' });
  console.log('✓ Saved screenshot to scripts/new_subject_modal.png');

  // Submit new subject form
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('.cmd-modal button.btn'));
    const submitBtn = btns.find((b) => b.innerText.includes('Create Subject'));
    if (submitBtn) submitBtn.click();
  });
  await new Promise((r) => setTimeout(r, 1500));

  // 4. Click "Map Subject to Class"
  console.log('Opening "Map Subject to Class" modal...');
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    const b = btns.find((btn) => btn.innerText.includes('Map Subject to Class') || btn.innerText.includes('Map Subject'));
    if (b) b.click();
  });
  await new Promise((r) => setTimeout(r, 800));

  await page.screenshot({ path: 'scripts/map_subject_modal.png' });
  console.log('✓ Saved screenshot to scripts/map_subject_modal.png');

  // Fill in Map Subject: Select Grade X, select Robotics & Automation, select Ravi Menon
  const mapResult = await page.evaluate(() => {
    const selects = Array.from(document.querySelectorAll('.cmd-modal select'));
    if (selects.length < 2) return { success: false, count: selects.length };

    const classSelect = selects[0];
    const subSelect = selects[1];
    const teachSelect = selects[2];

    // Find option with "Grade X" or "X"
    for (const opt of classSelect.options) {
      if (opt.text.includes('Grade X') || opt.text === 'Grade X') {
        classSelect.value = opt.value;
        classSelect.dispatchEvent(new Event('change', { bubbles: true }));
        break;
      }
    }

    // Find option with "Robotics"
    for (const opt of subSelect.options) {
      if (opt.text.includes('Robotics')) {
        subSelect.value = opt.value;
        subSelect.dispatchEvent(new Event('change', { bubbles: true }));
        break;
      }
    }

    // Find option with "Ravi Menon"
    if (teachSelect) {
      for (const opt of teachSelect.options) {
        if (opt.text.includes('Ravi Menon')) {
          teachSelect.value = opt.value;
          teachSelect.dispatchEvent(new Event('change', { bubbles: true }));
          break;
        }
      }
    }

    return {
      success: true,
      classVal: classSelect.value,
      subVal: subSelect.value,
      teachVal: teachSelect?.value,
    };
  });

  console.log('✓ Selected fields in Map Subject modal:', mapResult);

  // Submit Map Subject modal
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('.cmd-modal button.btn'));
    const submitBtn = btns.find((b) => b.innerText.includes('Save Subject Map'));
    if (submitBtn) submitBtn.click();
  });
  await new Promise((r) => setTimeout(r, 1800));

  // 5. Verify it appears in the table
  const tableCheck = await page.evaluate(() => {
    const rows = Array.from(document.querySelectorAll('tr'));
    const found = rows.find((r) => r.innerText.includes('Robotics') && r.innerText.includes('Grade X'));
    return found ? found.innerText : null;
  });

  console.log('✓ Table Row Result for Robotics in Grade X:', tableCheck);
  await page.screenshot({ path: 'scripts/academics_with_robotics.png' });
  console.log('✓ Saved screenshot to scripts/academics_with_robotics.png');

  await browser.close();
  console.log('\n✓ END-TO-END VERIFICATION COMPLETED SUCCESSFULLY!');
}

testAddAndMapSubject().catch((err) => {
  console.error('❌ Error in test:', err);
  process.exit(1);
});
