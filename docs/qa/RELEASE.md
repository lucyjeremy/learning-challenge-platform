# 릴리스 증거 (RELEASE EVIDENCE)

3일차 강의안 p97 "배포 인계 양식"에 맞춰 PR마다 어디서 무엇을 확인했는지 한 곳에 모은다. 비밀값은 적지 않고 환경 변수는 이름만 적는다.

| 항목 | 내용 |
|---|---|
| 작성일 | 2026-11-30 (KST) |
| 저장소 | `lucyjeremy/learning-challenge-platform` (공개) |
| 현재 운영 | `main` `a343140` (PR #7 병합) — https://learning-challenge-platform-virid.vercel.app |
| 이 문서 | `docs/lecture-gaps-2` (병합 전, 문서만 변경) |
| 근거 | [테스트결과보고서](../../waterfall/05-테스트/테스트결과보고서.md) 부록 A·5.1절, [HANDOFF.md](HANDOFF.md), [DONE_CRITERIA.md](DONE_CRITERIA.md), `git log` |
| 판정 값 | 통과 · 실패 · 미실행 · 해당 없음 |

## 1. 공통 정보

### 환경 변수 (이름만)

| 이름 | 쓰는 곳 | 적용 범위 |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | 앱(서버·브라우저) | Vercel Production 설정됨(운영이 DB 모드로 동작). Preview 설정 여부 미확인 |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | 앱 | 같음 |
| `SUPABASE_SERVICE_ROLE_KEY` | 서버 액션·시드·스크립트 | 같음. 브라우저로 넘기지 않음 |
| `GROBLE_WEBHOOK_SECRET` | `/api/webhooks/groble` 서명 확인 | Production 설정 여부는 운영 웹훅 W1~W9 통과로 간접 확인. Preview 미확인 |
| `SEED_DEMO_PASSWORD` | `web/scripts/seed.ts`·`rotate-test-passwords.ts` | 로컬 `web/.env.local`에만 |
| `E2E_PASSWORD` | `web/e2e/*.mjs` | 로컬 `web/.env.local`에만 |

변수별 Vercel Production/Preview 적용 여부는 Vercel 대시보드에서 확인해야 한다(사용자 할 일, [USER-TODO.md](USER-TODO.md)).

### Preview

PR마다 Vercel 봇 댓글에 Preview 주소가 남는다. Preview에는 Vercel 로그인 보호가 걸려 있어 로그인하지 않은 브라우저나 에이전트는 열 수 없다. 그래서 아래 PR 모두 Preview에서 E2E를 돌린 기록은 없고, 배포 QA는 병합 뒤 운영 URL에서 했다. GitHub Deployments API에는 배포 기록이 0건이다.

## 2. PR별 기록

### PR #1 `chore/verify-hooks-e2e`

| 항목 | 기록 |
|---|---|
| 핵심 기능과 요구사항 ID | 검사 진입점 `scripts/verify.mjs`, 훅(`.claude/settings.json`), CI `verify.yml`, 운영 E2E 5개 · AC-01, FEED-02, 접근성 |
| Preview URL | https://learning-challenge-platform-git-chore-verify-86bbf4-lucyjeremy.vercel.app (로그인 보호) |
| Commit SHA | head `aa3ae54` → merge `4853826` (2026-11-27) |
| 환경 변수 | `web/.env.example` 새로 만듦(이름 4개: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `GROBLE_WEBHOOK_SECRET`). 스크립트는 `E2E_PASSWORD` 사용 |
| 외부 연동 | 해당 없음 |
| 배포 QA | 운영에서 `ac01-forms.mjs` 통과(2026-11-27). Preview 미실행(로그인 보호) |
| 증거 | `web/e2e/README.md`, 4일차 실습 기록 |
| 알려진 결함 | 없음 |

### PR #2 `fix/groble-webhook`

| 항목 | 기록 |
|---|---|
| 핵심 기능과 요구사항 ID | 그로블 결제 웹훅 중복 처리 원자화, 금액·통화 확인, 취소·환불 분기 (`41eeb79`) |
| Preview URL | https://learning-challenge-platform-git-fix-groble-webhook-lucyjeremy.vercel.app (로그인 보호) |
| Commit SHA | head `e05a8ed` → merge `2617c42` (2026-11-27) |
| 환경 변수 | `GROBLE_WEBHOOK_SECRET` |
| 외부 연동 | 로컬 운영 빌드 + Supabase에서 서명한 테스트 이벤트 V1~V6 통과. 그로블 실제 취소·환불 이벤트 type 이름 미확인. 운영 W1~W9는 이 PR 전(2026-11-26) 통과 |
| 배포 QA | 병합 뒤 운영 웹훅 재실행 기록 없음 → 미실행 |
| 증거 | 테스트결과보고서 부록 A "그로블 웹훅 보강 V1~V6", `groble.test.ts` |
| 알려진 결함 | 그로블 상품과 챌린지 연결이 없어 결제 완료는 `unmapped_product`로만 기록(앱에 결제 버튼 없음) · 영향: 유료 신청 불가 · 담당 미정 |

### PR #3 `docs/refresh-1127`

| 항목 | 기록 |
|---|---|
| 핵심 기능과 요구사항 ID | 설계·배포·테스트·QA 문서 현행화, AGENTS.md·README, `/uiux-check` Skill. 코드: 신청·좋아요·삭제에 `safeAction(…, TAP_FAIL)` (AC-01) |
| Preview URL | https://learning-challenge-platform-git-docs-refresh-1127-lucyjeremy.vercel.app (로그인 보호) |
| Commit SHA | head `7ff8252` → merge `5d2d3d4` (2026-11-27) |
| 환경 변수 | 변경 없음 |
| 외부 연동 | 해당 없음 |
| 배포 QA | 신청 버튼 요청 실패 화면 확인 미실행 |
| 증거 | `git show 5d2d3d4 --stat` |
| 알려진 결함 | 없음 |

### PR #4 `sec/review-1127`

| 항목 | 기록 |
|---|---|
| 핵심 기능과 요구사항 ID | 보안 점검 발견 6건 수정 (`36ff56c`) · SEC-01~05, SEC-06 일부(로그인 화면 체험 계정 안내 숨김) |
| Preview URL | https://learning-challenge-platform-git-sec-review-1127-lucyjeremy.vercel.app (로그인 보호) |
| Commit SHA | head `36ff56c` → merge `e8d6177` (2026-11-28) |
| 환경 변수 | 변경 없음 |
| 외부 연동 | 해당 없음 |
| 배포 QA | 통과(운영) — 로그아웃 GET 4경로 데이터 0건, 로그인 안내 0건, 참여자 회귀 정상. `verify --full` 종료 0 (Vitest 75/75) |
| 증거 | 테스트결과보고서 5.1절 케이스 표 |
| 알려진 결함 | 사진 형식 인증 일시 중단(SEC-02 조치) · 영향: 사진 형식 챌린지 인증 불가 · 담당 미정. S3 2건 보류 |

### PR #5 `docs/security-report-1128`

| 항목 | 기록 |
|---|---|
| 핵심 기능과 요구사항 ID | 테스트결과보고서 v0.3 — 보안 점검 케이스별 결과·미실행 항목 (문서만) |
| Preview URL | https://learning-challenge-platform-git-docs-security-4a5688-lucyjeremy.vercel.app (로그인 보호) |
| Commit SHA | head `ce292b0` → merge `09a1f90` (2026-11-30) |
| 환경 변수 | 변경 없음 |
| 외부 연동 | 해당 없음 |
| 배포 QA | 해당 없음(문서만). `09a1f90` 커밋 상태 Vercel success: https://vercel.com/lucyjeremy/learning-challenge-platform/7o2D9S6MJ8YTm1ckz4yKdR8avA8P |
| 증거 | GitHub 커밋 상태 |
| 알려진 결함 | 없음 |

### PR #6 `sec/rotate-test-passwords`

| 항목 | 기록 |
|---|---|
| 핵심 기능과 요구사항 ID | 운영 테스트 계정 비밀번호 교체 · SEC-06 (S1) |
| Preview URL | 미기록(이 문서 작성 때 PR 봇 댓글을 다시 읽지 않음) |
| Commit SHA | head `d4ce285` → merge `5738121` (2026-11-30) |
| 환경 변수 | `SEED_DEMO_PASSWORD`, `E2E_PASSWORD` (로컬에만, 16자 미만 거절) |
| 외부 연동 | Supabase Auth: 28개 교체·실패 0, 예전 비밀번호를 받는 계정 28 → 0, 세션 70 → 0, 로그인 API 20건 기대대로 |
| 배포 QA | 통과(운영) — 예전 비밀번호 거절 화면, 체험 안내 0건, 새 비밀번호로 `ac01-request-fail`(created 1)·`ux-light-confirm`·`keyboard-tab` 통과 |
| 증거 | 테스트결과보고서 부록 A "SEC-06 비밀번호 교체", 5.1 SEC-CRED-01 |
| 알려진 결함 | 비밀번호가 `web/.env.local` 한 곳에만 있음(RR-07) · 영향: 파일을 잃으면 E2E 실행 불가, 유출되면 `web/e2e/README.md` 절차로 재교체 필요(테스트결과보고서 RR-07 기준) · 담당 미정 |

### PR #7 `docs/lecture-gaps`

| 항목 | 기록 |
|---|---|
| 핵심 기능과 요구사항 ID | AC-02 "다른 챌린지 둘러보기"(D3-41), 종료된 기수 상태(D2-06), 저장 실패 로그 요청 식별값(D3-04), 고친 뒤 재시도 저장(D3-15, AC-01), 로그인 상태 바닥글, `layout-keyboard.mjs` |
| Preview URL | 미기록(위와 같은 이유) |
| Commit SHA | head `23d1537` → merge `a343140` (2026-11-30) |
| 환경 변수 | 변경 없음 |
| 외부 연동 | 해당 없음 |
| 배포 QA | 통과(운영, 일부 미실행) — `/c/morning-21`에 "다른 챌린지 둘러보기"(`/#explore`) 표시, 로그인(qa-sub-c) 바닥글: 내 챌린지 1·로그인 0·회원가입 0, 비로그인 바닥글은 로그인 링크 유지. 종료 상태 카드는 운영에 종료된 기수가 없어 미실행. 병합 전 `verify --full` 종료 0(Vitest 76/76), `npm run build` 성공, CI `verify` 통과 |
| 증거 | DONE_CRITERIA AC-02 "배포본 수동 QA" 행, HANDOFF 2절 |
| 알려진 결함 | 검색이 모집 중 챌린지만 대상이라 진행 중 챌린지 이름으로 검색하면 0개(S3, 관찰만) · 담당 미정 |

### 이 브랜치 `docs/lecture-gaps-2` (병합 전)

| 항목 | 기록 |
|---|---|
| 핵심 기능과 요구사항 ID | 1~4일차 실습 누락 기록·문서 보완(코드 변경 없음). QA 문서는 D3-02·D3-17·D3-18·D3-19·D3-28·D3-42·D3-56·D3-60·D3-68·D4-08 |
| Preview URL | PR을 만들면 생김. 로그인 보호로 외부 확인은 미실행 예정 |
| Commit SHA | 미커밋(기준 `a343140`) |
| 환경 변수 | 변경 없음 |
| 외부 연동 | 해당 없음 |
| 배포 QA | 해당 없음(문서만) |
| 증거 | PR 본문(양식 [.github/pull_request_template.md](../../.github/pull_request_template.md)) |
| 알려진 결함 | 없음. 남은 확인은 [HANDOFF.md](HANDOFF.md) 2절 |

## 3. 배포 후 QA 기록 (강의안 p96 양식)

Preview는 로그인 보호로 외부에서 열 수 없어 QA-01~04 모두 Preview에서는 미실행이다. 같은 확인을 운영 URL(배포 `a343140` 또는 표에 적은 배포)에서 한 결과를 함께 적는다.

| ID · 환경 | 선행 조건 · 행동 | 기대 / 실제 / 근거 | 판정 |
|---|---|---|---|
| QA-01 · Preview | PR #7 Preview에서 정원 마감 소개 페이지 열기 | 기대: "다른 챌린지 둘러보기" 표시 / 실제: 열지 못함(Vercel 로그인 보호) / 근거: Preview 주소 접근 불가 | 미실행 · 다음: 사용자가 로그인한 브라우저에서 확인 |
| QA-01 · 운영 | 배포 `a343140`, 비로그인으로 `/c/morning-21` 열기 | 기대: 비활성 "정원 마감" + 이동 링크 / 실제: "다른 챌린지 둘러보기"(href `/#explore`) 표시 / 근거: 2026-11-30 운영 확인 | 통과 |
| QA-02 · Preview | 글쓰기 저장 요청을 끊고 게시 | 기대: 입력 유지·안내·재시도 1건 / 실제: 미실행(로그인 보호) | 미실행 |
| QA-02 · 운영 | `ac01-request-fail.mjs`, QA 계정, 첫 POST를 끊음 | 기대: 입력 유지·버튼 활성·created 1 / 실제: created 1 / 근거: 2026-11-30 SEC-06 교체 직후 실행, 배포 `09a1f90`(PR #6 병합 전). `a343140` 배포 뒤 재실행 기록 없음 | 통과(당시 배포) |
| QA-03 · Preview | 실패 뒤 다시 게시(복구 행동) | 미실행(로그인 보호) | 미실행 |
| QA-03 · 운영 | 응답만 버리고 다시 게시 (`feed02-response-lost.mjs`) | 기대: 같은 제목 글 1건 / 실제: 1건(2회) / 근거: `d97ef43` 배포 뒤 2026-11-27. `a343140` 배포 뒤 재실행 기록 없음 | 통과(당시 배포) |
| QA-04 · 선택 | 그로블 웹훅을 Preview에 보냄 | 별도 그로블 테스트 상점과 Preview 공개 주소가 없음. 운영 W1~W9는 2026-11-26 통과 | 미실행 |

실패가 생기면 이 표에 재현 순서와 담당·다음 행동을 붙인다.
