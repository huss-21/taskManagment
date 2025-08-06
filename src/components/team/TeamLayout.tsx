
import { ReactNode } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { 
  LayoutDashboard, 
  Calendar, 
  List,
  LogOut, 
  UserCircle,
  MessageCircle
} from 'lucide-react';
import { useUserProfile } from '@/hooks/useUserProfile';
import { ThemeToggle } from '../theme/ThemeToggle';
import { useAdminTheme } from '../theme/AdminThemeProvider';

interface TeamLayoutProps {
  children: ReactNode;
  onMessagingToggle?: () => void;
  isMessagingOpen?: boolean;
}

const TeamSidebar = ({ onMessagingToggle }: { onMessagingToggle?: () => void }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { userProfile } = useUserProfile();
  const { theme } = useAdminTheme();
  
  const handleLogout = async () => {
    try {
      // Check if we have a session before trying to sign out
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session) {
        const { error } = await supabase.auth.signOut();
        if (error && error.message !== 'Auth session missing!') {
          throw error;
        }
      }
      
      toast.success('Logged out successfully');
      navigate('/admin/login');
    } catch (error: any) {
      console.error('Error logging out:', error);
      // Don't show error toast for session missing errors
      if (!error.message?.includes('Auth session missing')) {
        toast.error(error.message || 'Failed to log out');
      }
      // Always navigate to login even on error
      navigate('/admin/login');
    }
  };

  const navigationItems = [
    { name: 'Dashboard', path: '/team/dashboard', icon: LayoutDashboard },
    { name: 'My Tasks', path: '/team/tasks', icon: List },
    { name: 'Calendar', path: '/team/calendar', icon: Calendar },
    { name: 'Profile', path: '/team/profile', icon: UserCircle },
    { name: 'Messages', path: '#messages', icon: MessageCircle, isAction: true },
  ];

  const isActivePath = (path: string) => location.pathname === path;

  return (
    <div className="w-64 bg-card border-r border-border h-screen fixed left-0 top-0 flex flex-col">
      <div className="p-4 border-b border-border">
        <img 
          src={theme === 'dark' ? "/TechLinkLogoWhite.svg" : "/TechLinkLogo.svg"}
          alt="Tech Link Team" 
          className="h-8 w-auto"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.onerror = null;
            target.src = "/tech-link-logo-fallback.svg"; 
          }}
        />
      </div>

      {userProfile && (
        <div className="p-4 border-b border-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center text-white text-sm font-medium mr-3">
                {userProfile.name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div>
                <p className="text-sm font-medium">{userProfile.name || 'User'}</p>
                <p className="text-xs text-muted-foreground">Team Member</p>
              </div>
            </div>
            <ThemeToggle />
          </div>
        </div>
      )}

      <nav className="flex-1 p-4 overflow-y-auto">
        {navigationItems.map((item) => (
          <div key={item.name}>
            {'isAction' in item && item.isAction ? (
              <button
                onClick={onMessagingToggle}
                className={`w-full flex items-center gap-3 rounded-md px-3 py-2 mb-2 text-sm font-medium text-foreground hover:bg-accent`}
              >
                <item.icon className="h-5 w-5" />
                <span>{item.name}</span>
              </button>
            ) : (
              <Link
                to={item.path}
                className={`flex items-center gap-3 rounded-md px-3 py-2 mb-2 text-sm font-medium ${
                  isActivePath(item.path)
                    ? 'bg-primary text-white'
                    : 'text-foreground hover:bg-accent'
                }`}
              >
                <item.icon className="h-5 w-5" />
                <span>{item.name}</span>
              </Link>
            )}
          </div>
        ))}
      </nav>

      <div className="p-4 border-t border-border">
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 rounded-md border border-border px-3 py-2 text-sm font-medium hover:bg-accent"
        >
          <LogOut className="h-4 w-4" />
          <span>Log out</span>
        </button>
      </div>
    </div>
  );
};

const TeamLayout = ({ children, onMessagingToggle }: TeamLayoutProps) => {
  return (
    <div className="flex h-screen w-full bg-background">
      <TeamSidebar onMessagingToggle={onMessagingToggle} />
      <main className="flex-1 p-6 ml-64 overflow-auto flex flex-col">
        <div className="w-full flex-grow">
          {children}
        </div>
      </main>
    </div>
  );
};

export default TeamLayout;
