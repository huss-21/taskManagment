-- Create teams table
CREATE TABLE public.teams (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  team_leader_id UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create team_memberships table for many-to-many relationship
CREATE TABLE public.team_memberships (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.user_profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('member', 'lead')),
  joined_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(team_id, user_id)
);

-- Add team_id to existing tasks table
ALTER TABLE public.tasks ADD COLUMN team_id UUID REFERENCES public.teams(id) ON DELETE SET NULL;

-- Add team_id to existing clients table  
ALTER TABLE public.clients ADD COLUMN team_id UUID REFERENCES public.teams(id) ON DELETE SET NULL;

-- Enable RLS on teams table
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;

-- Teams policies - team leaders and authenticated users can view teams
CREATE POLICY "Authenticated users can view teams" 
ON public.teams FOR SELECT 
USING (auth.uid() IS NOT NULL);

CREATE POLICY "Team leaders can create teams" 
ON public.teams FOR INSERT 
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.user_profiles 
    WHERE id = auth.uid() AND profile_type = 'team_leader'
  )
);

CREATE POLICY "Team leaders can update teams" 
ON public.teams FOR UPDATE 
USING (
  team_leader_id = auth.uid() OR 
  EXISTS (
    SELECT 1 FROM public.user_profiles 
    WHERE id = auth.uid() AND profile_type = 'team_leader'
  )
);

CREATE POLICY "Team leaders can delete teams" 
ON public.teams FOR DELETE 
USING (
  team_leader_id = auth.uid() OR 
  EXISTS (
    SELECT 1 FROM public.user_profiles 
    WHERE id = auth.uid() AND profile_type = 'team_leader'
  )
);

-- Enable RLS on team_memberships table
ALTER TABLE public.team_memberships ENABLE ROW LEVEL SECURITY;

-- Team memberships policies
CREATE POLICY "Users can view team memberships" 
ON public.team_memberships FOR SELECT 
USING (auth.uid() IS NOT NULL);

CREATE POLICY "Team leaders can manage team memberships" 
ON public.team_memberships FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM public.teams t 
    WHERE t.id = team_id AND t.team_leader_id = auth.uid()
  ) OR 
  EXISTS (
    SELECT 1 FROM public.user_profiles 
    WHERE id = auth.uid() AND profile_type = 'team_leader'
  )
);

-- Create function to update teams updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_teams_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for automatic timestamp updates on teams
CREATE TRIGGER update_teams_updated_at
BEFORE UPDATE ON public.teams
FOR EACH ROW
EXECUTE FUNCTION public.update_teams_updated_at();

-- Create indexes for better performance
CREATE INDEX idx_team_memberships_team_id ON public.team_memberships(team_id);
CREATE INDEX idx_team_memberships_user_id ON public.team_memberships(user_id);
CREATE INDEX idx_tasks_team_id ON public.tasks(team_id);
CREATE INDEX idx_clients_team_id ON public.clients(team_id);