-- These tables are only queried by Next.js using the server-side pooler.
create schema if not exists hustly_private;
revoke all on schema hustly_private from public;
create table if not exists hustly_private.events (
  id text primary key,
  owner_hash text not null,
  fragment text not null,
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists hustly_private.tickets (
  event_id text not null references hustly_private.events(id) on delete cascade,
  visitor_hash text not null,
  ticket uuid not null unique default gen_random_uuid(),
  referral text not null,
  registered_at timestamptz not null default now(),
  attended_at timestamptz,
  primary key(event_id,visitor_hash)
);
create table if not exists hustly_private.campaigns (
  code uuid primary key,
  expires_at timestamptz not null,
  payload jsonb not null
);
alter table hustly_private.events enable row level security;
alter table hustly_private.tickets enable row level security;
alter table hustly_private.campaigns enable row level security;
revoke all on all tables in schema hustly_private from public;
