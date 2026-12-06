/**
 * Turns Playwright's JSON report into a short run summary:
 *
 *   reports/summary.md   → shown on the GitHub Actions run page ($GITHUB_STEP_SUMMARY)
 *   reports/email.html   → body of the notification e-mail
 *   reports/status.json  → { status, subject } for later workflow steps
 *
 * Usage: node scripts/summarize-results.mjs [path/to/results.json]
 * Works locally too (prints the Markdown summary).
 */
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import process from 'node:process';

const resultsPath = process.argv[2] ?? 'reports/results.json';
const outDir = dirname(resultsPath);
const env = process.env;

const runUrl = env.GITHUB_RUN_ID
  ? `${env.GITHUB_SERVER_URL}/${env.GITHUB_REPOSITORY}/actions/runs/${env.GITHUB_RUN_ID}`
  : '';
const reportUrl = env.REPORT_URL ?? '';
const context = env.GITHUB_REF_NAME ? `${env.GITHUB_REF_NAME} · ${env.GITHUB_EVENT_NAME}` : 'local run';

// ── Collect results ─────────────────────────────────────────────────────────────

const esc = (text) =>
  String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// Terminal colour codes start with the ESC control character, so matching it is the point here.
// eslint-disable-next-line no-control-regex
const stripAnsi = (text) => text.replace(/\u001b\[[0-9;]*m/g, '');
const firstLine = (text) => stripAnsi(text).trim().split('\n')[0] ?? '';

/** Walks the nested suites and yields every test with its full title. */
function* walk(suite, titles = []) {
  // The top-level suite of each file is titled with the file name; skip it in the title path.
  const path = suite.title && !suite.title.endsWith('.ts') ? [...titles, suite.title] : titles;
  for (const spec of suite.specs ?? []) {
    for (const test of spec.tests ?? []) {
      yield { title: [...path, spec.title].join(' › '), file: spec.file, line: spec.line, test };
    }
  }
  for (const child of suite.suites ?? []) yield* walk(child, path);
}

const counts = { passed: 0, failed: 0, flaky: 0, skipped: 0 };
const failures = [];
const flaky = [];
let duration = 0;
let reportMissing = false;

if (existsSync(resultsPath)) {
  const report = JSON.parse(readFileSync(resultsPath, 'utf8'));
  duration = report.stats?.duration ?? 0;
  for (const suite of report.suites ?? []) {
    for (const entry of walk(suite)) {
      const { status, projectName, results = [] } = entry.test;
      const isSetup = projectName === 'setup';
      if (status === 'unexpected') {
        const error = results.findLast((r) => r.error)?.error?.message ?? '';
        failures.push({ ...entry, error: firstLine(error) });
        if (!isSetup) counts.failed++;
      } else if (status === 'flaky') {
        flaky.push(entry);
        if (!isSetup) counts.flaky++;
      } else if (status === 'skipped') {
        if (!isSetup) counts.skipped++;
      } else if (!isSetup) {
        counts.passed++;
      }
    }
  }
} else {
  reportMissing = true;
}

const total = counts.passed + counts.failed + counts.flaky + counts.skipped;
const status = reportMissing || failures.length > 0 ? 'failed' : 'passed';
const minutes = `${Math.floor(duration / 60_000)}m ${Math.round((duration % 60_000) / 1000)}s`;
const subject = reportMissing
  ? `❌ Playwright Tests: no results (the run broke before the tests) — ${context}`
  : status === 'passed'
    ? `✅ Playwright Tests: ${counts.passed}/${total} passed${counts.flaky ? `, ${counts.flaky} flaky` : ''} — ${context}`
    : `❌ Playwright Tests: ${failures.length} failed of ${total} — ${context}`;

// ── Markdown (run page) ─────────────────────────────────────────────────────────

const md = [];
md.push(`## ${status === 'passed' ? '✅' : '❌'} Playwright test results`, '');
if (reportMissing) {
  md.push(`No results file at \`${resultsPath}\`: the job failed before or while starting the tests.`);
} else {
  md.push('| Total | ✅ Passed | ❌ Failed | ⚠️ Flaky | ⏭️ Skipped | ⏱️ Duration |');
  md.push('| ---: | ---: | ---: | ---: | ---: | ---: |');
  md.push(
    `| ${total} | ${counts.passed} | ${counts.failed} | ${counts.flaky} | ${counts.skipped} | ${minutes} |`,
  );
  if (failures.length) {
    md.push('', '### Failed tests', '');
    for (const f of failures) md.push(`- **${esc(f.title)}** — \`${f.file}:${f.line}\`  \n  ${esc(f.error)}`);
  }
  if (flaky.length) {
    md.push('', '### Flaky tests (passed on retry)', '');
    for (const f of flaky) md.push(`- ${esc(f.title)} — \`${f.file}:${f.line}\``);
  }
}
if (reportUrl) md.push('', `📊 [Open the HTML report](${reportUrl})`);
const markdown = md.join('\n') + '\n';

// ── HTML (e-mail) ───────────────────────────────────────────────────────────────

const color = status === 'passed' ? '#1a7f37' : '#cf222e';
const cell = 'padding:8px 14px;border:1px solid #d0d7de;text-align:center;';
const list = (items, render) =>
  items.length
    ? `<ul style="padding-left:18px;">${items.map((i) => `<li>${render(i)}</li>`).join('')}</ul>`
    : '';

const html = `<!DOCTYPE html>
<html><body style="font-family:Segoe UI,Arial,sans-serif;color:#1f2328;max-width:680px;">
<h2 style="color:${color};margin-bottom:4px;">${status === 'passed' ? '✅ All tests passed' : '❌ Some tests failed'}</h2>
<p style="margin-top:0;color:#59636e;">Playwright Practice Lab · ${esc(context)}</p>
${
  reportMissing
    ? '<p>No results were produced: the job failed before or while starting the tests.</p>'
    : `<table style="border-collapse:collapse;">
  <tr>${['Total', 'Passed', 'Failed', 'Flaky', 'Skipped', 'Duration'].map((h) => `<th style="${cell}background:#f6f8fa;">${h}</th>`).join('')}</tr>
  <tr>${[total, counts.passed, counts.failed, counts.flaky, counts.skipped, minutes].map((v) => `<td style="${cell}">${v}</td>`).join('')}</tr>
</table>`
}
${failures.length ? `<h3>Failed tests</h3>${list(failures, (f) => `<b>${esc(f.title)}</b><br><code>${esc(`${f.file}:${f.line}`)}</code><br><span style="color:#59636e;">${esc(f.error)}</span>`)}` : ''}
${flaky.length ? `<h3>Flaky tests (passed on retry)</h3>${list(flaky, (f) => esc(f.title))}` : ''}
<p>
${reportUrl ? `<a href="${esc(reportUrl)}">📊 HTML report</a> &nbsp;·&nbsp; ` : ''}${runUrl ? `<a href="${esc(runUrl)}">⚙️ Workflow run</a>` : ''}
</p>
</body></html>
`;

// ── Write outputs ───────────────────────────────────────────────────────────────

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'summary.md'), markdown);
writeFileSync(join(outDir, 'email.html'), html);
writeFileSync(join(outDir, 'status.json'), JSON.stringify({ status, subject }, null, 2));

if (env.GITHUB_STEP_SUMMARY) appendFileSync(env.GITHUB_STEP_SUMMARY, markdown);
else process.stdout.write(markdown);
if (env.GITHUB_OUTPUT) appendFileSync(env.GITHUB_OUTPUT, `status=${status}\nsubject=${subject}\n`);
