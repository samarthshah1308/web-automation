/**
 * End-to-end login flow test.
 *
 * Covers the complete authentication lifecycle in a single smoke test:
 *  1. Form is on the homepage.
 *  2. Submit wrong username + wrong password  → URL must NOT contain "dashboard".
 *  3. Submit wrong username + correct password → URL must NOT contain "dashboard".
 *  4. Submit valid credentials → URL MUST contain "dashboard".
 *  5. Click logout → URL must NOT contain "dashboard".
 *
 * All credentials are sourced from TestData (environment variables).
 */

'use strict';

require('dotenv').config();

const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/login_page');
const { DashboardPage } = require('../pages/dashboard_page');
const { TestData } = require('../utils/test_data');
const { WaitHelpers } = require('../utils/wait_helpers');

test.describe('Login Flow', () => {

  test('smoke: complete login flow', async ({ page }) => {
    /**
     * End-to-end authentication lifecycle in one connected flow.
     *
     * Step 1: Confirm the login form is on screen.
     * Step 2: Submit WRONG username + WRONG password → URL NOT dashboard.
     * Step 3: Submit WRONG username + CORRECT password → URL NOT dashboard.
     * Step 4: Submit VALID credentials → URL CONTAINS dashboard.
     * Step 5: Click logout → URL NOT dashboard.
     */
    const login = new LoginPage(page);
    const dashboard = new DashboardPage(page);

    // ── Step 1: Confirm login form is ready ───────────────
    WaitHelpers.logAction('test_step', '1 — confirm login form ready');
    await page.goto(process.env.BASE_URL);
    await login.waitForLoginFormReady();

    // ── Step 2: Wrong username + wrong password ───────────
    WaitHelpers.logAction('test_step', '2 — wrong username + wrong password');
    await login.enterEmail(TestData.INVALID_EMAIL);
    await login.enterPassword(TestData.INVALID_PASSWORD);
    await login.clickLogin();

    await expect(page).not.toHaveURL(/dashboard/, { timeout: 10000 });

    // ── Step 3: Wrong username + correct password ─────────
    WaitHelpers.logAction('test_step', '3 — wrong username + correct password');
    await login.waitForLoginFormReady();
    await login.enterEmail(TestData.INVALID_EMAIL);
    await login.enterPassword(TestData.VALID_PASSWORD);
    await login.clickLogin();

    await expect(page).not.toHaveURL(/dashboard/, { timeout: 10000 });

    // ── Step 4: Valid credentials → dashboard ─────────────
    WaitHelpers.logAction('test_step', '4 — valid credentials');
    await login.waitForLoginFormReady();
    await login.enterEmail(TestData.VALID_EMAIL);
    await login.enterPassword(TestData.VALID_PASSWORD);
    await login.clickLogin();

    await expect(page).toHaveURL(/dashboard/, { timeout: 15000 });

    // ── Step 5: Logout → back to login form ───────────────
    WaitHelpers.logAction('test_step', '5 — logout');
    await dashboard.clickLogout();

    await expect(page).not.toHaveURL(/dashboard/, { timeout: 10000 });
    await expect(page).toHaveURL(/\/$/, { timeout: 10000 });
    await expect(page.locator("input[type='password']")).toBeVisible();
  });

  test('smoke login: valid credentials redirect to dashboard', async ({ page }) => {
    /**
     * Scenario : Valid credentials redirect to the dashboard.
     * Expected : URL contains "dashboard" and the user profile indicator is visible.
     */
    const login = new LoginPage(page);
    const dashboard = new DashboardPage(page);

    await login.performLogin(TestData.VALID_EMAIL, TestData.VALID_PASSWORD);

    await expect(page).toHaveURL(/dashboard/, { timeout: 15000 });
    expect(await dashboard.isUserLoggedIn()).toBe(true);
  });

  test('regression login: wrong username + wrong password stays on login', async ({ page }) => {
    /**
     * Scenario : Completely wrong credentials.
     * Expected : URL does NOT contain "dashboard".
     */
    const login = new LoginPage(page);

    await page.goto(process.env.BASE_URL);
    await login.waitForLoginFormReady();
    await login.enterEmail(TestData.INVALID_EMAIL);
    await login.enterPassword(TestData.INVALID_PASSWORD);
    await login.clickLogin();

    await expect(page).not.toHaveURL(/dashboard/, { timeout: 10000 });
  });

  test('regression login: wrong username + correct password stays on login', async ({ page }) => {
    /**
     * Scenario : Wrong username paired with the correct password.
     * Expected : URL does NOT contain "dashboard".
     */
    const login = new LoginPage(page);

    await page.goto(process.env.BASE_URL);
    await login.waitForLoginFormReady();
    await login.enterEmail(TestData.INVALID_EMAIL);
    await login.enterPassword(TestData.VALID_PASSWORD);
    await login.clickLogin();

    await expect(page).not.toHaveURL(/dashboard/, { timeout: 10000 });
  });

  test('regression login: empty username stays on login', async ({ page }) => {
    /**
     * Scenario : Login submitted with an empty username field.
     * Expected : URL does NOT contain "dashboard".
     */
    const login = new LoginPage(page);

    await page.goto(process.env.BASE_URL);
    await login.waitForLoginFormReady();
    await login.enterEmail('');
    await login.enterPassword(TestData.INVALID_PASSWORD);
    await login.clickLogin();

    await expect(page).not.toHaveURL(/dashboard/, { timeout: 10000 });
  });

  test('regression login: empty password stays on login', async ({ page }) => {
    /**
     * Scenario : Login submitted with an empty password field.
     * Expected : URL does NOT contain "dashboard".
     */
    const login = new LoginPage(page);

    await page.goto(process.env.BASE_URL);
    await login.waitForLoginFormReady();
    await login.enterEmail(TestData.VALID_EMAIL);
    await login.enterPassword('');
    await login.clickLogin();

    await expect(page).not.toHaveURL(/dashboard/, { timeout: 10000 });
  });
});
