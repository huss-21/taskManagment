import { ReactNode, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { 
  LayoutDashboard, 
  Briefcase, 
  Users, 
  Settings, 
  FileText, 
  Calendar, 
  LogOut, 
  UserCircle,
  Building,
  List,
  GraduationCap,
  Eye,
  MessageSquare
} from 'lucide-react';
import { useUserProfile } from '@/hooks/useUserProfile';
import { ThemeToggle } from '../theme/ThemeToggle';
import { useAdminTheme } from '../theme/AdminThemeProvider';
import { EnhancedMessagingSystem } from '@/components/messaging/EnhancedMessagingSystem';
import { Badge } from '@/components/ui/badge';
import { NotificationBanner } from '@/components/notifications/NotificationBanner';
import { useNotifications } from '@/hooks/useNotifications';

interface AdminLayoutProps {
  children: ReactNode;
}

const AdminSidebar = ({ onMessagingToggle, hasUnreadMessages }: { 
  onMessagingToggle: () => void; 
  hasUnreadMessages: boolean; 
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { userProfile, isLeader } = useUserProfile();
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
    { name: 'Admin Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Calendar', path: '/admin/calendar', icon: Calendar },
    { name: 'Tasks', path: '/admin/tasks', icon: List },
    { name: 'Teams', path: '/admin/teams', icon: Users },
    { name: 'Academy', path: '/admin/academy', icon: GraduationCap },
    { name: 'Jobs', path: '/admin/jobs', icon: Briefcase },
    { name: 'Services', path: '/admin/services', icon: Settings },
    { name: 'Blog Posts', path: '/admin/blog', icon: FileText },
    { name: 'Webinars', path: '/admin/webinars', icon: Calendar },
    { name: 'Clients', path: '/admin/clients', icon: Building },
  ];
  
  if (isLeader) {
    navigationItems.push({ name: 'User Profiles', path: '/admin/profiles', icon: UserCircle });
  }

  const isActivePath = (path: string) => location.pathname === path;

  return (
    <div className="w-64 bg-card border-r border-border h-screen fixed left-0 top-0 flex flex-col">
      <div className="p-4 border-b border-border">
        <img 
          src={theme === 'dark' ? "/TechLinkLogoWhite.svg" : "/TechLinkLogo.svg"}
          alt="Tech Link Admin" 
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
                <p className="text-sm font-medium">{userProfile.display_name || userProfile.name || 'User'}</p>
                <p className="text-xs text-muted-foreground">{userProfile.profile_type === 'team_leader' ? 'Team Leader' : 'Team Member'}</p>
              </div>
            </div>
            <ThemeToggle />
          </div>
        </div>
      )}

      <nav className="flex-1 p-4 overflow-y-auto">
        {navigationItems.map((item) => (
          <Link
            key={item.name}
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
        ))}
        
        {/* Messages */}
        <button
          onClick={onMessagingToggle}
          className="w-full flex items-center gap-3 rounded-md px-3 py-2 mb-2 text-sm font-medium text-foreground hover:bg-accent relative"
        >
          <MessageSquare className="h-5 w-5" />
          <span>Messages</span>
          {hasUnreadMessages && (
            <Badge variant="destructive" className="ml-auto h-5 w-5 p-0 flex items-center justify-center text-xs">
              •
            </Badge>
          )}
        </button>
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

const AdminLayout = ({ children }: AdminLayoutProps) => {
  const [isMessagingOpen, setIsMessagingOpen] = useState(false);
  const { notifications, removeNotification, clearAllNotifications } = useNotifications();

  return (
    <div className="flex h-screen w-full bg-background">
      <AdminSidebar 
        onMessagingToggle={() => setIsMessagingOpen(!isMessagingOpen)}
        hasUnreadMessages={false}
      />
      <main className="flex-1 p-6 ml-64 overflow-auto flex flex-col">
        <div className="w-full flex-grow">
          {children}
        </div>
      </main>
      
      {/* Notification Banner */}
      <NotificationBanner 
        notifications={notifications}
        onRemove={removeNotification}
        onClearAll={clearAllNotifications}
      />
      
      {/* Enhanced Messaging System */}
      <EnhancedMessagingSystem 
        isOpen={isMessagingOpen} 
        onToggle={() => setIsMessagingOpen(!isMessagingOpen)} 
      />
    </div>
  );
};

export default AdminLayout;
