// 테스트 계정 비밀번호 교체. 데모·QA 계정의 비밀번호를 저장소에 없는 값(.env.local)으로 바꾼다.
// 실행 (web 폴더, .env.local 필요):
//   npx tsx scripts/rotate-test-passwords.ts            대상만 보여 준다 (아무것도 바꾸지 않음)
//   npx tsx scripts/rotate-test-passwords.ts --apply    실제로 바꾼다
// 새 비밀번호는 .env.local의 SEED_DEMO_PASSWORD(데모 계정)와 E2E_PASSWORD(QA 계정)다.
// 줄이 없으면 --apply 때 임의 값을 만들어 .env.local에 적는다. 줄이 있으면 그 값을 다시 적용한다(새 값이 아니다).
// 값이 새어 나가서 바꾸려면 .env.local에서 두 줄을 지운 뒤 --apply로 실행한다.
// 비밀번호는 어디에도 출력하지 않는다. 로그인 세션이 끊겼는지는 실행 후 auth.sessions 개수로 확인한다 (남으면 따로 지운다).

import { randomBytes } from "node:crypto";
import { appendFileSync, readFileSync } from "node:fs";
import { parseEnv } from "node:util";
import { createClient } from "@supabase/supabase-js";

const ENV_FILE = ".env.local";
process.loadEnvFile(ENV_FILE);
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
  auth: { persistSession: false },
});
const apply = process.argv.includes("--apply");

// 테스트 계정만 고른다: seed.ts가 만드는 데모 계정과, QA 스크립트가 만드는 qa-* 계정 (모두 @demo.test)
const GROUPS = [
  { key: "SEED_DEMO_PASSWORD", label: "데모", match: /^(student|admin|instructor(-[a-z0-9-]+)?)@demo\.test$/ },
  { key: "E2E_PASSWORD", label: "QA", match: /^qa-[a-z0-9-]+@demo\.test$/ },
];

/** 비밀번호는 셸 환경 변수가 아니라 .env.local 파일에서만 읽는다 (셸에 남은 예전 값을 쓰지 않도록). 없으면 만들어 적는다. */
function secretFor(key: string): string {
  const text = readFileSync(ENV_FILE, "utf8");
  const current = parseEnv(text)[key];
  if (current) {
    if (current.length < 16) throw new Error(`${ENV_FILE}의 ${key}가 너무 짧아요 (16자 이상)`);
    console.log(`${key}: ${ENV_FILE}에 있는 기존 값을 다시 적용해요 (새 값이 아니에요. 바꾸려면 이 줄을 지우고 다시 실행해요)`);
    return current;
  }
  if (new RegExp(`^\\s*${key}\\s*=`, "m").test(text)) throw new Error(`${ENV_FILE}의 ${key} 줄이 비어 있어요. 줄을 지우고 다시 실행해 주세요`);
  let value = "";
  while (!/[a-zA-Z]/.test(value) || !/\d/.test(value)) value = randomBytes(24).toString("base64url");
  appendFileSync(ENV_FILE, `${text.endsWith("\n") ? "" : "\n"}${key}=${value}\n`);
  console.log(`${key}: 새 값을 만들어 ${ENV_FILE}에 적었어요`);
  return value;
}

async function allUsers() {
  const perPage = 200;
  const users = [];
  for (let page = 1; ; page++) {
    const { data, error } = await db.auth.admin.listUsers({ page, perPage });
    if (error) throw new Error(`사용자 목록: ${error.message}`);
    users.push(...data.users);
    if (data.users.length < perPage) return users;
  }
}

async function main() {
  const users = await allUsers();
  const targets = users.flatMap((u) => {
    const group = GROUPS.find((g) => g.match.test(u.email ?? ""));
    return group ? [{ id: u.id, email: u.email!, group }] : [];
  });
  for (const g of GROUPS) console.log(`${g.label} 계정 ${targets.filter((t) => t.group === g).length}개 → ${g.key}`);
  console.log(`대상이 아닌 계정 ${users.length - targets.length}개 (건드리지 않아요)`);
  for (const t of targets) console.log(`  ${t.group.label}  ${t.email}`);
  if (!apply) {
    console.log("확인만 했어요. 실제로 바꾸려면 --apply를 붙여 주세요");
    return;
  }
  // 대상이 없으면 다른 프로젝트를 가리키고 있을 수 있어요. 비밀번호를 만들거나 적기 전에 멈춰요.
  if (targets.length === 0) throw new Error("바꿀 테스트 계정이 없어요. .env.local의 Supabase 주소가 맞는지 확인해 주세요");

  // 계정을 바꾸기 전에 비밀번호를 파일에 먼저 적어 둔다. 중간에 실패해도 같은 명령을 다시 실행하면 이어서 맞춰진다.
  const secrets = new Map(GROUPS.map((g) => [g.key, secretFor(g.key)]));
  let failed = 0;
  for (const t of targets) {
    const { error } = await db.auth.admin.updateUserById(t.id, { password: secrets.get(t.group.key) });
    if (error) {
      failed++;
      console.error(`실패 ${t.email}: ${error.message}`);
    }
  }
  console.log(`비밀번호를 바꾼 계정 ${targets.length - failed}개, 실패 ${failed}개`);
  if (failed) process.exit(1);
}

main().catch((e) => {
  console.error(e.message ?? e);
  process.exit(1);
});
