/**
 * PracticePage — page object for practicetestautomation.com post-login navigation.
 *
 * Covers:
 *  - Practice page (post-dashboard navigation)
 *  - Blog page navigation
 *  - "Reading Blogs and Attending Events" section interaction
 *  - Home page navigation with newsletter/lead-capture form
 */

'use strict';

const { BasePage } = require('./base_page');
const { WaitHelpers } = require('../utils/wait_helpers');

class PracticePage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
  }

  // ─────────────────────────────────────────────────────────
  // Locators — Dashboard nav area
  // ─────────────────────────────────────────────────────────

  /** "Practice" navigation link on the dashboard */
  get practiceNavLink() {
    return this._findElement(
      this.page.getByRole('link', { name: /practice/i })
    );
  }

  /** "Blog" navigation link */
  get blogNavLink() {
    return this._findElement(
      this.page.getByRole('link', { name: /blog/i })
    );
  }

  // ─────────────────────────────────────────────────────────
  // Locators — Blog page
  // ─────────────────────────────────────────────────────────

  /**
   * "Follow Blogs" link inside the "Reading Blogs and Attending Events" section.
   * Attempts a text-match first, falls back to a link containing "follow".
   */
  get followBlogsLink() {
    const byText = this.page.getByRole('link', { name: /follow\s*blogs?/i });
    const byPartial = this.page.locator('a').filter({ hasText: /follow\s*blog/i });
    return this._findElement(byText.or(byPartial).first());
  }

  /**
   * The "Reading Blogs and Attending Events" heading / section.
   */
  get readingBlogsHeading() {
    return this._findElement(
      this.page.locator('*').filter({ hasText: /reading blogs and attending events/i }).first()
    );
  }

  // ─────────────────────────────────────────────────────────
  // Locators — Home page lead-capture form
  // ─────────────────────────────────────────────────────────

  /** "Home" navigation link */
  get homeNavLink() {
    return this._findElement(
      this.page.getByRole('link', { name: /^home$/i })
    );
  }

  /**
   * Name input in the bottom newsletter/lead-capture form.
   * Tries placeholder "name" first, then label, then generic text input.
   */
  get nameField() {
    const byPlaceholder = this.page.getByPlaceholder(/name/i);
    const byLabel      = this.page.getByLabel(/name/i);
    return this._findElement(byPlaceholder.or(byLabel).first());
  }

  /**
   * Email input in the bottom newsletter/lead-capture form.
   * Tries placeholder "email" first, then label, then type=email.
   */
  get emailField() {
    const byPlaceholder = this.page.getByPlaceholder(/email/i);
    const byLabel      = this.page.getByLabel(/email/i);
    const byType       = this.page.locator("input[type='email']");
    return this._findElement(byPlaceholder.or(byLabel).or(byType).first());
  }

  /**
   * "Get XPath Cheat Sheet" submit / CTA button at the bottom of the home page.
   */
  get getXpathCheatSheetButton() {
    const byText = this.page.getByRole('button', { name: /get\s*x.*?cheat\s*sheet/i });
    const byLink = this.page.getByRole('link',   { name: /get\s*x.*?cheat\s*sheet/i });
    const byInput = this.page.locator("input[type='submit']").filter({ hasText: /cheat/i });
    // Also search for any clickable element containing the text
    const byAny  = this.page.locator('*').filter({ hasText: /get\s*x.*?cheat\s*sheet/i }).last();
    return this._findElement(byText.or(byLink).or(byInput).or(byAny).first());
  }

  // ─────────────────────────────────────────────────────────
  // Action methods
  // ─────────────────────────────────────────────────────────

  /**
   * Click the "Practice" navigation link and wait for page load.
   */
  async clickPractice() {
    WaitHelpers.logAction('click', 'Practice nav link');
    await this.practiceNavLink.waitFor({ state: 'visible', timeout: this.timeout });
    await this.practiceNavLink.click();
    await this.page.waitForLoadState('networkidle', { timeout: this.timeout });
  }

  /**
   * Click the "Blog" navigation link and wait for page load.
   */
  async clickBlog() {
    WaitHelpers.logAction('click', 'Blog nav link');
    await this.blogNavLink.waitFor({ state: 'visible', timeout: this.timeout });
    await this.blogNavLink.click();
    await this.page.waitForLoadState('networkidle', { timeout: this.timeout });
  }

  /**
   * Scroll until the "Reading Blogs and Attending Events" section is in view.
   */
  async scrollToReadingBlogsSection() {
    WaitHelpers.logAction('scroll', 'Reading Blogs and Attending Events section');
    await this.readingBlogsHeading.scrollIntoViewIfNeeded();
    await this.page.waitForTimeout(800);
  }

  /**
   * Click the "Follow Blogs" link within the Reading Blogs section.
   */
  async clickFollowBlogs() {
    WaitHelpers.logAction('click', 'Follow Blogs link');
    await this.followBlogsLink.waitFor({ state: 'visible', timeout: this.timeout });
    await this.followBlogsLink.click();
    await this.page.waitForLoadState('networkidle', { timeout: this.timeout });
  }

  /**
   * Click the "Home" navigation link and wait for page load.
   */
  async clickHome() {
    WaitHelpers.logAction('click', 'Home nav link');
    await this.homeNavLink.waitFor({ state: 'visible', timeout: this.timeout });
    await this.homeNavLink.click();
    await this.page.waitForLoadState('networkidle', { timeout: this.timeout });
  }

  /**
   * Scroll to the bottom of the page (where the lead-capture form lives).
   */
  async scrollToBottomForm() {
    WaitHelpers.logAction('scroll', 'bottom of home page for lead-capture form');
    await this.scrollToBottom();
    await this.page.waitForTimeout(800);
  }

  /**
   * Fill the "Name" field in the home-page bottom form.
   * @param {string} name
   */
  async fillName(name) {
    WaitHelpers.logAction('fill', `name field → '${name}'`);
    await this.nameField.waitFor({ state: 'visible', timeout: this.timeout });
    await this.nameField.clear();
    await this.nameField.fill(name);
  }

  /**
   * Fill the "Email" field in the home-page bottom form.
   * @param {string} email
   */
  async fillEmail(email) {
    WaitHelpers.logAction('fill', `email field → '${email}'`);
    await this.emailField.waitFor({ state: 'visible', timeout: this.timeout });
    await this.emailField.clear();
    await this.emailField.fill(email);
  }

  /**
   * Click the "Get XPath Cheat Sheet" CTA button.
   */
  async clickGetXpathCheatSheet() {
    WaitHelpers.logAction('click', 'Get XPath Cheat Sheet button');
    await this.getXpathCheatSheetButton.waitFor({ state: 'visible', timeout: this.timeout });
    await this.getXpathCheatSheetButton.click();
    // Allow time for any redirect / confirmation to settle
    await this.page.waitForTimeout(2000);
  }
}

module.exports = { PracticePage };
