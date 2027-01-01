-- Read-only security check. Run in the Supabase SQL editor after migration 006.
-- Every row must say ok = true.
SELECT label, actual = expected AS ok
FROM (VALUES
  ('users cannot read Instagram tokens',   has_column_privilege('authenticated', 'public.users', 'instagram_access_token', 'SELECT'), false),
  ('users cannot change points',           has_column_privilege('authenticated', 'public.users', 'points', 'UPDATE'), false),
  ('users cannot change role',             has_column_privilege('authenticated', 'public.users', 'role', 'UPDATE'), false),
  ('users cannot insert tasks directly',   has_table_privilege('authenticated', 'public.tasks', 'INSERT'), false),
  ('users cannot insert actions directly', has_table_privilege('authenticated', 'public.actions', 'INSERT'), false),
  ('users cannot call create_task',        has_function_privilege('authenticated', 'public.create_task(uuid,text,text,text,integer)', 'EXECUTE'), false),
  ('users cannot call complete_task',      has_function_privilege('authenticated', 'public.complete_task(uuid,uuid,integer,text)', 'EXECUTE'), false),
  ('users cannot call claim_task',         has_function_privilege('authenticated', 'public.claim_task(uuid,uuid)', 'EXECUTE'), false),
  ('users cannot read counts of a running task', has_any_column_privilege('authenticated', 'public.task_claims', 'SELECT'), false),
  ('logged-out visitors cannot read users', has_any_column_privilege('anon', 'public.users', 'SELECT'), false),
  ('other users'' rows are hidden',        EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND policyname = 'users_select_public'), false),
  ('RLS is on for all three tables',       (SELECT bool_and(relrowsecurity) FROM pg_class WHERE oid IN ('public.users'::regclass, 'public.tasks'::regclass, 'public.actions'::regclass)), true),
  ('users can load their queue',           has_function_privilege('authenticated', 'public.next_task()', 'EXECUTE'), true),
  ('server can write',                     has_table_privilege('service_role', 'public.users', 'UPDATE'), true)
) AS t(label, actual, expected)
ORDER BY ok, label;
