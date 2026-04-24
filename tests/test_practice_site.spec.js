/**
 * test_practice_site.spec.js
 *
 * End-to-end tests for https://practicetestautomation.com/practice-test-login/
 *
 * Step 1 — Wrong username + correct password  → stays on login page
 * Step 2 — Correct username + correct password → redirects to logged-in page
 * Step 3 — Click Practice → Click Blog
 * Step 4 — Scroll to "Reading Blogs and Attending Events" → click Follow Blogs
 * Step 5 — Click Home → scroll to bottom → fill name + email → click Get XPath Cheat Sheet
 */

'use strict';

require('dotenv').config();

const { test, expect } = require('@playwright/test');
const fs   = require('fs');
const path = require('path');

const { LoginPage }    = require('../pages/login_page');
const { PracticePage } = require('../pages/practice_page');
const { WaitHelpers }  = require('../utils/wait_helpers');

// ── Constants ──────────────────────────────────────────────────────────────────
const PRACTICE_LOGIN_URL = 'https://practicetestautomation.com/practice-test-login/';
const VALID_USERNAME     = 'student';
const VALID_PASSWORD     = 'Password123';
const WRONG_USERNAME     = 'wronguser';

const SCREENSHOTS_DIR = path.join(__dirname, '..', 'screenshots');
if (!fs.existsSync(SCREENSHOTS_DIR)) {
  fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
}

// ── Screenshot helper ──────────────────────────────────────────────────────────
async function snap(page, testInfo, label) {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename  = `${label}_${timestamp}.png`;
  const filepath  = path.join(SCREENSHOTS_DIR, filename);
  const buffer    = await page.screenshot({ fullPage: true });
  fs.writeFileSync(filepath, buffer);
  console.log(`[SCREENSHOT SAVED] screenshots/${filename}`);
  await testInfo.attach(label, { body: buffer, contentType: 'image/png' });
}

