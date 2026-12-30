-- =========================================================================
-- Lock down direct browser access
--
-- Migration 002 let any signed-in user read every email and Instagram token,
-- set their own points, create free tasks and insert "approved" actions,
-- because the anon key is public and RLS cannot filter columns.
--
-- New rule: the browser roles (anon, authenticated) can only READ, and never
-- the access token. Every write goes through the Next.js server with
-- SUPABASE_SERVICE_ROLE_KEY. Set that key before running this migration.
-- =========================================================================

-- ---- table privileges ----------------------------------------------------
REVOKE ALL ON public.users, public.tasks, public.actions FROM anon, authenticated;

-- instagram_access_token is left out on purpose. Columns added later stay
-- hidden until they are granted here.
GRANT SELECT (
  id, email, instagram_username, profile_link, points, role, banned, created_at,
  instagram_ig_user_id, instagram_token_expires_at, instagram_connected_at
) ON public.users TO authenticated;
GRANT SELECT ON public.tasks, public.actions TO authenticated;

GRANT ALL ON public.users, public.tasks, public.actions TO service_role;

-- ---- policies ------------------------------------------------------------
-- Users see only their own row (users_select_self); admins see all.
DROP POLICY IF EXISTS "users_select_public" ON public.users;

-- Write policies for normal users are obsolete.
DROP POLICY IF EXISTS "users_update_self"   ON public.users;
DROP POLICY IF EXISTS "tasks_insert_self"   ON public.tasks;
DROP POLICY IF EXISTS "tasks_update_owner"  ON public.tasks;
DROP POLICY IF EXISTS "actions_insert_self" ON public.actions;
DROP POLICY IF EXISTS "actions_update_self" ON public.actions;

-- SECURITY DEFINER functions should not trust the caller's search_path.
ALTER FUNCTION public.is_admin()        SET search_path = '';
ALTER FUNCTION public.handle_new_user() SET search_path = '';

-- ---- next_task: head of the caller's queue -------------------------------
-- Skips tasks the caller already attempted and tasks that cannot be verified
-- (owner disconnected, token expired, or banned), so the queue never sticks.
CREATE OR REPLACE FUNCTION public.next_task()
RETURNS TABLE (
  id UUID,
  task_type TEXT,
  instagram_link TEXT,
  points_cost INTEGER,
  instagram_username TEXT,
  queue_count BIGINT
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT t.id, t.task_type, t.instagram_link, t.points_cost, o.instagram_username, count(*) OVER ()
  FROM public.tasks t
  JOIN public.users o ON o.id = t.user_id
  WHERE t.status = 'active'
    AND t.points_cost > 0
    AND t.user_id <> auth.uid()
    AND o.banned IS NOT TRUE
    AND o.instagram_ig_user_id IS NOT NULL
    AND o.instagram_access_token IS NOT NULL
    AND (o.instagram_token_expires_at IS NULL OR o.instagram_token_expires_at > now())
    AND (t.task_type <> 'like' OR t.instagram_media_id IS NOT NULL)
    AND NOT EXISTS (
      SELECT 1 FROM public.actions a
      WHERE a.task_id = t.id AND a.completed_by_user = auth.uid()
    )
  ORDER BY t.created_at, t.id
  LIMIT 1;
$$;

-- ---- create_task: charge points and insert the task in one transaction ---
-- Returns the task id, or NULL when the user is banned or short of points.
CREATE OR REPLACE FUNCTION public.create_task(
  p_user_id UUID,
  p_task_type TEXT,
  p_instagram_link TEXT,
  p_media_id TEXT,
  p_cost INTEGER
)
RETURNS UUID
LANGUAGE plpgsql SET search_path = ''
AS $$
DECLARE
  v_task_id UUID;
BEGIN
  UPDATE public.users
  SET points = points - p_cost
  WHERE id = p_user_id AND banned IS NOT TRUE AND points >= p_cost;

  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  INSERT INTO public.tasks (user_id, task_type, instagram_link, instagram_media_id, points_cost)
  VALUES (p_user_id, p_task_type, p_instagram_link, p_media_id, p_cost)
  RETURNING id INTO v_task_id;

  RETURN v_task_id;
END;
$$;

-- ---- complete_task: record, pay and reduce the budget in one transaction -
-- Returns the points paid; 0 when the task is gone or was already attempted.
CREATE OR REPLACE FUNCTION public.complete_task(
  p_task_id UUID,
  p_user_id UUID,
  p_reward INTEGER,
  p_proof TEXT
)
RETURNS INTEGER
LANGUAGE plpgsql SET search_path = ''
AS $$
DECLARE
  v_budget INTEGER;
  v_reward INTEGER;
BEGIN
  -- The row lock makes parallel completions of one task wait for each other.
  SELECT points_cost INTO v_budget
  FROM public.tasks
  WHERE id = p_task_id AND status = 'active' AND points_cost > 0 AND user_id <> p_user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN 0;
  END IF;

  v_reward := LEAST(p_reward, v_budget);

  INSERT INTO public.actions
    (task_id, completed_by_user, points_earned, status, verification_input, review_notes)
  VALUES
    (p_task_id, p_user_id, v_reward, 'approved', p_proof, 'Verified via Instagram Graph API')
  ON CONFLICT (task_id, completed_by_user) DO NOTHING;

  IF NOT FOUND THEN
    RETURN 0;
  END IF;

  UPDATE public.users SET points = points + v_reward WHERE id = p_user_id;

  UPDATE public.tasks
  SET points_cost = v_budget - v_reward,
      status = CASE WHEN v_budget = v_reward THEN 'completed' ELSE 'active' END
  WHERE id = p_task_id;

  RETURN v_reward;
END;
$$;

-- Supabase grants EXECUTE to every role by default, so revoke before granting.
REVOKE ALL ON FUNCTION public.next_task() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.create_task(UUID, TEXT, TEXT, TEXT, INTEGER) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.complete_task(UUID, UUID, INTEGER, TEXT) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.next_task() TO authenticated;
GRANT EXECUTE ON FUNCTION public.create_task(UUID, TEXT, TEXT, TEXT, INTEGER) TO service_role;
GRANT EXECUTE ON FUNCTION public.complete_task(UUID, UUID, INTEGER, TEXT) TO service_role;
