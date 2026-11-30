# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Status

Common rules for all coding agents (commands, scope, verification, reporting) live in AGENTS.md:

@AGENTS.md

Claude-only note: in a new session, run `/context all` to check which project instructions were loaded.

This is the workspace for **챌린지업 (ChallengeUp)**, an online lecture-challenge site. The app lives in `web/` (Next.js 16 App Router, Tailwind v4) and is deployed on Vercel (region icn1) at https://learning-challenge-platform-virid.vercel.app. Challenge and mission content comes from `web/src/lib/data.ts`; users, enrollments, submissions, posts and points are stored in Supabase (project `challengeup`, Seoul) through server actions using the service role. Without the Supabase env vars the app falls back to in-memory mode. Groble payment webhooks arrive at `/api/webhooks/groble`, and GA4 is installed in the root layout.

- Commands (install, dev server, verify, build, E2E) and the scope and reporting rules are in AGENTS.md; keep them there only.

## Product concept

- Instructors register fixed-length, cohort-based challenges, for example "21일 파이썬 기초". Students enroll, watch a lecture each day, and submit a check-in for that day's mission. Students who meet the completion rule (for example, 80% of missions submitted) complete the challenge.
- The reference site is https://www.skool.com/. Each challenge reuses Skool's layout: a feed (커뮤니티), a curriculum (Classroom), a calendar, a leaderboard with points and levels, members, and an About landing page. Unlike Skool, a challenge has a start date and an end date and runs as a cohort, not an ongoing subscription.
- A challenge moves through these stages: 작성 중 → 검수 대기 → 모집 중 → 진행 중 → 종료 → 정산 완료.
- The user writes in Korean. Use Korean for UI copy and for replies.

## Stack

- Next.js App Router and Tailwind (shadcn/ui is not installed)
- Supabase Auth and Postgres (storage and realtime are not used yet); the Supabase MCP needs `/mcp` authorization before use, the CLI works with `npx supabase@latest db query --remote=vklzttizfwsynxqjdsll`
- Vercel for deployment (push to `main` deploys production)

## Planned data model

The core tables are `users`, `challenges`, `missions` (one per Day), `enrollments`, `submissions`, `posts`, `comments`, `likes` and `point_logs`. Later phases add `events`, `certificates`, `reviews` and `payments`.

- Points are an append-only log in `point_logs`. Leaderboards and levels are computed from this log.
- A submission (mission check-in) also shows up as a post in the challenge feed.
- Groble payment webhooks are already stored in `webhook_events` (`supabase/migrations/0003_groble_webhook.sql`); there is no `payments` table yet.

## MVP scope

This matches the "지금 범위 (MVP)" section of README.md; update both together.

- Built: email sign-up and login, browsing and the About page, free enrollment (capacity, duplicate and 5-active limits), Day pages with text, link and checkbox check-ins (23:59 deadline), the feed (posts, likes, delete), points, streaks and the leaderboard, light and dark mode, and automatic enrollment when a Groble payment webhook arrives.
- Not built yet: instructor registration and review (the 5-step wizard), the instructor dashboard, completion judgment, photo check-ins, My Page and social login.
- Phase 2: Toss Payments, deposit refunds, certificate PDFs and email notifications.

## Behavioral guidelines

These guidelines reduce common LLM coding mistakes. They favor caution over speed; for trivial tasks, use judgment.

### 1. Think before coding

Don't assume. Don't hide confusion. Surface tradeoffs.

- State your assumptions explicitly. If uncertain, ask.
- If multiple interpretations exist, present them instead of picking one silently.
- If a simpler approach exists, say so. Push back when warranted.
- If something is unclear, stop, name what's confusing, and ask.

### 2. Simplicity first

Write the minimum code that solves the problem. Nothing speculative.

- No features beyond what was asked.
- No abstractions for single-use code.
- No flexibility or configurability that wasn't requested.
- No error handling for impossible scenarios.
- If you write 200 lines and it could be 50, rewrite it.

Ask yourself whether a senior engineer would call it overcomplicated. If yes, simplify.

### 3. Surgical changes

Touch only what you must. Clean up only your own mess.

- Don't "improve" adjacent code, comments or formatting.
- Don't refactor things that aren't broken.
- Match the existing style, even if you'd do it differently.
- If you notice unrelated dead code, mention it; don't delete it.
- Remove imports, variables and functions that your own changes made unused. Leave pre-existing dead code unless asked.

Every changed line should trace directly to the user's request.

### 4. Goal-driven execution

Define success criteria, then loop until they are verified.

- "Add validation" → write tests for invalid inputs, then make them pass.
- "Fix the bug" → write a test that reproduces it, then make it pass.
- "Refactor X" → make sure tests pass before and after.

For multi-step tasks, state a brief plan:

```
1. [Step] → verify: [check]
2. [Step] → verify: [check]
3. [Step] → verify: [check]
```

Strong success criteria let you work independently. Weak ones ("make it work") need constant clarification.

The guidelines are working if diffs have fewer unnecessary changes, fewer rewrites come from overcomplication, and clarifying questions come before implementation rather than after mistakes.
