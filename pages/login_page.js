/**
 * Generic login page object.
 *
 * Locator resolution is layered: every locator that involves a submit button
 * uses _resolveLoginButton(), which iterates through strategies in order
 * and returns the first visible match.
 */

'use strict';

const { BasePage } = require('./base_page');
const { WaitHelpers } = require('../utils/wait_helpers');

class LoginPage extends BasePage {
  static get LOGIN_PATH() {
    return process.env.LOGIN_PATH || '/login';
  }

  static get EMAIL_LABEL() {
    return process.env.LOGIN_EMAIL_LABEL || 'Username';
  }

  static get PASSWORD_LABEL() {
    return process.env.LOGIN_PASSWORD_LABEL || 'Password';
  }

  static get BUTTON_LABEL() {
    return process.env.LOGIN_BUTTON_LABEL || 'Login';
  }

  static get AGREE_BUTTON_LABEL() {
    return process.env.LOGIN_AGREE_BUTTON_LABEL || 'Accept';
  }

  static get ERROR_ROLE() {
    return process.env.LOGIN_ERROR_ROLE || 'alert';
  }

  static get PROBE_TIMEOUT_MS() {
    return parseInt(process.env.LOGIN_PROBE_TIMEOUT_MS || '3000', 10);
  }

  constructor(page) {
    super(page);
  }

  // ── Locators ──────────────────────────────────────────────

  get emailField() {
    const labelLoc       = this.page.getByLabel(LoginPage.EMAIL_LABEL, { exact: false });
    const placeholderLoc = this.page.getByPlaceholder(LoginPage.EMAIL_LABEL, { exact: false });
    const cssTextLoc     = this.page.locator("input[type='text']");
    return this._findElement(labelLoc.or(placeholderLoc).or(cssTextLoc).first());
  }

  get passwordField() {
    const labelLoc       = this.page.getByLabel(LoginPage.PASSWORD_LABEL, { exact: false });
    const placeholderLoc = this.page.getByPlaceholder(LoginPage.PASSWORD_LABEL, { exact: false });
    return this._findElement(labelLoc.or(placeholderLoc).first());
  }

  get loginButton() {
    const idLoc    = this.page.locator('#submit');
    const regexLoc = this.page.getByRole('button', { name: /log\s*in|submit/i });
    const cssLoc   = this.page.locator(
      "button:has-text('Submit'), button:has-text('Log in'), button:has-text('Login'), " +
      "button:has-text('Sign in'), button[type='submit'], input[type='submit']"
    );
    return this._findElement(idLoc.or(regexLoc).or(cssLoc).first());
  }

  get errorMessage() {
    return this._findElement(this.page.getByRole(LoginPage.ERROR_ROLE));
  }

  get agreeButton() {
    return this._findElement(
      this.page.getByRole('button', { name: LoginPage.AGREE_BUTTON_LABEL })
    );
  }

  // ── Multi-strategy login button resolver ──────────────────

  async _resolveLoginButton() {
    const label = LoginPage.BUTTON_LABEL;
    const probe = LoginPage.PROBE_TIMEOUT_MS;

    const candidates = [
      { name: 'css:id-submit',          locator: this.page.locator('#submit') },
      { name: 'css:button-submit-text', locator: this.page.locator("button:has-text('Submit')") },
      { name: 'role:regex-submit',      locator: this.page.getByRole('button', { name: /^submit$/i }) },
      { name: 'role:regex-log-in',      locator: this.page.getByRole('button', { name: /log\s*in/i }) },
      { name: 'role:exact-label',       locator: this.page.getByRole('button', { name: label, exact: true }) },
      { name: 'role:partial-label',     locator: this.page.getByRole('button', { name: label, exact: false }) },
      { name: 'role:regex-sign-in',     locator: this.page.getByRole('button', { name: /sign\s*in/i }) },
      { name: 'css:button[type=submit]',locator: this.page.locator("button[type='submit']") },
      { name: 'css:input[type=submit]', locator: this.page.locator("input[type='submit']") },
    ];

    for (const { name, locator } of candidates) {
      try {
        await locator.first().waitFor({ state: 'visible', timeout: probe });
        WaitHelpers.logAction('locator_resolved', `login button — strategy '${name}' succeeded`);
        return { strategyName: name, locator: locator.first() };
      } catch (err) {
        if (err.name === 'TimeoutError') {
          WaitHelpers.logAction('locator_miss', `login button — strategy '${name}' not visible, trying next`);
        } else {
          WaitHelpers.logAction('locator_error', `login button — strategy '${name}' raised ${err.constructor.name}`);
        }
      }
    }

    WaitHelpers.logAction('locator_fallback', 'all strategies exhausted; using id #submit as final fallback');
    return { strategyName: 'css:id-submit-fallback', locator: this.page.locator('#submit').first() };
  }

