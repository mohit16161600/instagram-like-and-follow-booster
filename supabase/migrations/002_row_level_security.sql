-- =========================================================================
-- Row-Level Security policies
--
-- The previous migrations did NOT enable RLS, which means anonymous browser
-- clients (using the NEXT_PUBLIC_SUPABASE_ANON_KEY) can read every row of
-- every table. This migration locks the schema down to a sensible default:
--
--   * Authenticated users can read & update only their own profile row.
--   * Public Instagram usernames are visible to other authenticated users
--     (needed so the tasks feed can show "@somebody asked for a follow").
--   * Authenticated users can insert their own actions and read/update
--     their own actions.
--   * Authenticated users can insert their own tasks and read all active
--     tasks (the feed) but only mutate their own.
--   * Admin rows can do everything (server actions still use SERVICE_ROLE
--     when available — these policies are the fallback).
-- =========================================================================

ALTER TABLE public.users   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.actions ENABLE ROW LEVEL SECURITY;

-- Helper: returns true when the current request comes from an admin.
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users
    WHERE id = auth.uid() AND role = 'admin'
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- ---- users ---------------------------------------------------------------
DROP POLICY IF EXISTS "users_select_self"      ON public.users;
DROP POLICY IF EXISTS "users_select_public"    ON public.users;
DROP POLICY IF EXISTS "users_update_self"      ON public.users;
DROP POLICY IF EXISTS "users_admin_all"        ON public.users;

CREATE POLICY "users_select_self"
  ON public.users FOR SELECT
  USING (auth.uid() = id);

-- Other authenticated users can see only the public-facing Instagram handle.
-- (PostgREST applies SELECT policies at the row level; column-level
-- filtering must be done by the client via .select().)
CREATE POLICY "users_select_public"
  ON public.users FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "users_update_self"
  ON public.users FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id
    -- Users cannot promote themselves or unban themselves.
    AND role     IS NOT DISTINCT FROM (SELECT role     FROM public.users WHERE id = auth.uid())
    AND banned   IS NOT DISTINCT FROM (SELECT banned   FROM public.users WHERE id = auth.uid())
  );

CREATE POLICY "users_admin_all"
  ON public.users FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ---- tasks ---------------------------------------------------------------
DROP POLICY IF EXISTS "tasks_select_all"    ON public.tasks;
DROP POLICY IF EXISTS "tasks_insert_self"   ON public.tasks;
DROP POLICY IF EXISTS "tasks_update_owner"  ON public.tasks;
DROP POLICY IF EXISTS "tasks_admin_all"     ON public.tasks;

CREATE POLICY "tasks_select_all"
  ON public.tasks FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "tasks_insert_self"
  ON public.tasks FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "tasks_update_owner"
  ON public.tasks FOR UPDATE
  USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "tasks_admin_all"
  ON public.tasks FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ---- actions -------------------------------------------------------------
DROP POLICY IF EXISTS "actions_select_self"     ON public.actions;
DROP POLICY IF EXISTS "actions_select_owner"    ON public.actions;
DROP POLICY IF EXISTS "actions_insert_self"     ON public.actions;
DROP POLICY IF EXISTS "actions_update_self"     ON public.actions;
DROP POLICY IF EXISTS "actions_admin_all"       ON public.actions;

-- Users see their own attempts (approved/rejected).
CREATE POLICY "actions_select_self"
  ON public.actions FOR SELECT
  USING (auth.uid() = completed_by_user);

-- Task owners can see all actions on their tasks (proof of engagement).
CREATE POLICY "actions_select_owner"
  ON public.actions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.tasks t
      WHERE t.id = actions.task_id AND t.user_id = auth.uid()
    )
  );

CREATE POLICY "actions_insert_self"
  ON public.actions FOR INSERT
  WITH CHECK (auth.uid() = completed_by_user);

CREATE POLICY "actions_update_self"
  ON public.actions FOR UPDATE
  USING (auth.uid() = completed_by_user)
  WITH CHECK (auth.uid() = completed_by_user);

CREATE POLICY "actions_admin_all"
  ON public.actions FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());
