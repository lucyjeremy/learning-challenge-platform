# QA 계획

| 항목 | 내용 |
|---|---|
| 작성일 | 2026-11-27 (KST), 갱신 2026-11-30 |
| 대상 | 챌린지업 학생 흐름 (현재 운영 배포 범위) |
| 기준 코드 | `main` `a343140` (PR #7 병합, 운영 배포됨). 이 문서 변경은 `docs/lecture-gaps-2`(병합 전) |
| 완료 기준 | [SPEC.md](SPEC.md) AC-01~03, 확인 방법은 [DONE_CRITERIA.md](DONE_CRITERIA.md) |

## 1. 범위

| 구분 | 내용 |
|---|---|
| 포함 | 가입·로그인·로그아웃, 탐색·소개·무료 신청(정원·동시성), 내 강의실·Day 열람, 미션 인증(텍스트·링크·체크), 피드 글쓰기·수정·삭제·좋아요, 리더보드, 그로블 결제 웹훅 수신, 저장 실패 처리(AC-01), 오류 화면 |
| 제외 (기능 없음) | 강사 신청·챌린지 등록·검수, 정기 작업(상태 전환·완주 판정), 강사 대시보드, 마이페이지, 신고, 사진 인증, 인증 수정·삭제, 댓글 화면, 비밀번호 재설정, 구글 로그인 |
| 제외 (환경 없음) | 동시 200명 부하, 1만 명 시드, 백업 복원 — 스테이징·요금제 결정 전 |

## 2. 환경

| 항목 | 내용 |
|---|---|
| 운영 | https://learning-challenge-platform-virid.vercel.app , Vercel 함수 리전 icn1(`web/vercel.json`), Supabase challengeup(ap-northeast-2) |
| Preview | PR마다 Vercel이 만듦(주소는 [RELEASE.md](RELEASE.md)). Vercel 로그인 보호가 걸려 외부에서 열리지 않아 Preview E2E는 미실행. 배포본 QA는 병합 뒤 운영 URL에서 함 |
| CI | `.github/workflows/verify.yml` — PR마다 `node scripts/verify.mjs --full`(lint·typecheck·test). 운영 E2E는 CI에 없고 배포 뒤 수동 실행 |
| 로컬 | `npm install --prefix web` → `npm run build --prefix web` → `npm --prefix web run start -- -p 3123` (Supabase 키가 없으면 메모리 저장소·데모 세션) |
| 도구 | `node scripts/verify.mjs --full`(lint·typecheck·test 한 번에), Vitest 3 (`npm test --prefix web`), Playwright 1.65 (Chromium·WebKit 에뮬. Firefox는 이 PC에서 실행 실패), @axe-core/playwright, Supabase REST 직접 호출 |
| 데이터 | 운영 DB의 QA 계정(qa-sub-a~d@demo.test 등). 비밀번호는 `E2E_PASSWORD`(값은 `web/.env.local`에만, 2026-11-30 교체). 스테이징 DB 없음 |
| 제약 | 운영 서버 시각을 고정할 수 없어 시간 경계는 단위 테스트로만 확인 |

## 3. 순서

1. 정적 검사·단위 테스트: `node scripts/verify.mjs --full` → 종료 0 (`23d1537` PR #7 병합 전 실행, Vitest 76/76. CI `verify`도 통과)
2. 운영 스모크: 탐색 → 소개 → 가입 → 신청 → 내 강의실 → Day 인증 → 피드 (`student-qa.mjs`, BASE=운영. 이 스크립트는 저장소에 없음)
3. 화면 폭·키보드: `web/e2e/layout-keyboard.mjs` (2026-11-30 운영: 폭 5종 × 화면 6개 가로 넘침 0, 홈 Tab 도달 38·표시 없음 0)
4. AC-01: `web` 폴더에서 `node --env-file=.env.local e2e/ac01-request-fail.mjs`, `LOSE=1`로 `e2e/feed02-response-lost.mjs`, 이어서 `e2e/ac01-forms.mjs`(인증·로그인·가입 폼)
5. AC-02: TC-FN-ENR-001 동시 신청, TC-FN-DISC-004 정원 마감 표시, 정원 마감 소개 페이지의 "다른 챌린지 둘러보기" 링크
6. AC-03: Vitest 마감 경계(`store.test.ts`, `domain.test.ts`), 운영 화면에서 마감 지난 Day 인증 폼 없음 확인
7. 회귀: [전체 테스트 실행 결과](../../waterfall/05-테스트/전체-테스트-실행-결과.md) 5.1 회귀 목록

## 4. 종료 기준

| 기준 | 현재 |
|---|---|
| S0(출시 차단)·S1 미해결 결함 0건 | 충족 — 기록된 S0 1건·S1 결함은 모두 해결·재검증. 보안 S1 SEC-04는 `36ff56c`, SEC-06은 2026-11-30 비밀번호 교체(PR #6)로 해결 |
| AC-01~03 판정 기록 | AC-01 네 폼(피드 글쓰기·인증 제출·로그인·가입) 통과, AC-02 부분 통과(소개 페이지 링크 운영 확인, 동시 신청 거절 직후 링크 미실행, 기준 승인 미정 DEC-001), AC-03 부분 통과(경계 시각 E2E 미실행) |
| 포함 범위 TC 실패 0건 | 충족 — 166개 중 실패 0 (2026-11-26 기준) |
| 미실행 TC마다 사유 기록 | 충족 — 80건 모두 사유 있음 |
| 승인자 서명 | 미충족 — 승인자 미정 (DEC-001) |

결함 등급: S0 출시 차단, S1 주요 기능 불가(우회 없음), S2 일부 기능 불편, S3 사소. 기존 기록의 Critical·High·Medium·Low는 그대로 두고 S0·S1·S2·S3에 대응시킨다.

## 5. 결함을 고칠 때의 경로

| 단계 | 하는 일 | 이번 예 (D3-15, `23d1537`) |
|---|---|---|
| 조건 확인 | 어떤 입력·상태에서 깨지는지 AC·TC ID로 적는다 | AC-01 재시도. 응답을 못 받은 뒤 글을 고쳐 다시 보냄 |
| 재현 | 고치기 전에 실패하는 테스트나 스크립트를 먼저 돌린다 | `store.test.ts` "응답을 못 받은 뒤 글을 고쳐 다시 보내면 고친 내용으로 저장된다" → 실패(처음 제목이 남음) |
| 실패 분기만 수정 | 실패하는 분기만 고치고 정상 경로는 건드리지 않는다 | `server/store.ts` createPost — 검증을 모두 거친 뒤, 같은 id 글이 있으면 같은 작성자·같은 챌린지·인증 글이 아닐 때만 종류·제목·본문을 마지막 값으로 맞춤 |
| 정상 경로 재확인 | 같은 입력으로 다시 돌리고 전체 검사를 돌린다 | 해당 테스트 통과, Vitest 76/76, `verify --full` 종료 0, CI `verify` 통과 |
| 배포 후 확인 | 병합 뒤 운영 URL에서 같은 화면·스크립트를 돌린다. 못 하면 "미실행"과 이유 | 이 경우의 운영 E2E는 미실행(배포 뒤 운영에서 돌린 기록 없음, 단위 테스트로만 확인) |

변경 위험은 PR 본문 "미확인 및 결정"에 적는다([PR 양식](../../.github/pull_request_template.md)).
