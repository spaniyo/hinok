import puppeteer from 'puppeteer-core';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function testParentCampus() {
  console.log('🚀 Starting Parent Campus Scoping Verification...');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 900 });

  // 1. Login as Parent by clicking Parent Demo Button
  console.log('Navigating to login page...');
  await page.goto('http://localhost:5173/login', { waitUntil: 'networkidle2' });
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
  await page.reload({ waitUntil: 'networkidle2' });

  console.log('Clicking Parent demo button...');
  await page.waitForSelector('.demos button');
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('.demos button'));
    const parentBtn = btns.find((b) => b.innerText.includes('parent@hinok.school'));
    if (parentBtn) parentBtn.click();
  });
  await new Promise((r) => setTimeout(r, 2000));
  console.log('URL after login:', page.url());

  // 2. Test /transport
  console.log('Navigating to /transport as Parent...');
  await page.goto('http://localhost:5173/transport', { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1500));
  await page.screenshot({ path: 'scripts/parent_transport_verified.png' });
  console.log('✓ Captured scripts/parent_transport_verified.png');

  const transportText = await page.evaluate(() => document.body.innerText);
  const hasTransportScoped =
    transportText.includes("Ward's Transportation & Bus Route") &&
    transportText.includes("Scoped Privacy Guarantee") &&
    transportText.includes("ITPL Gate") &&
    transportText.includes("KA-03-HN-3344");
  console.log(`Transport Scoped Verification: ${hasTransportScoped ? 'PASSED ✅' : 'FAILED ❌'}`);

  // 3. Test /library
  console.log('Navigating to /library as Parent...');
  await page.goto('http://localhost:5173/library', { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1500));
  await page.screenshot({ path: 'scripts/parent_library_verified.png' });
  console.log('✓ Captured scripts/parent_library_verified.png');

  const libraryText = await page.evaluate(() => document.body.innerText);
  const hasLibraryScoped =
    libraryText.includes("Ward's Issued Books & Reading History") &&
    libraryText.includes("Scoped Privacy Guarantee") &&
    libraryText.includes("The Discovery of India");
  console.log(`Library Scoped Verification: ${hasLibraryScoped ? 'PASSED ✅' : 'FAILED ❌'}`);

  // 4. Test /hostel
  console.log('Navigating to /hostel as Parent...');
  await page.goto('http://localhost:5173/hostel', { waitUntil: 'networkidle2' });
  await page.waitForFunction(() => document.body.innerText.includes('Room B-101'), { timeout: 8000 });
  await page.screenshot({ path: 'scripts/parent_hostel_verified.png' });
  console.log('✓ Captured scripts/parent_hostel_verified.png');

  const hostelText = await page.evaluate(() => document.body.innerText);
  const hasHostelScoped =
    hostelText.includes("Ward's Hostel Accommodation & Gate Passes") &&
    hostelText.includes("Cedar House") &&
    hostelText.includes("Room B-101");
  console.log(`Hostel Scoped Verification: ${hasHostelScoped ? 'PASSED ✅' : 'FAILED ❌'}`);

  // 5. Test Gate Pass Drawer Modal
  console.log('Opening Request Gate Pass Drawer...');
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    const btn = btns.find((b) => b.innerText.includes('Request Gate Pass / Leave'));
    if (btn) btn.click();
  });
  await page.waitForSelector('.cmd-modal', { timeout: 5000 });
  await new Promise((r) => setTimeout(r, 600));
  await page.screenshot({ path: 'scripts/parent_gatepass_drawer.png' });
  console.log('✓ Captured scripts/parent_gatepass_drawer.png');

  const drawerPos = await page.evaluate(() => {
    const modal = document.querySelector('.cmd-modal');
    if (!modal) return null;
    const rect = modal.getBoundingClientRect();
    return {
      top: Math.round(rect.top),
      right: Math.round(window.innerWidth - rect.right),
      height: Math.round(rect.height),
      windowHeight: window.innerHeight,
      isFullHeight: rect.height >= window.innerHeight - 10,
      isRightAligned: window.innerWidth - rect.right <= 10,
    };
  });
  console.log('Gate Pass Drawer Position:', drawerPos);
  const drawerPassed = drawerPos && drawerPos.isFullHeight && drawerPos.isRightAligned;
  console.log(`Gate Pass Slide-Over Drawer: ${drawerPassed ? 'PASSED ✅' : 'FAILED ❌'}`);

  await browser.close();
  console.log('🎉 Parent Campus Scoping test complete!');
}

testParentCampus().catch(console.error);
