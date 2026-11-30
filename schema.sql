-- MAHAMA marketplace database schema (PostgreSQL 15+)
-- Money is stored as integer cents (bigint). The API converts to dollars with 2 decimals.
-- All timestamps are timestamptz (UTC). IDs are uuid.
-- Run once on an empty database. Migrations after this must be versioned (e.g. node-pg-migrate, Prisma, Flyway).

create extension if not exists pgcrypto;  -- gen_random_uuid()

-- ---------- enums ----------
create type user_role as enum ('owner', 'freelancer');
create type project_status as enum ('draft', 'open', 'closed');
create type offer_status as enum ('pending', 'accepted', 'rejected');
create type job_status as enum ('active', 'delivered', 'done');
create type tx_type as enum ('top_up', 'project_end', 'withdrawal', 'vip_fee', 'project_start_fee');
create type tx_status as enum ('pending', 'completed', 'failed');
create type notification_kind as enum ('offer', 'accepted', 'message', 'delivered');

-- ---------- accounts ----------
create table users (
  id            uuid primary key default gen_random_uuid(),
  first_name    text not null check (char_length(first_name) between 1 and 40),
  last_name     text not null default '' check (char_length(last_name) <= 40),
  email         text not null check (email = lower(email) and char_length(email) <= 254),
  password_hash text,                        -- null for OAuth-only accounts (argon2id)
  role          user_role not null,
  country       text,
  phone         text,
  language      text not null default 'ar' check (language in ('ar', 'en')),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  deleted_at    timestamptz
);
create unique index users_email_key on users (email) where deleted_at is null;

create table oauth_identities (
  provider         text not null check (provider in ('google', 'microsoft')),
  provider_user_id text not null,
  user_id          uuid not null references users (id) on delete cascade,
  email_verified   boolean not null default false,
  created_at       timestamptz not null default now(),
  primary key (provider, provider_user_id)
);
create index oauth_identities_user on oauth_identities (user_id);

create table sessions (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references users (id) on delete cascade,
  token_hash   bytea not null unique,        -- sha256(token); the raw token is only in the cookie
  user_agent   text,
  device_label text,                         -- e.g. "Chrome · Windows"
  ip           inet,
  location     text,                         -- city from GeoIP, may be null
  created_at   timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  expires_at   timestamptz not null,         -- absolute: created_at + 30 days
  revoked_at   timestamptz
);
create index sessions_user_active on sessions (user_id) where revoked_at is null;

create table password_reset_tokens (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references users (id) on delete cascade,
  token_hash bytea not null unique,
  expires_at timestamptz not null,           -- created_at + 30 minutes
  used_at    timestamptz,
  created_at timestamptz not null default now()
);
create index password_reset_tokens_user on password_reset_tokens (user_id);

create table user_preferences (
  user_id           uuid primary key references users (id) on delete cascade,
  notify_offers     boolean not null default true,
  notify_messages   boolean not null default true,
  show_in_directory boolean not null default false,
  two_factor_enabled boolean not null default false  -- always false in v1
);

create table freelancer_profiles (
  user_id               uuid primary key references users (id) on delete cascade,
  title                 text not null default '' check (char_length(title) <= 80),
  bio                   text not null default '' check (char_length(bio) <= 1000),
  skills                text[] not null default '{}' check (cardinality(skills) <= 20),
  hourly_rate_cents     integer not null default 0 check (hourly_rate_cents between 0 and 100000),
  verified              boolean not null default false,     -- set by MAHAMA staff only
  response_time_minutes integer,                            -- median first-reply time, refreshed daily
  updated_at            timestamptz not null default now()
);

-- ---------- projects & offers ----------
create table projects (
  id           uuid primary key default gen_random_uuid(),
  owner_id     uuid not null references users (id),
  title        text not null check (char_length(title) between 5 and 120),
  description  text not null check (char_length(description) between 20 and 5000),
  category     text not null,
  budget_cents bigint not null check (budget_cents >= 1000),
  duration_days integer not null check (duration_days between 1 and 365),
  skills       text[] not null default '{}' check (cardinality(skills) <= 20),
  scope        text[] not null default '{}' check (cardinality(scope) <= 20),
  status       project_status not null default 'draft',
  published_at timestamptz,
  closed_at    timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  check (status <> 'draft' or published_at is null),
  check (status <> 'closed' or closed_at is not null)
);
create index projects_open_newest on projects (published_at desc) where status = 'open';
create index projects_owner on projects (owner_id, created_at desc);

