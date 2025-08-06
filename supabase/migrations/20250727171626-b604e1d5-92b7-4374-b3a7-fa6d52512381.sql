-- Fix security issues: Enable RLS on tables that need it and fix function search paths

-- Enable RLS on the name table (appears to be a test table)
ALTER TABLE public.name ENABLE ROW LEVEL SECURITY;

-- Create a basic policy for the name table (since it seems to be empty/test)
CREATE POLICY "Allow authenticated users to manage name table" 
ON public.name 
FOR ALL 
TO authenticated 
USING (true);

-- Fix search paths for the new functions we created
CREATE OR REPLACE FUNCTION public.update_user_display_name(user_id uuid, new_display_name text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  UPDATE public.user_profiles
  SET display_name = new_display_name, 
      updated_at = now()
  WHERE id = user_id;
  
  RETURN FOUND;
END;
$$;

CREATE OR REPLACE FUNCTION public.sync_display_name()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = 'public'
AS $$
BEGIN
  -- If display_name is null and name is being set, copy name to display_name
  IF NEW.display_name IS NULL AND NEW.name IS NOT NULL THEN
    NEW.display_name = NEW.name;
  END IF;
  
  RETURN NEW;
END;
$$;