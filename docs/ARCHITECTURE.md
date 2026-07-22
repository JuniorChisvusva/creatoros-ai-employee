# CreatorOS AI Employee — System Architecture

## 1. High-level overview

```
                         ┌─────────────────────┐
                         │      Frontend        │
                         │ Next.js 14 (App Dir) │
                         │ React + TS + Tailwind │
                         └──────────┬───────────┘
                                    │ REST / JSON (fetch)
                                    ▼
                         ┌─────────────────────┐
                         │     Backend API      │
                         │   FastAPI (Python)   │
                         │  /auth /agents /posts │
                         │  /analytics /billing  │
                         └──────────┬───────────┘
                 ┌──────────────────┼───────────────────┐
                 ▼                  ▼                   ▼
        ┌────────────────┐ ┌───────────────┐  ┌──────────────────┐
        │  Supabase       │ │  Job Queue     │  │  AI Providers     │
        │  Postgres+Auth  │ │  BullMQ /      │  │  Claude / GPT /   │
        │                 │ │  Temporal      │  │  Gemini / Veo /   │
        └────────────────┘ └───────────────┘  │  ElevenLabs/Flux  │
                                    │           └──────────────────┘
                                    ▼
                         ┌─────────────────────┐
                         │  n8n Automation      │
                         │  (scheduled publish,  │
                         │   social API calls)  │
                         └─────────────────────┘
```

## 2. Why this stack

- **Next.js (frontend)**: server components for the dashboard/landing page, client components for interactive widgets (calendar, editors). Deploys cleanly to Vercel.
- **FastAPI (backend)**: async-first, typed with Pydantic, auto-generates OpenAPI docs at `/docs` — important since this API will be consumed by both the frontend and n8n workflows.
- **Supabase**: gives us Postgres + Auth + Row Level Security in one place, so multi-tenant data isolation (each user/agency only sees their own accounts) is enforced at the database layer, not just in application code.
- **BullMQ / Temporal**: social publishing and AI generation jobs are long-running and can fail (rate limits, API timeouts). A queue with retries is not optional for this kind of product — synchronous request/response would time out or silently drop work.
- **n8n**: used for the actual third-party platform calls (Instagram Graph API, TikTok API, etc.) because it gives you a visual, editable automation layer that non-engineers on your team can adjust without redeploying the backend.

## 3. AI Employee pattern

Every "AI employee" (Caption Writer, Trend Research, Designer, etc.) is implemented the same way, so the system stays maintainable as you add more of them:

1. **Agent definition** — a system prompt + input schema + output schema, stored in `backend/app/agents/`.
2. **Agent runner** — a thin wrapper that calls the chosen model provider (Claude by default) with that prompt.
3. **Human-in-the-loop gate** — anything that touches a real social account (posting, replying, DMing) is written to an `actions` table with status `pending_review` by default. Nothing auto-publishes until a user approves it, or the user has explicitly enabled "auto-approve" for that action type in settings. This is what keeps the product compliant with platform policies against fully autonomous bot behavior.
4. **CEO AI orchestration** — a simple router agent that takes a high-level user goal ("grow my Instagram this month") and creates a set of tasks assigned to the relevant specialist agents, tracked in a `tasks` table. This is intentionally simple (a directed task list, not a complex multi-agent framework) so it's debuggable.

## 4. Multi-tenancy & security

- Every table has a `workspace_id`. Supabase Row Level Security policies restrict all reads/writes to rows where `workspace_id` is in the user's workspaces.
- Social platform tokens (Instagram, TikTok, etc.) are encrypted at rest (`pgcrypto` or app-level AES) and never sent to the frontend.
- AI provider API keys live only in backend environment variables — the frontend never calls Claude/GPT/etc. directly.

## 5. What's scaffolded now vs. what's next

**Scaffolded in this pass (Phase 1 — foundation):**
- Repo structure, Docker Compose (Postgres + backend + frontend)
- Full database schema (all core tables for every module)
- FastAPI backend with working auth (Supabase), one real AI agent (Caption + Hashtag writer, using the Claude API), and job-queue skeleton
- Next.js frontend with landing page, auth pages, and a dashboard shell with a working "Generate Caption" screen wired to the backend
- Billing table structure (Stripe-ready, not wired yet)

**Next phases (tell me which to build first):**
- Remaining AI employees (Trend Research, Script Writer, Designer, Video Editor, SEO, Community Manager, Analytics, Monetization)
- Real social platform OAuth connections (Instagram/TikTok/YouTube/etc. — these require you to register developer apps with each platform and give me the client IDs/secrets)
- Publishing scheduler + n8n workflows
- Stripe billing + subscription plan enforcement
- Admin dashboard
- Test suite + CI/CD + production deployment configs
