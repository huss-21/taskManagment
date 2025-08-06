
import { useEffect, useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import IdleTimer from '@/components/admin/IdleTimer';

// Time in milliseconds before auto-logout (30 minutes)
const SESSION_TIMEOUT = 30 * 60 * 1000;

interface AuthCheckProps {
  children: React.ReactNode;
}

const AuthCheck = ({ children }: AuthCheckProps) => {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const navigate = useNavigate();

  // Handle logout due to inactivity
  const handleInactiveTimeout = useCallback(() => {
    console.log('User inactive for too long, logging out');
    toast.info('You have been logged out due to inactivity');
    handleLogout();
  }, []);

  // Function to handle logout
  const handleLogout = useCallback(async () => {
    try {
      await supabase.auth.signOut();
      setIsAuthenticated(false);
      navigate('/admin/login');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  }, [navigate]);

  // Optimized auth check - single query combining session and profile
  const checkAuth = useCallback(async () => {
    try {
      setIsLoading(true);
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError || !session) {
        navigate('/admin/login');
        return false;
      }

      // Single optimized query
      const { data: profileData, error: profileError } = await supabase
        .from('user_profiles')
        .select('profile_type')
        .eq('id', session.user.id)
        .maybeSingle();

      if (profileError) {
        console.error('Profile query error:', profileError);
        toast.error('Authentication error. Please try logging in again.');
        await supabase.auth.signOut();
        navigate('/admin/login');
        return false;
      }

      if (!profileData) {
        console.log('No profile found, user may need profile setup');
        toast.error('User profile not found. Please contact your administrator.');
        await supabase.auth.signOut();
        navigate('/admin/login');
        return false;
      }

      // Check if user is team_member - they should be redirected
      if (profileData.profile_type === 'team_member') {
        toast.info('Redirecting to team dashboard');
        navigate('/team/dashboard');
        return false;
      }

      // Must be team_leader to access admin
      if (profileData.profile_type !== 'team_leader') {
        toast.error('Access denied. Admin privileges required.');
        await supabase.auth.signOut();
        navigate('/admin/login');
        return false;
      }

      setIsAuthenticated(true);
      return true;
    } catch (error) {
      console.error('Auth check error:', error);
      toast.error('Authentication failed. Please try again.');
      navigate('/admin/login');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    let isMounted = true;
    let subscription: any;

    const setupAuth = async () => {
      try {
        // Set up auth state listener FIRST
        const { data: { subscription: authSubscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
          if (!isMounted) return;
          
          console.log('Auth state change:', event);
          
          if (event === 'SIGNED_OUT') {
            setIsAuthenticated(false);
            navigate('/admin/login');
          } else if (event === 'SIGNED_IN' && session) {
            // Defer the auth check to avoid race conditions
            setTimeout(() => {
              if (isMounted) checkAuth();
            }, 100);
          } else if (event === 'TOKEN_REFRESHED' && session) {
            // Re-validate on token refresh
            setTimeout(() => {
              if (isMounted) checkAuth();
            }, 100);
          }
        });

        subscription = authSubscription;

        // THEN check for existing session
        if (isMounted) {
          await checkAuth();
        }
      } catch (error) {
        console.error('Error setting up auth:', error);
        if (isMounted) {
          setIsLoading(false);
          navigate('/admin/login');
        }
      }
    };

    setupAuth();

    return () => {
      isMounted = false;
      subscription?.unsubscribe();
    };
  }, [checkAuth, navigate]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-2">Verifying authentication...</span>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <>
      <IdleTimer 
        timeout={SESSION_TIMEOUT}
        onTimeout={handleInactiveTimeout}
      />
      {children}
    </>
  );
};

export default AuthCheck;
