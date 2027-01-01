# plan.md · 블로그 글 사이트에서 읽기

**Story**: `[US 1-1] 블로그 글 사이트에서 읽기` · **Spec**: [spec.md](./spec.md) · **Intent**: [intent.md](./intent.md)

## 읽은 문서
- [x] `intend/[US 1-1] 블로그 글 사이트에서 읽기/intent.md`
- [x] `intend/[US 1-1] 블로그 글 사이트에서 읽기/spec.md`
- 와이어프레임 없음 (spec.md 참고)

## AC와 태스크
| AC | 내용 | 태스크 |
| :-- | :-- | :-- |
| US-1-1/AC-1 | 사이트 안의 블로그로 이동 | T2, T4 |
| US-1-1/AC-2 | 글 목록 보기 | T3 |
| US-1-1/AC-3 | 글 읽기 | T1, T2 |
| US-1-1/AC-4 | 새 글 게시 | T1, T3, T5 |
| US-1-1/AC-5 | 제목, 날짜, 최신순 | T3 |
| US-1-1/AC-6 | 글이 없을 때 | T3 |
| US-1-1/AC-7 | 소개 본문의 브런치 링크 유지 | T4 |

## 태스크
| 태스크 | 할 일 | 바뀌는 파일 | 확인 방법 | 상태 |
| :-- | :-- | :-- | :-- | :-- |
| T0 | 인수 테스트 작성 · AC마다 test 하나 (구현 후 추가) | `tests/e2e/US-1-1.spec.ts`, `tests/e2e/site.ts` | `npm run check:ac`, `npm test` 통과 | 완료 |
| T1 | Jekyll 설정, `intend/` 게시 제외 | `_config.yml` | 로컬 빌드 결과에 `intend/`가 없음 | 완료 |
| T2 | 블로그 공통 틀과 글 화면 | `_layouts/blog.html`, `_layouts/post.html`, `stylesheets/blog.css` | 샘플 글 빌드, 화면 캡처 | 완료 |
| T3 | 글 목록과 빈 화면 | `blog/index.html` | 글이 있는 경우와 없는 경우를 각각 빌드 | 완료 |
| T4 | `Blog Posts` 탭 링크 변경 | `index.html` | 링크 한 줄만 바뀐 것을 diff로 확인 | 완료 |
| T5 | 배포 후 실제 사이트 확인 | 없음 | 글을 푸시한 뒤 `/blog/` 확인 | 완료 (2027-01-01) |

## 결정
- GitHub Pages에 내장된 Jekyll을 쓴다. 서버, JavaScript 라이브러리, 별도 목록 파일이 필요 없다.
- 인수 테스트는 GitHub Pages와 같은 Jekyll 3.10.0으로 빌드한 사이트를 Playwright로 확인한다. 테스트 글은 임시 폴더에만 넣어 `blog/`의 실제 글과 섞이지 않는다.
- `title`이 없으면 본문의 첫 제목을 쓰고, `date`가 없는 글은 목록 맨 뒤에 둔다.
- 참고용 샘플 글(`blog/a-old.md`, `blog/b-new.md`, `blog/c-middle.md`)은 사이트에 유지했다가, 회고 글 5개로 교체했다. (사이트 소유자 결정, 2027-01-01)

## 남은 일
- 글에 `{{ }}` 또는 `{% %}`가 들어가면 Jekyll이 명령으로 해석하므로 `{% raw %}`와 `{% endraw %}`로 감싸야 한다.
