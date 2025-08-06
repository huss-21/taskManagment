-- Remove the old function that doesn't actually create auth users
DROP FUNCTION IF EXISTS public.create_user_with_role(text, text, text, user_profile_type);