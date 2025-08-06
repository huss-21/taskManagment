-- Ensure display_name field exists and is properly indexed in user_profiles
-- Add display_name column if it doesn't exist (this will be ignored if column already exists)
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'user_profiles' AND column_name = 'display_name') THEN
        ALTER TABLE public.user_profiles ADD COLUMN display_name text;
    END IF;
END $$;

-- Create index on display_name for better search performance
CREATE INDEX IF NOT EXISTS idx_user_profiles_display_name ON public.user_profiles(display_name);

-- Update existing records to use name as display_name if display_name is null
UPDATE public.user_profiles 
SET display_name = name 
WHERE display_name IS NULL AND name IS NOT NULL;

-- Create function to update display names
CREATE OR REPLACE FUNCTION public.update_user_display_name(user_id uuid, new_display_name text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE public.user_profiles
  SET display_name = new_display_name, 
      updated_at = now()
  WHERE id = user_id;
  
  RETURN FOUND;
END;
$$;

-- Create trigger to auto-populate display_name when name is updated
CREATE OR REPLACE FUNCTION public.sync_display_name()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  -- If display_name is null and name is being set, copy name to display_name
  IF NEW.display_name IS NULL AND NEW.name IS NOT NULL THEN
    NEW.display_name = NEW.name;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create trigger for auto-sync
DROP TRIGGER IF EXISTS sync_display_name_trigger ON public.user_profiles;
CREATE TRIGGER sync_display_name_trigger
  BEFORE INSERT OR UPDATE ON public.user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.sync_display_name();