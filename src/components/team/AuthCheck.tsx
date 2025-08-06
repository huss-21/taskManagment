
import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface TeamAuthCheckProps {
  children: React.ReactNode;
}

const TeamAuthCheck = ({ children }: TeamAuthCheckProps) => {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [profileType, setProfileType] = useState<string | null>(null);
  const navigate = useNavigate();

  // Optimized auth check - single query combining session and profile
  const checkAuth = useCallback(async () => {
    try {
      setIsLoading(true);
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError || !session) {
        navigate('/member/login');
        return false;
      }

      // Single optimized query
      const { data: profileData, error: profileError } = await supabase
        .from('user_profiles')
        .select('profile_type')
        .eq('id', session.user.id)
        .maybeSingle();

      if (profileError || !profileData) {
        await supabase.auth.signOut();
        navigate('/member/login');
        return false;
      }

      setProfileType(profileData.profile_type);
      
      // Allow both team leaders and team members to access team routes
      if (profileData.profile_type === 'team_leader' || profileData.profile_type === 'team_member') {
        setIsAuthenticated(true);
        return true;
      }

      // If profile type is not recognized, sign out and redirect
      await supabase.auth.signOut();
      navigate('/member/login');
      return false;
    } catch (error) {
      console.error('Team auth check error:', error);
      navigate('/member/login');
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
          
          console.log('Team auth state change:', event);
          
          if (event === 'SIGNED_OUT') {
            setIsAuthenticated(false);
            setProfileType(null);
            navigate('/member/login');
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
        console.error('Error setting up team auth:', error);
        if (isMounted) {
          setIsLoading(false);
          navigate('/member/login');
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

  if (!isAuthenticated || (profileType !== 'team_member' && profileType !== 'team_leader')) {
    return null;
  }

  return <>{children}</>;
};

export default TeamAuthCheck;
