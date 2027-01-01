# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Personal profile site and Markdown blog, published by GitHub Pages from the `master` branch root. Pushing to `master` deploys, and everything not excluded in `_config.yml` becomes public.

## Commands

```bash
npm run setup               # npm install + bundle install (gems go to vendor/bundle)
npm start                   # Preview at http://127.0.0.1:4000/ (restart after editing _config.yml)
npm test                    # Acceptance tests (Playwright, installed Chrome)
npm test -- US-1-1 -g AC-3  # A single test: story file, then title
npm run check:ac            # Every AC in intend/*/spec.md has a matching test
```

There is no lint step. Node and Ruby are only for local preview and tests; GitHub Pages runs its own Jekyll build.

CI (`.github/workflows/ci.yml`) runs `check:ac` and the tests on pull requests and on `master`. Deployment is separate and does not wait for CI.

## Architecture

- **The profile page is not templated.** `index.html` has no front matter, so Jekyll copies it unchanged. Blog pages use `_layouts/blog.html` (page shell), which `_layouts/post.html` extends. The header and tabs are therefore duplicated in `index.html` and `_layouts/blog.html`: change both.
- **Posts are Jekyll pages, not `_posts`.** `_config.yml` assigns the `post` layout to everything under `blog/`. `blog/index.html` builds the list by filtering `site.pages` for `blog/*.md` and sorting on a date string key; posts without a `date` go last.
- **GitHub Pages defaults are reproduced in `tests/e2e/ghpages.yml`.** Plugins such as optional front matter and titles from headings are enabled implicitly in production but not by a plain `jekyll build`, so always pass both config files as `npm start` does. `Gemfile` pins versions to match https://pages.github.com/versions.json, plus some older gems so that it installs on macOS system Ruby 2.6.
- **Jekyll is 3.10**, so Jekyll 4 features such as `render_with_liquid` are unavailable. It also looks for `_layouts` in the current directory first: run it from the site root being built.
- **`exclude` in `_config.yml` replaces Jekyll's default list.** Add any new non-site file or folder there, or it will be published.

## Tests

`tests/e2e/site.ts` copies the site files listed in `SITE_FILES` to a temp folder, drops the real `blog/*.md`, adds fixture posts, builds with Jekyll and serves the result. Real posts never affect the tests. A new top-level site folder must be added to `SITE_FILES`. Requests to external hosts are stubbed.

## TDD (mandatory)

All feature work and bug fixes MUST be test-first. Never write or change implementation code before a test for that behavior has been run and seen to fail.

1. **Red:** write the tests first, one per AC (for a bug, one that reproduces it). Run `npm run check:ac`, which must pass, and `npm test`, where the new tests must fail.
2. **Check the failure:** it must come from the missing behavior, not from a syntax error, a broken fixture or a failed build. If a new test passes straight away, fix the test, or confirm that the behavior already exists, before continuing. Show the user the failing result.
3. **Green:** only now implement, with the smallest change that makes the tests pass. Do not weaken, skip or delete a test to get there. If the test itself is wrong, say so, correct it, and see it fail again.
4. **Refactor:** clean up with all tests passing.

In `plan.md`, T0 is always writing the failing tests; no other task starts until T0 is done. Changes that do not affect site behavior (documentation, post content) are exempt.

## Spec-driven workflow

- Each feature has a folder `intend/[US n-m] <title>/` with `intent.md`, `spec.md` and `plan.md`, copied from `intend/_template/`. The folder is named `intend`, although the template text says `intent`. These documents are written in Korean.
- Order: intent, spec, user approval of the spec, plan, failing tests, then implementation.
- Do not guess undecided policy. Leave it under open questions in `intent.md` or `[NEEDS CLARIFICATION]` in `spec.md`, and do not implement it.
- Each AC has one test in `tests/e2e/US-n-m.spec.ts`, with `// AC: US-n-m/AC-k` on the line directly above `test(`; `check:ac` depends on that format.
- Update task status, decisions and remaining work in `plan.md`. Record significant technical decisions in `docs/adr/`.
