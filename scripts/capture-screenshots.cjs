const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
  const outDir = 'docs';
  fs.mkdirSync(outDir, { recursive: true });

  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });

  await page.goto('http://localhost:5173', { waitUntil: 'networkidle' });
  await page.screenshot({ path: `${outDir}/01-boot-screen.png`, fullPage: true });

  await page.locator('#traveler-name').fill('Ari');
  await page.locator('button:has-text("Enter the village")').click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${outDir}/02-prologue.png`, fullPage: true });

  await page.locator('button:has-text("Begin the walk")').click();
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${outDir}/03-gameplay.png`, fullPage: true });

  await page.evaluate(() => {
    const lantern = {
      id: 1,
      place: 'HOME',
      text: 'The light in this window once meant someone was waiting.',
      position: [-9, 1.5, 3],
    };
    window.__nearLantern = lantern;
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'e' }));
  });
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${outDir}/04-memory-overlay.png`, fullPage: true });

  await browser.close();
  console.log(`Screenshots saved to ${outDir}/`);
})();
