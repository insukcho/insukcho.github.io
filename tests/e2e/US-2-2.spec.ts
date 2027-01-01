// [US 2-2] 글 목록을 요약과 사진으로 보기
// 기준: intend/[US 2-2] 글 목록을 요약과 사진으로 보기/spec.md
import { expect, test, type Locator, type Page } from '@playwright/test';
import { startSite, type Site } from './site';

const LONG = '긴 본문을 **강조**와 [링크](https://example.com/)까지 넣어 여러 줄이 되도록 반복한다. '.repeat(12);
const POSTS = {
  'full.md': `---\ntitle: 사진이 있는 글\ndate: 2023-02-19\ncategory: 나의 회고록\nimage: ../images/pub_nodejs.jpg\n---\n\n## 소제목\n\n${LONG}\n`,
  'simple.md': '---\ntitle: 단순한 글\ndate: 2022-03-22\n---\n\n짧은 요약입니다.\n',
  // 목록(index.html)보다 나중에 변환되는 파일 이름
  'z-raw.md': '---\ntitle: 템플릿 문법 글\ndate: 2021-01-01\n---\n\n변수는 {% raw %}{{ name }}{% endraw %}으로 쓴다.\n',
  'plain.md': '# 머리말 없는 글\n\n머리말 없는 글의 첫 문단\n',
};

const item = (page: Page, title: string) =>
  page.getByRole('main').getByRole('listitem').filter({ has: page.getByRole('link', { name: title }) });
const box = async (locator: Locator) => (await locator.boundingBox())!;

let site: Site;

test.beforeAll(async () => {
  site = await startSite(POSTS);
});
test.afterAll(() => site?.close());

test.beforeEach(async ({ page }) => {
  // 외부 사이트(폰트)에는 접속하지 않는다
  await page.route(
    (url) => url.hostname !== '127.0.0.1',
    (route) => route.fulfill({ contentType: 'text/html', body: '' }),
  );
  await page.goto(`${site.url}/blog/`);
});

// AC: US-2-2/AC-1
test('US 2-2 AC-1 · 글 정보 한눈에 보기', async ({ page }) => {
  const post = item(page, '사진이 있는 글');
  const category = post.getByText('나의 회고록');
  const title = post.getByRole('link', { name: '사진이 있는 글' });
  const summary = post.getByText('긴 본문을');
  const date = post.getByText('Feb 19. 2023');
  const photo = post.locator('img');

  // 분류, 제목, 요약, 날짜가 위에서 아래로
  const tops = [];
  for (const part of [category, title, summary, date]) {
    await expect(part).toBeVisible();
    tops.push((await box(part)).y);
  }
  expect(tops).toEqual([...tops].sort((a, b) => a - b));

  // 사진은 글 오른쪽에 정사각형으로
  await expect.poll(() => photo.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
  const [photoBox, summaryBox] = [await box(photo), await box(summary)];
  expect(photoBox.width).toBeCloseTo(photoBox.height, 0);
  expect(photoBox.x).toBeGreaterThanOrEqual(summaryBox.x + summaryBox.width);

  const tabColor = await page.locator('.tab-item.active a').evaluate((el) => getComputedStyle(el).color);
  await expect(category).toHaveCSS('color', tabColor);
  await expect(post).toHaveCSS('border-bottom-style', 'solid');
  await expect(page.getByRole('main')).not.toContainText('댓글');
});

// AC: US-2-2/AC-2
test('US 2-2 AC-2 · 긴 요약 줄이기', async ({ page }) => {
  const summary = item(page, '사진이 있는 글').getByText('긴 본문을');
  const { lineHeight, height, fullHeight } = await summary.evaluate((el) => ({
    lineHeight: parseFloat(getComputedStyle(el).lineHeight),
    height: el.clientHeight,
    fullHeight: el.scrollHeight,
  }));
  expect(height).toBeGreaterThan(lineHeight * 1.5);
  expect(height).toBeLessThanOrEqual(Math.ceil(lineHeight * 2));
  expect(fullHeight).toBeGreaterThan(height);
  await expect(summary).not.toContainText(/#|\*\*|\]\(/);
  // Jekyll의 raw 태그도 보이지 않는다
  await expect(item(page, '템플릿 문법 글')).toContainText('변수는 {{ name }}으로 쓴다.');
});

// AC: US-2-2/AC-3
test('US 2-2 AC-3 · 글 열기', async ({ page }) => {
  await item(page, '사진이 있는 글').getByRole('link', { name: '사진이 있는 글' }).click();
  await expect(page).toHaveURL(`${site.url}/blog/full.html`);

  await page.goto(`${site.url}/blog/`);
  await item(page, '사진이 있는 글').locator('img').click();
  await expect(page).toHaveURL(`${site.url}/blog/full.html`);
});

// AC: US-2-2/AC-4
test('US 2-2 AC-4 · 분류나 사진이 없는 글', async ({ page }) => {
  // 분류, 사진 자리에 아무것도 남지 않는다
  await expect(item(page, '단순한 글')).toHaveText(/^\s*단순한 글\s*짧은 요약입니다\.\s*Mar 22\. 2022\s*$/);
  await expect(item(page, '단순한 글').locator('img')).toHaveCount(0);
  await expect(item(page, '단순한 글').locator(':empty')).toHaveCount(0);
  // 제목이 요약에 한 번 더 나오지 않는다
  await expect(item(page, '머리말 없는 글')).toHaveText(/^\s*머리말 없는 글\s*머리말 없는 글의 첫 문단\s*$/);
});

// AC: US-2-2/AC-5
test('US 2-2 AC-5 · 작은 화면에서 보기', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  const post = item(page, '사진이 있는 글');
  const [summary, photo] = [await box(post.getByText('긴 본문을')), await box(post.locator('img'))];

  expect(summary.x + summary.width).toBeLessThanOrEqual(photo.x);
  expect(summary.width).toBeGreaterThan(photo.width);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});

// 버그: 배포 직후 브라우저에 캐시된 예전 CSS가 새 목록에 적용되어 사진이 글 아래로 내려갔다
test('US 2-2 · 다시 배포하면 CSS를 새로 받는다', async ({ page }) => {
  const stylesheets = async () => {
    await page.goto(`${site.url}/blog/`);
    return page
      .locator('link[rel="stylesheet"][href^="/"]')
      .evaluateAll((links) => links.map((link) => link.getAttribute('href')!));
  };
  const before = await stylesheets();
  site.publish({});
  const after = await stylesheets();

  expect(before.length).toBeGreaterThan(0);
  // 파일은 같고 주소만 달라져야 브라우저가 캐시를 쓰지 않는다
  expect(after.map((href) => href.split('?')[0])).toEqual(before.map((href) => href.split('?')[0]));
  for (const href of after) expect(before).not.toContain(href);
});
