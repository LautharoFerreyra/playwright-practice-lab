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

Each exercise card is a plain `<div class="test-card">` with no role or accessible name, so page
objects scope to a card through its `h2` heading (`BasePage.card()`); every card has its own
`role=status` result.

### `/dialogs/javascript` (native dialogs)

| Trigger          | Dialog                                                                | Result (`role=status`)                                         |
| ---------------- | --------------------------------------------------------------------- | -------------------------------------------------------------- |
| `Alert`          | alert `This is an alert dialog`                                       | `Alert was displayed`                                          |
| `Confirm`        | confirm `Do you want to continue?`                                    | `Confirm accepted` / `Confirm dismissed`                       |
| `Prompt`         | prompt `What is your name?`, default `Guest`                          | `Hello, <name>` / `Prompt dismissed`                           |
| row `Delete`     | confirm `Delete <file>? This cannot be undone.`                       | `<file> deleted` (row removed) / `Kept <file>`                 |
| `Delete account` | confirm `Delete your account?` → prompt `Type DELETE to confirm.`     | `Account deleted` / `Account kept: confirmation did not match` |
| `Start session`  | after ~2 s confirm `Your session is about to expire. Stay signed in?` | `Session extended` / `Signed out: session expired`             |
| Notes typed      | `beforeunload` on close/reload                                        | test id `save-state`: `Unsaved changes` → `All changes saved`  |

- Unhandled dialogs are auto-dismissed by Playwright (confirm → `Confirm dismissed`).
- `dialog.accept()` without text on a prompt submits an **empty string** (`Hello, stranger`), not
  the default; pass `dialog.defaultValue()` to accept the default (`Hello, Guest`).

### `/dialogs/modal`

- `dialog "Rename project"` (native `<dialog>`, `showModal()`): focus lands on `Project name`;
  `Save` → `Project renamed to <name>`; Escape → `Rename cancelled`. While open, the page behind is
  blocked (a trial click fails with "intercepts pointer events"). Test id `project-name`.
- `dialog "Invite teammate"` (custom `role=dialog aria-modal`): focus on `Email`; Tab cycles
  Email → Role → Send invite → Cancel → Close → Email; focus returns to the trigger on close.
  Empty submit → alert `Enter an email address`. Sending: button `Sending…`, both buttons disabled,
  then `Invite sent to <email> as <role>`. Escape / Close → `Invite cancelled (Escape|close button)`.
- `dialog "Edit post"`: unchanged Cancel → `Closed without changes`. Changed Cancel → stacked
  `dialog "Discard changes?"` (`Discard`, `Keep editing`). Discard → `Changes discarded`;
  Save → `Post saved: <title>`. Test id `post-title`.
- Shop: products load async, `Add to cart` → test id `cart-count` (`N items`).
- **`dialog "Join our newsletter"`** (`Subscribe`, `No thanks`): scheduled **once per page load**,
  `800 + Math.random() * 1200` ms after the component mounts (seen 2.6–5.4 s after navigation).
  Not persisted: it comes back on every load. It steals focus when it opens over another modal.

### `/dialogs/windows`

- `Open help article` (`target=_blank`) → new tab `/dialogs/new-tab-content`, heading `Help article`.
- `Open preview window` → popup `/dialogs/new-window-content`, heading `Preview`; its
  `Close window` closes it.
- `Sign in with Acme ID` → popup `/popups/sign-in/` (`Email`, `Password`, `Allow`, `Deny`); opener
  shows `Waiting for Acme ID…` while open. Allow → popup closes, `Signed in as <email>` + `Sign out`;
  Deny → `Access denied`; closing the window → `Sign-in cancelled`; Allow with empty fields is
  blocked by native validation (popup stays open).
- Report links open tabs `/dialogs/report?name=Sales|Traffic|Support` (heading `<Name> report`,
  metrics e.g. `Revenue $12,400`).
- `unread-count` (initially `3`) syncs between tabs of the same context; a new context starts at `3`.

### `/frames/iframe`

- `iframe[title="Embedded Form"]` (srcdoc): `Name`, `Submit` → status `Hello, <name>`.
- `iframe[title="Newsletter signup"]` src `/embeds/newsletter/`: `Email`, `Weekly digest`,
  `Subscribe` → `Subscribed <email> to the weekly digest`.

## Dynamic elements

### `/dynamic/appear-disappear`

- `Show element` → `delayed-element` `Element appeared!` after 3 s; clicking again restarts the
  timer (proven with `page.clock`). `Load slowly` → `slow-element`
  `Finally loaded after 7 seconds` after ~7.8 s (> default 5 s expect timeout).
- `Start loading` → `loading-spinner` (`role=status`) `Loading...` for 3 s → `loading-result`
  `Loading complete!`.
- `Save draft` → `toast` `✓ Draft saved`, removed after ~3.4 s.
- `Remove element` → `disappearing-element` **detached** and the button disabled;
  `Hide element` → `hidden-element` stays attached with the `hidden` attribute.
  `Reset both` restores only these two (not the delayed elements).

### `/dynamic/actionability`

