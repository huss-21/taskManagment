
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface DashboardCounts {
  services: number;
  jobs: number;
  team: number;
  bookings: number;
  clients: number;
}

export const useDashboard = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchDashboardCounts = async (): Promise<{ data: DashboardCounts | null; error: any }> => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Fetch counts for each table
      const [servicesData, jobsData, teamData, bookingsData, clientsData] = await Promise.all([
        supabase.from('services').select('id', { count: 'exact', head: true }),
        supabase.from('jobs').select('id', { count: 'exact', head: true }),
        supabase.from('team_members').select('id', { count: 'exact', head: true }),
        supabase.from('consultation_bookings').select('id', { count: 'exact', head: true }),
        supabase.from('clients').select('id', { count: 'exact', head: true })
      ]);
      
      if (servicesData.error) throw new Error(`Error fetching services: ${servicesData.error.message}`);
      if (jobsData.error) throw new Error(`Error fetching jobs: ${jobsData.error.message}`);
      if (teamData.error) throw new Error(`Error fetching team members: ${teamData.error.message}`);
      if (bookingsData.error) throw new Error(`Error fetching bookings: ${bookingsData.error.message}`);
      if (clientsData.error) throw new Error(`Error fetching clients: ${clientsData.error.message}`);
      
      const counts = {
        services: servicesData.count || 0,
        jobs: jobsData.count || 0,
        team: teamData.count || 0,
        bookings: bookingsData.count || 0,
        clients: clientsData.count || 0
      };
      
      console.log('Dashboard counts fetched:', counts);
      
      return { data: counts, error: null };
    } catch (error: any) {
      console.error('Error fetching dashboard data:', error);
      setError(error);
      return { data: null, error };
    } finally {
      setIsLoading(false);
    }
  };

  return {
    isLoading,
    error,
    fetchDashboardCounts
  };
};
