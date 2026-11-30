# QA 인계

| 항목 | 내용 |
|---|---|
| 작성일 | 2026-11-27 (KST), 갱신 2026-11-30 |
| 기준 코드 | `main` `a343140` (PR #7 병합, 코드 변경까지 운영 배포됨). 이 문서 변경은 `docs/lecture-gaps-2`(병합 전) |
| 운영 URL | https://learning-challenge-platform-virid.vercel.app (Vercel icn1) |
| Preview | PR마다 생성, Vercel 로그인 보호로 외부에서 열리지 않음. 주소와 PR별 SHA는 [RELEASE.md](RELEASE.md) |
| 원본 기록 | [4일차 하네스·서브에이전트 실습 기록](../../waterfall/08-검토/4일차-하네스-실습-기록.md), [테스트결과보고서](../../waterfall/05-테스트/테스트결과보고서.md) 부록 A |
| 사용자 할 일 | [USER-TODO.md](USER-TODO.md) |

## 1. 4일차 기록 요약

| 항목 | 내용 |
|---|---|
| 대상 | 입력 후 서버에 저장하는 폼(미션 인증 제출, 피드 글쓰기·수정, 로그인·가입) |
| 완료 기준 | AC-01 (저장 실패 시 입력 유지·안내·재시도, 재시도 성공 시 1건) |
| 구조 | 메인 세션 1(편집 담당) + 읽기 전용 서브에이전트 2(탐색자, 검증 설계자) 병렬 |
| 찾은 원인 | 서버 액션 호출에 try/catch가 없고 `error.tsx`가 없어, 요청이 끊기면 화면 전체가 영어 오류 페이지로 바뀌고 입력이 사라짐 |
| 수정 1 (`4e55d62`) | 제출 함수 4곳을 `safeAction()`으로 감쌈 → 요청 실패를 일반 실패 결과로 처리 |
| 수정 2 (`d97ef43`, FEED-02) | 글쓰기 창을 열 때 글 id(UUID)를 미리 정해 보냄. 같은 작성자·같은 id면 서버가 기존 글을 돌려줌. DB 변경 없음 |
| 수정 3 (`f85c7de`) | 한국어 오류 화면 `app/error.tsx`(다시 시도·홈으로) 추가, 404 버튼 터치 영역 44px |
| 수정 4 (`23d1537`, PR #7) | 독립 검증이 찾은 결함: 응답을 못 받은 뒤 글을 고쳐 다시 보내면 처음 내용만 저장됨 → `store.test.ts` RED → createPost가 검증 뒤 종류·제목·본문을 마지막 값으로 맞춤 → GREEN |
| 전후 결과 | 요청 실패: 실패 → 통과 / 응답 유실 후 재시도: 2건 → 1건(2회) / Vitest 64 → 65 → 76 통과(`23d1537`) |
| 회고 | 기존 테스트가 "서버가 거절한 경우"만 보고 "요청이 실패한 경우"를 보지 않았음. 회귀 스크립트를 `web/e2e/ac01-request-fail.mjs`·`feed02-response-lost.mjs`·`ac01-forms.mjs`로 저장소에 넣음(PR #1) |

## 2. 남은 확인

담당은 아직 정하지 않았다(DEC-001 승인자 미정과 같은 이유). "사용자"로 적은 행은 계정 로그인이나 사람 관찰이 필요해 에이전트가 할 수 없는 일이다.

| 항목 | 상태 | 브랜치·SHA | 배포 URL | 담당 | 다음 행동 |
|---|---|---|---|---|---|
| AC-01 네 폼(피드·인증 제출·로그인·가입) | 통과 (`ac01-forms.mjs` 2026-11-27, `ac01-request-fail.mjs` 2026-11-30 새 비밀번호로 created 1) | `main` | 운영 | 미정 | 없음 |
| AC-01 글을 고쳐 재시도(D3-15) | 단위 테스트 통과(76/76), 운영 E2E 미실행 | `23d1537` → `a343140` | 운영 배포됨 | 미정 | 필요하면 응답 유실 + 수정 재시도 흐름을 E2E로 추가 |
| AC-02 "다른 챌린지 안내" | 정원 마감 소개 페이지 링크 운영 확인. 동시 신청 거절 직후 링크는 미실행. 기준("문구 + 이동 링크") 승인 미정 | `23d1537` → `a343140` | 운영 `/c/morning-21` | 미정 | TC-FN-ENR-001 재실행 때 거절 화면 링크 확인, 승인자가 기준 확정 |
| AC-03 경계 시각 E2E | 미실행 | - | - | 미정 | 테스트 전용 서버 시각 주입 방식 결정 |
| 한국어 오류 화면(`f85c7de`) 운영 반영 | 운영에 `a343140`의 변경(소개 페이지 링크, 로그인 상태 바닥글)이 보이므로 그 조상인 `f85c7de`도 배포본에 포함된 것으로 봄. 오류 화면을 직접 띄워 본 확인은 미실행 | `main` | 운영 | 미정 | 오류를 안전하게 일으킬 방법을 정한 뒤 화면 확인 |
| Vercel Production 배포 SHA 직접 대조 | `09a1f90` 커밋 상태는 Vercel success(GitHub 커밋 상태로 확인). `a343140`의 Vercel 배포 ID는 미확인(Vercel 플러그인 인증 필요) | `a343140` | 운영 | 사용자 | `/mcp`로 Vercel 인증 또는 대시보드에서 Production 커밋 확인 |
| Preview E2E (QA-01~04) | 미실행 — Vercel 로그인 보호로 외부에서 열리지 않음 | PR별 | [RELEASE.md](RELEASE.md) | 사용자 | 보호를 풀거나 로그인한 브라우저에서 실행([RELEASE.md](RELEASE.md) 3절) |
| 신청·좋아요·삭제 버튼의 요청 실패 처리 | 코드 반영(`safeAction(…, TAP_FAIL)`, PR #3), 화면 확인 미실행 | `main` | 운영 | 미정 | 신청 버튼에 같은 요청 실패 입력 |
| 종료된 기수 화면(D2-06, `TodayMission.tsx`) | 코드 반영, 운영에 종료된 기수가 없어 화면 확인 미실행 | `23d1537` → `a343140` | 운영 | 미정 | 종료된 기수가 생기면 챌린지 홈 확인 |
| 저장 실패 로그의 요청 식별값(D3-04) | `session.ts` mutate 실패 로그에 `request=<x-vercel-id>` 추가. Vercel 로그에서 검색해 본 확인은 미실행 | `23d1537` → `a343140` | 운영 | 사용자 | Vercel Logs에서 `[mutate]`로 검색 |
| SEC-06 공개 테스트 비밀번호 | 해결 — 28개 교체, 예전 비밀번호 0/28, 세션 70 → 0 | `d4ce285` → `5738121` (PR #6) | 운영 DB | - | 없음. 유출 시 `web/e2e/README.md` 절차 |
| 회귀 묶음 | `web/e2e/` 6개 등록. CI(`.github/workflows/verify.yml`)는 PR마다 `verify --full`(lint·typecheck·test)만 실행. GitHub Ruleset 0개라 `verify`가 필수 검사는 아님 | `main` | - | 사용자 | 운영 E2E는 배포 뒤 수동 실행. Ruleset은 [USER-TODO.md](USER-TODO.md) |
| Lighthouse 모바일 점수 | 미실행 — 외부 패키지 내려받기 실행이 이 환경에서 거부됨 | - | 운영 | 사용자 | Chrome 개발자 도구 > Lighthouse |
| 검색이 모집 중 챌린지만 대상 | 관찰만(S3 후보), 고치지 않음 | - | 운영 | 미정 | 검색 범위 결정 |
| OmO | 원문(v5.1.84 태그)은 2026-11-30에 읽어 관찰함. 로그인·`ulw` 실행은 안 함 | - | - | 사용자 | [USER-TODO.md](USER-TODO.md) 4일차 |

## 3. 변경 범위와 제외 범위

| 구분 | 내용 |
|---|---|
| PR #7 변경 (`23d1537`) | `web/src/components/TodayMission.tsx`(종료 상태), `EnrollButton.tsx`·`app/c/[id]/page.tsx`(AC-02 링크), `Footer.tsx`(로그인 상태 바닥글), `server/session.ts`(요청 식별값 로그), `server/store.ts`·`store.test.ts`(D3-15), `web/e2e/layout-keyboard.mjs` |
| 이 브랜치 변경 | 문서만. `web/src`는 바꾸지 않음 |
| 제외 범위 | 신청·인증·피드의 정상 저장 흐름, DB 스키마(마이그레이션 없음), 그로블 웹훅, 인증(로그인·가입) 로직. 이 부분은 PR #7에서 건드리지 않았고 `verify --full`과 기존 E2E로만 회귀 확인 |

## 4. 자료 인덱스

| 자료 | 위치 |
|---|---|
| E2E 스크립트 | `web/e2e/ac01-request-fail.mjs`, `feed02-response-lost.mjs`, `ac01-forms.mjs`, `keyboard-tab.mjs`, `ux-light-confirm.mjs`, `layout-keyboard.mjs` (실행법 `web/e2e/README.md`) |
| E2E 캡처 | `web/e2e-out/` (커밋 제외. 예: `web/e2e-out/layout/w360_.png`, `home-empty.png`) |
| 검사 진입점 | `node scripts/verify.mjs` (빠른), `node scripts/verify.mjs --full` (lint·typecheck·test) |
| 훅 | `.claude/settings.json` — 편집 뒤 공백 검사(PostToolUse), 응답 끝에 빠른 검사(Stop). 훅 출력은 세션에만 남고 저장소 기록은 없음 |
| 릴리스 증거 | [RELEASE.md](RELEASE.md) (PR #1~#7, 이 브랜치) |
| PR 본문 양식 | [.github/pull_request_template.md](../../.github/pull_request_template.md) |
| 기준 SHA | 코드 `a343140`, 직전 운영 `5738121`(PR #6), 보안 수정 `36ff56c`, AC-01 `4e55d62`·`d97ef43`·`23d1537` |
| 미확인 | Vercel 배포 ID·Preview 실행 결과, PR #1~#7 본문이 p91 양식 항목을 담았는지(이 문서 작성 때 다시 읽지 않음) |
