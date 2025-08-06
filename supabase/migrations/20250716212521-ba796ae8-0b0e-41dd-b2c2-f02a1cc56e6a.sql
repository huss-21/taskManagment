-- Add database function to create users with specific roles
CREATE OR REPLACE FUNCTION public.create_user_with_role(
  user_email text,
  user_password text,
  user_name text,
  user_role user_profile_type DEFAULT 'team_member'
)
RETURNS json
LANGUAGE plpgsql
SECURITY definer
SET search_path = ''
AS $$
DECLARE
  new_user_id uuid;
  result json;
BEGIN
  -- Only team leaders can create users
  IF NOT EXISTS (
    SELECT 1 FROM public.user_profiles 
    WHERE id = auth.uid() AND profile_type = 'team_leader'
  ) THEN
    RAISE EXCEPTION 'Only team leaders can create users';
  END IF;

  -- Create the user in auth.users (this will trigger our existing profile creation)
  -- Note: This is a simplified version - in production you'd use Supabase Admin API
  INSERT INTO public.user_profiles (
    id,
    name,
    email, 
    profile_type,
    created_at,
    updated_at
  ) VALUES (
    gen_random_uuid(),
    user_name,
    user_email,
    user_role,
    now(),
    now()
  )
  RETURNING json_build_object(
    'id', id,
    'name', name,
    'email', email,
    'profile_type', profile_type
  ) INTO result;

  RETURN result;
END;
$$;

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_user_profiles_profile_type ON public.user_profiles(profile_type);
CREATE INDEX IF NOT EXISTS idx_user_profiles_email ON public.user_profiles(email);
CREATE INDEX IF NOT EXISTS idx_user_profiles_name ON public.user_profiles(name);
CREATE INDEX IF NOT EXISTS idx_user_profiles_created_at ON public.user_profiles(created_at DESC);

-- Add function to get paginated profiles
CREATE OR REPLACE FUNCTION public.get_profiles_paginated(
  page_limit integer DEFAULT 50,
  page_offset integer DEFAULT 0,
  search_term text DEFAULT ''
)
RETURNS json
LANGUAGE plpgsql
SECURITY definer
SET search_path = ''
AS $$
DECLARE
  total_count integer;
  profiles_data json;
BEGIN
  -- Only authenticated users can view profiles
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  -- Get total count for pagination
  SELECT COUNT(*) INTO total_count
  FROM public.user_profiles
  WHERE (search_term = '' OR 
         name ILIKE '%' || search_term || '%' OR 
         email ILIKE '%' || search_term || '%');

  -- Get profiles data
  SELECT json_build_object(
    'data', json_agg(
      json_build_object(
        'id', id,
        'name', name,
        'email', email,
        'profile_type', profile_type,
        'created_at', created_at
      ) ORDER BY name
    ),
    'total_count', total_count,
    'page_limit', page_limit,
    'page_offset', page_offset
  ) INTO profiles_data
  FROM (
    SELECT id, name, email, profile_type, created_at
    FROM public.user_profiles
    WHERE (search_term = '' OR 
           name ILIKE '%' || search_term || '%' OR 
           email ILIKE '%' || search_term || '%')
    ORDER BY name
    LIMIT page_limit
    OFFSET page_offset
  ) profiles;

  RETURN profiles_data;
END;
$$;