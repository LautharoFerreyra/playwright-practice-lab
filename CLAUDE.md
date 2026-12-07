# Playwright Practice Lab — rules for Claude

End-to-end tests (Playwright + TypeScript strict) against the public site
https://playwright-playground.com. Read `docs/ARCHITECTURE.md` for the design and
`docs/APP-ANALYSIS.md` for the verified behaviour of each page.

## Commands

- `npm run check` — type-check, lint, format check. Must pass before any commit.
- `npx playwright test <file> --retries=0` — run one spec; add `-g "<title>"` for one test.
- `npx playwright test <file> --repeat-each=5 --retries=0` — prove a fix is stable.

## Architecture rules

- Tests import `test` / `expect` from `@fixtures`, never from `@playwright/test`.
- Page objects (`src/pages/`) hold locators and actions only. **Assertions live in tests.**
- Test data and expected messages live in `src/data/`, not inline in tests.
- Locators: `getByRole` with accessible name → `getByLabel` / `getByText` → `getByTestId`.
  No XPath. The only allowed CSS selector is `.test-card` (via `BasePage.card`).
- **No hard-coded waits.** Never `waitForTimeout`, `waitForSelector`, `networkidle`,
  `force: true` or element handles. Use web-first assertions, `expect.poll`, `page.clock`,
  or a listener registered before the action.
- Tests are independent; the users API is shared per network client, so only delete data the
  test created (`usersApi` fixture) and never call `/api/reset`.

## When fixing a failing test

A failing test is a signal first. Decide **why** it fails before changing anything:

- The **test** is wrong (UI copy/structure changed, stale data) → fix the test or page object.
- The **app** is wrong (it no longer does what it should) → do **not** change the test; report it.
- **Flaky** or **external** (site down, network) → find the cause; never paper over it.

Never weaken or delete an assertion, skip a test, raise timeouts or add retries just to make a
test pass. Keep fixes minimal and in the right layer (usually a locator in a page object or a
value in `src/data/`). Update `docs/APP-ANALYSIS.md` when the app's behaviour changed.

## Git

- Never push to `main`, never merge, never force-push. Work on a `claude/` branch and open a PR.
- Commit messages: conventional commits (`fix(tests): …`, `docs: …`).
