-- Fix the get_profiles_paginated function to include display_name field
CREATE OR REPLACE FUNCTION public.get_profiles_paginated(page_limit integer DEFAULT 50, page_offset integer DEFAULT 0, search_term text DEFAULT ''::text)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = 'public'
AS $$
DECLARE
  total_count integer;
  profiles_data json;
  current_user_id uuid;
BEGIN
  -- Get current user from session
  current_user_id := auth.uid();
  
  -- Check if user is authenticated
  IF current_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  -- Check if user is team leader (only team leaders can view all profiles)
  IF NOT EXISTS (
    SELECT 1 FROM public.user_profiles 
    WHERE id = current_user_id AND profile_type = 'team_leader'
  ) THEN
    RAISE EXCEPTION 'Only team leaders can view all profiles';
  END IF;

  -- Get total count for pagination
  SELECT COUNT(*) INTO total_count
  FROM public.user_profiles
  WHERE (search_term = '' OR 
         name ILIKE '%' || search_term || '%' OR 
         email ILIKE '%' || search_term || '%');

  -- Get profiles data with ALL required fields INCLUDING display_name
  SELECT json_build_object(
    'data', COALESCE(json_agg(
      json_build_object(
        'id', id,
        'name', name,
        'email', email,
        'profile_type', profile_type,
        'bio', bio,
        'avatar_url', avatar_url,
        'display_name', display_name,
        'created_at', created_at,
        'updated_at', updated_at
      ) ORDER BY name
    ), '[]'::json),
    'total_count', total_count,
    'page_limit', page_limit,
    'page_offset', page_offset
  ) INTO profiles_data
  FROM (
    SELECT id, name, email, profile_type, bio, avatar_url, display_name, created_at, updated_at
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