create table offers (
  id            uuid primary key default gen_random_uuid(),
  project_id    uuid not null references projects (id) on delete cascade,
  freelancer_id uuid not null references users (id),
  amount_cents  bigint not null check (amount_cents >= 1000),
  delivery_days integer not null check (delivery_days between 1 and 365),
  message       text not null check (char_length(message) between 20 and 2000),
  status        offer_status not null default 'pending',
  viewed_at     timestamptz,                -- first time the owner loaded the proposals list
  decided_at    timestamptz,
  created_at    timestamptz not null default now(),
  constraint offers_one_per_freelancer unique (project_id, freelancer_id)
);
-- at most one accepted offer per project
create unique index offers_one_accepted_per_project on offers (project_id) where status = 'accepted';
create index offers_by_freelancer on offers (freelancer_id, created_at desc);
create index offers_by_project_status on offers (project_id, status);

-- Business rules enforced at the database level
create or replace function offers_guard() returns trigger language plpgsql as $$
declare
  p_status project_status;
  p_owner   uuid;
begin
  select status, owner_id into p_status, p_owner from projects where id = new.project_id;
  if p_status <> 'open' then
    raise exception 'PROJECT_NOT_OPEN' using errcode = 'check_violation';
  end if;
  if p_owner = new.freelancer_id then
    raise exception 'OWN_PROJECT' using errcode = 'check_violation';
  end if;
  return new;
end $$;
create trigger offers_before_insert before insert on offers
  for each row execute function offers_guard();

create table offer_attachments (
  id          uuid primary key default gen_random_uuid(),
  offer_id    uuid not null references offers (id) on delete cascade,
  storage_key text not null unique,
  file_name   text not null,
  mime_type   text not null,
  size_bytes  integer not null check (size_bytes between 1 and 20971520),
  created_at  timestamptz not null default now()
);

-- AI ranking cache (24h). Written by POST /projects/{id}/proposals/ranked
create table proposal_scores (
  offer_id    uuid primary key references offers (id) on delete cascade,
  score       smallint not null check (score between 0 and 100),
  note        text not null default '',
  computed_at timestamptz not null default now()
);

-- ---------- jobs, delivery, reviews ----------
-- A job is created when an offer is accepted. jobs.id = offers.id.
create table jobs (
  id              uuid primary key references offers (id) on delete cascade,
  project_id      uuid not null references projects (id),
  owner_id        uuid not null references users (id),
  freelancer_id   uuid not null references users (id),
  amount_cents    bigint not null check (amount_cents >= 1000),
  net_cents       bigint not null check (net_cents >= 0),  -- amount minus platform commission
  status          job_status not null default 'active',
  progress        smallint not null default 0 check (progress in (0, 90, 100)),
  accepted_at     timestamptz not null default now(),
  deadline_at     timestamptz not null,                    -- accepted_at + delivery_days
  delivered_at    timestamptz,
  approved_at     timestamptz,
  delivery_notes  text check (char_length(delivery_notes) <= 5000),
  check ((status = 'active' and progress = 0) or (status = 'delivered' and progress = 90) or (status = 'done' and progress = 100))
);
create unique index jobs_one_per_project on jobs (project_id);
create index jobs_by_freelancer on jobs (freelancer_id, status);
create index jobs_by_owner on jobs (owner_id, status);

create table job_files (
  id          uuid primary key default gen_random_uuid(),
  job_id      uuid not null references jobs (id) on delete cascade,
  storage_key text not null unique,            -- private bucket, served via signed URLs
  file_name   text not null,
  mime_type   text not null,
  size_bytes  integer not null check (size_bytes between 1 and 20971520),
  uploaded_at timestamptz not null default now()
);
create index job_files_by_job on job_files (job_id);

