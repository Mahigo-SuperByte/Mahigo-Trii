import { chromium } from 'playwright';

async function main() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();

  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  page.on('pageerror', err => console.log('PAGE ERROR:', err.message));

  await page.goto('http://localhost:3000');
  await page.waitForLoadState('networkidle');

  // Check face fill in Mii Maker stage
  const makerFace = await page.evaluate(() => {
    const el = document.querySelector('svg path[stroke-opacity="0.08"]');
    return el ? el.getAttribute('fill') : null;
  });
  console.log('Mii Maker face fill:', makerFace);

  // Open Plaza
  const plazaBtn = page.locator('button:has-text("Plaza")').first();
  await plazaBtn.click();
  await page.waitForTimeout(600);

  // Click Create Mii inside Plaza chooser
  const createBtn = page.locator('button:has-text("Create Mii")').first();
  if (await createBtn.isVisible()) {
    await createBtn.click();
    await page.waitForTimeout(400);

    const pickTanvir = page.locator('[data-testid="choose-male-tanvir"]');
    if (await pickTanvir.isVisible()) {
      await pickTanvir.click();
      await page.waitForTimeout(400);
    }
  }

  // Click Save to save Tanvir to Plaza
  const saveBtn = page.locator('button:has-text("Save")').first();
  if (await saveBtn.isVisible()) {
    await saveBtn.click();
    await page.waitForTimeout(400);
  }

  // Re-open Plaza
  await page.locator('button:has-text("Plaza")').first().click();
  await page.waitForTimeout(600);

  // Spawn Visitor
  const visitorBtn = page.locator('button:has-text("Spawn Visitor")');
  if (await visitorBtn.isVisible()) {
    await visitorBtn.click();
    await page.waitForTimeout(600);
  }

  // Evaluate all Mii face fills in Plaza
  const plazaFaces = await page.evaluate(() => {
    const paths = Array.from(document.querySelectorAll('svg path[stroke-opacity="0.08"]'));
    return paths.map(p => ({
      fill: p.getAttribute('fill'),
      d: p.getAttribute('d')?.substring(0, 30)
    }));
  });
  console.log('Plaza Face elements count:', plazaFaces.length);
  console.log('Plaza Face elements:', JSON.stringify(plazaFaces, null, 2));

  // Check if any gradient url is in face fill
  const hasGradientFace = plazaFaces.some(f => f.fill && f.fill.includes('url('));
  console.log('Has any gradient in face fill?:', hasGradientFace);

  // Capture screenshot of Plaza with Miis walking
  await page.screenshot({ path: '.playwright-cli/plaza-faces-opaque.png' });
  console.log('Screenshot saved to .playwright-cli/plaza-faces-opaque.png');

  await browser.close();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
