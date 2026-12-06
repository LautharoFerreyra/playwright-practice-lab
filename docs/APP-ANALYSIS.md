# Application Analysis — playwright-playground.com

Verified on **2026-12-06** by driving the live site with Playwright (Chromium) and capturing the
accessibility tree before and after interactions. Everything below was observed, not assumed.
If the site changes, re-verify before changing assertions.

## General observations

- Server-rendered pages; every exercise lives under `<main>`. Each page also contains an
  "Exercise" sidebar (`Exercise brief`, `Solution`, `Mark as solved` buttons) and a collapsible
  "Lesson" region — tests must scope locators so they don't collide with that chrome.
- Controls have proper accessible names → `getByRole` / `getByLabel` work almost everywhere.
- Result messages are almost always exposed as `role="status"` or `role="alert"`.
- Some result values also carry `data-testid` (listed per page).
- **Name collisions to watch:** `Password` vs `Confirm password` (use `exact: true`); `Email`
  appears in several forms on `/forms/validation` (scope to the form by its accessible name).

## Authentication

### `/auth/sign-in` — real session

| Element             | Locator                                                                                       |
| ------------------- | --------------------------------------------------------------------------------------------- |
| Username / Password | `getByLabel('Username')`, `getByLabel('Password')`                                            |
| Remember me         | `getByLabel('Remember me')` (checkbox)                                                        |
| Submit              | `getByRole('button', { name: 'Sign in' })` — becomes `Signing in...` (disabled) while pending |
| Error               | `getByRole('alert')` → `Invalid username or password`                                         |
| Signed-in status    | `getByRole('status')` → `Signed in as TedBuckland`                                            |
| Account view        | heading `My Account`; terms `Username`, `Signed in at`, `Session stored in`                   |
| Logout              | `getByRole('button', { name: 'Sign out' })` → sign-in form returns                            |

- Credentials: `TedBuckland` / `Alligator3`.
- With "Remember me": session in **localStorage** key `qa-playground-session`
  (test id `session-storage` → `localStorage (remembered across tabs and restarts)`). No cookies.
  New tabs in the same context are signed in.
- Without it: **sessionStorage** (`sessionStorage (this tab only)`) → new tabs show the sign-in
  form, and `storageState()` does not capture it.
- Session survives reload (both modes).
- No client-side validation (`novalidate`, no `required`): empty or unknown credentials are
  rejected by the server after ~1 s with the same `Invalid username or password`.

### `/forms/login` — validation only, no session

- `<form novalidate>`; inputs `#username`, `#password` (`required`, `aria-required`).
- Empty submit → empty inputs get `aria-invalid="true"`, alerts `Username is required.` /
  `Password is required.`
- Result box `data-testid="login-result"`: failure `role=alert` `Invalid username or password`;
  success `role=status` `Login successful`.
- Countdown `data-testid="attempts-left"`: `2 attempts left` → `1 attempt left`.
- Third failure → `Too many failed attempts. Try again in 30 seconds.`; countdown removed;
  Username, Password and Login disabled. Unlocks after 30 s (works with `page.clock.fastForward`).
- `Show password` toggles `aria-pressed`; password input `type` switches `password` ↔ `text`.

## Forms

### `/basic/inputs`

Labels: `Username`, `Email`, `Password`, `Number` (spinbutton), `Date`, `Range (Value: N)` (slider).
Echo `getByTestId('username-result')` → `You entered: <value>`. Summary test ids:
`result-email`, `result-password` (masked `••••••••`), `result-number`, `result-date`,
`result-range`; badge `range-badge`. Empty value shows `N/A`.

### `/basic/dropdown`

- Native `<select>` `Select a country` — values equal labels; placeholder option has `value=""`.
- Native multi-select `listbox "Languages you speak"` (English, Polish, German, Spanish).
- Custom dropdown: `button "Shirt size …"` opens `listbox "Shirt size"` with options
  Small / Medium / Large. Button name becomes `Shirt size Large`.