// ── Test Suite ─────────────────────────────────────────────────────────────────
test.describe('Practice Test Automation — Login & Navigation', () => {

  // ── Step 1: Wrong username + correct password ────────────────────────────────
  test('Step 1 — wrong username + correct password stays on login page', async ({ page }, testInfo) => {
    WaitHelpers.logAction('test_step', '1 — navigate to practice login URL');
    await page.goto(PRACTICE_LOGIN_URL);
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1000);

    const login = new LoginPage(page);
    await login.waitForLoginFormReady();

    WaitHelpers.logAction('test_step', '1 — enter wrong username + correct password');
    await login.enterEmail(WRONG_USERNAME);
    await login.enterPassword(VALID_PASSWORD);
    await login.clickLogin();

    // ✅ Screenshot — saves correctly now because clickLogin() no longer hangs
    await snap(page, testInfo, 'step1-wrong-username-correct-password');

    await expect(
      page,
      'Wrong username should NOT redirect to logged-in area'
    ).not.toHaveURL(/logged-in/, { timeout: 8000 });

    WaitHelpers.logAction('assert', 'PASS — still on login page after wrong username');
  });


  // ── Step 2: Valid credentials → dashboard ────────────────────────────────────
  test('Step 2 — valid credentials redirect to logged-in dashboard', async ({ page }, testInfo) => {
    WaitHelpers.logAction('test_step', '2 — navigate to practice login URL');
    await page.goto(PRACTICE_LOGIN_URL);
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1000);

    const login = new LoginPage(page);
    await login.waitForLoginFormReady();

    WaitHelpers.logAction('test_step', '2 — enter valid credentials');
    await login.enterEmail(VALID_USERNAME);
    await login.enterPassword(VALID_PASSWORD);
    await login.clickLogin();

    await snap(page, testInfo, 'step2-after-valid-login');

    await expect(
      page,
      'Valid credentials should redirect to logged-in area'
    ).toHaveURL(/logged-in/, { timeout: 15000 });

    const successHeading = page.getByRole('heading', { name: /logged in|congratulations|welcome/i });
    await expect(successHeading).toBeVisible({ timeout: 10000 });

    WaitHelpers.logAction('assert', 'PASS — redirected to logged-in page');
  });


  // ── Steps 3–5: Full navigation flow ──────────────────────────────────────────
  test('Steps 3–5 — Practice → Blog → Follow Blogs → Home → form submit', async ({ page }, testInfo) => {

    const practice = new PracticePage(page);

    // ── Login first ─────────────────────────────────────────────────────────
    WaitHelpers.logAction('test_step', '3a — login to practice site');
    await page.goto(PRACTICE_LOGIN_URL);
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1000);

    const login = new LoginPage(page);
    await login.waitForLoginFormReady();
    await login.enterEmail(VALID_USERNAME);
    await login.enterPassword(VALID_PASSWORD);
    await login.clickLogin();

    await expect(page).toHaveURL(/logged-in/, { timeout: 15000 });
    await snap(page, testInfo, 'step3a-logged-in');

    // ── Step 3: Click Practice ───────────────────────────────────────────────
    WaitHelpers.logAction('test_step', '3b — go to home, click Practice');
    await page.goto('https://practicetestautomation.com/');
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1000);

    await practice.clickPractice();
    await snap(page, testInfo, 'step3b-practice-page');
    await expect(page).toHaveURL(/practice/, { timeout: 10000 });

    // ── Step 3: Click Blog ───────────────────────────────────────────────────
    WaitHelpers.logAction('test_step', '3c — click Blog nav link');
    await practice.clickBlog();
    await snap(page, testInfo, 'step3c-blog-page');
    await expect(page).toHaveURL(/blog/, { timeout: 10000 });

    // ── Step 4: Scroll to "Reading Blogs" section → Follow Blogs ────────────
    WaitHelpers.logAction('test_step', '4 — scroll to Reading Blogs and Attending Events');
    await practice.scrollToReadingBlogsSection();
    await snap(page, testInfo, 'step4-reading-blogs-section');

    WaitHelpers.logAction('test_step', '4 — click Follow Blogs');
    await practice.clickFollowBlogs();
    await snap(page, testInfo, 'step4-follow-blogs-clicked');

    // ── Step 5: Home ─────────────────────────────────────────────────────────
    WaitHelpers.logAction('test_step', '5a — go back to Home page');
    await page.goto('https://practicetestautomation.com/');
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1000);
    await snap(page, testInfo, 'step5a-home-page');

    // ── Step 5: Scroll to bottom form ────────────────────────────────────────
    WaitHelpers.logAction('test_step', '5b — scroll to bottom of home page');
    await practice.scrollToBottomForm();
    await snap(page, testInfo, 'step5b-bottom-form-visible');

    // ── Step 5: Fill name + email ─────────────────────────────────────────────
    WaitHelpers.logAction('test_step', '5c — fill name = samarth');
    await practice.fillName('samarth');

    WaitHelpers.logAction('test_step', '5d — fill email = samu@gamil.com');
    await practice.fillEmail('samu@gamil.com');
    await snap(page, testInfo, 'step5c-form-filled');

    // ── Step 5: Click CTA ────────────────────────────────────────────────────
    WaitHelpers.logAction('test_step', '5e — click Get XPath Cheat Sheet');
    await practice.clickGetXpathCheatSheet();
    await snap(page, testInfo, 'step5d-cheat-sheet-clicked');

    WaitHelpers.logAction('assert', 'PASS — full navigation flow completed');
  });


  // ── E2E: All steps in one connected flow ──────────────────────────────────────
  test('E2E — complete flow: wrong login → valid login → Practice → Blog → Follow Blogs → Home → form', async ({ page }, testInfo) => {

    const login    = new LoginPage(page);
    const practice = new PracticePage(page);

    // ── STEP 1: Wrong username + correct password ────────────────────────────
    WaitHelpers.logAction('test_step', 'E2E-1 — wrong username + correct password');
    await page.goto(PRACTICE_LOGIN_URL);
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1000);
    await login.waitForLoginFormReady();

    await login.enterEmail(WRONG_USERNAME);
    await login.enterPassword(VALID_PASSWORD);
    await login.clickLogin();

    // ✅ Screenshot saves immediately — no more hanging
    await snap(page, testInfo, 'e2e-step1-wrong-username');

    await expect(
      page,
      'Step 1: wrong username should NOT reach logged-in area'
    ).not.toHaveURL(/logged-in/, { timeout: 8000 });

    // ── STEP 2: Correct credentials ──────────────────────────────────────────
    WaitHelpers.logAction('test_step', 'E2E-2 — correct username + password');
    await login.waitForLoginFormReady();
    await login.enterEmail(VALID_USERNAME);
    await login.enterPassword(VALID_PASSWORD);
    await login.clickLogin();

    await expect(page).toHaveURL(/logged-in/, { timeout: 15000 });
    await snap(page, testInfo, 'e2e-step2-logged-in-dashboard');

    const heading = page.getByRole('heading', { name: /logged in|congratulations|welcome/i });
    await expect(heading).toBeVisible({ timeout: 10000 });

    // ── STEP 3: Practice → Blog ──────────────────────────────────────────────
    WaitHelpers.logAction('test_step', 'E2E-3 — navigate home, click Practice');
    await page.goto('https://practicetestautomation.com/');
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1000);

    await practice.clickPractice();
    await expect(page).toHaveURL(/practice/, { timeout: 10000 });
    await snap(page, testInfo, 'e2e-step3-practice-page');

    WaitHelpers.logAction('test_step', 'E2E-4 — click Blog');
    await practice.clickBlog();
    await expect(page).toHaveURL(/blog/, { timeout: 10000 });
    await snap(page, testInfo, 'e2e-step4-blog-page');

    // ── STEP 4: Scroll → Follow Blogs ────────────────────────────────────────
    WaitHelpers.logAction('test_step', 'E2E-5 — scroll to Reading Blogs section → Follow Blogs');
    await practice.scrollToReadingBlogsSection();
    await snap(page, testInfo, 'e2e-step5-reading-blogs-visible');

    await practice.clickFollowBlogs();
    await snap(page, testInfo, 'e2e-step5-follow-blogs-clicked');

    // ── STEP 5: Home → form → CTA ────────────────────────────────────────────
    WaitHelpers.logAction('test_step', 'E2E-6 — go to Home page');
    await page.goto('https://practicetestautomation.com/');
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1000);
    await snap(page, testInfo, 'e2e-step6-home-page');

    WaitHelpers.logAction('test_step', 'E2E-7 — scroll to bottom form');
    await practice.scrollToBottomForm();
    await snap(page, testInfo, 'e2e-step7-bottom-form');

    WaitHelpers.logAction('test_step', 'E2E-7 — fill name + email');
    await practice.fillName('samarth');
    await practice.fillEmail('samu@gamil.com');
    await snap(page, testInfo, 'e2e-step7-form-filled');

    WaitHelpers.logAction('test_step', 'E2E-7 — click Get XPath Cheat Sheet');
    await practice.clickGetXpathCheatSheet();
    await snap(page, testInfo, 'e2e-step7-cheat-sheet-clicked');

    WaitHelpers.logAction('assert', 'PASS — E2E complete flow finished');
  });

});
