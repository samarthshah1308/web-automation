/**
 * Generic dashboard page object.
 *
 * Every locator reads its label or role text from an environment variable
 * so the class works for any application's post-login landing page.
 */

'use strict';

const { expect } = require('@playwright/test');
const { BasePage } = require('./base_page');
const { WaitHelpers } = require('../utils/wait_helpers');

class DashboardPage extends BasePage {
  // CONFIGURE: set DASHBOARD_PATH to the URL path of your dashboard.
  static get DASHBOARD_PATH() {
    return process.env.DASHBOARD_PATH || '/dashboard';
  }

  // CONFIGURE: main heading text on your dashboard page.
  static get HEADING_LABEL() {
    return process.env.DASHBOARD_HEADING_LABEL || 'Dashboard';
  }

  // CONFIGURE: visible text of the settings menu link or button.
  static get SETTINGS_LABEL() {
    return process.env.SETTINGS_MENU_LABEL || 'Settings';
  }

  // CONFIGURE: text on your application's logout button or link.
  static get LOGOUT_LABEL() {
    return process.env.LOGOUT_BUTTON_LABEL || 'Logout';
  }

  // CONFIGURE: text/accessible name only visible when user is authenticated.
  static get PROFILE_LABEL() {
    return process.env.USER_PROFILE_INDICATOR_LABEL || 'My Account';
  }

  // CONFIGURE: ARIA role of the profile indicator element.
  static get PROFILE_ROLE() {
    return process.env.USER_PROFILE_INDICATOR_ROLE || 'link';
  }

  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
  }

  // ─────────────────────────────────────────────────────────
  // Locator properties — all route through _findElement()
  // ─────────────────────────────────────────────────────────

  /**
   * Locator for the main heading element on the dashboard.
   */
  get pageHeading() {
    const locator = this.page.getByRole('heading', { name: DashboardPage.HEADING_LABEL });
    return this._findElement(locator);
  }

  /**
   * Locator for the settings menu link or button.
   */
  get settingsMenu() {
    const locator = this.page.getByRole('link', { name: DashboardPage.SETTINGS_LABEL });
    return this._findElement(locator);
  }

  /**
   * Locator for the logout button or link.
   * Tries button first, then link, then text fallback.
   */
  get logoutButton() {
    const pattern = /log\s*out/i;
    let locator = this.page.getByRole('button', { name: pattern });
    // We return it wrapped; visibility checks happen in clickLogout
    return this._findElement(locator);
  }

  /**
   * Locator for the user profile indicator element.
   */
  get userProfileIndicator() {
    const locator = this.page.getByRole(DashboardPage.PROFILE_ROLE, {
      name: DashboardPage.PROFILE_LABEL,
    });
    return this._findElement(locator);
  }

  // ─────────────────────────────────────────────────────────
  // Action methods — no assertions, interactions only
  // ─────────────────────────────────────────────────────────

  /**
   * Navigate directly to the dashboard URL path.
   */
  async navigateToDashboard() {
    WaitHelpers.logAction('navigate', `dashboard at ${DashboardPage.DASHBOARD_PATH}`);
    await this.navigate(DashboardPage.DASHBOARD_PATH);
  }

  /**
   * Click the settings menu item and wait for the resulting page load.
   */
  async clickSettingsMenu() {
    WaitHelpers.logAction('click', `settings menu '${DashboardPage.SETTINGS_LABEL}'`);
    await this.settingsMenu.click();
    await this.page.waitForLoadState('networkidle', { timeout: this.timeout });
  }

  /**
   * Click the logout control and wait for the page transition to complete.
   */
  async clickLogout() {
    WaitHelpers.logAction('click', `logout button '${DashboardPage.LOGOUT_LABEL}'`);
    await expect(this.page).toHaveURL(/dashboard/, { timeout: 15000 });
    await this.page.waitForTimeout(1000);

    // If logout lives behind a profile/user menu, open it first
    const profileMenu = this.page.getByRole('button', { name: /profile|user/i });
    if (await this.isElementVisible(profileMenu)) {
      await profileMenu.click();
    }

    // Try button first, then link, then text fallback
    const pattern = /log\s*out/i;
    let btn = this.page.getByRole('button', { name: pattern });
    if (!(await this.isElementVisible(btn))) {
      btn = this.page.getByRole('link', { name: pattern });
    }
    if (!(await this.isElementVisible(btn))) {
      btn = this.page.locator('text=Log out');
    }

    await this._findElement(btn).click();
    await this.page.waitForLoadState('networkidle', { timeout: this.timeout });
  }

  /**
   * Return the text content of the main dashboard heading.
   * @returns {Promise<string>}
   */
  async getPageHeading() {
    WaitHelpers.logAction('get_text', `dashboard heading '${DashboardPage.HEADING_LABEL}'`);
    if (await this.isElementVisible(this.pageHeading)) {
      return await this.pageHeading.innerText();
    }
    return '';
  }

  /**
   * Determine whether a user is currently authenticated.
   * @returns {Promise<boolean>}
   */
  async isUserLoggedIn() {
    WaitHelpers.logAction('check_visibility', 'user profile indicator');
    return await this.isElementVisible(this.userProfileIndicator);
  }
}

module.exports = { DashboardPage };
