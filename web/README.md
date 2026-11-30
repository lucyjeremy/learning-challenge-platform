# web — 챌린지업 앱

챌린지업의 Next.js 16 앱이에요. 설치·실행·검증 방법과 문서 안내는 저장소 루트의 [`README.md`](../README.md)를, 작업 규칙은 [`AGENTS.md`](../AGENTS.md)를 봐요.

- 화면 코드: `src/app/`, `src/components/` (첫 화면은 `src/app/page.tsx`)
- 서버 규칙: `src/server/store.ts`
- 운영 E2E: `e2e/` ([`e2e/README.md`](e2e/README.md))
- 관리 스크립트: `scripts/` (`seed.ts`, `qa-fixture.ts`, `rotate-test-passwords.ts`)

루트에서 실행하면 `npm run dev --prefix web`, 이 폴더에서는 `npm run dev`예요. 개발 서버는 http://localhost:3000 에서 열려요.
