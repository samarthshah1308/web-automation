/**
 * Central configuration module for the Playwright test automation framework.
 *
 * All values are read from environment variables. No defaults contain
 * application-specific URLs, credentials, or assumptions. Load a .env file
 * before running tests (dotenv handles this in jest.setup.js).
 */

'use strict';

class Config {
  /**
   * Framework-wide configuration.
   *
   * Every attribute is sourced from an environment variable so the framework
   * remains website-agnostic. A new application is targeted by changing the
   * .env file only — no code changes required.
   */

  static get BASE_URL() {
    return process.env.BASE_URL || '';
  }

  static get BROWSER() {
    return process.env.BROWSER || 'chromium';
  }

  static get HEADLESS() {
    return (process.env.HEADLESS || 'true').toLowerCase() === 'true';
  }

  static get TIMEOUT_MS() {
    return parseInt(process.env.TIMEOUT_MS || '30000', 10);
  }

  static get SLOW_MO() {
    return parseInt(process.env.SLOW_MO || '0', 10);
  }

  static get ENVIRONMENT() {
    return process.env.ENVIRONMENT || 'staging';
  }

  static get SCREENSHOT_ON_FAILURE() {
    return (process.env.SCREENSHOT_ON_FAILURE || 'true').toLowerCase() === 'true';
  }

  static get VIDEO_ON_FAILURE() {
    return (process.env.VIDEO_ON_FAILURE || 'false').toLowerCase() === 'true';
  }

  // ── AI INTEGRATION POINT ─────────────────────────────────
  // AI configuration variables (API keys, model names, timeouts)
  // will be added here when AI features are enabled.
  // AI_HOOK — do not remove this line
  // ─────────────────────────────────────────────────────────

  /**
   * Validate that mandatory configuration values are present.
   * @throws {Error} If BASE_URL is not set.
   */
  static validate() {
    if (!this.BASE_URL) {
      throw new Error(
        '\n' +
        '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n' +
        '  FRAMEWORK CONFIGURATION ERROR\n' +
        '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n' +
        '  BASE_URL environment variable is not set.\n' +
        '  No tests can run without a target application URL.\n\n' +
        '  Fix: copy .env.example to .env and set BASE_URL\n' +
        '  to the root URL of your application under test.\n' +
        '  Example: BASE_URL=https://your-app.example.com\n' +
        '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n'
      );
    }

    const validBrowsers = new Set(['chromium', 'firefox', 'webkit']);
    if (!validBrowsers.has(this.BROWSER)) {
      throw new Error(
        `BROWSER must be one of ${[...validBrowsers].join(', ')}, got: '${this.BROWSER}'`
      );
    }

    const validEnvironments = new Set(['local', 'staging', 'production']);
    if (!validEnvironments.has(this.ENVIRONMENT)) {
      throw new Error(
        `ENVIRONMENT must be one of ${[...validEnvironments].join(', ')}, got: '${this.ENVIRONMENT}'`
      );
    }
  }

  /**
   * Return a human-readable summary of the active configuration.
   * @returns {string} Formatted config summary string.
   */
  static summary() {
    return (
      '\nActive Configuration:\n' +
      `  BASE_URL             : ${this.BASE_URL}\n` +
      `  BROWSER              : ${this.BROWSER}\n` +
      `  HEADLESS             : ${this.HEADLESS}\n` +
      `  TIMEOUT_MS           : ${this.TIMEOUT_MS}\n` +
      `  SLOW_MO              : ${this.SLOW_MO}\n` +
      `  ENVIRONMENT          : ${this.ENVIRONMENT}\n` +
      `  SCREENSHOT_ON_FAILURE: ${this.SCREENSHOT_ON_FAILURE}\n` +
      `  VIDEO_ON_FAILURE     : ${this.VIDEO_ON_FAILURE}\n`
    );
  }
}

module.exports = { Config };
