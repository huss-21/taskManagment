import { useState, useCallback, useMemo } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  created_by: string;
  assigned_to: string | null;
  team_id?: string | null;
  due_date: string | null;
  created_at: string;
  updated_at: string;
  category?: string;
  assignee_name?: string;
  creator_name?: string;
}

export interface UserInfo {
  id: string;
  name: string | null;
  email: string;
  role: string;
}

interface TaskCacheEntry {
  data: Task[];
  timestamp: number;
  userId?: string;
}

interface UserCacheEntry {
  data: UserInfo[];
  timestamp: number;
}

// Cache with 5-minute TTL
const CACHE_TTL = 5 * 60 * 1000;
let taskCache: TaskCacheEntry | null = null;
let userCache: UserCacheEntry | null = null;

export const useOptimizedTasks = () => {
  const [isLoading, setIsLoading] = useState(false);

  // Check if cache is valid
  const isCacheValid = useCallback((cache: { timestamp: number } | null): boolean => {
    return cache !== null && Date.now() - cache.timestamp < CACHE_TTL;
  }, []);

  // Optimized fetch tasks with caching and batched user lookups
  const fetchTasks = useCallback(async () => {
    // Check cache first
    if (isCacheValid(taskCache)) {
      console.log('Returning cached tasks');
      return { data: taskCache!.data, error: null };
    }

    setIsLoading(true);
    try {
      // Fetch tasks
      const { data: tasksData, error: tasksError } = await supabase
        .from('tasks')
        .select('*')
        .order('due_date', { ascending: true });
      
      if (tasksError) throw tasksError;

      // Get all unique user IDs in one go
      const userIds = new Set<string>();
      tasksData.forEach(task => {
        if (task.created_by) userIds.add(task.created_by);
        if (task.assigned_to) userIds.add(task.assigned_to);
      });

      let userInfoMap: Record<string, { name: string | null; email: string }> = {};

      // Batch fetch user profiles if we have user IDs
      if (userIds.size > 0) {
        const { data: profilesData, error: profilesError } = await supabase
          .from('user_profiles')
          .select('id, name, email')
          .in('id', Array.from(userIds));

        if (!profilesError && profilesData) {
          userInfoMap = profilesData.reduce((acc, profile) => {
            acc[profile.id] = { name: profile.name, email: profile.email };
            return acc;
          }, {} as Record<string, { name: string | null; email: string }>);
        }
      }

      // Enrich tasks with user names
      const enrichedTasks: Task[] = tasksData.map(task => ({
        ...task,
        status: task.status as Task['status'],
        priority: task.priority as Task['priority'],
        assignee_name: task.assigned_to ? userInfoMap[task.assigned_to]?.name || null : null,
        creator_name: task.created_by ? userInfoMap[task.created_by]?.name || null : null
      }));

      // Update cache
      taskCache = {
        data: enrichedTasks,
        timestamp: Date.now()
      };

      console.log('Tasks fetched and cached:', enrichedTasks);
      return { data: enrichedTasks, error: null };
    } catch (error: any) {
      console.error('Error fetching tasks:', error);
      return { data: null, error };
    } finally {
      setIsLoading(false);
    }
  }, [isCacheValid]);

  // Optimized fetch tasks by assignee
  const fetchTasksByAssignee = useCallback(async (assigneeId: string) => {
    // Check cache first
    if (isCacheValid(taskCache) && taskCache?.userId === assigneeId) {
      console.log('Returning cached user tasks');
      return { data: taskCache.data.filter(task => task.assigned_to === assigneeId), error: null };
    }

    setIsLoading(true);
    try {
      const { data: tasksData, error: tasksError } = await supabase
        .from('tasks')
        .select('*')
        .eq('assigned_to', assigneeId)
        .order('due_date', { ascending: true });
      
      if (tasksError) throw tasksError;

      // Get unique user IDs for creator names
      const userIds = new Set<string>();
      tasksData.forEach(task => {
        if (task.created_by) userIds.add(task.created_by);
      });

      let userInfoMap: Record<string, { name: string | null; email: string }> = {};

      if (userIds.size > 0) {
        const { data: profilesData, error: profilesError } = await supabase
          .from('user_profiles')
          .select('id, name, email')
          .in('id', Array.from(userIds));

        if (!profilesError && profilesData) {
          userInfoMap = profilesData.reduce((acc, profile) => {
            acc[profile.id] = { name: profile.name, email: profile.email };
            return acc;
          }, {} as Record<string, { name: string | null; email: string }>);
        }
      }

      const enrichedTasks: Task[] = tasksData.map(task => ({
        ...task,
        status: task.status as Task['status'],
        priority: task.priority as Task['priority'],
        assignee_name: task.assigned_to ? userInfoMap[task.assigned_to]?.name || null : null,
        creator_name: task.created_by ? userInfoMap[task.created_by]?.name || null : null
      }));

      // Update cache for this specific user
      taskCache = {
        data: enrichedTasks,
        timestamp: Date.now(),
        userId: assigneeId
      };

      console.log('User tasks fetched and cached:', enrichedTasks);
      return { data: enrichedTasks, error: null };
    } catch (error: any) {
      console.error('Error fetching tasks by assignee:', error);
      return { data: null, error };
    } finally {
      setIsLoading(false);
    }
  }, [isCacheValid]);

  // Optimized fetch users with caching
  const fetchUsers = useCallback(async () => {
    // Check cache first
    if (isCacheValid(userCache)) {
      console.log('Returning cached users');
      return { data: userCache!.data, error: null };
    }

    setIsLoading(true);
    try {
      const { data: usersData, error: usersError } = await supabase
        .from('user_profiles')
        .select('id, name, email, profile_type')
        .order('name');
      
      if (usersError) throw usersError;

      const users: UserInfo[] = usersData.map(user => ({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.profile_type
      }));

      // Update cache
      userCache = {
        data: users,
        timestamp: Date.now()
      };

      console.log('Users fetched and cached:', users);
      return { data: users, error: null };
    } catch (error: any) {
      console.error('Error fetching users:', error);
      return { data: [], error };
    } finally {
      setIsLoading(false);
    }
  }, [isCacheValid]);

  // Get current user info
  const fetchCurrentUser = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        return { data: null, error: null };
      }

      const { data: profileData, error: profileError } = await supabase
        .from('user_profiles')
        .select('id, name, email, profile_type')
        .eq('id', user.id)
        .single();

      if (profileError) throw profileError;

      const userInfo: UserInfo = {
        id: profileData.id,
        name: profileData.name,
        email: profileData.email,
        role: profileData.profile_type
      };

      return { data: userInfo, error: null };
    } catch (error: any) {
      console.error('Error fetching current user:', error);
      return { data: null, error };
    }
  }, []);

  // Create task and invalidate cache
  const createTask = useCallback(async (taskData: Omit<Task, 'id' | 'created_at' | 'updated_at' | 'assignee_name' | 'creator_name'>) => {
    setIsLoading(true);
    try {
      if (!taskData.created_by) {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          throw new Error('User must be logged in to create tasks');
        }
        taskData.created_by = user.id;
      }
      
      const { data, error } = await supabase
        .from('tasks')
        .insert([taskData])
        .select()
        .single();
      
      if (error) throw error;

      // Invalidate cache
      taskCache = null;
      
      console.log('Task created successfully:', data);
      toast.success('Task created successfully');
      return { success: true, data };
    } catch (error: any) {
      console.error('Error creating task:', error);
      toast.error('Failed to create task: ' + (error.message || 'Unknown error'));
      return { success: false, error };
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Update task and invalidate cache
  const updateTask = useCallback(async (id: string, taskData: Partial<Omit<Task, 'id' | 'created_at' | 'updated_at' | 'assignee_name' | 'creator_name'>>) => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('tasks')
        .update({
          ...taskData,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;

      // Invalidate cache
      taskCache = null;
      
      console.log('Task updated successfully:', data);
      toast.success('Task updated successfully');
      return { success: true, data };
    } catch (error: any) {
      console.error('Error updating task:', error);
      toast.error('Failed to update task: ' + (error.message || 'Unknown error'));
      return { success: false, error };
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Delete task and invalidate cache
  const deleteTask = useCallback(async (id: string) => {
    setIsLoading(true);
    try {
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', id);
      
      if (error) throw error;

      // Invalidate cache
      taskCache = null;
      
      console.log('Task deleted successfully');
      toast.success('Task deleted successfully');
      return { success: true };
    } catch (error: any) {
      console.error('Error deleting task:', error);
      toast.error('Failed to delete task: ' + (error.message || 'Unknown error'));
      return { success: false, error };
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Invalidate caches manually
  const invalidateCache = useCallback(() => {
    taskCache = null;
    userCache = null;
    console.log('Cache invalidated');
  }, []);

  // Get cached task stats without making new requests
  const getTaskStats = useCallback((tasks: Task[], userId?: string) => {
    const filteredTasks = userId ? tasks.filter(task => task.assigned_to === userId) : tasks;
    
    return {
      total: filteredTasks.length,
      pending: filteredTasks.filter(t => t.status === 'pending').length,
      inProgress: filteredTasks.filter(t => t.status === 'in_progress').length,
      completed: filteredTasks.filter(t => t.status === 'completed').length,
      overdue: filteredTasks.filter(t => 
        t.due_date && new Date(t.due_date) < new Date() && t.status !== 'completed'
      ).length
    };
  }, []);

  return {
    isLoading,
    fetchTasks,
    fetchTasksByAssignee,
    fetchUsers,
    fetchCurrentUser,
    createTask,
    updateTask,
    deleteTask,
    invalidateCache,
    getTaskStats
  };
};