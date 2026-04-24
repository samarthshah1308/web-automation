'use strict';

/**
 * Full Journey E2E Test — practicetestautomation.com
 *
 * Step 1: Wrong username + correct password → Error message show
 * Step 2: Correct username + correct password → Dashboard redirect
 * Step 3: Dashboard → "Practice" button click
 * Step 4: "Blog" link click
 * Step 5: Blog page → scroll → "Reading Blogs and Attending Events" → "Follow Blogs:" click
 * Step 6: "Home" button click
 * Step 7: Scroll to bottom → Name: samarth, Email: samu@gamil.com fill
 * Step 8: "Get Xpath cheat sheet" button click
 */

require('dotenv').config();

const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const SCREENSHOTS_DIR = path.join(__dirname, '..', 'screenshots');
if (!fs.existsSync(SCREENSHOTS_DIR)) {
  fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
}

async function screenshot(page, testInfo, label) {
  const ts = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `${label}_${ts}.png`;
  const buf = await page.screenshot({ fullPage: true });
  fs.writeFileSync(path.join(SCREENSHOTS_DIR, filename), buf);
  await testInfo.attach(label, { body: buf, contentType: 'image/png' });
  console.log(`Screenshot: ${filename}`);
}

test.describe('Full Journey', () => {

  test('complete user journey on practicetestautomation.com', async ({ page }, testInfo) => {

    // ═══════════════════════════════════════════════════════
    // STEP 1: Wrong username + Correct password → Error
    // ═══════════════════════════════════════════════════════
    console.log('STEP 1: Wrong username + Correct password');

    await page.goto('https://practicetestautomation.com/practice-test-login/');
    await page.waitForLoadState('networkidle');

    await page.locator('#username').fill('incorrectUser');
    await page.locator('#password').fill('Password123');
    await page.locator('#submit').click();
    await page.waitForTimeout(2000);

    // Error visible होनी चाहिए
    await expect(page.locator('#error')).toBeVisible({ timeout: 5000 });
    await screenshot(page, testInfo, 'step1-wrong-username-error');
    console.log('STEP 1 PASSED');

    // ═══════════════════════════════════════════════════════
    // STEP 2: Correct credentials → Dashboard
    // ═══════════════════════════════════════════════════════
    console.log('STEP 2: Valid login');

    await page.locator('#username').clear();
    await page.locator('#username').fill('student');
    await page.locator('#password').clear();
    await page.locator('#password').fill('Password123');
    await page.locator('#submit').click();

    await expect(page).toHaveURL(/logged-in-successfully/, { timeout: 15000 });
    await page.waitForLoadState('networkidle');
    await screenshot(page, testInfo, 'step2-dashboard');
    console.log('STEP 2 PASSED');

    // ═══════════════════════════════════════════════════════
    // STEP 3: Click "Practice" in nav
    // ═══════════════════════════════════════════════════════
    console.log('STEP 3: Click Practice');

    await page.click('a[href="https://practicetestautomation.com/practice/"]');
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL(/practice/, { timeout: 10000 });
    await screenshot(page, testInfo, 'step3-practice-page');
    console.log('STEP 3 PASSED');

    // ═══════════════════════════════════════════════════════
    // STEP 4: Click "Blog" in nav
    // ═══════════════════════════════════════════════════════
    console.log('STEP 4: Click Blog');

    await page.click('a[href="https://practicetestautomation.com/blog/"]');
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL(/blog/, { timeout: 10000 });
    await screenshot(page, testInfo, 'step4-blog-page');
    console.log('STEP 4 PASSED');

    // ═══════════════════════════════════════════════════════
    // STEP 5: Blog → Part 6 article → scroll → Follow Blogs
    // ═══════════════════════════════════════════════════════
    console.log('STEP 5: Find Reading Blogs section and Follow Blogs link');

    // Part 6 article open karo — "Engaging with the Selenium Community"
    await page.click('a[href*="engaging-with-the-selenium-community"]');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);

    // "Reading Blogs and Attending Events" section scroll करो
    const readingSection = page.getByText('Reading Blogs and Attending Events').first();
    await readingSection.waitFor({ state: 'visible', timeout: 10000 });
    await readingSection.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1000);
    await screenshot(page, testInfo, 'step5-reading-blogs-visible');

    // "Follow Blogs" link click करो
    const followBlogsLink = page.locator('a').filter({ hasText: /follow blogs/i }).first();
    await followBlogsLink.waitFor({ state: 'visible', timeout: 10000 });
    await followBlogsLink.scrollIntoViewIfNeeded();
    await followBlogsLink.click();
    await page.waitForTimeout(2000);
    await screenshot(page, testInfo, 'step5-follow-blogs-clicked');
    console.log('STEP 5 PASSED');

    // ═══════════════════════════════════════════════════════
    // STEP 6: Click "Home" button
    // ═══════════════════════════════════════════════════════
    console.log('STEP 6: Click Home');

    await page.click('a[href="https://practicetestautomation.com/"]');
    await page.waitForLoadState('networkidle');
    await screenshot(page, testInfo, 'step6-home-page');
    console.log('STEP 6 PASSED');

    // ═══════════════════════════════════════════════════════
    // STEP 7: Scroll to bottom → Fill Name + Email
    // ═══════════════════════════════════════════════════════
    console.log('STEP 7: Scroll to bottom and fill form');

    // Page bottom तक scroll
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(2000);
    await screenshot(page, testInfo, 'step7-bottom-page');

    // Name field — Home page newsletter form
    // Mailchimp style form: first_name / FNAME या "name" field
    const nameField = page.locator('input[name="FNAME"], input[name="name"], input[placeholder*="name" i]').first();
    await nameField.waitFor({ state: 'visible', timeout: 10000 });
    await nameField.fill('samarth');

    // Email field
    const emailField = page.locator('input[type="email"], input[name="EMAIL"], input[name="email"]').first();
    await emailField.waitFor({ state: 'visible', timeout: 10000 });
    await emailField.fill('samu@gamil.com');

    await screenshot(page, testInfo, 'step7-form-filled');
    console.log('STEP 7 PASSED');

    // ═══════════════════════════════════════════════════════
    // STEP 8: Click "Get Xpath cheat sheet"
    // ═══════════════════════════════════════════════════════
    console.log('STEP 8: Click Get Xpath cheat sheet button');

    const xpathBtn = page.locator(
      'input[type="submit"], button[type="submit"]'
    ).filter({ hasText: /xpath|cheat|subscribe|sign up/i }).first();

    // Fallback — any submit in the newsletter section
    const submitBtn = (await xpathBtn.count() > 0)
      ? xpathBtn
      : page.locator('input[type="submit"]').last();

    await submitBtn.waitFor({ state: 'visible', timeout: 10000 });
    await submitBtn.scrollIntoViewIfNeeded();
    await submitBtn.click();
    await page.waitForTimeout(2000);

    await screenshot(page, testInfo, 'step8-xpath-button-clicked');
    console.log('STEP 8 PASSED');

    console.log('\nALL 8 STEPS COMPLETED!');
  });

});
