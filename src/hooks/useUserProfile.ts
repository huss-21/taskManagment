import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  profile_type: 'team_leader' | 'team_member';
  bio: string | null;
  avatar_url: string | null;
  display_name: string | null;
  created_at: string;
  updated_at: string;
}

export const useUserProfile = () => {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isLeader, setIsLeader] = useState(false);

  const fetchUserProfile = async () => {
    try {
      setLoading(true);
      console.log('Starting fetchUserProfile function');
      
      // Get the current session
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        console.log('No session found in fetchUserProfile');
        setUserProfile(null);
        setIsLeader(false);
        return { data: null, error: new Error('Not authenticated') };
      }
      
      console.log('Session found, user ID:', session.user.id);
      
      // Get user profile - direct approach without extras
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', session.user.id)
        .single();
      
      if (error) {
        console.error('Error fetching profile:', error);
        // Try manually creating a minimal profile from session data
        const minimalProfile = {
          id: session.user.id,
          name: session.user.email?.split('@')[0] || 'User',
          email: session.user.email || '',
          profile_type: 'team_member' as const,
          bio: null,
          avatar_url: null,
          display_name: null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        } as UserProfile;
        
        setUserProfile(minimalProfile);
        setIsLeader(false);
        return { data: minimalProfile, error: null };
      }
      
      console.log('Profile fetched successfully:', data);
      setUserProfile(data);
      setIsLeader(data?.profile_type === 'team_leader');
      
      return { data, error: null };
    } catch (error: any) {
      console.error('Error in fetchUserProfile:', error);
      return { data: null, error };
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (profileData: Partial<Omit<UserProfile, 'id' | 'created_at' | 'updated_at'>>) => {
    try {
      setLoading(true);
      
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        toast.error('You must be logged in to update your profile');
        return { success: false, error: new Error('Not authenticated') };
      }
      
      const { data, error } = await supabase
        .from('user_profiles')
        .update({
          ...profileData,
          updated_at: new Date().toISOString()
        })
        .eq('id', session.user.id)
        .select()
        .single();
      
      if (error) throw error;
      
      setUserProfile(data);
      setIsLeader(data?.profile_type === 'team_leader');
      
      toast.success('Profile updated successfully');
      return { success: true, data };
    } catch (error: any) {
      console.error('Error updating profile:', error);
      toast.error('Failed to update profile: ' + error.message);
      return { success: false, error };
    } finally {
      setLoading(false);
    }
  };

  const getAllProfiles = async (searchTerm: string = '', limit: number = 50, offset: number = 0) => {
    try {
      // First try the optimized RPC function
      const { data, error } = await supabase.rpc('get_profiles_paginated', {
        page_limit: limit,
        page_offset: offset,
        search_term: searchTerm
      });
      
      if (error) {
        console.warn('RPC function failed, falling back to direct query:', error);
        
        // Fallback to direct query if RPC fails
        let query = supabase
          .from('user_profiles')
           .select('id, name, email, profile_type, bio, avatar_url, display_name, created_at, updated_at', { count: 'exact' })
          .order('name')
          .range(offset, offset + limit - 1);

        if (searchTerm) {
          query = query.or(`name.ilike.%${searchTerm}%,email.ilike.%${searchTerm}%`);
        }

        const { data: fallbackData, error: fallbackError, count } = await query;
        
        if (fallbackError) throw fallbackError;
        
        return { 
          data: fallbackData || [], 
          totalCount: count || 0,
          error: null 
        };
      }
      
      // Type assertion for the returned JSON structure
      const result = data as unknown as { data: UserProfile[], total_count: number } | null;
      
      return { 
        data: result?.data || [], 
        totalCount: result?.total_count || 0,
        error: null 
      };
    } catch (error: any) {
      console.error('Error fetching all profiles:', error);
      return { data: [], totalCount: 0, error };
    }
  };

  const updateUserProfileType = async (userId: string, profileType: 'team_leader' | 'team_member') => {
    try {
      if (!isLeader) {
        toast.error('Only team leaders can change profile types');
        return { success: false, error: new Error('Unauthorized') };
      }
      
      // Direct update without RPC
      const { data, error } = await supabase
        .from('user_profiles')
        .update({ 
          profile_type: profileType,
          updated_at: new Date().toISOString()
        })
        .eq('id', userId)
        .select();
      
      if (error) throw error;
      
      toast.success(`User profile type updated to ${profileType}`);
      return { success: true, data };
    } catch (error: any) {
      console.error('Error updating user profile type:', error);
      toast.error('Failed to update profile type: ' + error.message);
      return { success: false, error };
    }
  };

  const uploadProfilePicture = async (file: File) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error('No authenticated user');
      }

      // Create a unique filename
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/profile.${fileExt}`;

      // Upload file to storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('profile-pictures')
        .upload(fileName, file, {
          upsert: true // This will replace the existing file if it exists
        });

      if (uploadError) {
        throw new Error(uploadError.message);
      }

      // Get the public URL
      const { data: { publicUrl } } = supabase.storage
        .from('profile-pictures')
        .getPublicUrl(fileName);

      // Update the user profile with the new avatar URL
      const updateResult = await updateProfile({ avatar_url: publicUrl });
      
      if (updateResult.success) {
        toast.success('Profile picture updated successfully');
        return { success: true, url: publicUrl };
      } else {
        throw new Error('Failed to update profile with new picture');
      }
    } catch (err) {
      console.error('Error uploading profile picture:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to upload profile picture';
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const updateUserDisplayName = async (userId: string, displayName: string) => {
    try {
      // Use the database function we created
      const { data, error } = await supabase.rpc('update_user_display_name', {
        user_id: userId,
        new_display_name: displayName
      });

      if (error) {
        throw new Error(error.message);
      }

      if (data) {
        toast.success('Display name updated successfully');
        return { success: true };
      } else {
        throw new Error('Failed to update display name');
      }
    } catch (err) {
      console.error('Error updating display name:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to update display name';
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const createUserWithRole = async (email: string, password: string, name: string, role: 'team_leader' | 'team_member') => {
    try {
      if (!isLeader) {
        toast.error('Only team leaders can create users');
        return { success: false, error: new Error('Unauthorized') };
      }

      // Get current session for authorization
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        toast.error('Not authenticated');
        return { success: false, error: new Error('Not authenticated') };
      }

      console.log('Creating user with session token length:', session.access_token?.length);
      console.log('Session user ID:', session.user?.id);

      // Call the edge function to create user with proper auth
      const { data, error } = await supabase.functions.invoke('create-user', {
        body: {
          email,
          password,
          name,
          role
        },
        headers: {
          Authorization: `Bearer ${session.access_token}`
        }
      });

      if (error) throw error;

      if (data.success) {
        toast.success(`User created successfully as ${role}`);
        return { success: true, data: data.user };
      } else {
        throw new Error(data.error || 'Failed to create user');
      }
    } catch (error: any) {
      console.error('Error creating user:', error);
      toast.error('Failed to create user: ' + error.message);
      return { success: false, error };
    }
  };

  // Optimized initialization with caching and error handling
  useEffect(() => {
    let mounted = true;
    let subscription: any;
    
    const initializeProfile = async () => {
      if (!mounted) return;
      
      try {
        // Check if we already have session data
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
          setLoading(false);
          return;
        }
        
        await fetchUserProfile();
      } catch (error) {
        console.error('Error initializing profile:', error);
        if (mounted) {
          setLoading(false);
        }
      }
    };
    
    const setupAuthListener = () => {
      // Optimized auth state change listener - avoid redundant calls
      const { data: { subscription: authSubscription } } = supabase.auth.onAuthStateChange(
        (event, session) => {
          if (!mounted) return;
          
          console.log('Profile auth state change:', event);
          
          if (event === 'SIGNED_IN' && session) {
            setTimeout(() => {
              if (mounted) fetchUserProfile();
            }, 100); // Defer to avoid blocking
          } else if (event === 'SIGNED_OUT') {
            setUserProfile(null);
            setIsLeader(false);
            setLoading(false);
          }
          // Skip TOKEN_REFRESHED - no need to refetch profile
        }
      );
      
      subscription = authSubscription;
    };
    
    initializeProfile();
    setupAuthListener();
    
    return () => {
      mounted = false;
      subscription?.unsubscribe();
    };
  }, []);

  return {
    userProfile,
    loading,
    isLeader,
    fetchUserProfile,
    createUserWithRole,
    uploadProfilePicture,
    updateUserDisplayName,
    updateProfile: async (profileData) => {
      try {
        setLoading(true);
        
        const { data: { session } } = await supabase.auth.getSession();
        
        if (!session) {
          toast.error('You must be logged in to update your profile');
          return { success: false, error: new Error('Not authenticated') };
        }
        
        const { data, error } = await supabase
          .from('user_profiles')
          .update({
            ...profileData,
            updated_at: new Date().toISOString()
          })
          .eq('id', session.user.id)
          .select()
          .single();
        
        if (error) throw error;
        
        setUserProfile(data);
        setIsLeader(data?.profile_type === 'team_leader');
        
        toast.success('Profile updated successfully');
        return { success: true, data };
      } catch (error: any) {
        console.error('Error updating profile:', error);
        toast.error('Failed to update profile: ' + error.message);
        return { success: false, error };
      } finally {
        setLoading(false);
      }
    },
    getAllProfiles: async (searchTerm: string = '', limit: number = 50, offset: number = 0) => {
      try {
        // First try the optimized RPC function
        const { data, error } = await supabase.rpc('get_profiles_paginated', {
          page_limit: limit,
          page_offset: offset,
          search_term: searchTerm
        });
        
        if (error) {
          console.warn('RPC function failed, falling back to direct query:', error);
          
          // Fallback to direct query if RPC fails
          let query = supabase
            .from('user_profiles')
            .select('id, name, email, profile_type, bio, avatar_url, display_name, created_at, updated_at', { count: 'exact' })
            .order('name')
            .range(offset, offset + limit - 1);

          if (searchTerm) {
            query = query.or(`name.ilike.%${searchTerm}%,email.ilike.%${searchTerm}%`);
          }

          const { data: fallbackData, error: fallbackError, count } = await query;
          
          if (fallbackError) throw fallbackError;
          
          return { 
            data: fallbackData || [], 
            totalCount: count || 0,
            error: null 
          };
        }
        
        // Type assertion for the returned JSON structure
        const result = data as unknown as { data: UserProfile[], total_count: number } | null;
        
        return { 
          data: result?.data || [], 
          totalCount: result?.total_count || 0,
          error: null 
        };
      } catch (error: any) {
        console.error('Error fetching all profiles:', error);
        return { data: [], totalCount: 0, error };
      }
    },
    updateUserProfileType: async (userId: string, profileType: 'team_leader' | 'team_member') => {
      try {
        if (!isLeader) {
          toast.error('Only team leaders can change profile types');
          return { success: false, error: new Error('Unauthorized') };
        }
        
        // Direct update without RPC
        const { data, error } = await supabase
          .from('user_profiles')
          .update({ 
            profile_type: profileType,
            updated_at: new Date().toISOString()
          })
          .eq('id', userId)
          .select();
        
        if (error) throw error;
        
        toast.success(`User profile type updated to ${profileType}`);
        return { success: true, data };
      } catch (error: any) {
        console.error('Error updating user profile type:', error);
        toast.error('Failed to update profile type: ' + error.message);
        return { success: false, error };
      }
    }
  };
};
