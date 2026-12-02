import puppeteer from 'puppeteer-core';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function checkFix() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 900 });
  await page.goto('http://localhost:5173/user-manual.html', { waitUntil: 'networkidle2' });

  const rbacEl = await page.$('#admin-rbac');
  if (rbacEl) {
    await rbacEl.screenshot({ path: 'scripts/step_num_fixed.png' });
    console.log('✓ Screenshot saved to scripts/step_num_fixed.png');
  }

  // Check computed styles of .step-num
  const styles = await page.evaluate(() => {
    const el = document.querySelector('.step-num');
    const comp = window.getComputedStyle(el);
    return {
      display: comp.display,
      alignItems: comp.alignItems,
      justifyContent: comp.justifyContent,
      lineHeight: comp.lineHeight,
      width: comp.width,
      height: comp.height,
    };
  });
  console.log('✓ Computed styles of .step-num:', styles);

  await browser.close();
}

checkFix().catch(console.error);
