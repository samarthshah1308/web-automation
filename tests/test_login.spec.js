'use strict';

require('dotenv').config();

const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { LoginPage } = require('../pages/login_page');
const { DashboardPage } = require('../pages/dashboard_page');
const { TestData } = require('../utils/test_data');

const SCREENSHOTS_DIR = path.join(__dirname, '..', 'screenshots');
if (!fs.existsSync(SCREENSHOTS_DIR)) {
  fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
}

test.describe('Login', () => {

  // ✅ દરેક test પહેલાં fresh login page
  test.beforeEach(async ({ page }) => {
    await page.goto(process.env.BASE_URL);
    await page.waitForLoadState('networkidle');
  });

  async function takeAndSave(page, testInfo, name) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `${name}_${timestamp}.png`;
    const filepath = path.join(SCREENSHOTS_DIR, filename);
    const screenshot = await page.screenshot({ fullPage: true });
    fs.writeFileSync(filepath, screenshot);
    console.log(`[SCREENSHOT SAVED] screenshots/${filename}`);
    await testInfo.attach(name, { body: screenshot, contentType: 'image/png' });
  }

  async function attemptWrongLogin(page, email, password, testInfo, label) {
    const login = new LoginPage(page);
    await login.waitForLoginFormReady();
    await login.enterEmail(email);
    await login.enterPassword(password);
    await login.clickLogin();
    await page.waitForTimeout(2000);
    await takeAndSave(page, testInfo, label || 'wrong-login');
    return login;
  }

  // ✅ સાચો login
  test('smoke: valid login redirects to dashboard', async ({ page }, testInfo) => {
    const login = new LoginPage(page);
    const dashboard = new DashboardPage(page);
    await login.waitForLoginFormReady();
    await login.enterEmail(TestData.VALID_EMAIL);
    await login.enterPassword(TestData.VALID_PASSWORD);
    await login.clickLogin();
    await takeAndSave(page, testInfo, 'valid-login-dashboard');
    await expect(page).toHaveURL(/dashboard/, { timeout: 15000 });
    expect(await dashboard.isUserLoggedIn()).toBe(true);
  });

  // ❌ ખોટો password
  test('regression: invalid password stays on login', async ({ page }, testInfo) => {
    await attemptWrongLogin(page, TestData.VALID_EMAIL, TestData.INVALID_PASSWORD, testInfo, 'invalid-password');
    await expect(page, 'Wrong password → dashboard ન આવવું જોઈએ').not.toHaveURL(/dashboard/, { timeout: 10000 });
  });

  // ❌ ખોટો username
  test('regression: wrong username stays on login', async ({ page }, testInfo) => {
    await attemptWrongLogin(page, TestData.INVALID_EMAIL, TestData.INVALID_PASSWORD, testInfo, 'wrong-username');
    await expect(page, 'Wrong username → dashboard ન આવવું જોઈએ').not.toHaveURL(/dashboard/, { timeout: 10000 });
  });

  // ❌ Invalid email format
  test('regression: malformed username stays on login', async ({ page }, testInfo) => {
    await attemptWrongLogin(page, TestData.MALFORMED_EMAIL, TestData.INVALID_PASSWORD, testInfo, 'malformed-username');
    await expect(page, 'Invalid format → dashboard ન આવવું જોઈએ').not.toHaveURL(/dashboard/, { timeout: 10000 });
  });

  // ❌ ખાલી username
  test('regression: empty username stays on login', async ({ page }, testInfo) => {
    await attemptWrongLogin(page, '', TestData.INVALID_PASSWORD, testInfo, 'empty-username');
    await expect(page, 'Empty username → dashboard ન આવવું જોઈએ').not.toHaveURL(/dashboard/, { timeout: 10000 });
  });

  // ❌ ખાલી password
  test('regression: empty password stays on login', async ({ page }, testInfo) => {
    await attemptWrongLogin(page, TestData.VALID_EMAIL, '', testInfo, 'empty-password');
    await expect(page, 'Empty password → dashboard ન આવવું જોઈએ').not.toHaveURL(/dashboard/, { timeout: 10000 });
  });

  // ❌ Parametrized
  for (const { email, password, description } of TestData.invalidCredentials()) {
    test(`regression: invalid credentials - ${description}`, async ({ page }, testInfo) => {
      await attemptWrongLogin(page, email, password, testInfo, `invalid-creds-${description}`);
      await expect(page, `${description} → dashboard ન આવવું જોઈએ`).not.toHaveURL(/dashboard/, { timeout: 10000 });
    });
  }

});