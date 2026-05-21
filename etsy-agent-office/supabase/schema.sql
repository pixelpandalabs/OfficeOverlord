create table if not exists office_snapshots (
  id text primary key default 'default',
  snapshot jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists rooms (
  id text primary key,
  snapshot_id text not null default 'default' references office_snapshots(id) on delete cascade,
  name text not null,
  x numeric not null,
  y numeric not null,
  width numeric not null,
  height numeric not null,
  color integer not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists departments (
  id text primary key,
  snapshot_id text not null default 'default' references office_snapshots(id) on delete cascade,
  name text not null,
  room_id text not null references rooms(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists agents (
  id text primary key,
  snapshot_id text not null default 'default' references office_snapshots(id) on delete cascade,
  name text not null,
  role text not null,
  department_id text not null references departments(id) on delete cascade,
  room_id text not null references rooms(id) on delete cascade,
  status text not null,
  current_task text not null,
  x numeric not null,
  y numeric not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists work_cycles (
  id text primary key,
  snapshot_id text not null default 'default' references office_snapshots(id) on delete cascade,
  started_at timestamptz not null,
  completed_at timestamptz not null,
  summary text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists ideas (
  id text primary key,
  snapshot_id text not null default 'default' references office_snapshots(id) on delete cascade,
  cycle_id text not null references work_cycles(id) on delete cascade,
  title text not null,
  product_type text not null,
  niche text not null,
  rationale text not null,
  demand_signal integer not null,
  competition_signal integer not null,
  novelty_signal integer not null,
  production_effort integer not null,
  risk_signal integer not null,
  created_at timestamptz not null
);

create table if not exists opportunity_scores (
  idea_id text primary key references ideas(id) on delete cascade,
  snapshot_id text not null default 'default' references office_snapshots(id) on delete cascade,
  total integer not null,
  demand integer not null,
  competition integer not null,
  novelty integer not null,
  effort integer not null,
  risk integer not null,
  recommendation text not null check (recommendation in ('advance', 'hold', 'reject')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists listing_drafts (
  id text primary key,
  snapshot_id text not null default 'default' references office_snapshots(id) on delete cascade,
  idea_id text not null references ideas(id) on delete cascade,
  product_type text not null,
  title text not null,
  description text not null,
  tags text[] not null default '{}',
  price_suggestion numeric not null,
  design_prompt text not null,
  mockup_prompt text not null,
  compliance_notes text[] not null default '{}',
  created_at timestamptz not null
);

create table if not exists export_packages (
  id text primary key,
  snapshot_id text not null default 'default' references office_snapshots(id) on delete cascade,
  draft_id text not null references listing_drafts(id) on delete cascade,
  status text not null check (status in ('ready_for_review', 'approved', 'rejected')),
  folder_name text not null,
  listing_data jsonb not null,
  upload_checklist text[] not null default '{}',
  created_at timestamptz not null
);

create table if not exists board_reports (
  id text primary key,
  snapshot_id text not null default 'default' references office_snapshots(id) on delete cascade,
  cycle_id text not null references work_cycles(id) on delete cascade,
  headline text not null,
  agent_updates jsonb not null default '[]',
  opportunities text[] not null default '{}',
  blockers text[] not null default '{}',
  decisions_needed text[] not null default '{}',
  next_actions text[] not null default '{}',
  created_at timestamptz not null
);

create table if not exists review_decisions (
  id text primary key,
  snapshot_id text not null default 'default' references office_snapshots(id) on delete cascade,
  export_package_id text not null references export_packages(id) on delete cascade,
  decision text not null check (decision in ('approved', 'rejected')),
  note text not null,
  created_at timestamptz not null
);

create table if not exists memory_items (
  id text primary key,
  snapshot_id text not null default 'default' references office_snapshots(id) on delete cascade,
  source_id text not null,
  kind text not null check (kind in ('preference', 'avoidance', 'risk', 'seasonal')),
  text text not null,
  created_at timestamptz not null
);

create table if not exists settings (
  key text primary key,
  snapshot_id text not null default 'default' references office_snapshots(id) on delete cascade,
  value jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Browser clients use the anon key. Keep all tables deny-by-default until
-- least-privilege RLS policies are intentionally added for Supabase persistence.
alter table office_snapshots enable row level security;
alter table rooms enable row level security;
alter table departments enable row level security;
alter table agents enable row level security;
alter table work_cycles enable row level security;
alter table ideas enable row level security;
alter table opportunity_scores enable row level security;
alter table listing_drafts enable row level security;
alter table export_packages enable row level security;
alter table board_reports enable row level security;
alter table review_decisions enable row level security;
alter table memory_items enable row level security;
alter table settings enable row level security;

-- Owner-run sandbox policy examples:
-- WARNING: if these are enabled, any holder of the anon key can read and upsert
-- the single office_snapshots row where id = 'default'. This is suitable only for
-- a private owner-run sandbox, not production marketplace security.
--
-- create policy office_snapshots_anon_select
-- on public.office_snapshots
-- for select
-- to anon
-- using (id = 'default');
--
-- create policy office_snapshots_anon_insert
-- on public.office_snapshots
-- for insert
-- to anon
-- with check (id = 'default');
--
-- create policy office_snapshots_anon_update
-- on public.office_snapshots
-- for update
-- to anon
-- using (id = 'default')
-- with check (id = 'default');
