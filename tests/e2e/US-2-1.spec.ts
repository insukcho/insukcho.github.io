// [US 2-1] 브런치식 글 게시 참고
// 기준: intend/[US 2-1] 브런치식 글 게시 참고/spec.md
import fs from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { startSite, type Site } from './site';

const post = (title: string, date: string, body = '본문') => `---\ntitle: ${title}\ndate: ${date}\n---\n\n${body}\n`;
const items = (page: Page) => page.getByRole('main').getByRole('listitem');

/** README의 게시 방법 항목 */
function publishingGuide() {
  const readme = fs.readFileSync(path.resolve(__dirname, '../../README.md'), 'utf8');
  return readme.match(/^## Writing a blog post\n([\s\S]*?)(?=^## )/m)?.[1] ?? '';
}

let site: Site;

test.beforeEach(async ({ page }) => {
  // 외부 사이트(폰트, 브런치)에는 접속하지 않는다
  await page.route(
    (url) => url.hostname !== '127.0.0.1',
    (route) => route.fulfill({ contentType: 'text/html', body: '' }),
  );
  site = await startSite({ 'existing.md': post('기존 글', '2026-03-01') });
});
test.afterEach(() => site?.close());

// AC: US-2-1/AC-1
test('US 2-1 AC-1 · 제목과 날짜가 있는 글 발행', async ({ page }) => {
  // md 파일만 추가한다. HTML이나 목록 파일은 고치지 않는다
  site.publish({ 'published.md': post('발행한 글', '2026-08-15', '발행한 글의 본문') });

  await page.goto(`${site.url}/blog/`);
  await expect(items(page).filter({ hasText: '발행한 글' })).toContainText('Aug 15. 2026');

  await page.getByRole('link', { name: '발행한 글' }).click();
  expect(new URL(page.url()).origin).toBe(site.url);
  await expect(page.getByRole('article')).toContainText('발행한 글의 본문');
});

// AC: US-2-1/AC-2
test('US 2-1 AC-2 · 최신순 게시', async ({ page }) => {
  site.publish({
    'a-older.md': post('더 오래된 글', '2025-12-31'),
    'b-newer.md': post('더 최신 글', '2026-09-01'),
    'c-plain.md': '# 머리말 없는 글\n\n본문\n',
  });

  await page.goto(`${site.url}/blog/`);
  // 제목과 날짜를 적지 않은 글은 본문의 첫 제목으로 맨 뒤에 나온다
  await expect(items(page)).toHaveText([/더 최신 글/, /기존 글/, /더 오래된 글/, /^\s*머리말 없는 글\s*본문\s*$/]);
});

// AC: US-2-1/AC-3
test('US 2-1 AC-3 · 마크다운 본문 게시', async ({ page }) => {
  const body = [
    '## 소제목',
    '첫 단락의 **강조**와 [링크](https://example.com/)',
    '- 첫째\n- 둘째',
    '![그림](../images/CSM.png)',
    '```bash\necho hello\n```',
  ].join('\n\n');
  site.publish({ 'formatted.md': post('서식 글', '2026-08-15', body) });

  await page.goto(`${site.url}/blog/formatted.html`);
  const article = page.getByRole('article');
  await expect(article.getByRole('heading', { level: 2, name: '소제목' })).toBeVisible();
  await expect(article.locator('p', { hasText: '첫 단락의' })).toBeVisible();
  await expect(article.locator('strong')).toHaveText('강조');
  await expect(article.getByRole('link', { name: '링크' })).toHaveAttribute('href', 'https://example.com/');
  await expect(article.getByRole('listitem')).toHaveText(['첫째', '둘째']);
  await expect(article.locator('pre code')).toContainText('echo hello');
  const image = article.getByRole('img', { name: '그림' });
  await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
  await expect(article).not.toContainText(/##|\*\*|```|\]\(/);
});

// AC: US-2-1/AC-4
test('US 2-1 AC-4 · 기존 화면과 동작 유지', async ({ page }) => {
  const capture = async (url: string, selector: string) => {
    await page.goto(`${site.url}${url}`);
    return page.locator(selector).screenshot();
  };
  const screens = async () => [
    await capture('/blog/', 'header'),
    await capture('/blog/', '.tab-container'),
    await capture('/blog/existing.html', '#content-wrapper'),
    await capture('/', 'header'),
    await capture('/', '.tab-container'),
  ];
  const before = await screens();
  site.publish({ 'another.md': post('추가한 글', '2026-08-15') });
  const after = await screens();
  after.forEach((image, i) => expect(image.equals(before[i]), `화면 ${i}이 바뀌지 않아야 한다`).toBe(true));

  await page.goto(`${site.url}/blog/`);
  await page.getByRole('link', { name: 'Profile', exact: true }).click();
  await expect(page).toHaveURL(`${site.url}/index.html`);
  await page.locator('#main-content').getByRole('link', { name: 'blog', exact: true }).click();
  await expect(page).toHaveURL('https://brunch.co.kr/@insuk');
});

// AC: US-2-1/AC-5
test('US 2-1 AC-5 · 게시 방법 문서', async ({ page }) => {
  const guide = publishingGuide();

  // 파일 위치, 푸시, 배포 확인 방법이 한 항목 안에 있다
  expect(guide).toMatch(/`blog\/[\w-]+\.md`/);
  expect(guide).toMatch(/^git add blog\//m);
  expect(guide).toMatch(/^git commit /m);
  expect(guide).toMatch(/^git push origin master$/m);
  expect(guide).toContain('https://insukcho.github.io/blog/');
  expect(guide).not.toMatch(/excerpt|brunch|발췌|브런치/i);
  // 선택 항목 안내 (US 2-2)
  expect(guide).toContain('`category`');
  expect(guide).toContain('`image`');

  // 문서의 front matter 예시를 그대로 올리면 실제로 게시된다
  const example = guide.match(/```markdown\n([\s\S]*?)```/)?.[1] ?? '';
  const title = example.match(/^title: (.+)$/m)?.[1];
  const date = example.match(/^date: (\d{4}-\d{2}-\d{2})$/m)?.[1];
  expect(title).toBeTruthy();
  expect(date).toBeTruthy();
  site.publish({ 'from-readme.md': example });
  await page.goto(`${site.url}/blog/`);
  await expect(items(page).filter({ hasText: title! })).toBeVisible();
});