  // ── Action methods ────────────────────────────────────────

  async navigateToLogin() {
    WaitHelpers.logAction('navigate', `login page → ${LoginPage.LOGIN_PATH}`);
    await this.navigate(LoginPage.LOGIN_PATH);
  }

  async waitForLoginFormReady() {
    WaitHelpers.logAction('wait', "login form — waiting for input[type='password'] visible");
    await this.page.waitForSelector('input[type="password"]', {
      state: 'visible',
      timeout: this.timeout,
    });
    try {
      await this.emailField.waitFor({ state: 'visible', timeout: this.timeout });
    } catch {
      WaitHelpers.logAction('wait_warn', `email field not matched — password field confirmed ready`);
    }
  }

  async enterEmail(value) {
    WaitHelpers.logAction('fill', `username field → '${value}'`);
    await this.emailField.waitFor({ state: 'visible', timeout: this.timeout });
    await this.emailField.clear();
    await this.emailField.fill(value);
  }

  async enterPassword(password) {
    WaitHelpers.logAction('fill', 'password field');
    await this.passwordField.waitFor({ state: 'visible', timeout: this.timeout });
    await this.passwordField.clear();
    await this.passwordField.fill(password);
  }

  /**
   * Click login button.
   * After click — wait max 5s for either:
   *   (a) URL to change  → success redirect
   *   (b) error message to appear → login failed
   *   (c) 5s timeout → just continue (wrong-login stays on same page)
   * This prevents hanging on networkidle when login fails.
   */
  async clickLogin() {
    await this.debugPause();
    const { strategyName, locator } = await this._resolveLoginButton();
    WaitHelpers.logAction('click', `login button — using strategy '${strategyName}'`);

    await locator.waitFor({ state: 'visible', timeout: this.timeout });

    const urlBefore = this.page.url();
    await locator.click();

    // Wait for either a URL change OR an error message, up to 5 seconds
    try {
      await Promise.race([
        this.page.waitForURL(url => url.toString() !== urlBefore, { timeout: 5000 }),
        this.page.waitForSelector('[id*="error"], .error, [class*="error"], #error, .alert', {
          state: 'visible',
          timeout: 5000,
        }),
        this.page.waitForTimeout(3000),
      ]);
    } catch {
      // Ignore — just means neither URL changed nor error shown in time
    }

    // Extra small pause so any DOM update settles
    await this.page.waitForTimeout(800);
    WaitHelpers.logAction('click_done', `login button clicked — current URL: ${this.page.url()}`);
  }

  async clickAgree() {
    WaitHelpers.logAction('click (optional)', `agree button → '${LoginPage.AGREE_BUTTON_LABEL}'`);
    if (await this.isElementVisible(this.agreeButton)) {
      await this.agreeButton.click();
      await this.page.waitForTimeout(1500);
      await this.waitForLoginFormReady();
    } else {
      WaitHelpers.logAction('skip', 'agree button not found — login form already visible');
    }
  }

  async getErrorMessage() {
    WaitHelpers.logAction('read_text', 'error message element');
    if (await this.isElementVisible(this.errorMessage)) {
      return await this.errorMessage.innerText();
    }
    return '';
  }

  async performLogin(username, password) {
    WaitHelpers.logAction('perform_login', `user='${username}'`);
    await this.navigateToLogin();
    await this.waitForLoginFormReady();
    await this.enterEmail(username);
    await this.enterPassword(password);
    await this.clickLogin();
  }

  async debugPause() {
    if ((process.env.DEBUG_PAUSE || 'false').toLowerCase() === 'true') {
      WaitHelpers.logAction('debug_pause', 'opening Playwright Inspector');
      await this.page.pause();
    }
  }
}

module.exports = { LoginPage };
