# Playwright Practice Lab

[![Playwright Tests](../../actions/workflows/playwright.yml/badge.svg)](../../actions/workflows/playwright.yml)

An end-to-end test automation project built with **Playwright** and **TypeScript (strict)** against
the public practice application [playwright-playground.com](https://playwright-playground.com/).

It is a portfolio project: **152 tests** across five modules covering authentication, forms, browser
interactions, dynamic elements and advanced techniques (file transfer, network interception and API
mocking). Every test is independent, runs in parallel, and uses no hard-coded waits.

📊 **[Latest test report](https://lautharoferreyra.github.io/playwright-practice-lab/)**

| Module               | Tests | Highlights                                                                                 |
| -------------------- | ----: | ------------------------------------------------------------------------------------------ |
| Authentication       |    15 | valid / invalid / empty login, logout, session storage, lockout with a fake clock          |
| Forms                |    45 | inputs, dropdowns (native and custom), checkboxes, radios, client/server/native validation |
| Browser interactions |    42 | JS dialogs, modals and focus traps, tabs and popups, iframes                               |
| Dynamic elements     |    16 | delayed and transient elements, actionability checks, progress bar                         |
| Advanced             |    32 | upload, download, real-traffic interception, API mocking                                   |
| Smoke                |     2 | site reachable, saved session restored                                                     |

## Tech stack

- [Playwright Test](https://playwright.dev/) 1.65 — Chromium
- TypeScript 6 in strict mode (plus `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, …)
- ESLint 9 with `typescript-eslint` (strict, type-checked) and `eslint-plugin-playwright`
- Prettier
- GitHub Actions

## Getting started

### Requirements

- [Node.js](https://nodejs.org/) 22 (see `.nvmrc`; 20+ works)
- Git

### Installation

```bash
git clone <your-fork-url> playwright-practice-lab
cd playwright-practice-lab
npm ci
npx playwright install chromium
```

### Configuration (optional)

Everything works out of the box. These environment variables override the defaults:

| Variable        | Default                             | Purpose                                  |
| --------------- | ----------------------------------- | ---------------------------------------- |
| `BASE_URL`      | `https://playwright-playground.com` | Application under test                   |
| `DEMO_USERNAME` | demo user published by the site     | Account used for sign-in tests           |
| `DEMO_PASSWORD` | demo password published by the site | Account used for sign-in tests           |
| `CI`            | unset                               | Enables retries, 2 workers, `forbidOnly` |

## Running the tests

| Command                 | What it does                                         |
| ----------------------- | ---------------------------------------------------- |
| `npm test`              | Run the whole suite headless                         |
| `npm run test:headed`   | Run with a visible browser                           |
| `npm run test:ui`       | Open Playwright's UI mode (watch, time-travel debug) |
| `npm run test:debug`    | Run with the Playwright Inspector                    |
| `npm run test:auth`     | Authentication module only                           |
| `npm run test:forms`    | Forms module only                                    |
| `npm run test:browser`  | Browser interactions module only                     |
| `npm run test:dynamic`  | Dynamic elements module only                         |
| `npm run test:advanced` | Advanced module only                                 |
| `npm run report`        | Open the last HTML report                            |

Useful Playwright options can be appended after `--`:

```bash
npm test -- tests/forms/checkboxes.spec.ts   # one file
npm test -- -g "lockout"                     # tests whose title matches
npm test -- --repeat-each=5                  # stability check
```

### Code quality

| Command             | What it does                                    |
| ------------------- | ----------------------------------------------- |
| `npm run check`     | Type-check + lint + format check (what CI runs) |
| `npm run typecheck` | `tsc --noEmit`                                  |
| `npm run lint`      | ESLint (`lint:fix` to auto-fix)                 |
| `npm run format`    | Prettier write (`format:check` to verify only)  |

## Reports and debugging

- **HTML report** — generated in `playwright-report/` on every run and opened automatically when a
  test fails locally (`npm run report` to reopen it).
- **On failure** Playwright keeps a **trace**, a **screenshot** and a **video** in `test-results/`.
  Open a trace with `npx playwright show-trace <path-to-trace.zip>` or from the HTML report to step
  through every action with DOM snapshots, network and console.
- **In CI** the latest report from `main` is published at
  **[lautharoferreyra.github.io/playwright-practice-lab](https://lautharoferreyra.github.io/playwright-practice-lab/)**.
  Every run also keeps it as the `playwright-report` artifact, plus `test-results` (traces,
  screenshots, videos) when something fails.
- `npm run report:summary` prints a pass/fail table from the last run (`reports/results.json`).

## Continuous integration

[`.github/workflows/playwright.yml`](.github/workflows/playwright.yml) runs on every push to `main`,
on pull requests, on demand, and **every weekday at 09:00 UTC** (to notice changes in the live
practice site):

```
quality ──► e2e ──► deploy-report (GitHub Pages)
                └─► notify (e-mail)
```

1. **quality** — `npm ci` and `npm run check` (type-check, lint, format).
2. **e2e** — installs Chromium with its system dependencies, runs the suite (2 workers, 2 retries),
   writes a results table to the run page and uploads the artifacts.
3. **deploy-report** — publishes the HTML report to GitHub Pages (runs on `main` only, also when
   tests fail; pull requests never replace it).
4. **notify** — e-mails a summary (counts, failed and flaky tests, links to the report and the run).
   Scheduled and manual runs always send it; pushes and pull requests only when tests fail.

### Automatic failure triage with Claude

[`.github/workflows/claude-triage.yml`](.github/workflows/claude-triage.yml) runs
[Claude Code](https://github.com/anthropics/claude-code-action) when the tests or the checks fail on
`main`. Claude reads the failed run's summary and traces, reproduces the failure, classifies it and
takes exactly one action:

| Diagnosis                                  | Action                                                   |
| ------------------------------------------ | -------------------------------------------------------- |
| Test defect (UI copy or structure changed) | Pull request with a fix, verified with `--repeat-each=3` |
| Flaky test with a cause it can fix         | Pull request with the fix                                |
| App bug                                    | Issue with the evidence; **tests are not changed**       |
| External problem (site down, network)      | Issue; no code change                                    |

It never merges, never pushes to `main` and never weakens an assertion to make a test pass: every
PR is reviewed by a human.

**Cost control:** the workflow does the cheap work in shell before Claude runs. It builds a
short failure brief (error, call log and the page snapshot of the `<main>` landmark; identical
errors grouped, Playwright's own instructions stripped). It skips Claude entirely when the site is
down, when more than 15 tests fail (a systemic problem), or while a `claude-triage` PR or issue is
still open, so the daily schedule never re-analyses the same failure. Claude then runs on Sonnet
with a 25-turn limit and verifies a fix with `--repeat-each=3`. The rules are in [`CLAUDE.md`](CLAUDE.md) and
[`.github/claude/triage-failure.md`](.github/claude/triage-failure.md). PRs and issues it opens
carry the `claude-triage` label, and it does not start while one of its PRs or issues is still open.

**Setup:** install the [Claude GitHub App](https://github.com/apps/claude) on the repository and add
**one** secret: `ANTHROPIC_API_KEY` (pay per use) or `CLAUDE_CODE_OAUTH_TOKEN` (Claude Pro/Max
subscription, created with `claude setup-token`). Without it the workflow skips itself.
To triage a specific run by hand: **Actions → Claude failure triage → Run workflow** with its run id.

> PRs opened with the workflow token do not start CI by themselves (a GitHub rule against loops).
> Close and reopen the PR, or use **Run workflow** on its branch, to run the checks on it.

### Setting up e-mail notifications

The `notify` job skips itself until these repository secrets exist
(**Settings → Secrets and variables → Actions → New repository secret**):

| Secret          | Value                                                                                                                       |
| --------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `MAIL_USERNAME` | The Gmail address that sends the e-mail                                                                                     |
| `MAIL_PASSWORD` | A Gmail [app password](https://myaccount.google.com/apppasswords) (requires 2-Step Verification), not your account password |
| `MAIL_TO`       | Recipient(s), comma-separated                                                                                               |

GitHub Pages must use **Settings → Pages → Source: GitHub Actions**.

> GitHub disables scheduled workflows after 60 days without repository activity; re-enable it from
> the Actions tab if that happens.

## Project structure

```
├── .github/workflows/      # CI pipeline (checks, tests, Pages, e-mail) and Claude triage
├── .github/claude/         # instructions for the Claude triage workflow
├── CLAUDE.md               # project rules for Claude (CI triage and local work)
├── docs/
│   ├── APP-ANALYSIS.md     # verified reference of the application: routes, locators, behaviour
│   ├── ARCHITECTURE.md     # design, layers, conventions and technical decisions
│   └── TEST-SCENARIOS.md   # every test, by module, with the technique it demonstrates
├── src/
│   ├── api/                # API client used to arrange and clean up data (UsersApi)
│   ├── config/             # shared paths
│   ├── data/               # test data, expected messages and business rules; mocks/
│   ├── fixtures/           # test.extend: page objects and API clients as fixtures
│   ├── pages/              # Page Object Model, one folder per module + BasePage
│   └── utils/              # dialogs, files, downloads, validity, unique data, text matching
├── tests/
│   ├── setup/              # signs in once and saves the session (storageState)
│   ├── auth/  forms/  browser/  dynamic/  advanced/
│   └── smoke.spec.ts
├── scripts/                # summarize-results.mjs: run summary for CI and e-mail
├── playwright.config.ts
├── eslint.config.mjs
└── tsconfig.json
```

## Documentation

- [Architecture](docs/ARCHITECTURE.md) — how the framework is organised and why.
- [Test scenarios](docs/TEST-SCENARIOS.md) — what each of the 152 tests checks.
- [Application analysis](docs/APP-ANALYSIS.md) — what was verified on the live app before automating it.

## Notes about the application under test

The tests run against a public site that is not part of this repository. Two consequences:

- Its **API data is shared per network client**, not per browser. Tests that create users delete
  them afterwards and never reset global data, so they can run in parallel safely.
- If the site changes, tests may fail for reasons unrelated to this code. The scheduled CI run exists to
  detect that early.

## License

[MIT](LICENSE)
