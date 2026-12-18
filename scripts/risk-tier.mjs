#!/usr/bin/env node
// 바뀐 파일 목록으로 PR 위험 등급을 정한다.
// 사용: node scripts/risk-tier.mjs [기준 브랜치=origin/main] [--json]
//       git diff --name-only main | node scripts/risk-tier.mjs --stdin
import { execFileSync } from 'node:child_process';
import { appendFileSync, readFileSync } from 'node:fs';
import { matches } from './glob.mjs';

const args = process.argv.slice(2);
const config = JSON.parse(readFileSync(new URL('../.github/risk-tiers.json', import.meta.url), 'utf8'));
const order = { low: 0, medium: 1, high: 2 };

let files;
if (args.includes('--stdin')) {
  files = readFileSync(0, 'utf8').split('\n').map((s) => s.trim()).filter(Boolean);
} else {
  const base = args.find((a) => !a.startsWith('--')) ?? 'origin/main';
  files = execFileSync('git', ['diff', '--name-only', '-z', `${base}...HEAD`], {
    encoding: 'utf8',
  }).split('\0').filter(Boolean);
}

const rows = files.map((file) => {
  const rule = config.rules.find((r) => r.paths.some((p) => matches(file, p)));
  return { file, tier: rule?.tier ?? config.default, why: rule?.why ?? '규칙 없음(기본값)' };
});
const tier = rows.reduce((t, r) => (order[r.tier] > order[t] ? r.tier : t), files.length ? 'low' : 'low');

if (args.includes('--json')) {
  console.log(JSON.stringify({ tier, gate: config.gates[tier], files: rows }, null, 2));
} else {
  console.log(`위험 등급: ${tier} — ${config.gates[tier]}`);
  for (const r of rows) console.log(`  ${r.tier.padEnd(6)} ${r.file}  (${r.why})`);
}

if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `tier=${tier}\n`);
if (process.env.GITHUB_STEP_SUMMARY) {
  const md = [`### 위험 등급: \`${tier}\``, '', `게이트: ${config.gates[tier]}`, '', '| 등급 | 파일 | 이유 |', '|---|---|---|', ...rows.map((r) => `| ${r.tier} | \`${r.file}\` | ${r.why} |`)].join('\n');
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, md + '\n');
}
