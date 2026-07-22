# CreatorOS AI Employee

**"Your 24/7 AI Social Media Employee."**

An AI-powered social media management platform where a roster of specialist
AI agents (Trend Research, Caption Writer, Designer, Video Editor,
Publisher, Community Manager, Analytics, Monetization, and more) handle
content production, publishing, engagement, and growth strategy for
creators, small businesses, and agencies — with human approval required
before anything touches a live account.

## Status: Phase 1 (foundation) + 4 AI employees live

This repo currently contains:
- Full system architecture (`docs/ARCHITECTURE.md`)
- Complete database schema for every planned module (`docs/schema.sql`)
- A working FastAPI backend with Supabase auth and four fully-wired AI agents:
  - **Caption Writer AI** — writes captions, hashtags, alt text (Claude API)
  - **Trend Research AI** — finds real, current trends for a niche/platform
    using live web search, with a source URL on every trend so nothing is
    presented as "trending" without a way to verify it
  - **Script Writer AI** — turns a topic into a scene-by-scene shot list
    (hook, visual direction, voiceover, on-screen text, CTA) sized to the
    platform and target length
  - **Designer AI** — Claude writes an engineered image prompt (and keeps
    a consistent style across a carousel), Flux renders the image(s)
- A working Next.js/Tailwind frontend: landing page, login/signup, and a
  dashboard with functional screens for all four agents above
- Docker Compose for local Postgres + Redis

See **`docs/SETUP_GUIDE.md`** for a full beginner walkthrough in VS Code.

## Repo layout

```
creatoros-ai-employee/
├── docs/
│   ├── ARCHITECTURE.md      # system design + rationale
│   ├── schema.sql           # full Postgres schema (run in Supabase)
│   └── SETUP_GUIDE.md       # step-by-step local setup
├── backend/                 # FastAPI app
│   └── app/
│       ├── agents/          # AI employee implementations
│       ├── core/            # config, auth
│       ├── models/          # (reserved for ORM models)
│       └── routers/         # API routes
├── frontend/                 # Next.js app
│   └── app/
│       ├── (auth)/           # login, signup
│       └── (dashboard)/      # dashboard + feature screens
└── docker-compose.yml
```

## Not yet built (roadmap)

- The other 9 AI employees (Video Editor, SEO, Community Manager,
  Analytics, Monetization, Marketing Manager, Content Strategist, CEO
  orchestration)
- Real social platform connections — these require you to register a
  developer app with each platform (Meta, TikTok, YouTube/Google, LinkedIn,
  X, Pinterest) and provide the client credentials
- Publishing scheduler + n8n workflows
- Stripe billing wired to the `subscriptions` table
- Admin dashboard
- Automated tests, CI/CD, production deployment (Vercel + Railway)

Tell me which of these to build next and we'll do it the same way as the
Caption Writer: a real, working feature, not a stub.
