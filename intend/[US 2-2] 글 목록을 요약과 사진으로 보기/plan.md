# plan.md · 글 목록을 요약과 사진으로 보기

**Story**: `[US 2-2] 글 목록을 요약과 사진으로 보기` · **Spec**: [spec.md](./spec.md) · **Intent**: [intent.md](./intent.md)

## 읽은 문서
- [x] `intend/[US 2-2] 글 목록을 요약과 사진으로 보기/intent.md`
- [x] `intend/[US 2-2] 글 목록을 요약과 사진으로 보기/spec.md`
- [x] `intend/[US 2-2] 글 목록을 요약과 사진으로 보기/wireframes/post-list.png`

## AC와 태스크
| AC | 내용 | 태스크 |
| :-- | :-- | :-- |
| US-2-2/AC-1 | 글 정보 한눈에 보기 | T0, T1, T2 |
| US-2-2/AC-2 | 긴 요약 줄이기 | T0, T1, T2 |
| US-2-2/AC-3 | 글 열기 | T0, T1 |
| US-2-2/AC-4 | 분류나 사진이 없는 글 | T0, T1 |
| US-2-2/AC-5 | 작은 화면에서 보기 | T0, T2 |

## 태스크
| 태스크 | 할 일 | 바뀌는 파일 | 확인 방법 | 상태 |
| :-- | :-- | :-- | :-- | :-- |
| T0 | 인수 테스트 작성 (Red), 목록 변경에 영향받는 기존 테스트 수정 | `tests/e2e/US-2-2.spec.ts`, `US-1-1.spec.ts`, `US-2-1.spec.ts` | `npm run check:ac` 통과 · `npm test`에서 9개 실패 | 완료 |
| T1 | 목록에 분류, 요약, 사진 추가 | `blog/index.html` | `npm test` | 완료 |
| T2 | 목록 스타일, 작은 화면 대응 | `stylesheets/blog.css` | `npm test`, 화면 캡처 | 완료 |
| T3 | `category`, `image` 쓰는 법 안내와 샘플 | `README.md`, `blog/c-middle.md` | `npm test` | 완료 |

## 결정
- 요약은 본문의 문단만 모아 만든다. 제목, 코드, 목록은 넣지 않는다.
- `image`는 글 파일 위치를 기준으로 찾는다. 본문에 이미지를 넣을 때와 경로가 같다.
- US 1-1과 US 2-1 테스트의 날짜 기대값을 새 형식으로 바꿨다.

## 남은 일
- 회고 글 5개는 앞부분만 있고 브런치 원문으로 연결된다. 전체 본문과 원본 사진은 나중에 채운다.
