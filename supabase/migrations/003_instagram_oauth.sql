-- Instagram OAuth connection fields for real task verification via Meta Graph API
ALTER TABLE public.users
ADD COLUMN IF NOT EXISTS instagram_ig_user_id TEXT,
ADD COLUMN IF NOT EXISTS instagram_access_token TEXT,
ADD COLUMN IF NOT EXISTS instagram_token_expires_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS instagram_connected_at TIMESTAMPTZ;

-- Cache Instagram media ID for like-task verification (comments API)
ALTER TABLE public.tasks
ADD COLUMN IF NOT EXISTS instagram_media_id TEXT;

COMMENT ON COLUMN public.users.instagram_access_token IS 'Server-side only. Never expose to client.';
COMMENT ON COLUMN public.tasks.instagram_media_id IS 'Instagram Graph media ID for like tasks.';
