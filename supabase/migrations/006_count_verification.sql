-- =========================================================================
-- Check tasks by count
--
-- Instagram tells apps how many likes or followers there are, never who they
-- are. So the server notes the count when a member starts a task and compares
-- it when they finish. That only works if one member at a time is on a target,
-- so starting a task claims its link for five minutes.
-- =========================================================================

-- One claim per member (primary key) and one per post or profile (unique link).
CREATE TABLE IF NOT EXISTS public.task_claims (
  user_id UUID PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
  task_id UUID NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
  instagram_link TEXT NOT NULL UNIQUE,
  baseline INTEGER, -- the count before the member acts; NULL until it was read
  expires_at TIMESTAMPTZ NOT NULL
);

-- Server only. A member who could read the baseline could wait for someone else's like.
ALTER TABLE public.task_claims ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.task_claims FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.task_claims TO service_role;

-- ---- claim_task: reserve a target for one member -------------------------
-- Returns the member's live claim, or no row when the task is gone or someone
-- else is on the same target.
CREATE OR REPLACE FUNCTION public.claim_task(p_task_id UUID, p_user_id UUID)
RETURNS SETOF public.task_claims
LANGUAGE plpgsql SET search_path = ''
AS $$
DECLARE
  v_link TEXT;
BEGIN
  SELECT t.instagram_link INTO v_link
  FROM public.tasks t
  WHERE t.id = p_task_id AND t.status = 'active' AND t.points_cost > 0 AND t.user_id <> p_user_id;

  IF NOT FOUND THEN
    RETURN;
  END IF;

  -- Pressing Start again keeps the first baseline, or a like given in between would not count.
  RETURN QUERY
    SELECT c.* FROM public.task_claims c
    WHERE c.user_id = p_user_id AND c.task_id = p_task_id AND c.expires_at > now();
  IF FOUND THEN
    RETURN;
  END IF;

  DELETE FROM public.task_claims c
  WHERE c.user_id = p_user_id OR (c.instagram_link = v_link AND c.expires_at <= now());

  RETURN QUERY
    INSERT INTO public.task_claims (user_id, task_id, instagram_link, expires_at)
    VALUES (p_user_id, p_task_id, v_link, now() + interval '5 minutes')
    ON CONFLICT DO NOTHING
    RETURNING *;
END;
$$;

REVOKE ALL ON FUNCTION public.claim_task(UUID, UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_task(UUID, UUID) TO service_role;

-- ---- next_task: head of the caller's queue -------------------------------
-- Replaces the version in migration 004: owners no longer connect Instagram.
-- Skips tasks the caller attempted, targets they were already paid for (the
-- count cannot go up twice) and targets another member is on right now.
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
  LEFT JOIN public.task_claims c ON c.instagram_link = t.instagram_link AND c.expires_at > now()
  WHERE t.status = 'active'
    AND t.points_cost > 0
    AND t.user_id <> auth.uid()
    AND o.banned IS NOT TRUE
    AND o.instagram_username IS NOT NULL
    AND (c.user_id IS NULL OR c.user_id = auth.uid())
    AND NOT EXISTS (
      SELECT 1
      FROM public.actions a
      JOIN public.tasks done ON done.id = a.task_id
      WHERE a.completed_by_user = auth.uid()
        AND (a.task_id = t.id OR (a.status = 'approved' AND done.instagram_link = t.instagram_link))
    )
  -- The task the caller has started stays on top, even when an older one frees up.
  ORDER BY (c.task_id IS NOT DISTINCT FROM t.id) DESC, t.created_at, t.id
  LIMIT 1;
$$;
