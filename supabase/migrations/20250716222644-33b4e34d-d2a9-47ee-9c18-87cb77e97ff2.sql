-- Fix RLS policies for tasks table to use user_profiles instead of admin_profiles

-- Drop existing policies
DROP POLICY IF EXISTS "Team leaders can perform all actions on tasks" ON tasks;
DROP POLICY IF EXISTS "Team members can update their assigned tasks" ON tasks;
DROP POLICY IF EXISTS "Team members can view assigned tasks" ON tasks;

-- Create new policies using user_profiles table
CREATE POLICY "Team leaders can perform all actions on tasks" 
ON tasks 
FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM user_profiles 
    WHERE user_profiles.id = auth.uid() 
    AND user_profiles.profile_type = 'team_leader'
  )
);

CREATE POLICY "Team members can view their assigned tasks" 
ON tasks 
FOR SELECT 
USING (
  assigned_to = auth.uid() 
  OR EXISTS (
    SELECT 1 FROM user_profiles 
    WHERE user_profiles.id = auth.uid() 
    AND user_profiles.profile_type = 'team_leader'
  )
);

CREATE POLICY "Team members can update their assigned tasks" 
ON tasks 
FOR UPDATE 
USING (
  assigned_to = auth.uid() 
  OR EXISTS (
    SELECT 1 FROM user_profiles 
    WHERE user_profiles.id = auth.uid() 
    AND user_profiles.profile_type = 'team_leader'
  )
);

CREATE POLICY "Team leaders can insert tasks" 
ON tasks 
FOR INSERT 
WITH CHECK (
  EXISTS (
    SELECT 1 FROM user_profiles 
    WHERE user_profiles.id = auth.uid() 
    AND user_profiles.profile_type = 'team_leader'
  )
);

CREATE POLICY "Team leaders can delete tasks" 
ON tasks 
FOR DELETE 
USING (
  EXISTS (
    SELECT 1 FROM user_profiles 
    WHERE user_profiles.id = auth.uid() 
    AND user_profiles.profile_type = 'team_leader'
  )
);