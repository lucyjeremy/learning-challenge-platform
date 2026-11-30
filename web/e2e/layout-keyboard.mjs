// 좁은 화면·접이식 폭 가로 넘침, 로그인 상태의 Tab 순서, 신청 0건/있음 홈 비교 (운영, 읽기만)
// 실행 (web 폴더): node --env-file=.env.local e2e/layout-keyboard.mjs [출력 폴더]
// 로그인 계정: qa-sub-c(신청 있음), qa-ac01-1795771526464(가입만 해서 신청 0건). 글·인증을 쓰지 않아요.
import { chromium } from "playwright";
const PW = process.env.E2E_PASSWORD;
if (!PW || PW.length < 16) throw new Error("web/.env.local의 E2E_PASSWORD(16자 이상)가 필요해요. web 폴더에서 node --env-file=.env.local e2e/<파일>로 실행해 주세요 (셸에 남은 예전 값은 Remove-Item Env:E2E_PASSWORD로 지워요)");
const BASE = process.env.BASE || "https://learning-challenge-platform-virid.vercel.app";
const out = process.argv[2] || "e2e-out";
const WIDTHS = [320, 344, 360, 768, 884];
const b = await chromium.launch();

async function login(page, email) {
  await page.goto(`${BASE}/login`);
  await page.getByLabel("이메일").fill(email);
  await page.getByLabel("비밀번호").fill(PW);
  await page.getByRole("button", { name: "로그인" }).click();
  await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 30000 });
}
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

// 1) 오늘 Day 번호 (python-21 시작일 기준, 한국 시간)
const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul" }).format(new Date());
const day = Math.round((Date.parse(today) - Date.parse("2026-11-19")) / 86400000) + 1;
console.log(`오늘(KST) ${today}, python-21 Day ${day}`);

// 2) 폭별 가로 넘침 (비로그인 화면 + 로그인 화면)
{
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage();
  await login(p, "qa-sub-c@demo.test");
  const pages = ["/", "/c/python-21", "/c/python-21/feed", `/c/python-21/day/${day}`, "/c/python-21/curriculum", "/c/python-21/leaderboard"];
  for (const w of WIDTHS) {
    await p.setViewportSize({ width: w, height: 800 });
    const row = [];
    for (const path of pages) {
      await p.goto(BASE + path);
      const o = await overflow(p);
      row.push(`${path}=${o > 0 ? `넘침 ${o}px` : "OK"}`);
      if (w === 360 && (path === "/" || path.startsWith("/c/python-21/day"))) {
        await p.screenshot({ path: `${out}/w360${path.replace(/\//g, "_") || "_home"}.png`, fullPage: true });
      }
    }
    console.log(`[폭 ${w}px] ${row.join(" | ")}`);
  }
  // 3) 로그인 상태 Tab 순서: 홈 오늘의 미션 카드, Day 인증 폼
  await p.setViewportSize({ width: 1280, height: 900 });
  for (const path of ["/", `/c/python-21/day/${day}`]) {
    await p.goto(BASE + path);
    // 요소마다 표시(data-t)를 붙여 같은 요소로 돌아올 때까지 센다 (이름이 같은 요소도 따로 센다)
    const seen = [];
    const names = [];
    let noRing = 0;
    for (let i = 0; i < 120; i++) {
      await p.keyboard.press("Tab");
      const d = await p.evaluate(() => {
        const e = document.activeElement;
        if (!e || e === document.body) return null;
        e.dataset.t ??= String(Math.random());
        const cs = getComputedStyle(e);
        const ring = (cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0) || cs.boxShadow !== "none";
        const label = (e.getAttribute("aria-label") || e.innerText || e.getAttribute("placeholder") || e.id || e.tagName).trim().replace(/\s+/g, " ").slice(0, 14);
        return { t: e.dataset.t, name: `${e.tagName.toLowerCase()}:${label}`, ring };
      });
      if (!d || seen.includes(d.t)) break;
      seen.push(d.t);
      names.push(d.name);
      if (!d.ring) noRing++;
    }
    const missed = await p.evaluate(() =>
      [...document.querySelectorAll("a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),textarea,select")]
        .filter((e) => e.getClientRects().length && !e.dataset.t && e.tabIndex >= 0)
        .map((e) => `${e.tagName.toLowerCase()}:${(e.getAttribute("aria-label") || e.innerText || e.id || "").trim().slice(0, 14)}`),
    );
    console.log(`[Tab ${path}] Tab 도달 ${seen.length}개, 포커스 표시 없음 ${noRing}개, 못 닿은 요소 ${missed.length}개${missed.length ? ` (${missed.join(", ")})` : ""}`);
    console.log(`   순서: ${names.slice(13).join(" → ")}`);
  }
  const todayText = (await p.goto(BASE + "/").then(() => p.locator("#today").innerText())).replace(/\s+/g, " ").slice(0, 200);
  console.log(`[홈·신청 있음 qa-sub-c] ${todayText}`);
  await p.screenshot({ path: `${out}/home-enrolled.png` });
  await ctx.close();
}

// 4) 신청 0건 계정의 홈
{
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage();
  await login(p, "qa-ac01-1795771526464@demo.test");
  const todayText = (await p.locator("#today").innerText()).replace(/\s+/g, " ").slice(0, 200);
  console.log(`[홈·신청 0건 qa-ac01] ${todayText}`);
  await p.screenshot({ path: `${out}/home-empty.png` });
  // 로그아웃해서 세션을 남기지 않아요
  await p.getByRole("button", { name: "로그아웃" }).click().catch(() => {});
  await ctx.close();
}
await b.close();
