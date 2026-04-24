// playwright.config.js
// @ts-check
'use strict';

require('dotenv').config();

const { Config } = require('./config/config');
const { TestData } = require('./utils/test_data');

Config.validate();
TestData.validate();
console.log(Config.summary());

/** @type {import('@playwright/test').PlaywrightTestConfig} */
const config = {
  testDir: './tests',
  timeout: Config.TIMEOUT_MS,
  retries: 0,
  workers: 1,

  reporter: [
    ['list'],
    ['html', { outputFolder: 'reports/html', open: 'never' }],
    [
      'allure-playwright',
      {
        resultsDir: 'allure-results',
        detail: true,
        suiteTitle: true,
      },
    ],
  ],

  use: {
    baseURL: Config.BASE_URL,
    browserName: /** @type {any} */ (Config.BROWSER),
    headless: Config.HEADLESS,
    // @ts-ignore
    slowMo: Config.SLOW_MO,
    viewport: { width: 1280, height: 720 },
    screenshot: Config.SCREENSHOT_ON_FAILURE ? 'only-on-failure' : 'off',
    video: Config.VIDEO_ON_FAILURE ? 'retain-on-failure' : 'off',
    trace: 'retain-on-failure',
  },

  outputDir: 'reports/test-results',
};

module.exports = config;