create table reviews (
  job_id        uuid primary key references jobs (id) on delete cascade,
  quality       smallint not null check (quality between 1 and 5),
  communication smallint not null check (communication between 1 and 5),
  on_time       smallint not null check (on_time between 1 and 5),
  comment       text not null default '' check (char_length(comment) <= 1000),
  created_at    timestamptz not null default now()
);

-- ---------- portfolio ----------
create table portfolio_works (
  id            uuid primary key default gen_random_uuid(),
  freelancer_id uuid not null references users (id) on delete cascade,
  title         text not null check (char_length(title) between 3 and 120),
  description   text not null default '' check (char_length(description) <= 2000),
  link          text not null default '' check (char_length(link) <= 500),
  completed_on  date not null,
  tag           text not null check (char_length(tag) <= 40),
  gradient      text not null default 'linear-gradient(135deg,#A5D5EE,#E8F3F8)',
  skills        text[] not null default '{}' check (cardinality(skills) <= 20),
  thumbnail_key text not null,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index portfolio_by_freelancer on portfolio_works (freelancer_id, created_at desc);

create table portfolio_images (
  id          uuid primary key default gen_random_uuid(),
  work_id     uuid not null references portfolio_works (id) on delete cascade,
  storage_key text not null unique,
  file_name   text not null,
  sort_order  smallint not null check (sort_order between 0 and 9),
  unique (work_id, sort_order)
);

-- ---------- messages ----------
create table threads (
  id            uuid primary key default gen_random_uuid(),
  project_id    uuid not null references projects (id) on delete cascade,
  owner_id      uuid not null references users (id),
  freelancer_id uuid not null references users (id),
  created_at    timestamptz not null default now(),
  constraint threads_one_per_pair unique (project_id, freelancer_id)
);
create index threads_by_owner on threads (owner_id);
create index threads_by_freelancer on threads (freelancer_id);

create table messages (
  id         uuid primary key default gen_random_uuid(),
  thread_id  uuid not null references threads (id) on delete cascade,
  sender_id  uuid not null references users (id),
  body       text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index messages_by_thread on messages (thread_id, created_at desc);

create table thread_reads (
  thread_id    uuid not null references threads (id) on delete cascade,
  user_id      uuid not null references users (id) on delete cascade,
  last_read_at timestamptz not null default to_timestamp(0),
  primary key (thread_id, user_id)
);

-- ---------- notifications ----------
create table notifications (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references users (id) on delete cascade,
  kind       notification_kind not null,
  title      text not null,
  body       text not null,
  link       text,
  read_at    timestamptz,
  created_at timestamptz not null default now()
);
create index notifications_user_newest on notifications (user_id, created_at desc);
create index notifications_user_unread on notifications (user_id) where read_at is null;

-- ---------- wallet (ledger) ----------
-- available_cents: spendable (owners) or withdrawable earnings (freelancers)
-- pending_cents:   owner escrow for active jobs, or freelancer net for active jobs
create table wallet_accounts (
  user_id         uuid primary key references users (id) on delete cascade,
  available_cents bigint not null default 0 check (available_cents >= 0),
  pending_cents   bigint not null default 0 check (pending_cents >= 0),
  updated_at      timestamptz not null default now()
);

-- Signed amounts: positive = money in, negative = money out. Only real money movements are recorded.
create table wallet_transactions (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references users (id) on delete cascade,
  type         tx_type not null,
  amount_cents bigint not null check (amount_cents <> 0),
  status       tx_status not null default 'completed',
  reference    text,                             -- Stripe session id, job id or withdrawal id
  created_at   timestamptz not null default now()
);
create index wallet_transactions_by_user on wallet_transactions (user_id, created_at desc);
create unique index wallet_transactions_reference on wallet_transactions (reference, type) where reference is not null;

-- Idempotency for Stripe webhooks
create table payment_events (
  provider_event_id text primary key,
  type              text not null,
  received_at       timestamptz not null default now(),
  payload           jsonb not null
);

-- ---------- security log ----------
create table auth_events (
  id         bigserial primary key,
  user_id    uuid references users (id) on delete set null,
  event      text not null,          -- login_success, login_failure, password_reset_requested, password_changed, session_revoked
  ip         inet,
  created_at timestamptz not null default now()
);
create index auth_events_user on auth_events (user_id, created_at desc);