- Results: `Selected country: …`, test ids `languages-result` (`English, Spanish`), `size-result`.

### `/basic/checkboxes`

`Subscribe to newsletter`, `Accept terms and conditions`; state card `Newsletter: checked|unchecked`,
`Terms: checked|unchecked`.

### `/basic/radio-buttons`

Radios Chrome, Firefox, Safari, Internet Explorer (**disabled**). Result `Selected browser: <name>`.

### `/forms/validation`

Three forms, each with an accessible name:

- `form "Registration Form"` — `Email`, `Age`, `Create account`.
  Empty → `Email address is required.`, `Age is required.`; malformed email →
  `Please enter a valid email address.`; age outside **18–100 inclusive** →
  `You must be between 18 and 100 years old.` Invalid fields get `aria-invalid="true"` and a
  red border `rgb(198, 40, 40)`.
  Valid → `POST /api/register` `{email, age}` → 201 and `data-testid="validation-result"`
  (`role=status`, outside the form) `Form submitted successfully`.
  `taken@example.com` → 409 `{"error":"An account with this email already exists"}` →
  alert `An account with this email already exists.`
- `form "Sign-up with live checks"` — username checked on blur via
  `GET /api/usernames/:name` → `{"username","available"}`. Hint (via `aria-describedby`)
  `admin is already taken.` / `<name> is available.` Password rule listitems
  `○ Not met: …` → `✓ Met: …` as you type. Password mismatch shows no message; `Sign up` just
  stays disabled. Success → `Welcome, <username>!`.
- `form "Browser validation"` — native constraint validation: `Team name` (required,
  minlength 3), `Team size` (required, number 2–50), `Website (optional)` (type url).
  Valid → status `Team <name> created`.

## Browser interactions

### `/dialogs/javascript` (native dialogs)

| Trigger          | Dialog                                                                | Result (`role=status`)                                  |
| ---------------- | --------------------------------------------------------------------- | ------------------------------------------------------- |
| `Alert`          | alert `This is an alert dialog`                                       | —                                                       |
| `Confirm`        | confirm `Do you want to continue?`                                    | —                                                       |
| `Prompt`         | prompt `What is your name?` default `Guest`                           | `Hello, <name>`                                         |
| row `Delete`     | confirm `Delete <file>? This cannot be undone.`                       | `<file> deleted`                                        |
| `Delete account` | confirm `Delete your account?` → prompt `Type DELETE to confirm.`     | `Account kept: confirmation did not match` (wrong text) |
| `Start session`  | after ~2 s confirm `Your session is about to expire. Stay signed in?` | `Session extended`                                      |
| Notes + unsaved  | `beforeunload`                                                        | test id `save-state`                                    |

### `/dialogs/modal`

- `dialog "Rename project"` (native `<dialog>`): `Project name`, `Save`, `Cancel`. Escape →
  status `Rename cancelled`. Test id `project-name`.
- `dialog "Invite teammate"` (custom `role=dialog aria-modal`): `Email`, `Role`
  (Viewer/Editor/Admin), `Send invite`, `Cancel`, `Close`. Escape → `Invite cancelled (Escape)`.
- `dialog "Edit post"`: `Title`, `Save`, `Cancel`, `Close` (nested-modal flow). Test id `post-title`.
- Shop: products load async; **random `dialog "Join our newsletter"`** (`Subscribe`, `No thanks`)
  can appear at any time → handle with `page.addLocatorHandler`. Test id `cart-count`.

### `/dialogs/windows`

- `Open help article` → new tab, heading `Help article`.
- `Open preview window` → popup `/dialogs/new-window-content`, heading `Preview`, `Close window`.
- `Sign in with Acme ID` → popup `/popups/sign-in/` (`Email`, `Password`, `Allow`, `Deny`).
  Closing it → status `Sign-in cancelled`.
- Three report links open tabs; `unread-count` test id syncs across tabs (`Mark all as read`).

### `/frames/iframe`

