# QA Automation — JavaScript (Playwright + Allure)

Python framework (pytest + Playwright) ને JavaScript (@playwright/test + Allure Report) માં convert કરેલ framework.

---

## 🚀 Setup — પહેલી વાર

```bash
# 1. Dependencies install કરો
npm install

# 2. Playwright browsers install કરો
npx playwright install

# 3. .env file બનાવો
cp .env.example .env
# .env ખોલો અને BASE_URL, credentials ભરો
```

> ⚠️ **Allure માટે Java જોઈએ!**
> Java install ન હોય તો: https://www.java.com/en/download/

---

## ▶️ Tests Run કરવા

```bash
# બધા tests run કરો
npx playwright test

# Smoke tests only
npx playwright test --grep smoke

# Regression tests only
npx playwright test --grep regression

# Login tests only
npx playwright test tests/test_login.spec.js

# Dashboard tests only
npx playwright test tests/test_dashboard.spec.js

# Login flow tests only
npx playwright test tests/test_login_flow.spec.js

# Headed browser (visible window) સાથે
HEADLESS=false npx playwright test

# Debug mode (Playwright Inspector ખૂલે)
DEBUG_PAUSE=true npx playwright test
```

---

## 📊 Allure Report — Step by Step

### Step 1: Tests run કરો (allure-results folder બને)
```bash
npx playwright test
```
→ `allure-results/` folder બને (JSON files)

### Step 2: Allure report generate કરો
```bash
npx allure generate allure-results --clean -o allure-report
```
→ `allure-report/` folder બને (HTML files)

### Step 3: Browser માં report ખોલો
```bash
npx allure open allure-report
```
→ Browser માં beautiful report ખૂલે! 🎉

---

## ⚡ Shortcut — એક command માં બધું

```bash
# Tests run + report generate + browser ખૂલે
npm run test:allure
```

### અથવા individual npm scripts:
```bash
npm run test              # Tests run
npm run allure:generate   # Report generate
npm run allure:serve      # Live server (allure-results directly serve)
npm run allure:open       # Generated report ખૂલે
```

---

## 📁 Project Structure

```
QA-Automation-JS/
├── config/
│   └── config.js              ← Config class (env vars)
├── pages/
│   ├── base_page.js           ← BasePage (parent class)
│   ├── login_page.js          ← LoginPage (6-strategy resolver)
│   └── dashboard_page.js      ← DashboardPage
├── tests/
│   ├── test_login.spec.js          ← Login test suite
│   ├── test_dashboard.spec.js      ← Dashboard test suite
│   └── test_login_flow.spec.js     ← End-to-end flow tests
├── utils/
│   ├── base.js                ← BaseUtils helpers
│   ├── test_data.js           ← TestData (env vars)
│   └── wait_helpers.js        ← WaitHelpers
├── allure-results/            ← Auto-generated after tests run
├── allure-report/             ← Auto-generated after allure generate
├── playwright.config.js       ← Playwright + Allure config
├── package.json
├── .env.example               ← Copy to .env
└── .gitignore
```

---

## 🔧 Allure Report Features

Allure report માં જોઈ શકાય:
- ✅ Pass / ❌ Fail / ⏭️ Skip counts
- Test duration
- Screenshots on failure
- Steps breakdown (WaitHelpers.logAction calls)
- Suites hierarchy (test file → describe → test)
- Trends (multiple runs compare)

---

## Python → JavaScript Mapping

| Python | JavaScript |
|--------|-----------|
| `pytest` | `@playwright/test` |
| `conftest.py` | `playwright.config.js` |
| `pytest-allure` | `allure-playwright` |
| `allure serve allure-results` | `npx allure serve allure-results` |
| `sync_playwright` | native `async/await` |
| `page.get_by_role()` | `page.getByRole()` |
| `expect(page).to_have_url()` | `expect(page).toHaveURL()` |
| `pytest.mark.smoke` | `--grep smoke` |
