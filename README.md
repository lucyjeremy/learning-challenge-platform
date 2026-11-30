# 챌린지업 (ChallengeUp)

같은 기수와 정해진 기간 동안 매일 강의를 보고 미션을 인증하며 완주하는 온라인 강의 챌린지 서비스예요.

- 운영: https://learning-challenge-platform-virid.vercel.app
- 구성: Next.js 16 App Router · Tailwind v4 (`web/`) · Supabase Auth/Postgres (서울) · Vercel (icn1) · 그로블 결제 웹훅 · GA4

## 실행

준비물: Node.js 24 LTS와 npm (CI도 Node 24로 돌아요). 패키지는 npm과 `web/package-lock.json`으로만 설치해요.

```bash
npm install --prefix web
cp web/.env.example web/.env.local   # 값은 Supabase·그로블 콘솔에서 받아 채워요
npm run dev --prefix web
```

Windows PowerShell에서는 복사 줄만 이렇게 바꿔요.

```powershell
Copy-Item web/.env.example web/.env.local
```

개발 서버가 뜨면 http://localhost:3000 에서 확인해요.

환경 변수가 없으면 메모리 모드로 돌아가요. 이때 가입·신청·인증은 서버가 다시 시작되면 사라져요.

테스트 계정 비밀번호는 저장소에 없고 `web/.env.local`의 `SEED_DEMO_PASSWORD`·`E2E_PASSWORD`에만 있어요. 값은 `web/scripts/rotate-test-passwords.ts`로 만들고, 쓰는 방법은 `web/e2e/README.md`를 봐요.

## 검증

| 명령 | 내용 |
|---|---|
| `node scripts/verify.mjs` | 빠른 검사 (`git diff --check`) |
| `node scripts/verify.mjs --full` | lint · typecheck · 단위 테스트(Vitest) |
| `web/e2e/*.mjs` | 운영 E2E (`web/e2e/README.md`) |

PR을 올리면 GitHub Actions(`.github/workflows/verify.yml`)가 전체 검사를 실행해요.

## 지금 범위 (MVP)

- 들어 있음: 이메일 가입·로그인, 챌린지 탐색·소개, 무료 신청(정원·중복·동시 5개 제한), Day 열람과 텍스트·링크·체크 인증(23:59 마감), 피드(글·좋아요·삭제), 포인트·스트릭·리더보드, 라이트·다크 모드, 그로블 결제 완료 시 자동 신청
- 아직 없음: 강사 등록·검수, 강사 대시보드, 완주 판정, 사진 인증, 마이페이지, 소셜 로그인

## 문서

- 공통 작업 규칙: `AGENTS.md` (Claude Code는 `CLAUDE.md`)
- 단계별 산출물: `waterfall/` (요구사항 → 설계 → 구현 → 테스트 → 배포 → 검토)
- QA 기준과 인계: `docs/qa/`
- 디자인 토큰 참고: `DESIGN.md` (콜로소 분석, 맨 위 '챌린지업 적용 범위' 절에 앱과 다른 점)

### Claude Code 도구

| 도구 | 쓰는 때 |
|---|---|
| `/uiux-check` (`.claude/skills/uiux-check/`) | 화면 시안을 요구사항·화면설계서와 대조할 때 |
| `/challenge-lab-security-review` (`.claude/skills/challenge-lab-security-review/`) | 배포 전 권한·데이터 격리·웹훅 보안 점검 |
| `bug-fixer` 에이전트 (`.claude/agents/bug-fixer.md`) | 결함 하나를 재현 → 최소 수정 → 재검증 → 기록할 때 |
| `qa-reviewer` 에이전트 (`.claude/agents/qa-reviewer.md`) | 변경을 독립적으로 다시 검증할 때 |
| `web/scripts/rotate-test-passwords.ts` | 테스트 계정 비밀번호 교체 (값은 `.env.local`에만) |

### 무엇이 바뀌면 어느 문서를 먼저 고치나

| 바뀐 것 | 먼저 고칠 문서 | 함께 맞출 곳 |
|---|---|---|
| 화면 문구·빈 상태·오류 안내 | `waterfall/02-시스템설계/화면설계서.md` | 화면 코드, `docs/qa/` 기준 |
| 화면 진입점·라우트·구조 | `waterfall/02-시스템설계/시스템아키텍처설계서-SAD.md` | 화면설계서 3절(화면 흐름) |
| 실행·설치 명령 | `README.md` | `AGENTS.md` 명령 표 |
| 검증 방식·완료 기준 | `AGENTS.md` | `docs/qa/`, `.github/workflows/verify.yml` |
| 색·글자 토큰 | `web/src/app/globals.css` | `DESIGN.md` '챌린지업 적용 범위' |
