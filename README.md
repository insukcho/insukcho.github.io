# insukcho.github.io

Personal profile and blog of Insuk (Chris) Cho, published with GitHub Pages.

[![CI](https://github.com/insukcho/insukcho.github.io/actions/workflows/ci.yml/badge.svg?branch=master)](https://github.com/insukcho/insukcho.github.io/actions/workflows/ci.yml)

**Live site:** https://insukcho.github.io/

## Overview

- **Profile:** a static HTML page (`index.html`) with publications, skills, projects, patents and talks.
- **Blog:** Markdown files in `blog/`, rendered and listed automatically, newest first.

The site is built by the Jekyll version bundled with GitHub Pages. It needs no server code or client-side framework. The design is based on the GitHub Pages "Architect" theme, with customized HTML and CSS.

## Project structure

```text
.
├── index.html          # Profile page
├── blog/               # Blog posts (*.md) and the post list (index.html)
├── _layouts/           # Blog page templates
├── _config.yml         # Jekyll configuration
├── stylesheets/        # CSS
├── javascripts/        # JavaScript
├── images/             # Images
├── intend/             # Feature intents, specs and plans
├── docs/adr/           # Architecture decision records
└── tests/              # Acceptance tests
```

`intend/`, `docs/` and `tests/` are excluded from the published site.

## Getting started

These tools are needed only for local preview and testing:

- Node.js 20 or later
- Ruby with Bundler (tested with Ruby 2.6)
- Google Chrome (for the tests)

```bash
git clone https://github.com/insukcho/insukcho.github.io.git
cd insukcho.github.io
npm run setup
npm start
```

Open http://127.0.0.1:4000/. Pages are rebuilt when files change; restart the command after editing `_config.yml`.

## Writing a blog post

**1. Write.** Add a Markdown file to `blog/`, such as `blog/my-first-post.md`, with a `title` and a `date` at the top:

```markdown
---
title: My first post
date: 2027-01-01
---

Write the post in Markdown.
```

- To show a category and a photo in the post list, add these optional lines under `date`:
  - `category`: a short label, such as `category: Retrospective`.
  - `image`: a photo path relative to the post, such as `image: images/photo.png`. It is cropped to a square.
- The summary in the list comes from the first paragraphs of the post.
- The file name becomes the URL: `/blog/my-first-post.html`. Use lowercase letters and hyphens.
- Put images in `blog/images/` and reference them as `![Description](images/photo.png)`.
- Wrap text containing `{{ }}` or `{% %}` in `{% raw %}` and `{% endraw %}`, because Jekyll treats it as template code.

**2. Preview (optional).** Run `npm start` and open http://127.0.0.1:4000/blog/.

**3. Publish.** Commit the file on `master` and push it:

```bash
git add blog/my-first-post.md
git commit -m "Add my first post"
git push origin master
```

If the post has images, add them in the same commit (`git add blog/images/`).

**4. Check.** GitHub Pages usually finishes within a few minutes. The post then appears at https://insukcho.github.io/blog/, sorted by date. There is no list to update by hand.

## Testing

```bash
npm test          # Run the acceptance tests
npm run check:ac  # Check that every acceptance criterion has a test
```

The tests build the site with the same Jekyll version as GitHub Pages and check it in Chrome using [Playwright](https://playwright.dev/). See [ADR 0001](docs/adr/0001-use-playwright-for-acceptance-tests.md) for the reasoning.

GitHub Actions runs both commands on every pull request and on pushes to `master` (`.github/workflows/ci.yml`). Traces of failed tests are attached to the run.

## Deployment

GitHub Pages publishes the `master` branch automatically after each push. Publishing does not wait for CI, so check that CI passes before merging. Every Markdown file in `blog/` becomes public, including drafts.

## Development workflow

1. Copy `intend/_template/` to `intend/[US n-m] <title>/`.
2. Describe the problem in `intent.md` and the acceptance criteria in `spec.md`.
3. Once the spec is approved, break the work down in `plan.md`.
4. Write a test for each criterion, marked `// AC: US-n-m/AC-k`, and run it to confirm that it fails.
5. Only then implement the feature until all tests pass, and refactor. Test-driven development is required for all features and bug fixes.
6. Record significant technical decisions in `docs/adr/`.

## Contact

Insuk (Chris) Cho: [LinkedIn](https://kr.linkedin.com/in/insukcho) · [GitHub](https://github.com/insukcho)
