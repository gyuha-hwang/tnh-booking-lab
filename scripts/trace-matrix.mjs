#!/usr/bin/env node
// 요구사항 추적표: 이슈의 [AC-n] ↔ 테스트 이름의 [AC-n]을 짝짓는다.
// 사용: node scripts/trace-matrix.mjs [이슈 파일...]   (기본: docs/issues/*.md 전부)
// 결과는 화면과 reports/trace.md에 쓴다.
import { fileURLToPath } from 'node:url';
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = fileURLToPath(new URL('..', import.meta.url));
const walk = (dir) => readdirSync(dir).flatMap((n) => {
  const p = join(dir, n);
  if (n === 'node_modules') return [];
  return statSync(p).isDirectory() ? walk(p) : [p];
});

const issueFiles = process.argv.slice(2).length
  ? process.argv.slice(2).map((f) => join(root, f))
  : walk(join(root, 'docs/issues')).filter((f) => f.endsWith('.md'));

const acs = [];
for (const f of issueFiles) {
  const text = readFileSync(f, 'utf8');
  const id = (text.match(/^id:\s*(\S+)/m) ?? [])[1] ?? f;
  for (const m of text.matchAll(/^- \[(AC-\d+)\]\s*(.+)$/gm)) acs.push({ issue: id, ac: m[1], text: m[2].trim() });
}

const testFiles = [...walk(join(root, 'api/test')), ...walk(join(root, 'e2e/tests'))].filter((f) => /\.spec\.ts$/.test(f));
const tests = [];
// 단일 테스트와 배열을 전달한 it.each/test.each의 제목을 추적한다.
const testTitle = /\b(?:it|test)(?:\.each\(\s*\[[\s\S]*?\](?:\s+as\s+const)?\s*\)\s*)?\(\s*(['"`])(.+?)\1/g;
for (const f of testFiles) {
  const text = readFileSync(f, 'utf8');
  for (const [, , title] of text.matchAll(testTitle)) {
    tests.push({ file: f.replace(root, ''), title, acs: [...title.matchAll(/\[(AC-\d+)\]/g)].map((x) => x[1]) });
  }
}

const rows = acs.map((a) => {
  const hit = tests.filter((t) => t.acs.includes(a.ac));
  return { ...a, tests: hit };
});
const covered = rows.filter((r) => r.tests.length).length;
const md = [
  `# 요구사항 추적표`,
  ``,
  `수용 기준 ${rows.length}개 중 테스트가 있는 것 ${covered}개`,
  ``,
  `| 이슈 | AC | 수용 기준 | 테스트 |`,
  `|---|---|---|---|`,
  ...rows.map((r) => `| ${r.issue} | ${r.ac} | ${r.text.replace(/\|/g, '\\|')} | ${r.tests.length ? r.tests.map((t) => `\`${t.file}\` ${t.title}`).join('<br>') : '**없음**'} |`),
].join('\n');

mkdirSync(join(root, 'reports'), { recursive: true });
writeFileSync(join(root, 'reports/trace.md'), md + '\n');
console.log(md);
