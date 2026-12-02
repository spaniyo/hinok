import puppeteer from 'puppeteer-core';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function debugLogin() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox'],
  });

  const page = await browser.newPage();
  await page.goto('http://localhost:5173/login', { waitUntil: 'networkidle2' });
  
  // Fill login
  await page.type('input[type="email"]', 'parent@hinok.school');
  await page.type('input[type="password"]', 'hinok123');
  await page.click('button[type="submit"]');
  await new Promise((r) => setTimeout(r, 2000));
  
  console.log('Current URL:', page.url());
  const userInStorage = await page.evaluate(() => localStorage.getItem('hinok_user'));
  console.log('User in localStorage:', userInStorage);
  
  await page.goto('http://localhost:5173/transport', { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1000));
  const heading = await page.evaluate(() => document.querySelector('h1')?.innerText || document.body.innerText.slice(0, 300));
  console.log('Heading on /transport:', heading);

  await browser.close();
}

debugLogin().catch(console.error);
