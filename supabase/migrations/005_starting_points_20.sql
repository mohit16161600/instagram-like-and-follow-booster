-- New accounts start with 20 points instead of 50. Existing balances stay as they are.
-- Keep the number equal to POINTS.STARTING_BALANCE in src/lib/constants/app.ts.
ALTER TABLE public.users ALTER COLUMN points SET DEFAULT 20;

-- The signup trigger now uses the column default, so the number lives in one place.
-- CREATE OR REPLACE drops the search_path set in migration 004, so it is set again here.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.users (id, email)
  VALUES (new.id, new.email);
  RETURN new;
END;
$$;
