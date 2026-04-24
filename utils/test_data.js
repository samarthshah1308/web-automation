/**
 * Test data module — all values sourced from environment variables.
 *
 * This module is the single source of truth for test data consumed by test
 * functions. No literal credential or application-specific value may appear
 * anywhere in this file.
 */

'use strict';

class TestData {
  // ── Valid credentials ─────────────────────────────────────
  static get VALID_EMAIL() {
    return process.env.TEST_VALID_EMAIL || '';
  }

  static get VALID_PASSWORD() {
    return process.env.TEST_VALID_PASSWORD || '';
  }

  // ── Invalid / negative-test data ─────────────────────────
  static get INVALID_EMAIL() {
    return process.env.TEST_INVALID_EMAIL || 'invalid@test.com';
  }

  static get INVALID_PASSWORD() {
    return process.env.TEST_INVALID_PASSWORD || 'WrongPass123';
  }

  static get UNREGISTERED_EMAIL() {
    return process.env.TEST_UNREGISTERED_EMAIL || '';
  }

  // ── Malformed email for format-validation tests ────────────
  static get MALFORMED_EMAIL() {
    return process.env.TEST_MALFORMED_EMAIL || 'not-an-email';
  }

  // ── Expected error message fragments ─────────────────────
  static get INVALID_CREDENTIALS_ERROR() {
    return process.env.TEST_INVALID_CREDENTIALS_ERROR || 'Invalid';
  }

  static get EMPTY_EMAIL_ERROR() {
    return process.env.TEST_EMPTY_EMAIL_ERROR || 'required';
  }

  static get EMPTY_PASSWORD_ERROR() {
    return process.env.TEST_EMPTY_PASSWORD_ERROR || 'required';
  }

  static get INVALID_EMAIL_FORMAT_ERROR() {
    return process.env.TEST_INVALID_EMAIL_FORMAT_ERROR || 'valid email';
  }

  // ── Dashboard / post-login data ───────────────────────────
  static get EXPECTED_DASHBOARD_HEADING() {
    return (
      process.env.TEST_EXPECTED_DASHBOARD_HEADING ||
      process.env.DASHBOARD_HEADING_LABEL ||
      'Dashboard'
    );
  }

  /**
   * Return a list of invalid credential tuples for parametrized tests.
   * Each item: { email, password, description }
   * @returns {Array<{email: string, password: string, description: string}>}
   */
  static invalidCredentials() {
    return [
      {
        email: this.UNREGISTERED_EMAIL || this.INVALID_EMAIL,
        password: this.INVALID_PASSWORD,
        description: process.env.TEST_INVALID_CRED_1_DESC || 'unregistered_email',
      },
      {
        email: this.VALID_EMAIL || this.INVALID_EMAIL,
        password: this.INVALID_PASSWORD,
        description: process.env.TEST_INVALID_CRED_2_DESC || 'wrong_password',
      },
      {
        email: this.MALFORMED_EMAIL,
        password: this.INVALID_PASSWORD,
        description: process.env.TEST_INVALID_CRED_3_DESC || 'malformed_email',
      },
    ];
  }

  /**
   * Warn if critical test data values are missing.
   */
  static validate() {
    if (!this.VALID_EMAIL) {
      console.warn(
        '\nTestData.VALID_EMAIL is empty. ' +
        'Set TEST_VALID_EMAIL in .env to run authenticated tests.'
      );
    }
    if (!this.VALID_PASSWORD) {
      console.warn(
        '\nTestData.VALID_PASSWORD is empty. ' +
        'Set TEST_VALID_PASSWORD in .env to run authenticated tests.'
      );
    }
    if (!this.UNREGISTERED_EMAIL) {
      console.warn(
        '\nTestData.UNREGISTERED_EMAIL is empty. ' +
        'Set TEST_UNREGISTERED_EMAIL in .env for complete negative test coverage.'
      );
    }
  }
}

module.exports = { TestData };
