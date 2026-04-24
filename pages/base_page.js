/**
 * Base page module providing the parent class for all page objects.
 *
 * Every page object in the framework inherits from BasePage. This class owns
 * the Playwright Page reference, provides shared navigation and utility methods,
 * and contains the AI self-healing locator intercept point (_findElement).
 */

'use strict';

const path = require('path');
const { Config } = require('../config/config');

class BasePage {
  /**
   * @param {import('@playwright/test').Page} page - The Playwright Page object.
   */
  constructor(page) {
    this.page = page;
    this.baseUrl = Config.BASE_URL;
    this.timeout = Config.TIMEOUT_MS;
    this.screenshotsDir = path.join(__dirname, '..', 'screenshots');
  }

  // ─────────────────────────────────────────────────────────
  // Navigation
  // ─────────────────────────────────────────────────────────

  /**
   * Navigate to BASE_URL concatenated with the given path.
   * @param {string} urlPath - URL path to append to BASE_URL.
   */
  async navigate(urlPath = '') {
    const url = urlPath
      ? `${this.baseUrl.replace(/\/$/, '')}/${urlPath.replace(/^\//, '')}`
      : this.baseUrl;
    await this.page.goto(url);
    await this.waitForPageLoad();
  }

  /**
   * Wait until the page network activity has settled.
   */
  async waitForPageLoad() {
    await this.page.waitForLoadState('networkidle', { timeout: this.timeout });
  }

  // ─────────────────────────────────────────────────────────
  // Page state queries
  // ─────────────────────────────────────────────────────────

  /**
   * Return the current page <title> text.
   * @returns {Promise<string>}
   */
  async getTitle() {
    return await this.page.title();
  }

  /**
   * Return the browser's current URL.
   * @returns {string}
   */
  getCurrentUrl() {
    return this.page.url();
  }

  // ─────────────────────────────────────────────────────────
  // Screenshot capture
  // ─────────────────────────────────────────────────────────

  /**
   * Capture a full-page screenshot and save it to the screenshots directory.
   * @param {string} name - Descriptive label for the screenshot.
   * @returns {Promise<string>} Path to the saved screenshot file.
   */
  async takeScreenshot(name) {
    const fs = require('fs');
    fs.mkdirSync(this.screenshotsDir, { recursive: true });
    const timestamp = new Date().toISOString().replace(/[:.]/g, '_');
    const filename = path.join(this.screenshotsDir, `${name}_${timestamp}.png`);
    await this.page.screenshot({ path: filename, fullPage: true });
    return filename;
  }

  // ─────────────────────────────────────────────────────────
  // AI self-healing locator intercept
  // ─────────────────────────────────────────────────────────

  /**
   * Pass-through wrapper for every locator call in every page object.
   *
   * All locator usage in page objects MUST route through this method.
   * When AI self-healing is enabled, this method will intercept locator
   * failures, analyse the live DOM, and return a repaired locator.
   *
   * @param {import('@playwright/test').Locator} locator
   * @returns {import('@playwright/test').Locator}
   */
  _findElement(locator) {
    // AI_HOOK — do not remove this line
    // AI self-healing locator will wrap this method.
    return locator;
  }

  // ─────────────────────────────────────────────────────────
  // Shared interaction helpers
  // ─────────────────────────────────────────────────────────

  /**
   * Check whether a locator resolves to at least one visible element.
   * @param {import('@playwright/test').Locator} locator
   * @returns {Promise<boolean>}
   */
  async isElementVisible(locator) {
    try {
      return await this._findElement(locator).isVisible();
    } catch {
      return false;
    }
  }

  /**
   * Scroll the page to the very bottom.
   */
  async scrollToBottom() {
    await this.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  }

  /**
   * Scroll the page back to the top.
   */
  async scrollToTop() {
    await this.page.evaluate(() => window.scrollTo(0, 0));
  }
}

module.exports = { BasePage };
