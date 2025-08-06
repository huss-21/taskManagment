import { useState, useCallback, useMemo } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface DashboardCounts {
  services: number;
  jobs: number;
  team: number;
  bookings: number;
  clients: number;
  tasks: number;
  completedTasks: number;
}

interface DashboardCacheEntry {
  data: DashboardCounts;
  timestamp: number;
}

// Cache with 2-minute TTL for dashboard stats
const CACHE_TTL = 2 * 60 * 1000;
let dashboardCache: DashboardCacheEntry | null = null;

export const useOptimizedDashboard = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const isCacheValid = useCallback((cache: { timestamp: number } | null): boolean => {
    return cache !== null && Date.now() - cache.timestamp < CACHE_TTL;
  }, []);

  const fetchDashboardCounts = useCallback(async (): Promise<{ data: DashboardCounts | null; error: any }> => {
    // Check cache first
    if (isCacheValid(dashboardCache)) {
      console.log('Returning cached dashboard counts');
      return { data: dashboardCache!.data, error: null };
    }

    setIsLoading(true);
    setError(null);
    
    try {
      console.log('Fetching fresh dashboard counts...');
      
      // Use Promise.all for parallel execution but with a more efficient approach
      const queries = [
        supabase.from('services').select('id', { count: 'exact', head: true }),
        supabase.from('jobs').select('id', { count: 'exact', head: true }),
        supabase.from('user_profiles').select('id', { count: 'exact', head: true }),
        supabase.from('consultation_bookings').select('id', { count: 'exact', head: true }),
        supabase.from('clients').select('id', { count: 'exact', head: true }),
        supabase.from('tasks').select('id', { count: 'exact', head: true }),
        supabase.from('tasks').select('id', { count: 'exact', head: true }).eq('status', 'completed')
      ];

      const [
        servicesData,
        jobsData,
        teamData,
        bookingsData,
        clientsData,
        tasksData,
        completedTasksData
      ] = await Promise.all(queries);
      
      // Check for errors
      const errors = [
        servicesData.error,
        jobsData.error,
        teamData.error,
        bookingsData.error,
        clientsData.error,
        tasksData.error,
        completedTasksData.error
      ].filter(Boolean);

      if (errors.length > 0) {
        throw new Error(`Database errors: ${errors.map(e => e.message).join(', ')}`);
      }
      
      const counts: DashboardCounts = {
        services: servicesData.count || 0,
        jobs: jobsData.count || 0,
        team: teamData.count || 0,
        bookings: bookingsData.count || 0,
        clients: clientsData.count || 0,
        tasks: tasksData.count || 0,
        completedTasks: completedTasksData.count || 0
      };

      // Update cache
      dashboardCache = {
        data: counts,
        timestamp: Date.now()
      };
      
      console.log('Dashboard counts fetched and cached:', counts);
      
      return { data: counts, error: null };
    } catch (error: any) {
      console.error('Error fetching dashboard data:', error);
      setError(error);
      return { data: null, error };
    } finally {
      setIsLoading(false);
    }
  }, [isCacheValid]);

  // Get recent activity (bookings, tasks, etc.)
  const fetchRecentActivity = useCallback(async () => {
    try {
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

      const [recentBookings, recentTasks] = await Promise.all([
        supabase
          .from('consultation_bookings')
          .select('id, firstname, lastname, company, requestdate')
          .gte('requestdate', oneWeekAgo.toISOString())
          .order('requestdate', { ascending: false })
          .limit(5),
        supabase
          .from('tasks')
          .select('id, title, status, created_at')
          .gte('created_at', oneWeekAgo.toISOString())
          .order('created_at', { ascending: false })
          .limit(5)
      ]);

      return {
        recentBookings: recentBookings.data || [],
        recentTasks: recentTasks.data || [],
        error: recentBookings.error || recentTasks.error
      };
    } catch (error: any) {
      console.error('Error fetching recent activity:', error);
      return {
        recentBookings: [],
        recentTasks: [],
        error
      };
    }
  }, []);

  // Invalidate cache
  const invalidateCache = useCallback(() => {
    dashboardCache = null;
    console.log('Dashboard cache invalidated');
  }, []);

  // Simple task completion rate calculation
  const getTaskCompletionRate = useCallback((counts: DashboardCounts) => {
    if (counts.tasks === 0) return 0;
    return Math.round((counts.completedTasks / counts.tasks) * 100);
  }, []);

  return {
    isLoading,
    error,
    fetchDashboardCounts,
    fetchRecentActivity,
    invalidateCache,
    getTaskCompletionRate
  };
};