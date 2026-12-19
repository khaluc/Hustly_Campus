-- One counter per client per minute. No prompts, raw IP addresses or AI responses.
create table if not exists hustly_private.ai_requests (
  bucket text primary key,
  created_at timestamptz not null default now(),
  hits integer not null
);
alter table hustly_private.ai_requests enable row level security;
revoke all on hustly_private.ai_requests from public;
create index if not exists ai_request_expiry on hustly_private.ai_requests (created_at);
