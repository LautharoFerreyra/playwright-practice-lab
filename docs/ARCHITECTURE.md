# Architecture

This document explains how the framework is organised, the conventions every test follows, and the
technical decisions behind them.

## Goals

1. **Reliable** — no hard-coded waits, no fragile selectors, no shared state between tests.
2. **Readable** — a test reads as a user scenario: arrange, act, assert.
3. **Maintainable** — a UI change is fixed in one place (the page object or the data file).
4. **Diagnosable** — when a test fails, the report, trace and screenshot say why.

## Layers

```
tests/*.spec.ts          scenarios and assertions
      │ uses
src/fixtures             test.extend → page objects + API clients, created per test
      │ builds
src/pages                Page Object Model: locators and user actions (no assertions)
src/api                  API client to arrange / clean up data
      │ read from
src/data                 test data, expected messages, business rules, mocks
src/utils                small, generic helpers (dialogs, files, downloads, …)
```

Dependencies only point downwards: page objects never import tests, data never imports pages.

### Tests (`tests/`)

- One folder per module, one file per page or feature.
- `test.describe` groups by feature; nested describes group by behaviour (e.g. _signed out_ vs
  _signed in_).
- **Assertions live only in tests.** That keeps page objects reusable for both positive and negative
  scenarios, and makes it obvious what each test verifies.
- **Data-driven tests** loop over an array of cases (`for (const { title, … } of cases) test(...)`),
  so each case is a separately reported test with a meaningful title. Positive and negative cases are
  separate loops instead of one loop with conditional assertions.

### Fixtures (`src/fixtures/index.ts`)

- Every page object is exposed as a fixture through a generic `pageObject(Class)` factory, so tests
  write `async ({ signInPage }) => …` instead of constructing objects.
- Fixtures are lazy (built only if a test asks for them) and scoped to the test, which gets its own
  browser context: **no state is shared between tests.**
- `usersApi` wraps the users API and **deletes every user it created in its teardown**, which runs
  even when the test fails.
- Tests import `test` and `expect` from `@fixtures`, never from `@playwright/test` directly.

### Page objects (`src/pages/`)

- `BasePage` provides `goto()`, the `main` landmark and the page `heading`, plus `card(heading)` to
  scope locators to one section of the page.
- Locators are `readonly` fields built in the constructor; actions are methods that read like user
  intentions (`signIn(credentials)`, `addAttachments(files)`, `chooseShirtSize('M')`).
- `goto()` is **explicit** (never called in the constructor), so a test can install a fake clock or a
  network route _before_ the page loads.
- Small, reusable parts of a page are components (e.g. `RegistrationForm`, `AcmeSignInPopup`).

### Data (`src/data/`)

- Credentials, inputs, expected messages and business rules (e.g. `maxAttempts: 3`, age limits)
  are kept out of tests, so a copy change in the app is a one-line fix.
- Messages that depend on values are functions (`attemptsLeft(2)`, `tooLarge(name, size)`).
- `mocks/` holds API payloads shaped exactly like the real responses.
- `TIMINGS` documents the app's real delays; explicit timeouts are derived from it rather than typed
  as magic numbers.

### Utilities (`src/utils/`)

| Helper         | Purpose                                                                                        |
| -------------- | ---------------------------------------------------------------------------------------------- |
| `dialogs.ts`   | Answer native `alert` / `confirm` / `prompt` / `beforeunload` dialogs in order and record them |
| `files.ts`     | In-memory files with exact sizes and real PNG / GIF signatures                                 |
| `downloads.ts` | Read a download, parse CSV, parse report totals                                                |
| `validity.ts`  | Read the browser's `ValidityState` flags (locale-independent native validation)                |
| `unique.ts`    | Unique ids, emails and usernames for data the server remembers                                 |
| `text.ts`      | `labelled(label, value)` — exact, whitespace-tolerant `Label: value` matcher                   |

## Locator strategy

In order of preference:

1. **Role and accessible name** — `getByRole('button', { name: 'Sign in' })`. Mirrors how users and
   assistive technology find elements, and checks accessibility as a side effect.