- `iframe[title="Embedded Form"]` (srcdoc): `Name` textbox, `Submit`.
- `iframe[title="Newsletter signup"]` src `/embeds/newsletter/`: `Email`, `Weekly digest`, `Subscribe`.

## Dynamic elements

### `/dynamic/appear-disappear`

- `Show element` → `delayed-element` `Element appeared!` after 3 s; `Load slowly` → 7 s
  (> default 5 s expect timeout).
- `Start loading` → `loading-spinner` status `Loading...` 3 s → `loading-result` `Loading complete!`.
- `Save draft` → `toast` status `✓ Draft saved`, gone after 3 s.
- `Remove element` → `disappearing-element` **detached**; `Hide element` → `hidden-element`
  stays attached with `hidden` attribute.

### `/dynamic/actionability`

- `Prepare order` → `Submit order` enabled after 2 s → `submit-result` `Order submitted`.
- `Refresh data` → overlay 2.5 s (Refresh disabled) → `Export` → `export-result` `Report exported`.
- `Show offer` → `Claim offer` slides in over 1.5 s.
- `Accept terms` inside `region "Terms and conditions"` (scroll) → `scroll-result` `Terms accepted`.

### `/dynamic/progress-bar`

`progressbar "Upload progress"` (`aria-valuenow` 0→100, 5 % / 200 ms), `progress-value` text,
`Start progress`, `Stop` (disabled until started). Done → status `Completed`.

## Advanced

### `/forms/file-upload`

- `#file-upload` (label `Choose file`) → `Selected file: <name>`.
- `#profile-photo` (`accept=image/png,image/jpeg`, ≤ 1 MB): GIF → alert
  `<name> is not a PNG or JPEG image.`; 2 MB PNG → `<name> is 2.0 MB. The limit is 1 MB.`
- Attachments: hidden multi input; `Add files` opens a file chooser; list `Attachments` with
  `<name> <size>` + `Remove <name>`, summary `N files · X B`, then `Upload` (server call — Phase 6).

### `/forms/file-download`

| Trigger                                                           | File                 | Content                                    |
| ----------------------------------------------------------------- | -------------------- | ------------------------------------------ |
| `Export users as CSV`                                             | `users.csv`          | header `firstName,lastName,role` + 4 users |
| Format `JSON` + `Include inactive users` → `Export users as JSON` | `users.json`         | 6 users                                    |
| link `Download sample report`                                     | `sample-report.txt`  | `Tests run: 128 / Passed: 124 / Failed: 4` |
| link `Download monthly report` (`/api/reports/monthly`)           | `report-YYYY-MM.txt` | monthly totals                             |

### `/network/api`

| Button                    | Request                                       | Response                                                         |
| ------------------------- | --------------------------------------------- | ---------------------------------------------------------------- |
| `GET Users`               | `GET /api/users`                              | 200 `{ users: [3 users] }` → `table "Users returned by the API"` |
| `GET User 1`              | `GET /api/users/1`                            | 200 user                                                         |
| `GET Missing User`        | `GET /api/users/999`                          | 404 `{"error":"User not found"}`                                 |
| `Create user`             | `POST /api/users` `{firstName,lastName,role}` | 201 / 400 `firstName must be a non-empty string`                 |
| `GET Products — 2s Delay` | `GET /api/products?delay=2000`                | all buttons disabled + status `Loading...`                       |
| `HTTP 400/404/500`        | `GET /api/status/:code`                       | `{status, message}`                                              |
| `Reset API data`          | `POST /api/reset`                             | 204                                                              |

API data is private per visitor (identification mechanism to confirm in Phase 6 — no cookies seen).

### `/network/mocking`

- `Load Products` → `GET /api/products` → `table "Products returned by the API"` (ID, Name, Price; 5 rows).
- `Search products` + `Search` → `GET /api/products?search=<term>` → `table "Search results"`.
- `Load notifications` → `GET /api/notifications` → `list "Notifications"`; on failure an error
  with a retry button (Phase 6).
