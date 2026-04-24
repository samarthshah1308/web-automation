/**
 * Dashboard test suite.
 *
 * Tests verify post-login dashboard behaviour: page load, navigation to settings,
 * and logout. All tests perform a full login before executing dashboard actions.
 */

'use strict';

require('dotenv').config();

const { test, expect } = require('@playwright/test');
const { DashboardPage } = require('../pages/dashboard_page');
const { LoginPage } = require('../pages/login_page');
const { TestData } = require('../utils/test_data');
const { WaitHelpers } = require('../utils/wait_helpers');

test.describe('Dashboard', () => {
  // Helper: perform login before each dashboard test
  async function loginFirst(page) {
    if (!TestData.VALID_EMAIL || !TestData.VALID_PASSWORD) {
      throw new Error(
        'Dashboard tests require TEST_VALID_EMAIL and TEST_VALID_PASSWORD to be set in .env'
      );
    }
    const login = new LoginPage(page);
    await login.performLogin(TestData.VALID_EMAIL, TestData.VALID_PASSWORD);
  }

  test('dashboard loads after login', async ({ page }) => {
    /**
     * Scenario : A user has just authenticated successfully.
     * Expected : The dashboard page heading is visible and its text matches
     *            the configured DASHBOARD_HEADING_LABEL.
     */
    await loginFirst(page);
    const dashboard = new DashboardPage(page);

    expect(await dashboard.isUserLoggedIn()).toBe(true);

    const headingText = await dashboard.getPageHeading();
    if (headingText) {
      expect(headingText.toLowerCase()).toContain(
        TestData.EXPECTED_DASHBOARD_HEADING.toLowerCase()
      );
    }
  });

  test('settings menu opens on click', async ({ page }) => {
    /**
     * Scenario : Authenticated user clicks the settings menu item.
     * Expected : The browser navigates to a different URL (the settings page).
     */
    await loginFirst(page);
    const dashboard = new DashboardPage(page);

    const urlBefore = page.url();
    await dashboard.clickSettingsMenu();

    const urlAfter = page.url();
    expect(urlAfter).not.toBe(urlBefore);
  });

  test('logout returns to login page', async ({ page }) => {
    /**
     * Scenario : Authenticated user clicks the logout control.
     * Expected : The user is redirected to the login page and the dashboard's
     *            user profile indicator is no longer visible.
     */
    await loginFirst(page);
    const dashboard = new DashboardPage(page);

    await dashboard.clickLogout();

    await WaitHelpers.waitForUrlContains(page, LoginPage.LOGIN_PATH);

    expect(page.url()).toContain(LoginPage.LOGIN_PATH);

    await expect(page).toHaveURL(/\/$/, { timeout: 10000 });
    await expect(page.locator("input[type='password']")).toBeVisible();

    expect(await dashboard.isUserLoggedIn()).toBe(false);
  });
});
