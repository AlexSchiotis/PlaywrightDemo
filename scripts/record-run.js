// Runs the full suite, then writes docs/last-run.md from the JSON results.
// Usage: npm run test:record
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

const resultsFile = 'test-results/results.json';
const outputFile = 'docs/last-run.md';
const repo = 'https://github.com/AlexSchiotis/qa-automation-playwright';

const git = (args) => spawnSync('git', args, { encoding: 'utf8' }).stdout.trim();
const commit = git(['rev-parse', 'HEAD']);
const dirty = git(['status', '--porcelain']) !== '';

const run = spawnSync('npx', ['playwright', 'test', ...process.argv.slice(2)], { stdio: 'inherit', shell: true });
if (!fs.existsSync(resultsFile)) {
  console.error(`No ${resultsFile}: the run did not finish.`);
  process.exit(run.status ?? 1);
}
const report = JSON.parse(fs.readFileSync(resultsFile, 'utf8'));

const tests = [];
const walk = (suite) => {
  suite.suites?.forEach(walk);
  for (const spec of suite.specs ?? []) {
    for (const t of spec.tests) {
      tests.push({
        file: spec.file.replace(/\\/g, '/'),
        title: spec.title,
        browser: t.projectName,
        outcome: t.status,
        knownDefect: t.expectedStatus === 'failed',
        annotations: t.annotations,
      });
    }
  }
};
report.suites.forEach(walk);

const browsers = ['chromium', 'firefox', 'webkit'];
const inBrowsers = tests.filter((t) => browsers.includes(t.browser));
const count = (list, outcome) => list.filter((t) => t.outcome === outcome).length;
const passedCount = (list) => list.filter((t) => t.outcome === 'expected' && !t.knownDefect).length;
const defectCount = (list) => list.filter((t) => t.outcome === 'expected' && t.knownDefect).length;
const problems = inBrowsers.filter((t) => t.outcome === 'unexpected' || t.outcome === 'flaky');
const green = count(inBrowsers, 'unexpected') === 0;

const { stats } = report;
const minutes = (stats.duration / 60_000).toFixed(1);
const lines = [];
const scope = process.argv.slice(2).join(' ');
lines.push(scope ? '# Last run (partial)' : '# Last full run', '');
lines.push('Written by `npm run test:record` from the run\'s own results. Do not edit by hand.', '');
lines.push(`| | |`, `| --- | --- |`);
lines.push(`| Result | **${green ? 'Passed' : 'Failed'}** |`);
lines.push(`| Date | ${new Date(stats.startTime).toISOString().replace('T', ' ').slice(0, 16)} UTC |`);
lines.push(`| Commit | [\`${commit.slice(0, 7)}\`](${repo}/commit/${commit})${dirty ? ' (with uncommitted changes)' : ''} |`);
lines.push(`| Scope | ${scope ? `Only: \`${scope}\`` : 'Full suite'} |`);
lines.push(`| Duration | ${minutes} minutes |`);
lines.push(`| Tests | ${inBrowsers.length / browsers.length} tests × ${browsers.length} browsers = ${inBrowsers.length}, plus the login setup |`);
lines.push('');
lines.push('| Browser | Passed | Failed as expected (known defects) | Flaky | Failed | Skipped |');
lines.push('| --- | --- | --- | --- | --- | --- |');
for (const b of [...browsers, 'total']) {
  const list = b === 'total' ? inBrowsers : inBrowsers.filter((t) => t.browser === b);
  const cells = [passedCount(list), defectCount(list), count(list, 'flaky'), count(list, 'unexpected'), count(list, 'skipped')];
  lines.push(`| ${b === 'total' ? '**Total**' : b} | ${cells.join(' | ')} |`);
}
lines.push('');
lines.push('"Failed as expected" are tests marked `test.fail()`: they describe the correct behaviour of a');
lines.push('known defect or a deliberately broken test account, so failing is the expected result and the');
lines.push('run stays green. See the README.', '');

if (problems.length) {
  lines.push('## Failed or flaky', '');
  for (const t of problems) lines.push(`- ${t.outcome}: \`${t.file}\` › ${t.title} [${t.browser}]`);
  lines.push('');
}

lines.push('## By spec file', '');
lines.push(`| Spec | Tests | ${browsers.join(' | ')} |`);
lines.push(`| --- | --- | ${browsers.map(() => '---').join(' | ')} |`);
const files = [...new Set(inBrowsers.map((t) => t.file))].sort();
for (const file of files) {
  const inFile = inBrowsers.filter((t) => t.file === file);
  const cells = browsers.map((b) => {
    const list = inFile.filter((t) => t.browser === b);
    const ok = count(list, 'expected');
    return ok === list.length ? `${ok}/${list.length} ✓` : `${ok}/${list.length} ✗`;
  });
  lines.push(`| \`${file}\` | ${inFile.length / browsers.length} | ${cells.join(' | ')} |`);
}
lines.push('');

lines.push('## Expected failures', '');
const seen = new Set();
for (const t of inBrowsers.filter((x) => x.knownDefect)) {
  const key = `${t.file} ${t.title}`;
  if (seen.has(key)) continue;
  seen.add(key);
  const note = t.annotations.find((a) => a.type === 'issue' || a.type === 'deliberate fault');
  const link = note?.type === 'issue' ? ` ([#${note.description.split('/').pop()}](${note.description}))` : note ? ' (deliberate fault of the test account)' : '';
  lines.push(`- \`${t.file}\` › ${t.title}${link}`);
}
lines.push('');

fs.writeFileSync(outputFile, lines.join('\n'));
console.log(`\nWrote ${outputFile}: ${green ? 'passed' : 'FAILED'}.`);
process.exit(run.status ?? 1);
