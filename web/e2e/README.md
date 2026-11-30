# 운영 E2E 점검 스크립트 (Playwright)

운영 사이트(https://learning-challenge-platform-virid.vercel.app)를 대상으로 같은 입력을 다시 실행해 결과를 비교하는 스크립트예요. 결과 JSON은 콘솔에, 스크린샷은 `e2e-out/`(커밋 제외)에 남아요.

## 준비

```powershell
npm install --prefix web
npx --prefix web playwright install chromium
```

로그인이 필요한 스크립트는 QA 계정 비밀번호를 `E2E_PASSWORD`에서 읽어요. 값은 저장소에 없고 `web/.env.local`에만 있어요. `web` 폴더에서 `--env-file`로 넘겨 실행해요. 스크린샷은 `web/e2e-out/`에 남고 커밋에서 빠져요.

```powershell
cd web
Remove-Item Env:E2E_PASSWORD -ErrorAction SilentlyContinue   # 셸에 남은 예전 값이 .env.local 값보다 먼저 쓰여서 지워요
node --env-file=.env.local e2e/ac01-request-fail.mjs
```

스크립트는 16자보다 짧은 비밀번호를 받지 않아요. 예전 공개 비밀번호로 운영에 가입 테스트 계정이 생기는 것을 막기 위해서예요.

비밀번호 관리 (`web` 폴더에서):
- `.env.local`에 `E2E_PASSWORD`가 없으면: `npx tsx scripts/rotate-test-passwords.ts --apply`. 새 값을 만들어 적고 QA·데모 계정에 적용해요.
- 값이 새어 나갔다면: `.env.local`에서 `SEED_DEMO_PASSWORD`·`E2E_PASSWORD` 두 줄을 먼저 지운 뒤 같은 명령을 실행해요. 줄을 지우지 않으면 기존 값을 다시 적용할 뿐이에요.
- 다른 PC에서 쓰려면 새로 만들지 말고 기존 `.env.local` 값을 받아 와요. 새로 만들면 다른 PC의 값은 모두 무효가 돼요.

## 스크립트

| 파일 | 확인하는 것 | 완료 기준 | 통과 결과 |
|---|---|---|---|
| `ac01-request-fail.mjs` | 글쓰기 저장 요청이 끊김 → 입력 유지·안내·재시도 | AC-01 | `titleKept·bodyKept·buttonEnabled: true`, `created: 1` |
| `feed02-response-lost.mjs` (`$env:LOSE=1`) | 서버엔 저장되고 응답만 끊김 → 재시도해도 1건 | FEED-02 | `created: 1` |
| `ac01-forms.mjs` | 가입·로그인·인증 제출의 같은 실패 | AC-01 | 세 폼 모두 `kept·enabled·retryOk: true` |
| `keyboard-tab.mjs` | 주요 4화면 Tab·Shift+Tab 순서, 못 닿는 요소 | 접근성 | 못 닿은 요소 0개, 역순 일치 true |
| `ux-light-confirm.mjs` | 라이트 모드 대비(axe), 비밀번호 보기, 자체 확인창 | 토스 UX | 대비 위반 0, 기본 확인창 0회 |

로그인이 필요 없는 스크립트 실행 예 (`web` 폴더): `node e2e/keyboard-tab.mjs`

## 주의

- 운영 DB에 QA 데이터(글·인증·가입 계정 `qa-ac01-…@demo.test`)가 남아요. 글은 스크립트가 지우지만 인증과 가입 계정은 남아요.
- `ac01-forms.mjs`의 인증 제출은 계정마다 오늘 Day를 한 번만 할 수 있어요. 다시 돌릴 때는 두 번째 인자로 다른 QA 계정을 넘겨요.
- 실행 기록과 판정은 `waterfall/08-검토/4일차-하네스-실습-기록.md`에 있어요.
