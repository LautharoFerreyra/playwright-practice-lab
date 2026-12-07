---
name: triage-pr
description: Write the pull request or issue for a diagnosed Playwright test failure in this repo — the fixed format with summary, diagnosis table, root cause, diff, verification and reviewer checklist. Use when opening a PR that fixes a failing test, or an issue reporting an app bug, flaky test or outage, whether from the CI triage workflow or by hand.
---

# Writing a triage PR or issue

A reviewer should understand the failure, trust the diagnosis and approve in under two minutes.
Be factual and short: every claim must come from evidence (error, snapshot, command output).

## Pull request (classification A or C)

Title: `fix(tests): <what was restored or corrected>` — under 70 characters.

Body — copy this structure, fill every section, delete nothing:

````markdown
## 🧪 Summary

<One or two sentences: which tests failed, why, and what this PR changes.>

|                    |                                             |
| ------------------ | ------------------------------------------- |
| **Failed run**     | <run URL>                                   |
| **Classification** | 🟡 A · Test defect — or — 🟠 C · Flaky test |
| **Tests affected** | <n> — `<spec file>`                         |
| **Files changed**  | <n>                                         |

## 🔍 Diagnosis

|                           | Test expected                     | App actually shows               |
| ------------------------- | --------------------------------- | -------------------------------- |
| <what, e.g. Start button> | `<locator / value the test used>` | `<what the page snapshot shows>` |

**Root cause:** <one paragraph: what changed and where — e.g. the commit or the UI copy — and why
this is a test problem, not an app bug.>

## 🛠️ Change

```diff
<the minimal diff of the relevant lines>
```

<One sentence on why this is the right layer (page object / data file), not the test itself.>

## ✅ Verification

| Check                                  | Result        |
| -------------------------------------- | ------------- |
| `npm run check`                        | ✅ / ❌       |
| `<spec>` `--repeat-each=3 --retries=0` | ✅ <n> passed |

## 👀 Reviewer checklist

- [ ] The diagnosis matches the evidence below
- [ ] No assertion was weakened, removed or skipped
- [ ] No timeouts, retries, `waitForTimeout` or `force` added
- [ ] Locators are role / label / test-id based (no CSS or XPath)

<!-- triage-evidence -->

---

🤖 Opened automatically by Claude failure triage. Review before merging.
````

Rules:

- Keep `<!-- triage-evidence -->` exactly as is: the workflow replaces it with videos and screenshots
  of the failure and of the fixed tests.
- Out-of-scope findings (e.g. another flaky test) go in one line under **Summary** as
  `> ℹ️ Not addressed here: …` — never fix them in the same PR.

## Issue (classification B, C without a safe fix, or D)

Title: `<B: App bug | C: Flaky | D: External>: <symptom>`.

````markdown
## 🐞 Summary

<One or two sentences.>

|                    |                                                           |
| ------------------ | --------------------------------------------------------- |
| **Failed run**     | <run URL>                                                 |
| **Classification** | 🔴 B · App bug — or — 🟠 C · Flaky — or — ⚪ D · External |
| **Tests affected** | <n> — `<spec file>`                                       |

## 🔍 Evidence

|             | Expected                                     | Actual              |
| ----------- | -------------------------------------------- | ------------------- |
| <behaviour> | <what the test and docs/APP-ANALYSIS.md say> | <what the app does> |

## 🔁 Reproduce

```bash
npx playwright test <spec> -g "<title>" --retries=0
```

## ➡️ Suggested next step

<Who should act and what: e.g. "report to the app owners", "re-run after the outage".>

<!-- triage-evidence -->

---

🤖 Opened automatically by Claude failure triage. No code was changed.
````
