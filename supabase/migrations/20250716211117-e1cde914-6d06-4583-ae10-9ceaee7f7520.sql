-- Fix RLS issues identified by linter

-- Enable RLS on missing tables
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.name ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_process_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;

-- Add policies for leads table
CREATE POLICY "Allow authenticated users to manage leads" 
ON public.leads 
FOR ALL 
TO authenticated 
USING (true);

-- Add policies for blog_subscriptions table  
CREATE POLICY "Allow public to subscribe to blog" 
ON public.blog_subscriptions 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Allow authenticated users to view subscriptions" 
ON public.blog_subscriptions 
FOR SELECT 
TO authenticated 
USING (true);

-- Add policies for client_process_steps table
CREATE POLICY "Allow authenticated users to manage client process steps" 
ON public.client_process_steps 
FOR ALL 
TO authenticated 
USING (true);

-- Add policies for team_members table
CREATE POLICY "Allow public to view team members" 
ON public.team_members 
FOR SELECT 
USING (true);

CREATE POLICY "Allow authenticated users to manage team members" 
ON public.team_members 
FOR ALL 
TO authenticated 
USING (true);

-- Add policies for jobs table  
CREATE POLICY "Allow public to view jobs" 
ON public.jobs 
FOR SELECT 
USING (true);

CREATE POLICY "Allow authenticated users to manage jobs" 
ON public.jobs 
FOR ALL 
TO authenticated 
USING (true);

-- Create automatic user profile creation trigger
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY definer
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.user_profiles (id, name, email, profile_type, created_at, updated_at)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    NEW.email,
    'team_member'::user_profile_type,
    now(),
    now()
  );
  RETURN NEW;
END;
$$;

-- Create trigger for automatic user profile creation
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();