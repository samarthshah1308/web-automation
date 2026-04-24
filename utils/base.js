/**
 * Base utility module — reusable helper functions for Playwright tests.
 *
 * These are stateless convenience wrappers that complement the page objects.
 * Import BaseUtils directly in test files or page objects wherever a
 * lower-level Playwright operation is needed without adding it to a page class.
 */

'use strict';

const { expect } = require('@playwright/test');
const { Config } = require('../config/config');

class BaseUtils {
  /**
   * Wait for a locator to be visible then click it.
   * @param {import('@playwright/test').Locator} locator
   * @param {number|null} timeout
   */
  static async waitAndClick(locator, timeout = null) {
    const effective = timeout !== null ? timeout : Config.TIMEOUT_MS;
    await locator.waitFor({ state: 'visible', timeout: effective });
    await locator.click();
  }

  /**
   * Wait for a field to be visible, clear it, then fill it with text.
   * @param {import('@playwright/test').Locator} locator
   * @param {string} text
   * @param {number|null} timeout
   */
  static async safeFill(locator, text, timeout = null) {
    const effective = timeout !== null ? timeout : Config.TIMEOUT_MS;
    await locator.waitFor({ state: 'visible', timeout: effective });
    await locator.clear();
    await locator.fill(text);
  }

  /**
   * Return true if the locator matches at least one element in the DOM.
   * @param {import('@playwright/test').Locator} locator
   * @returns {Promise<boolean>}
   */
  static async isElementPresent(locator) {
    try {
      return (await locator.count()) > 0;
    } catch {
      return false;
    }
  }

  /**
   * Return true if the locator matches a visible element.
   * @param {import('@playwright/test').Locator} locator
   * @returns {Promise<boolean>}
   */
  static async isElementVisible(locator) {
    try {
      return await locator.isVisible();
    } catch {
      return false;
    }
  }

  /**
   * Return the inner text of the first matching element.
   * @param {import('@playwright/test').Locator} locator
   * @param {string} defaultValue
   * @returns {Promise<string>}
   */
  static async getText(locator, defaultValue = '') {
    try {
      if (await locator.isVisible()) {
        return await locator.innerText();
      }
    } catch {
      // fall through
    }
    return defaultValue;
  }

  /**
   * Assert that the current page URL contains the given fragment.
   * @param {import('@playwright/test').Page} page
   * @param {string} fragment
   * @param {number|null} timeout
   */
  static async assertUrlContains(page, fragment, timeout = null) {
    const effective = timeout !== null ? timeout : Config.TIMEOUT_MS;
    await expect(page).toHaveURL(new RegExp(`.*${fragment.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}.*`), { timeout: effective });
  }

  /**
   * Assert that the current URL does NOT contain the given fragment.
   * @param {import('@playwright/test').Page} page
   * @param {string} fragment
   * @param {number|null} timeout
   */
  static async assertUrlNotContains(page, fragment, timeout = null) {
    const effective = timeout !== null ? timeout : Config.TIMEOUT_MS;
    await expect(page).not.toHaveURL(new RegExp(`.*${fragment.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}.*`), { timeout: effective });
  }

  /**
   * Scroll the page until the target element is in the viewport.
   * @param {import('@playwright/test').Locator} locator
   */
  static async scrollIntoView(locator) {
    await locator.scrollIntoViewIfNeeded();
  }

  /**
   * Return the value of a named attribute on the first matching element.
   * @param {import('@playwright/test').Locator} locator
   * @param {string} attribute
   * @param {string} defaultValue
   * @returns {Promise<string>}
   */
  static async getAttribute(locator, attribute, defaultValue = '') {
    try {
      const value = await locator.getAttribute(attribute);
      return value !== null ? value : defaultValue;
    } catch {
      return defaultValue;
    }
  }
}

module.exports = { BaseUtils };
