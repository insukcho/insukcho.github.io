# ADR 0001: 인수 테스트에 Playwright를 사용한다

- **상태**: 승인
- **날짜**: 2027-01-01
- **관련 스토리**: `[US 1-1] 블로그 글 사이트에서 읽기`

## 배경
- `spec.md`의 인수 조건(AC)은 "탭을 누르면 블로그 화면이 열린다"처럼 사용자가 화면에서 확인하는 결과로 쓰여 있다.
- 이 사이트는 정적 HTML이며, 블로그는 GitHub Pages의 Jekyll이 md 파일을 HTML로 바꿔서 만든다. 빌드 결과를 봐야 기능을 검증할 수 있다.
- 기존에는 테스트 환경이 없었다.
- `intend/_template/plan.md`는 `tests/e2e/US-n-m.spec.ts`, `npm test`, `npm run check:ac`를 전제로 한다.

## 결정
**Playwright Test**(`@playwright/test`, 도입 시점 1.66.1)로 인수 테스트를 작성한다.

- 저장소의 사이트를 임시 폴더에 복사하고, GitHub Pages와 같은 Jekyll 3.10.0으로 빌드한 결과를 브라우저에서 확인한다.
- AC마다 테스트를 하나씩 두고 `// AC: US-n-m/AC-k` 주석을 단다. 빠진 AC는 `npm run check:ac`로 찾는다.
- 컴퓨터에 설치된 Chrome을 사용해 브라우저를 따로 내려받지 않는다.
- 테스트 글은 임시 폴더에만 넣고, 외부 사이트 요청은 가짜 응답으로 대신한다.

## 검토한 대안
| 대안 | 선택하지 않은 이유 |
| :-- | :-- |
| Cypress | 같은 검증이 가능하지만, 템플릿의 `tests/e2e/*.spec.ts` 구조를 Playwright의 기본 방식으로 바로 쓸 수 있다. |
| HTML 파싱 검사 (Node 테스트 + 파서) | 가볍지만 클릭과 이동, 이미지 표시, 화면에 보이는지를 확인하지 못한다. |
| 수동 확인 | 설치할 것은 없지만 변경할 때마다 반복해야 하고 누락되기 쉽다. |

대안은 특성을 기준으로 비교했으며, 직접 구현해 비교하지는 않았다.

## 결과
**좋은 점**
- AC와 테스트가 일대일로 연결되어 어떤 조건이 깨졌는지 바로 알 수 있다.
- Jekyll 변환부터 화면 표시까지 한 번에 검증한다.

**감수할 점**
- 테스트를 실행하려면 Node.js, Ruby(Bundler), Chrome이 필요하다. 사이트 배포에는 필요 없다.
- Chrome에서만 확인한다. Safari와 Firefox는 검증하지 않는다.
- 로컬 빌드는 GitHub Pages 설정을 재현한 것이므로, 배포 후 실제 사이트 확인은 여전히 필요하다.
- GitHub Pages가 Jekyll 버전을 올리면 `Gemfile`도 맞춰야 한다.

## 실행 방법
```bash
npm run setup     # 처음 한 번
npm test          # 인수 테스트
npm run check:ac  # 모든 AC에 테스트가 있는지 확인
```
