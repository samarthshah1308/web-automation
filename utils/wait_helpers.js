/**
 * Custom wait utilities supplementing Playwright's built-in auto-waiting.
 *
 * Playwright handles most synchronisation automatically. The helpers here
 * cover cases that require explicit waits: URL pattern matching,
 * exact text assertion on a locator, and visibility/hidden state polling.
 */

'use strict';

const { expect } = require('@playwright/test');
const { Config } = require('../config/config');

class WaitHelpers {
  /**
   * Wait until the browser's current URL contains the given substring.
   * @param {import('@playwright/test').Page} page
   * @param {string} text - Substring that must appear in the URL.
   * @param {number|null} timeout - Max wait in milliseconds.
   */
  static async waitForUrlContains(page, text, timeout = null) {
    const effectiveTimeout = timeout !== null ? timeout : Config.TIMEOUT_MS;
    await page.waitForURL(`**${text}**`, { timeout: effectiveTimeout });
  }

  /**
   * Wait until a locator's text content equals the expected text.
   * @param {import('@playwright/test').Locator} locator
   * @param {string} expectedText
   * @param {number|null} timeout
   */
  static async waitForElementText(locator, expectedText, timeout = null) {
    const effectiveTimeout = timeout !== null ? timeout : Config.TIMEOUT_MS;
    await locator.waitFor({ state: 'visible', timeout: effectiveTimeout });
    await expect(locator).toHaveText(expectedText, { timeout: effectiveTimeout });
  }

  /**
   * Wait until there are no active network requests for at least 500 ms.
   * @param {import('@playwright/test').Page} page
   * @param {number|null} timeout
   */
  static async waitForNetworkIdle(page, timeout = null) {
    const effectiveTimeout = timeout !== null ? timeout : Config.TIMEOUT_MS;
    await page.waitForLoadState('networkidle', { timeout: effectiveTimeout });
  }

  /**
   * Wait until the element matched by locator is visible in the viewport.
   * @param {import('@playwright/test').Locator} locator
   * @param {number|null} timeout
   */
  static async waitForElementVisible(locator, timeout = null) {
    const effectiveTimeout = timeout !== null ? timeout : Config.TIMEOUT_MS;
    await locator.waitFor({ state: 'visible', timeout: effectiveTimeout });
  }

  /**
   * Wait until the element matched by locator is hidden or detached from the DOM.
   * @param {import('@playwright/test').Locator} locator
   * @param {number|null} timeout
   */
  static async waitForElementHidden(locator, timeout = null) {
    const effectiveTimeout = timeout !== null ? timeout : Config.TIMEOUT_MS;
    await locator.waitFor({ state: 'hidden', timeout: effectiveTimeout });
  }

  /**
   * Log a page interaction for debugging and trace analysis.
   * @param {string} actionName - Short label for the action (e.g. "click", "fill").
   * @param {string} locatorDescription - Human-readable description of the target.
   */
  static logAction(actionName, locatorDescription) {
    // AI_HOOK — do not remove this line
    // AI trace analyser will replace this console.log with structured
    // logging that feeds the AI failure explainer.
    console.log(`[ACTION] ${actionName} | ${locatorDescription}`);
  }
}

module.exports = { WaitHelpers };