2. **Label / placeholder / text** — `getByLabel('Email')`, `getByText(/^Selected country:/)`.
3. **Test id** — `getByTestId('login-result')` where the app provides one and no role fits.
4. **Scoping** — `card('Profile photo').getByRole('alert')` instead of indexes like `.nth(2)`.

The only CSS selector in the project is `.test-card` (inside `BasePage.card`), allowed explicitly in
the lint configuration. There is **no XPath**. `eslint-plugin-playwright` (`no-raw-locators`)
reports any other raw selector.

## Waiting strategy

There is **no `waitForTimeout`** anywhere; the lint rules forbid it, together with
`waitForSelector`, `networkidle`, element handles and forced clicks.

| Situation                                        | Technique                                                                 |
| ------------------------------------------------ | ------------------------------------------------------------------------- |
| Element appears / changes after a while          | Web-first assertions (`await expect(locator).toHaveText(…)`), which retry |
| Something slower than the 5 s default            | Explicit, bounded timeout derived from `TIMINGS`                          |
| A value that is not a locator (storage, numbers) | `expect.poll`                                                             |
| Long timers (30 s lockout, delays)               | `page.clock` — install, pause, `fastForward` / `runFor`                   |
| Network-driven UI                                | `page.waitForResponse` registered **before** the click                    |
| Popups, downloads, file choosers, dialogs        | Listener registered before the action that triggers it                    |
| A popup that appears at a random moment          | Wait for it and dismiss it first, or `page.addLocatorHandler`             |

## Authentication and sessions

- The `setup` project (`tests/setup/auth.setup.ts`) signs in once with **"Remember me"** and saves the
  browser state to `playwright/.auth/user.json` (git-ignored). "Remember me" matters: the app then
  stores the session in `localStorage`, which `storageState` captures; `sessionStorage` is not.
- The `chromium` project depends on `setup`. Tests that need a signed-in user opt in with
  `test.use({ storageState: AUTH_STATE_PATH })`; all others start signed out.

## Network: interception vs. mocking

- **Interception** (`network-interception.spec.ts`) observes real traffic: it waits for a response,
  checks the request body, status and JSON, and verifies the page renders exactly that.
- **Mocking** (`api-mocking.spec.ts`) uses `page.route` to `fulfill` (fake data, errors, empty
  lists), `abort` (network failure, `times: 1` to recover on retry), `fetch` + `fulfill` (modify a
  real response) and `continue` (rewrite a request).
- Globs do not match query strings, so routes for `?search=` use a URL predicate.

### Shared API data

The practice API keeps data **per network client (IP)**, not per browser. Parallel tests from the
same machine therefore share it. The rules that follow from that:

- never call the global "reset" endpoint;
- never assume a fixed number of records — compare the UI with the real response instead;
- delete only what the test created (`usersApi` fixture).

## Configuration

`playwright.config.ts`:

| Setting       | Local                                 | CI                                      |
| ------------- | ------------------------------------- | --------------------------------------- |
| Workers       | 4                                     | 2                                       |
| Retries       | 0                                     | 2                                       |
| `forbidOnly`  | no                                    | yes                                     |
| Reporters     | list + HTML (opens on failure) + JSON | list + HTML + GitHub annotations + JSON |
| Trace / video | kept on failure                       | kept on failure                         |
| Screenshot    | on failure                            | on failure                              |

Timeouts: 30 s per test, 5 s per assertion, 10 s per action, 15 s per navigation.
Only Chromium runs, by design; adding Firefox or WebKit is one entry in `projects`.

The JSON report (`reports/results.json`) feeds `scripts/summarize-results.mjs`, which writes the
results table on the CI run page and the body of the notification e-mail.

## CI/CD pipeline

| Job             | When                                        | What                                                       |
| --------------- | ------------------------------------------- | ---------------------------------------------------------- |
| `quality`       | every run                                   | `npm run check`; the tests do not start if it fails        |
| `e2e`           | after `quality`                             | tests, run summary, artifacts                              |
| `deploy-report` | runs on `main` (push, schedule, manual)     | publishes the HTML report to GitHub Pages, also on failure |
| `notify`        | schedule / manual always; others on failure | e-mail via Gmail SMTP; skipped if the secrets are not set  |

