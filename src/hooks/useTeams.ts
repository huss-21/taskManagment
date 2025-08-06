import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface Team {
  id: string;
  name: string;
  description?: string;
  team_leader_id?: string;
  created_at: string;
  updated_at: string;
  team_leader?: {
    id: string;
    name: string;
    email: string;
  };
  members?: TeamMember[];
  member_count?: number;
}

export interface TeamMember {
  id: string;
  team_id: string;
  user_id: string;
  role: 'member' | 'lead';
  joined_at: string;
  user: {
    id: string;
    name: string;
    email: string;
    profile_type: string;
  };
}

export interface TeamMembership {
  id: string;
  team_id: string;
  user_id: string;
  role: 'member' | 'lead';
  joined_at: string;
}

export const useTeams = () => {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTeams = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data: teamsData, error: teamsError } = await supabase
        .from('teams')
        .select(`
          *,
          team_leader:user_profiles!teams_team_leader_id_fkey(id, name, email)
        `)
        .order('created_at', { ascending: false });

      if (teamsError) throw teamsError;

      // Fetch member counts for each team
      const teamsWithCounts = await Promise.all(
        (teamsData || []).map(async (team) => {
          const { count } = await supabase
            .from('team_memberships')
            .select('*', { count: 'exact', head: true })
            .eq('team_id', team.id);

          return {
            ...team,
            member_count: count || 0
          };
        })
      );

      setTeams(teamsWithCounts);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch teams');
    } finally {
      setLoading(false);
    }
  };

  const createTeam = async (teamData: {
    name: string;
    description?: string;
    team_leader_id?: string;
  }) => {
    try {
      setError(null);
      
      const { data, error } = await supabase
        .from('teams')
        .insert([teamData])
        .select()
        .single();

      if (error) throw error;

      await fetchTeams();
      return { success: true, data };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create team';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const updateTeam = async (id: string, teamData: {
    name?: string;
    description?: string;
    team_leader_id?: string;
  }) => {
    try {
      setError(null);
      
      const { data, error } = await supabase
        .from('teams')
        .update(teamData)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      await fetchTeams();
      return { success: true, data };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update team';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const deleteTeam = async (id: string) => {
    try {
      setError(null);
      
      const { error } = await supabase
        .from('teams')
        .delete()
        .eq('id', id);

      if (error) throw error;

      await fetchTeams();
      return { success: true };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete team';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const fetchTeamMembers = async (teamId: string) => {
    try {
      const { data, error } = await supabase
        .from('team_memberships')
        .select(`
          *,
          user:user_profiles(id, name, email, profile_type)
        `)
        .eq('team_id', teamId)
        .order('joined_at', { ascending: true });

      if (error) throw error;
      return { success: true, data: data as TeamMember[] };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch team members';
      return { success: false, error: errorMessage };
    }
  };

  const addTeamMember = async (teamId: string, userId: string, role: 'member' | 'lead' = 'member') => {
    try {
      setError(null);
      
      const { data, error } = await supabase
        .from('team_memberships')
        .insert([{ team_id: teamId, user_id: userId, role }])
        .select()
        .single();

      if (error) throw error;

      return { success: true, data };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to add team member';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const removeTeamMember = async (teamId: string, userId: string) => {
    try {
      setError(null);
      
      const { error } = await supabase
        .from('team_memberships')
        .delete()
        .eq('team_id', teamId)
        .eq('user_id', userId);

      if (error) throw error;

      return { success: true };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to remove team member';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const updateMemberRole = async (teamId: string, userId: string, role: 'member' | 'lead') => {
    try {
      setError(null);
      
      const { data, error } = await supabase
        .from('team_memberships')
        .update({ role })
        .eq('team_id', teamId)
        .eq('user_id', userId)
        .select()
        .single();

      if (error) throw error;

      return { success: true, data };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update member role';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  useEffect(() => {
    fetchTeams();
  }, []);

  return {
    teams,
    loading,
    error,
    fetchTeams,
    createTeam,
    updateTeam,
    deleteTeam,
    fetchTeamMembers,
    addTeamMember,
    removeTeamMember,
    updateMemberRole
  };
};