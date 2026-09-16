-- Run in the SQL Editor of a Supabase FREE project. No paid extensions needed.
create table if not exists public.demo_workspace (
 id text primary key check (id = 'main'),
 body jsonb not null,
 revision integer not null default 0
);
alter table public.demo_workspace enable row level security;
revoke all on public.demo_workspace from anon, authenticated;
grant all on public.demo_workspace to service_role;
create table if not exists public.demo_ai_usage (
 day date primary key,
 calls integer not null default 0,
 last_request timestamptz
);
alter table public.demo_ai_usage enable row level security;
revoke all on public.demo_ai_usage from anon, authenticated;
create or replace function public.claim_demo_ai_request() returns boolean
language plpgsql security definer set search_path = public as $$
declare accepted boolean;
begin
 insert into demo_ai_usage(day,calls,last_request) values ((now() at time zone 'utc')::date,1,now())
 on conflict(day) do update set calls=demo_ai_usage.calls+1,last_request=now()
 where demo_ai_usage.calls<20 and demo_ai_usage.last_request<now()-interval '10 seconds'
 returning true into accepted;
 return coalesce(accepted,false);
end; $$;
revoke all on function public.claim_demo_ai_request() from public, anon, authenticated;
grant execute on function public.claim_demo_ai_request() to service_role;
