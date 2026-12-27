-- Website chat, stage 2: owners and managers edit what the website's AI chat knows from the PMS
-- (Settings → Website chat) instead of code. The website's Worker reads it through public.chat_config() at most
-- once every 10 minutes per Cloudflare location, and falls back to its last copy (or apps/web/chat/knowledge.md)
-- when Supabase can't be reached. Both tables are small, admin-edited config: no growth, no retention rule needed.

-- What the chat knows: sections of facts in English (the chat answers Spanish questions from them too).
create table public.chat_knowledge (
  id uuid primary key default gen_random_uuid(),
  title text not null default '' check (length(title) <= 120),
  body text not null default '' check (length(body) <= 8000),
  sort integer not null default 0,
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- One row: extra rules added after the fixed guardrails, and daily limits (the Worker also caps them in code).
create table public.chat_settings (
  id boolean primary key default true check (id),
  extra_rules text not null default '' check (length(extra_rules) <= 2000),
  -- Workers AI neurons a day (free allowance 10,000); the cheaper model takes over at 70 % of it.
  daily_neurons integer not null default 8500 check (daily_neurons between 0 and 9000),
  -- Questions emailed to the owners a day (Resend's free plan allows 100).
  daily_handoffs integer not null default 40 check (daily_handoffs between 0 and 80),
  updated_at timestamptz not null default now()
);
insert into public.chat_settings default values;

create trigger chat_knowledge_updated_at before update on public.chat_knowledge for each row execute function public.set_updated_at();
create trigger chat_settings_updated_at before update on public.chat_settings for each row execute function public.set_updated_at();

alter table public.chat_knowledge enable row level security;
alter table public.chat_settings enable row level security;
-- Owners and managers manage it in the PMS.
create policy "managers manage chat knowledge" on public.chat_knowledge for all to authenticated
  using ((select private.is_manager())) with check ((select private.is_manager()));
create policy "managers manage chat settings" on public.chat_settings for select to authenticated
  using ((select private.is_manager()));
create policy "managers update chat settings" on public.chat_settings for update to authenticated
  using ((select private.is_manager())) with check ((select private.is_manager()));
-- The website (anonymous) may read only what the chat already tells visitors: the sections that are on, and the
-- settings row. Only through chat_config(): no direct table grants.
create policy "website reads enabled chat knowledge" on public.chat_knowledge for select to anon using (enabled);
create policy "website reads chat settings" on public.chat_settings for select to anon using (true);
revoke all on public.chat_knowledge, public.chat_settings from anon;
grant select (title, body, sort, enabled, updated_at) on public.chat_knowledge to anon;
grant select (extra_rules, daily_neurons, daily_handoffs, updated_at) on public.chat_settings to anon;

-- Everything the Worker needs in one small call. Security invoker: anon sees only what the policies above allow.
create function public.chat_config() returns jsonb
language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object(
    'facts', coalesce((
      select string_agg('## ' || k.title || E'\n' || k.body, E'\n\n' order by k.sort, k.title)
      from public.chat_knowledge k where k.enabled and length(trim(k.body)) > 0), ''),
    'extra_rules', s.extra_rules,
    'daily_neurons', s.daily_neurons,
    'daily_handoffs', s.daily_handoffs,
    'updated_at', greatest(s.updated_at, (select max(k.updated_at) from public.chat_knowledge k))
  )
  from public.chat_settings s;
$$;
revoke execute on function public.chat_config() from public;
grant execute on function public.chat_config() to anon, authenticated;

-- What the chat knows is written in the PMS. supabase/seed.sql has an example.
