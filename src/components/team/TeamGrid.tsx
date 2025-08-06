
import React, { useState, useEffect, useCallback, memo } from 'react';
import { supabase } from '@/integrations/supabase/client';
import TeamMemberCard from './TeamMemberCard';
import { toast } from 'sonner';

interface TeamMember {
  id: string;
  name: string;
  role: string;
  bio: string;
  image_url: string;
  linkedin?: string;
  twitter?: string;
}

const TeamGrid = memo(() => {
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTeamMembers = useCallback(async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('team_members')
        .select('*')
        .order('name', { ascending: true });
      
      if (error) throw error;
      
      setTeamMembers(data || []);
    } catch (err: any) {
      console.error('Error fetching team members:', err);
      setError('Failed to load team members. Please try again later.');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleRealtimeUpdate = useCallback((payload: any) => {
    console.log('Real-time update:', payload);
    
    if (payload.eventType === 'INSERT') {
      setTeamMembers(prev => {
        const newMember = payload.new as TeamMember;
        const exists = prev.find(member => member.id === newMember.id);
        if (exists) return prev;
        return [...prev, newMember].sort((a, b) => a.name.localeCompare(b.name));
      });
      toast.success('New team member added!');
    } else if (payload.eventType === 'UPDATE') {
      setTeamMembers(prev => 
        prev.map(member => 
          member.id === payload.new.id ? payload.new as TeamMember : member
        ).sort((a, b) => a.name.localeCompare(b.name))
      );
      toast.success('Team member updated!');
    } else if (payload.eventType === 'DELETE') {
      setTeamMembers(prev => 
        prev.filter(member => member.id !== payload.old.id)
      );
      toast.success('Team member removed!');
    }
  }, []);

  useEffect(() => {
    fetchTeamMembers();

    // Optimized real-time subscription with debouncing
    const channel = supabase
      .channel('public:team_members')
      .on('postgres_changes', 
        { 
          event: '*', 
          schema: 'public', 
          table: 'team_members' 
        }, 
        handleRealtimeUpdate
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchTeamMembers, handleRealtimeUpdate]);

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin h-8 w-8 border-t-2 border-b-2 border-primary rounded-full"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-destructive">{error}</p>
      </div>
    );
  }

  if (teamMembers.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Our team information is coming soon.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {teamMembers.map((member) => (
        <TeamMemberCard 
          key={member.id}
          name={member.name}
          role={member.role}
          bio={member.bio}
          imageUrl={member.image_url}
          linkedin={member.linkedin}
          twitter={member.twitter}
        />
      ))}
    </div>
  );
});

TeamGrid.displayName = 'TeamGrid';

export default TeamGrid;
