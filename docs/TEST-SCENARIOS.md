# Test scenarios

All **152** tests, by module, with the page they cover and the technique each one demonstrates.
Titles match the HTML report. Rows marked ×N are data-driven: one test per case.

| Module                                        | Tests |
| --------------------------------------------- | ----: |
| [Authentication](#authentication)             |    15 |
| [Forms](#forms)                               |    45 |
| [Browser interactions](#browser-interactions) |    42 |
| [Dynamic elements](#dynamic-elements)         |    16 |
| [Advanced](#advanced)                         |    32 |
| [Smoke](#smoke)                               |     2 |

Before the tests run, the `setup` project signs in once and saves the session
(`tests/setup/auth.setup.ts`).

---

## Authentication

### Sign in & sessions — `/auth/sign-in` · `tests/auth/sign-in.spec.ts` (8)

| Scenario                                                                                                               | Technique                                      |
| ---------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| Valid credentials sign the user in and show the account view                                                           | Role-based locators, status message            |
| Signing in with a wrong password / unknown username / empty credentials is rejected and the user stays signed out (×3) | Data-driven negative cases                     |
| The session survives a page reload                                                                                     | `page.reload()`                                |
| With "Remember me" the session is stored in `localStorage` and shared with new tabs                                    | Storage check, second page in the same context |
| Without "Remember me" the session is stored in `sessionStorage` and stays in this tab                                  | Same, negative case                            |
| Signing out returns to the sign-in form and clears the stored session                                                  | Starts signed in from the saved `storageState` |

### Login form validation — `/forms/login` · `tests/auth/login-form.spec.ts` (7)

| Scenario                                                                                 | Technique                                   |
| ---------------------------------------------------------------------------------------- | ------------------------------------------- |
| Submitting with both fields / username / password empty shows required-field errors (×3) | Data-driven                                 |
| A wrong password shows an error and the remaining attempts                               | Value-dependent messages from data          |
| Valid credentials show a success message                                                 |                                             |
| "Show password" toggles password visibility                                              | `type` attribute, `aria-pressed`            |
| Locks the form after 3 failed attempts and unlocks after the lockout period              | `page.clock` fast-forwards 30 s, no waiting |

## Forms

### Text inputs — `/basic/inputs` · `tests/forms/inputs.spec.ts` (6)

| Scenario                                                         | Technique                 |
| ---------------------------------------------------------------- | ------------------------- |
| The summary starts empty with the default range value            | Initial state             |
| Typing a username echoes it back                                 | Live update               |
| Email, number and date values are reflected in the summary       | Several input types       |
| The password is masked in the summary, never shown in plain text | Security-minded assertion |
| Moving the range slider updates its label, badge and summary     | `fill()` on a range input |
| Clearing a field restores the empty summary value                | `clear()`                 |

### Dropdowns — `/basic/dropdown` · `tests/forms/dropdown.spec.ts` (8)

| Scenario                                                        | Technique                            |
| --------------------------------------------------------------- | ------------------------------------ |
| Starts on the placeholder and lists every country               | `toHaveValue`, option list           |
| Selects an option by its visible label                          | `selectOption({ label })`            |
| Selects an option by its value                                  | `selectOption({ value })`            |
| Selects several options at once                                 | Multi-select, `toHaveValues`         |
| A new selection replaces the previous one                       | Multi-select replacement             |
| Opens a list with every size and picks one by clicking          | Custom dropdown (button + `listbox`) |
| `selectOption()` cannot drive it because it is not a `<select>` | Documents a common mistake           |
| The page object picks a size the way a user does                | Page object action                   |

### Checkboxes — `/basic/checkboxes` · `tests/forms/checkboxes.spec.ts` (6)

| Scenario                                                              | Technique                   |
| --------------------------------------------------------------------- | --------------------------- |
| Both checkboxes start unchecked                                       | Initial state               |
| Checking both updates the checkboxes and the state card               | UI and summary in agreement |
| `check()` is idempotent while `click()` toggles                       | API semantics               |
| Unchecking one checkbox leaves the other unchanged                    | Independence                |
| `setChecked(true)` / `setChecked(false)` sets the state directly (×2) | Data-driven                 |

### Radio buttons — `/basic/radio-buttons` · `tests/forms/radio-buttons.spec.ts` (7)

| Scenario                                                         | Technique                |
| ---------------------------------------------------------------- | ------------------------ |
| No browser is selected initially                                 | Initial state            |
| Selecting Chrome / Firefox / Safari checks only that option (×3) | Data-driven, exclusivity |
| Selecting another option moves the selection                     |                          |
| Internet Explorer is disabled and the others are enabled         | `toBeDisabled`           |
| A radio cannot be unchecked directly                             | `uncheck()` throws       |

### Validation — `/forms/validation` · `tests/forms/validation.spec.ts` (18)

| Scenario                                                                     | Technique                             |
| ---------------------------------------------------------------------------- | ------------------------------------- |
| Submitting empty shows a required error for every field                      | `aria-invalid`, error per field       |
| Boundary age 18 / 100 is accepted (×2)                                       | Boundary value analysis               |
| Out-of-range age 17 / 101 is rejected (×2)                                   | Boundary value analysis               |
| A malformed email is rejected                                                |                                       |
| An already registered email is rejected by the server                        | Server-side validation                |
| Field errors clear after a valid resubmission                                | Unique email per run                  |
| Password rules turn to "met" as the password is typed                        | Live validation, progressive input    |
| A taken username is reported when leaving the field                          | Async check on blur                   |
| A free username is reported as available                                     | Unique username                       |
| A mocked availability check makes any username available                     | `page.route` on the check endpoint    |
| Sign-up is enabled only when the passwords match                             | Enabled state                         |
| An empty submit is blocked by the required fields only                       | Native validation via `ValidityState` |
| "QA" → `tooShort`, "1" → `rangeUnderflow`, "not a url" → `typeMismatch` (×3) | Locale-independent validity flags     |
| Valid values create the team                                                 | Happy path                            |

## Browser interactions

### JavaScript dialogs — `/dialogs/javascript` · `tests/browser/js-dialogs.spec.ts` (17)

| Scenario                                                                             | Technique                                 |
| ------------------------------------------------------------------------------------ | ----------------------------------------- |
| An alert is shown with its message and acknowledged                                  | `answerDialogs` helper records the dialog |
| A confirm answered with "accept" / "dismiss" (×2)                                    | Data-driven                               |
| An unhandled confirm is dismissed automatically by Playwright                        | Default behaviour                         |
| A prompt accepted with a typed name / its default value / no text, or dismissed (×4) | `accept(text)`, `defaultValue()`          |
| Accepting the confirm deletes only that file; dismissing it keeps the file           | Destructive action guarded by a confirm   |
| Confirming and typing the confirmation word deletes the account                      | Two dialogs in sequence                   |
| A wrong confirmation word keeps the account                                          | Negative sequence                         |
| Answering the delayed session warning with "accept" / "dismiss" (×2)                 | Listener registered before it appears     |
| Staying on the page keeps the unsaved notes                                          | `beforeunload` dismissed                  |
| Confirming the warning leaves the page                                               | `beforeunload` accepted                   |
| After saving, the page closes without a warning                                      | No dialog expected                        |

### Modals — `/dialogs/modal` · `tests/browser/modals.spec.ts` (13)

| Scenario                                                                     | Technique                                  |
| ---------------------------------------------------------------------------- | ------------------------------------------ |
| Native `<dialog>` opens with focus on the input; Escape cancels              | `toBeFocused`, keyboard                    |
| Saving renames the project                                                   |                                            |
| Blocks interaction with the page behind it                                   | Modal semantics                            |
| Submitting without an email shows an error and keeps the modal open          | Custom modal validation                    |
| Both buttons are disabled while the invite is sent, then the modal closes    | Transient state                            |
| Keyboard focus is trapped inside and returns to the trigger on close         | Accessibility: focus trap, Tab / Shift+Tab |
| Escape closes the modal                                                      |                                            |
| Cancelling without changes closes right away                                 | Modal over a modal                         |
| Cancelling with changes asks first; "Keep editing" returns to the edit       | Stacked dialogs                            |
| "Discard" closes both modals and keeps the original title                    | Stacked dialogs                            |
| Saving updates the post                                                      |                                            |
| A locator handler dismisses the popup whenever it interrupts adding products | `page.addLocatorHandler`                   |
| The random popup shows up on its own and can be dismissed                    | Randomly timed element                     |

### Tabs & windows — `/dialogs/windows` · `tests/browser/windows.spec.ts` (9)

| Scenario                                                            | Technique                                |
| ------------------------------------------------------------------- | ---------------------------------------- |
| The help article opens in a new tab and the original page stays put | `waitForEvent('popup')` before the click |
| The preview window closes itself with its own button                | `waitForEvent('close')`                  |
| Allowing access closes the popup and signs the user in              | OAuth-like popup flow                    |
| Denying access closes the popup and reports it                      |                                          |
| Closing the popup window cancels the sign-in                        | `popup.close()`                          |
| The popup stays open when "Allow" is clicked without credentials    | Negative case                            |
| Each report opens in its own tab with its own content               | Several popups                           |
| Tabs of the same browser context stay in sync                       | Shared storage                           |
| A separate browser context does not share that state                | `browser.newContext()` isolation         |

### Iframes — `/frames/iframe` · `tests/browser/iframes.spec.ts` (3)

| Scenario                                                                        | Technique            |
| ------------------------------------------------------------------------------- | -------------------- |
| A form inside an inline (`srcdoc`) iframe can be filled and submitted           | `contentFrame()`     |
| Iframe content is not reachable from the parent page without entering the frame | Frame boundary       |
| A widget iframe loaded by URL can be used like a page                           | Cross-document frame |

## Dynamic elements

### Appear & disappear — `/dynamic/appear-disappear` · `tests/dynamic/appear-disappear.spec.ts` (7)

| Scenario                                                                     | Technique                          |
| ---------------------------------------------------------------------------- | ---------------------------------- |
| A delayed element is awaited by the assertion itself, without a sleep        | Auto-retrying assertion            |
| An element slower than the default timeout gets an explicit, bounded timeout | Timeout derived from `TIMINGS`     |
| A spinner is shown while loading and replaced by the result                  | Visible → hidden                   |
| A toast appears and goes away by itself                                      | Transient element                  |
| A removed element leaves the DOM, a hidden one stays in it                   | `toHaveCount(0)` vs `toBeHidden()` |
| "Reset both" brings back the removed and the hidden element                  |                                    |
| Clicking again restarts the delay                                            | `page.clock` (`pauseAt`, `runFor`) |

### Actionability — `/dynamic/actionability` · `tests/dynamic/actionability.spec.ts` (6)

| Scenario                                                                     | Technique                             |
| ---------------------------------------------------------------------------- | ------------------------------------- |
| A disabled button cannot be clicked: the action times out                    | Enabled check, short explicit timeout |
| Click waits for the button to become enabled                                 | Enabled check                         |
| Click waits until a loading overlay stops covering the button                | Receives-events check                 |
| A forced click skips the checks and lands on the overlay, so nothing happens | Why `force: true` is dangerous        |
| Click waits for a sliding button to stop moving                              | Stable check                          |
| Click scrolls a button inside a scrollable box into view                     | Scroll into view                      |

### Progress bar — `/dynamic/progress-bar` · `tests/dynamic/progress-bar.spec.ts` (3)

| Scenario                                  | Technique                           |
| ----------------------------------------- | ----------------------------------- |
| Starts at 0 % with only "Start" available | `aria-valuenow`                     |
| Runs to 100 % and reports completion      | Explicit timeout for a long process |
| Can be stopped once it reaches 70 %       | `expect.poll` on a numeric value    |

## Advanced

### File upload — `/forms/file-upload` · `tests/advanced/file-upload.spec.ts` (9)

| Scenario                                                                        | Technique                              |
| ------------------------------------------------------------------------------- | -------------------------------------- |
| A file set on a plain input is shown as selected                                | `setInputFiles` with an in-memory file |
| A valid PNG is accepted, previewed and can be removed                           | File with a real PNG signature         |
| A GIF (wrong type) / a 2 MB PNG (over 1 MB) is rejected with a clear error (×2) | Client-side rules, exact file sizes    |
| Files picked in the file chooser are listed and can be removed                  | `filechooser` event                    |
| A file dropped on the drop zone is added                                        | `drop` event with a `DataTransfer`     |
| Only 5 files are kept when more are picked                                      | Limit                                  |
| Uploading sends the files to the server and reports what it received            | Multipart request + JSON response + UI |
| The 2 MB total limit is enforced by the server, not the page                    | HTTP 413                               |

### File download — `/forms/file-download` · `tests/advanced/file-download.spec.ts` (5)

| Scenario                                                           | Technique                                 |
| ------------------------------------------------------------------ | ----------------------------------------- |
| Exports active users as CSV with the expected header and rows      | `download` event, CSV parsed              |
| Exports all users, inactive included, as JSON                      | Content compared in full                  |
| The static sample report has consistent totals                     | Report parsed, totals add up              |
| The server-built monthly report is named after the month it covers | Name and content agree, clock-independent |
| A download can be saved to a chosen location                       | `saveAs()`                                |

### Network interception (real API) — `/network/api` · `tests/advanced/network-interception.spec.ts` (9)

| Scenario                                                                        | Technique                              |
| ------------------------------------------------------------------------------- | -------------------------------------- |
| The users table shows exactly what `GET /api/users` returned                    | `waitForResponse`, UI vs real response |
| A missing user returns 404 and the page shows that response                     | Status + body                          |
| Creating a user sends the form as JSON with the default role                    | `postDataJSON()`, cleanup via fixture  |
| Creating a user with empty names is rejected with 400                           | API error                              |
| A user created through the API appears in the UI                                | Arrange via API, assert via UI         |
| A slow request shows a loading state and disables the buttons until it finishes | URL predicate for a query string       |
| HTTP 400 / 404 / 500 is surfaced with its status code (×3)                      | Data-driven                            |

### API mocking — `/network/mocking` · `tests/advanced/api-mocking.spec.ts` (9)

| Scenario                                                                     | Technique                                 |
| ---------------------------------------------------------------------------- | ----------------------------------------- |
| Mocked products replace the real ones                                        | `route.fulfill({ json })`                 |
| A mocked server error is shown to the user                                   | `fulfill` with status 500                 |
| Search sends the term as a query string and renders the mocked result        | URL predicate, request inspection         |
| An empty search result shows "No products found"                             | Empty payload                             |
| A failed request shows an error, and Retry recovers once the network is back | `route.abort()` with `times: 1`           |
| A mocked 500 also shows the error with the status code                       |                                           |
| Mocked notifications are rendered as a list                                  |                                           |
| The real response can be modified before the page sees it                    | `route.fetch()` + `fulfill({ response })` |
| The outgoing request can be rewritten before it reaches the server           | `route.continue({ url })`                 |

## Smoke

`tests/smoke.spec.ts` (2)

| Scenario                                                                     | Technique      |
| ---------------------------------------------------------------------------- | -------------- |
| Practice application home page is reachable                                  | Title check    |
| With the saved session, restores the signed-in user without logging in again | `storageState` |