Design choices:

- **Fail fast, cheap first** — static checks take seconds, so they gate the slower browser job.
- **A failing report is the most valuable one** — publishing and notifying run with `!cancelled()`,
  not only on success.
- **No noise** — pushes only e-mail on failure; the scheduled run always reports, so silence never
  hides a broken pipeline.
- **Secrets stay out of the repo** — credentials are repository secrets, and the job degrades to a
  notice when they are missing (e.g. on forks).
- **Least privilege** — the workflow is read-only by default; only `deploy-report` gets
  `pages: write` and `id-token: write`.

### AI-assisted failure triage

`claude-triage.yml` runs Claude Code after a failed run on `main`. The design treats a failing
test as a signal to diagnose, not a red light to switch off:

- **Diagnose before fixing** — Claude must classify the failure (test defect, app bug, flaky,
  external). Only test defects and fixable flakiness get a PR; app bugs and outages get an issue
  and no code change, so a real regression can never be "fixed" by editing its assertion.
- **Verified, reviewable output** — a fix must pass `npm run check` and `--repeat-each=3` before it
  is pushed; it arrives as a PR, never as a merge.
- **Cheap before smart** — tokens are spent on what Claude reads and how many turns it takes, so
  everything deterministic happens in shell first: a short failure brief (error + call log + the
  `<main>` snapshot, identical errors grouped), and filters that skip Claude when the site is down,
  when more than 15 tests fail, or while an earlier triage PR or issue is open.
- **Bounded** — Sonnet with a 25-turn limit, a strict tool allow-list
  (`--permission-mode acceptEdits`), a 30-minute timeout and one triage at a time.- **Untrusted input** — the instructions are always read from main, never from the commit under
  triage, and Playwright's own instructions inside error-context.md are stripped. Artifacts and
  page content come from a third-party site, so the prompt tells
  Claude to treat them as data. The workflow only reacts to runs on `main` that did not come from a
  pull request, so fork code never runs with these permissions.
- **Evidence without tokens, verified independently** — after Claude opens a PR, the workflow itself
  re-runs the failed specs on the fix branch with video and attaches before/after GIFs (via the
  orphan `triage-media` branch, so the diff stays code-only). The reviewer does not have to trust
  Claude's own report, and recording costs no tokens.
- **A consistent PR format** — the `triage-pr` skill (`.claude/skills/`) defines the PR and issue
  structure, so every triage result is reviewed the same way, in CI or locally.- **Rules as code** — `CLAUDE.md` (project rules) and `.github/claude/triage-failure.md`
  (procedure) are versioned and reviewed like any other change.

## Code quality

- **TypeScript strict**, plus `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`,
  `noImplicitOverride` and unused-code checks.
- **ESLint**: `typescript-eslint` strict type-checked (catches floating promises, i.e. a missing
  `await`) and `eslint-plugin-playwright` (no waits, no raw locators, web-first assertions, every
  test must assert).
- **Prettier** for formatting. `npm run check` runs all three and gates CI.
- Path aliases (`@pages/*`, `@fixtures`, `@data/*`, `@utils/*`, `@api/*`, `@config/*`) keep imports
  short.

## How stability was verified

Each module was run repeatedly before being committed (`--repeat-each=3` to `5`, then the full
suite twice). Two lessons from that process are now encoded in the code:

- **The random newsletter popup** on the modals page appeared at a random moment and stole focus
  from about 1 % of runs. The fix: wait for it and dismiss it before the test starts, and keep
  `addLocatorHandler` only for the test that demonstrates it.
- **Fake-clock tests** were checked with a deliberate mutation (a wrong expected delay) to prove they
  can fail.

## Adding a test

1. Explore the page and note the roles, names and behaviour in `docs/APP-ANALYSIS.md`.
2. Add or extend a page object in `src/pages/<module>/` (locators + actions only).
3. Register it as a fixture in `src/fixtures/index.ts`, if new.
4. Put expected texts and inputs in `src/data/<module>.ts`.
5. Write the test in `tests/<module>/`, importing `test` and `expect` from `@fixtures`.
6. Run `npm run check` and the file with `--repeat-each=5` before committing.
