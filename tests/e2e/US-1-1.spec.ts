// [US 1-1] 블로그 글 사이트에서 읽기
// 기준: intend/[US 1-1] 블로그 글 사이트에서 읽기/spec.md
import { expect, test, type Page } from '@playwright/test';
import { startSite, type Site } from './site';

// 최신순 검증을 위해 파일 이름 순서와 날짜 순서를 다르게 둔다
const POSTS = {
  'a-old.md': '---\ntitle: 오래된 글\ndate: 2026-01-05\n---\n\n본문\n',
  'b-new.md': '---\ntitle: 최신 글\ndate: 2026-12-20\n---\n\n본문\n',
  'c-middle.md': `---
title: 서식이 있는 글
date: 2026-06-10
---

## 소제목

**굵은 글씨**와 [외부 링크](https://example.com/)

- 첫째 항목
- 둘째 항목

![샘플 이미지](../images/CSD.png)

\`\`\`python
print("hello")
\`\`\`
`,
};

const postLinks = (page: Page) => page.getByRole('main').getByRole('listitem').getByRole('link');

let site: Site;

test.beforeEach(async ({ page }) => {
  // 외부 사이트(폰트, 브런치)에는 접속하지 않는다
  await page.route(
    (url) => url.hostname !== '127.0.0.1',
    (route) => route.fulfill({ contentType: 'text/html', body: '' }),
  );
});

test.describe('글이 게시되어 있을 때', () => {
  test.beforeAll(async () => {
    site = await startSite(POSTS);
  });
  test.afterAll(() => site?.close());

  // AC: US-1-1/AC-1
  test('AC-1 · 사이트 안의 블로그로 이동', async ({ page }) => {
    await page.goto(`${site.url}/`);
    await page.getByRole('link', { name: 'Blog Posts' }).click();

    await expect(page).toHaveURL(`${site.url}/blog/`);
    await expect(page.locator('.tab-item.active')).toHaveText('Blog Posts');

    await page.getByRole('link', { name: 'Profile', exact: true }).click();
    await expect(page).toHaveURL(`${site.url}/index.html`);
    await expect(page.getByRole('heading', { name: 'Welcome, I am Insuk Cho.' })).toBeVisible();
  });

  // AC: US-1-1/AC-2
  test('AC-2 · 글 목록 보기', async ({ page }) => {
    await page.goto(`${site.url}/blog/`);

    await expect(postLinks(page)).toHaveCount(3);
    for (const title of ['오래된 글', '최신 글', '서식이 있는 글']) {
      await expect(postLinks(page).filter({ hasText: title })).toBeVisible();
    }
  });

  // AC: US-1-1/AC-3
  test('AC-3 · 글 읽기', async ({ page }) => {
    await page.goto(`${site.url}/blog/`);
    await postLinks(page).filter({ hasText: '서식이 있는 글' }).click();

    expect(new URL(page.url()).origin).toBe(site.url);
    const article = page.getByRole('article');
    await expect(article.getByRole('heading', { level: 1, name: '서식이 있는 글' })).toBeVisible();
    await expect(article.getByRole('heading', { level: 2, name: '소제목' })).toBeVisible();
    await expect(article.locator('strong')).toHaveText('굵은 글씨');
    await expect(article.getByRole('listitem')).toHaveText(['첫째 항목', '둘째 항목']);
    await expect(article.getByRole('link', { name: '외부 링크' })).toHaveAttribute('href', 'https://example.com/');
    await expect(article.locator('pre code')).toContainText('print("hello")');
    const image = article.getByRole('img', { name: '샘플 이미지' });
    await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);

    // 마크다운 기호가 그대로 보이지 않는다
    await expect(article).not.toContainText(/##|\*\*|```|\]\(/);

    await page.getByRole('link', { name: '글 목록' }).click();
    await expect(page).toHaveURL(`${site.url}/blog/`);
  });

  // AC: US-1-1/AC-5
  test('AC-5 · 제목, 날짜, 최신순', async ({ page }) => {
    await page.goto(`${site.url}/blog/`);

    await expect(page.getByRole('main').getByRole('listitem')).toHaveText([
      /최신 글[\s\S]*Dec 20\. 2026/,
      /서식이 있는 글[\s\S]*Jun 10\. 2026/,
      /오래된 글[\s\S]*Jan 5\. 2026/,
    ]);
  });

  // AC: US-1-1/AC-7
  test('AC-7 · 소개 본문의 브런치 링크 유지', async ({ page }) => {
    await page.goto(`${site.url}/`);
    await page.locator('#main-content').getByRole('link', { name: 'blog', exact: true }).click();

    await expect(page).toHaveURL('https://brunch.co.kr/@insuk');
  });
});

test.describe('글이 없는 상태에서 시작할 때', () => {
  test.beforeEach(async () => {
    site = await startSite();
  });
  test.afterEach(() => site?.close());

  // AC: US-1-1/AC-4
  test('AC-4 · 새 글 게시', async ({ page }) => {
    // md 파일만 추가하고 다시 빌드한다. HTML이나 목록 파일은 고치지 않는다
    site.publish({ 'new-post.md': '---\ntitle: 새로 올린 글\ndate: 2026-12-31\n---\n\n새 글의 본문\n' });

    await page.goto(`${site.url}/blog/`);
    await expect(postLinks(page)).toHaveText(['새로 올린 글']);
    await postLinks(page).click();
    await expect(page.getByRole('article')).toContainText('새 글의 본문');
  });

  // AC: US-1-1/AC-6
  test('AC-6 · 글이 없을 때', async ({ page }) => {
    await page.goto(`${site.url}/blog/`);

    await expect(page.getByText('아직 게시된 글이 없습니다')).toBeVisible();
    await expect(postLinks(page)).toHaveCount(0);
  });
});