- `Submit order` starts disabled (a click times out with "element is not enabled");
  `Prepare order` → enabled after 2 s → `submit-result` `Order submitted`.
- `Refresh data` → `div.loading-overlay` (`aria-hidden`, "Refreshing...") covers the panel for
  2.5 s, Refresh disabled. A normal click on `Export` waits; a **forced click lands on the overlay
  and does nothing**. Then `export-result` `Report exported`.
- `Show offer` → `Claim offer` slides in over 1.5 s → `offer-result` `Offer claimed`.
- `Accept terms` sits at the bottom of `region "Terms and conditions"` (out of view, `scrollTop`
  0); a click scrolls it into view → `scroll-result` `Terms accepted`.

### `/dynamic/progress-bar`

`progressbar "Upload progress"` (`aria-valuenow` 0→100, 5 % / 200 ms), test ids `progress-value`
(`N%`) and `progress-result`. Running: `Start progress` disabled, `Stop` enabled.
Done → `Completed`; stopped → `Stopped at N%`. Starting again restarts from 0.

## Advanced

### `/forms/file-upload`

- `Choose file` (`#file-upload`) → test id `uploaded-file` `Selected file: <name>`.
- `Profile photo` (`accept=image/png,image/jpeg`, ≤ 1 MB, checked by the page): valid →
  `<name> · <size>` + `img "Preview of <name>"` + `Remove photo`; GIF → alert
  `<name> is not a PNG or JPEG image.`; 2 MB PNG → `<name> is 2.0 MB. The limit is 1 MB.`
  (`setInputFiles` bypasses `accept`, so these exercise the page's own checks.)
- Attachments: hidden `multiple` input behind `Add files` (file chooser) and a `Drop files here`
  zone (accepts a `drop` event with a `DataTransfer`). List `Attachments` with
  `Remove <name>`; test id `attachment-summary` `N files · <size>`. More than 5 → alert
  `You can attach up to 5 files.` and only the first 5 kept.
- `Upload` → `POST /api/upload` (multipart) → 200
  `{ files: [{name,size,type}], totalBytes }` → status `Uploaded N files (X bytes)`.
  **The 2 MB total is enforced only by the server**: 413
  `{"error":"Uploads are limited to 2 MB in total"}` → alert `Upload failed: …`.

### `/forms/file-download`

| Trigger                                                                            | File                 | Content                                           |
| ---------------------------------------------------------------------------------- | -------------------- | ------------------------------------------------- |
| `Export users as CSV`                                                              | `users.csv`          | header `firstName,lastName,role` + 4 active users |
| Format `JSON` + `Include inactive users` → button renamed `Export users as JSON`   | `users.json`         | 6 users (adds Peter Novak, Lena Fischer)          |
| link `Download sample report` (`/downloads/sample-report.txt`)                     | `sample-report.txt`  | `Tests run: 128`, `Passed: 124`, `Failed: 4`      |
| link `Download monthly report` (`/api/reports/monthly`, built by the server, ~2 s) | `report-YYYY-MM.txt` | first line `Monthly report YYYY-MM` (same month)  |

### `/network/api`

| Button                    | Request                                       | Response                                                                  |
| ------------------------- | --------------------------------------------- | ------------------------------------------------------------------------- |
| `GET Users`               | `GET /api/users`                              | 200 `{ users }` → `table "Users returned by the API"` (ID, names, role)   |
| `GET User 1`              | `GET /api/users/1`                            | 200 user                                                                  |
| `GET Missing User`        | `GET /api/users/999`                          | 404 `{"error":"User not found"}`                                          |
| `Create user`             | `POST /api/users` `{firstName,lastName,role}` | 201 user; 400 `firstName must be a non-empty string` / `role is required` |
| `GET Products — 2s Delay` | `GET /api/products?delay=2000`                | buttons disabled + status `Loading...` until it returns                   |
| `HTTP 400/404/500`        | `GET /api/status/:code`                       | `{status, message}`                                                       |
| `Reset API data`          | `POST /api/reset`                             | 204                                                                       |

- The page renders the last response in test ids `api-status` (`HTTP Status: N`) and
  `api-response` (pretty-printed JSON).
- `DELETE /api/users/:id` → 204 (not exposed in the UI; used for test cleanup).
- **"Private to you" means per network client (IP), not per browser**: no cookies, storage or
  headers are involved, and separate browsers on the same machine see the same users. Parallel
  tests therefore share this data: tests never assume a fixed user count and never call
  `/api/reset`; they delete only the users they created.

### `/network/mocking`

- `Load Products` → `GET /api/products` → `table "Products returned by the API"` (ID, Name,
  Price). Error → test id `products-message` `Request failed with status N`; empty list → no table.
- `Search products` + `Search` → `GET /api/products?search=<term>` (case-insensitive) →
  `table "Search results"`; none → `No products found`.
- `Load notifications` → `GET /api/notifications` → `list "Notifications"`. Failure → alert
  `Could not load notifications. <reason>` (`Failed to fetch` for an aborted request,
  `Request failed with status N` for an HTTP error) with a `Retry` button.
