import { useState } from 'react';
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
  team_id: string | null;
  due_date: string | null;
  created_at: string;
  updated_at: string;
  assignee_name?: string;
  creator_name?: string;
  team_name?: string;
}

export interface UserInfo {
  id: string;
  name: string | null;
  email: string;
  role: string;
}

interface UserInfoResponse {
  id: string;
  name: string | null;
  email: string;
  role: string;
}

export const useTasks = () => {
  const [isLoading, setIsLoading] = useState(false);

  const fetchTasks = async () => {
    setIsLoading(true);
    try {
      // First get all tasks
      const { data: tasksData, error: tasksError } = await supabase
        .from('tasks')
        .select('*')
        .order('due_date', { ascending: true });
      
      if (tasksError) throw tasksError;
      
      // Then get user names for creators and assignees
      const userIds = new Set<string>();
      tasksData.forEach(task => {
        if (task.created_by) userIds.add(task.created_by);
        if (task.assigned_to) userIds.add(task.assigned_to);
      });
      
      // Fetch user information
      const userInfoMap: Record<string, { name: string | null }> = {};
      
      // Only fetch users if we have user IDs
      if (userIds.size > 0) {
        for (const userId of userIds) {
          const { data } = await supabase.rpc('get_user_info', {
            user_id: userId
          });
          
          if (data && typeof data === 'object' && !Array.isArray(data)) {
            // Safely cast after proper type checking
            const userData = data as unknown as UserInfoResponse;
            userInfoMap[userId] = { 
              name: userData.name || null 
            };
          }
        }
      }
      
      const formattedTasks = tasksData.map(task => ({
        ...task,
        assignee_name: task.assigned_to ? userInfoMap[task.assigned_to]?.name || null : null,
        creator_name: task.created_by ? userInfoMap[task.created_by]?.name || null : null
      }));
      
      console.log('Fetched tasks:', formattedTasks);
      return { data: formattedTasks, error: null };
    } catch (error: any) {
      console.error('Error fetching tasks:', error);
      return { data: null, error };
    } finally {
      setIsLoading(false);
    }
  };

  const fetchTasksByAssignee = async (assigneeId: string) => {
    setIsLoading(true);
    try {
      const { data: tasksData, error: tasksError } = await supabase
        .from('tasks')
        .select('*')
        .eq('assigned_to', assigneeId)
        .order('due_date', { ascending: true });
      
      if (tasksError) throw tasksError;
      
      // Fetch user information
      const userIds = new Set<string>();
      tasksData.forEach(task => {
        if (task.created_by) userIds.add(task.created_by);
        if (task.assigned_to) userIds.add(task.assigned_to);
      });
      
      const userInfoMap: Record<string, { name: string | null }> = {};
      
      // Only fetch users if we have user IDs
      if (userIds.size > 0) {
        for (const userId of userIds) {
          const { data } = await supabase.rpc('get_user_info', {
            user_id: userId
          });
          
          if (data && typeof data === 'object' && !Array.isArray(data)) {
            // Safely cast after proper type checking
            const userData = data as unknown as UserInfoResponse;
            userInfoMap[userId] = { 
              name: userData.name || null 
            };
          }
        }
      }
      
      const formattedTasks = tasksData.map(task => ({
        ...task,
        assignee_name: task.assigned_to ? userInfoMap[task.assigned_to]?.name || null : null,
        creator_name: task.created_by ? userInfoMap[task.created_by]?.name || null : null
      }));
      
      console.log('Fetched tasks for assignee:', formattedTasks);
      return { data: formattedTasks, error: null };
    } catch (error: any) {
      console.error('Error fetching tasks by assignee:', error);
      return { data: null, error };
    } finally {
      setIsLoading(false);
    }
  };

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      // Get all user_profiles which should contain user info
      const { data: usersData, error: usersError } = await supabase
        .from('user_profiles')
        .select('*');
      
      if (usersError) {
        throw usersError;
      }
      
      // Map the data to our UserInfo format
      const users: UserInfo[] = usersData.map(user => ({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.profile_type
      }));
      
      console.log('Fetched users from user_profiles:', users);
      return { data: users, error: null };
    } catch (error: any) {
      console.error('Error fetching users:', error);
      
      // Fallback: Try to get current user if fetching all users fails
      try {
        const { data: { user } } = await supabase.auth.getUser();
        
        if (user) {
          const { data } = await supabase.rpc('get_user_info', {
            user_id: user.id
          });
          
          if (data && typeof data === 'object' && !Array.isArray(data)) {
            // Safely cast after proper type checking
            const userData = data as unknown as UserInfoResponse;
            const currentUser: UserInfo = {
              id: userData.id,
              name: userData.name,
              email: userData.email,
              role: userData.role || 'team_member'
            };
            
            return { data: [currentUser], error: null };
          }
        }
      } catch (fallbackError) {
        console.error('Fallback error:', fallbackError);
      }
      
      return { data: [], error };
    } finally {
      setIsLoading(false);
    }
  };

  const fetchCurrentUser = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        console.log('No user logged in');
        return { data: null, error: null };
      }
      
      // Use the RPC function that bypasses RLS
      const { data } = await supabase.rpc('get_user_info', {
        user_id: user.id
      });
      
      if (!data || typeof data !== 'object') {
        console.error('Error fetching current user info: Invalid data format');
        return { data: null, error: new Error('Invalid data format') };
      }
      
      if (Array.isArray(data)) {
        console.error('Error fetching current user info: Unexpected array format');
        return { data: null, error: new Error('Unexpected data format (array)') };
      }
      
      console.log('Current user info:', data);
      
      // Safely cast after proper type checking
      const userData = data as unknown as UserInfoResponse;
      
      const userInfo: UserInfo = {
        id: userData.id,
        name: userData.name,
        email: userData.email,
        role: userData.role || 'team_member'
      };
      
      return { data: userInfo, error: null };
    } catch (error: any) {
      console.error('Error in fetchCurrentUser:', error);
      return { data: null, error };
    }
  };

  const updateUserInfo = async (userId: string, name: string, role: string) => {
    try {
      console.log('Updating user info:', { userId, name, role });
      
      const { data, error } = await supabase.rpc('update_user_info', {
        user_id: userId,
        user_name: name,
        user_role: role
      });
      
      if (error) {
        console.error('Error updating user info:', error);
        toast.error('Failed to update user info: ' + error.message);
        return { success: false, error };
      }
      
      console.log('User info updated successfully:', data);
      toast.success('User info updated successfully');
      
      return { success: true, data };
    } catch (error: any) {
      console.error('Error in updateUserInfo:', error);
      toast.error('Failed to update user info: ' + (error.message || 'Unknown error'));
      return { success: false, error };
    }
  };

  const createTask = async (taskData: Omit<Task, 'id' | 'created_at' | 'updated_at' | 'assignee_name' | 'creator_name' | 'team_name'>) => {
    setIsLoading(true);
    try {
      // If no creator is specified, try to get the current user ID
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
        .select();
      
      if (error) throw error;
      
      console.log('Task created successfully:', data);
      toast.success('Task created successfully');
      return { success: true, data: data[0] };
    } catch (error: any) {
      console.error('Error creating task:', error);
      toast.error('Failed to create task: ' + (error.message || 'Unknown error'));
      return { success: false, error };
    } finally {
      setIsLoading(false);
    }
  };

  const updateTask = async (id: string, taskData: Partial<Omit<Task, 'id' | 'created_at' | 'updated_at' | 'assignee_name' | 'creator_name' | 'team_name'>>) => {
    setIsLoading(true);
    try {
      const updatedTaskData = {
        ...taskData,
        updated_at: new Date().toISOString()
      };
      
      const { data, error } = await supabase
        .from('tasks')
        .update(updatedTaskData)
        .eq('id', id)
        .select();
      
      if (error) throw error;
      
      console.log('Task updated successfully:', data);
      toast.success('Task updated successfully');
      return { success: true, data: data[0] };
    } catch (error: any) {
      console.error('Error updating task:', error);
      toast.error('Failed to update task: ' + (error.message || 'Unknown error'));
      return { success: false, error };
    } finally {
      setIsLoading(false);
    }
  };

  const deleteTask = async (id: string) => {
    setIsLoading(true);
    try {
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
      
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
  };

  const fetchTasksByTeam = async (teamId: string) => {
    setIsLoading(true);
    try {
      const { data: tasksData, error: tasksError } = await supabase
        .from('tasks')
        .select(`
          *,
          teams(name)
        `)
        .eq('team_id', teamId)
        .order('due_date', { ascending: true });
      
      if (tasksError) throw tasksError;
      
      // Fetch user information
      const userIds = new Set<string>();
      tasksData.forEach(task => {
        if (task.created_by) userIds.add(task.created_by);
        if (task.assigned_to) userIds.add(task.assigned_to);
      });
      
      const userInfoMap: Record<string, { name: string | null }> = {};
      
      if (userIds.size > 0) {
        for (const userId of userIds) {
          const { data } = await supabase.rpc('get_user_info', {
            user_id: userId
          });
          
          if (data && typeof data === 'object' && !Array.isArray(data)) {
            const userData = data as unknown as UserInfoResponse;
            userInfoMap[userId] = { 
              name: userData.name || null 
            };
          }
        }
      }
      
      const formattedTasks = tasksData.map(task => ({
        ...task,
        assignee_name: task.assigned_to ? userInfoMap[task.assigned_to]?.name || null : null,
        creator_name: task.created_by ? userInfoMap[task.created_by]?.name || null : null,
        team_name: task.teams?.name || null
      }));
      
      console.log('Fetched tasks for team:', formattedTasks);
      return { data: formattedTasks, error: null };
    } catch (error: any) {
      console.error('Error fetching tasks by team:', error);
      return { data: null, error };
    } finally {
      setIsLoading(false);
    }
  };

  return {
    isLoading,
    fetchTasks,
    fetchTasksByAssignee,
    fetchTasksByTeam,
    fetchUsers,
    fetchCurrentUser,
    updateUserInfo,
    createTask,
    updateTask,
    deleteTask
  };
};
