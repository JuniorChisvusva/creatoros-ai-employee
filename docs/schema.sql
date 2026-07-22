-- CreatorOS AI Employee — Database Schema (PostgreSQL / Supabase)
-- Run this in the Supabase SQL editor, or via `psql` against your local Postgres.

create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- ============================================================
-- CORE: workspaces & users
-- ============================================================

create table workspaces (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  plan text not null default 'free', -- free | starter | pro | agency
  created_at timestamptz not null default now()
);

create table workspace_members (
  workspace_id uuid references workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'owner', -- owner | admin | editor | viewer
  created_at timestamptz not null default now(),
  primary key (workspace_id, user_id)
);

-- ============================================================
-- SOCIAL ACCOUNTS
-- ============================================================

create table social_accounts (
  id uuid primary key default uuid_generate_v4(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  platform text not null check (platform in
    ('instagram','tiktok','facebook','youtube','linkedin','twitter','pinterest','threads')),
  handle text not null,
  access_token_encrypted bytea,      -- encrypted with pgcrypto, never exposed to frontend
  refresh_token_encrypted bytea,
  token_expires_at timestamptz,
  connected_at timestamptz not null default now(),
  status text not null default 'active' -- active | expired | revoked
);

-- ============================================================
-- CONTENT
-- ============================================================

create table content_items (
  id uuid primary key default uuid_generate_v4(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  created_by uuid references auth.users(id),
  type text not null check (type in ('image','video','carousel','text','reel','short')),
  status text not null default 'draft', -- draft | in_review | approved | scheduled | published | failed
  caption text,
  hashtags text[],
  script text,
  media_url text,
  ai_generated boolean not null default false,
  generated_by_agent text,           -- e.g. 'caption_writer', 'designer'
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table content_platform_targets (
  id uuid primary key default uuid_generate_v4(),
  content_item_id uuid not null references content_items(id) on delete cascade,
  social_account_id uuid not null references social_accounts(id) on delete cascade,
  scheduled_at timestamptz,
  published_at timestamptz,
  platform_post_id text,             -- ID returned by the platform after publish
  status text not null default 'pending' -- pending | queued | published | failed
);

-- ============================================================
-- AI AGENTS / TASKS / HUMAN-IN-THE-LOOP ACTIONS
-- ============================================================

create table agent_tasks (
  id uuid primary key default uuid_generate_v4(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  agent_name text not null,          -- 'ceo','marketing_manager','trend_research', etc.
  goal text not null,
  status text not null default 'queued', -- queued | running | completed | failed
  input jsonb,
  output jsonb,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

-- Anything that touches a live account requires review unless auto-approved.
create table pending_actions (
  id uuid primary key default uuid_generate_v4(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  action_type text not null check (action_type in
    ('publish_post','reply_comment','reply_dm','delete_post')),
  target_ref jsonb not null,         -- e.g. { "content_item_id": ..., "social_account_id": ... }
  proposed_payload jsonb not null,   -- what the AI wants to send
  status text not null default 'pending_review', -- pending_review | approved | rejected | auto_approved
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

-- ============================================================
-- COMMUNITY (comments / DMs)
-- ============================================================

create table community_messages (
  id uuid primary key default uuid_generate_v4(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  social_account_id uuid not null references social_accounts(id) on delete cascade,
  type text not null check (type in ('comment','dm')),
  external_id text not null,
  author_handle text,
  body text,
  ai_suggested_reply text,
  status text not null default 'unread', -- unread | replied | ignored | flagged
  received_at timestamptz not null default now()
);

-- ============================================================
-- ANALYTICS
-- ============================================================

create table analytics_snapshots (
  id uuid primary key default uuid_generate_v4(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  social_account_id uuid not null references social_accounts(id) on delete cascade,
  captured_at date not null default current_date,
  followers int,
  engagement_rate numeric(5,2),
  reach int,
  clicks int,
  watch_time_seconds int,
  revenue_cents int default 0
);

-- ============================================================
-- MONETIZATION
-- ============================================================

create table monetization_opportunities (
  id uuid primary key default uuid_generate_v4(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  type text not null check (type in ('affiliate','digital_product','sponsorship','lead_gen')),
  title text not null,
  description text,
  estimated_value_cents int,
  status text not null default 'suggested', -- suggested | pursuing | active | dismissed
  created_at timestamptz not null default now()
);

-- ============================================================
-- BILLING (Stripe-ready)
-- ============================================================

create table subscriptions (
  id uuid primary key default uuid_generate_v4(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  stripe_customer_id text,
  stripe_subscription_id text,
  plan text not null default 'free',
  status text not null default 'active', -- active | past_due | canceled
  current_period_end timestamptz
);

-- ============================================================
-- ROW LEVEL SECURITY (multi-tenant isolation)
-- ============================================================

alter table workspaces enable row level security;
alter table social_accounts enable row level security;
alter table content_items enable row level security;
alter table agent_tasks enable row level security;
alter table pending_actions enable row level security;
alter table community_messages enable row level security;
alter table analytics_snapshots enable row level security;
alter table monetization_opportunities enable row level security;
alter table subscriptions enable row level security;

-- Example policy (repeat pattern per table): only members of a workspace can read/write its rows.
create policy "workspace_isolation_social_accounts" on social_accounts
  for all
  using (workspace_id in (select workspace_id from workspace_members where user_id = auth.uid()))
  with check (workspace_id in (select workspace_id from workspace_members where user_id = auth.uid()));
