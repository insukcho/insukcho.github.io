// spec.md의 모든 AC에 `// AC: US-n-m/AC-k` 주석이 달린 테스트가 있는지 확인한다
import fs from 'node:fs';

const specs = fs.readdirSync('intend').flatMap((dir) => {
  const story = dir.match(/^\[US (\d+-\d+)\]/)?.[1];
  const file = `intend/${dir}/spec.md`;
  if (!story || !fs.existsSync(file)) return [];
  return [...fs.readFileSync(file, 'utf8').matchAll(/^### (AC-\d+)/gm)].map((m) => `US-${story}/${m[1]}`);
});
const tests = fs.readdirSync('tests/e2e').filter((f) => f.endsWith('.spec.ts')).flatMap((f) =>
  [...fs.readFileSync(`tests/e2e/${f}`, 'utf8').matchAll(/^\s*\/\/ AC: (US-\d+-\d+\/AC-\d+)\s*\n\s*test\(/gm)].map((m) => m[1]),
);

const missing = specs.filter((ac) => !tests.includes(ac));
const unknown = tests.filter((ac) => !specs.includes(ac));
if (missing.length) console.error(`테스트가 없는 AC: ${missing.join(', ')}`);
if (unknown.length) console.error(`spec.md에 없는 AC: ${unknown.join(', ')}`);
if (!specs.length) console.error('AC를 찾지 못했습니다');
if (missing.length || unknown.length || !specs.length) process.exit(1);
console.log(`AC ${specs.length}개에 모두 테스트가 있습니다`);
