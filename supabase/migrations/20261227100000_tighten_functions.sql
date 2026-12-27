-- Internal functions run from triggers, schedules and other database functions, never directly by a login. Nobody can
-- reach the private schema through the API, but the permission shouldn't be there either.
do $$
declare f regprocedure;
begin
  for f in
    select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'private'
      and (p.prorettype = 'trigger'::regtype or p.proname in ('notify_address', 'enqueue_due_emails', 'kick_email_sender'))
  loop
    execute format('revoke execute on function %s from public, anon, authenticated', f);
  end loop;
end $$;

-- A restaurant bill's total is for signed-in staff.
revoke execute on function public.check_total(uuid) from public, anon;
grant execute on function public.check_total(uuid) to authenticated, service_role;
