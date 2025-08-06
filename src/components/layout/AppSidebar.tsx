import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  MessageCircle, 
  Calendar, 
  FileText, 
  Settings,
  UserCheck,
  Briefcase,
  BookOpen,
  Globe
} from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";

interface AppSidebarProps {
  userRole: 'admin' | 'team' | null;
  onMessagingToggle: () => void;
  hasUnreadMessages?: boolean;
}

export function AppSidebar({ userRole, onMessagingToggle, hasUnreadMessages = false }: AppSidebarProps) {
  const { state } = useSidebar();
  const location = useLocation();
  const currentPath = location.pathname;
  const collapsed = state === 'collapsed';

  const isActive = (path: string) => currentPath === path || currentPath.startsWith(path);
  
  const getNavCls = ({ isActive }: { isActive: boolean }) =>
    isActive ? "bg-primary text-primary-foreground font-medium" : "hover:bg-muted/50";

  const adminItems = [
    { title: "Dashboard", url: "/admin/dashboard", icon: LayoutDashboard },
    { title: "Team", url: "/admin/team", icon: Users },
    { title: "Clients", url: "/admin/clients", icon: UserCheck },
    { title: "Services", url: "/admin/services", icon: Briefcase },
    { title: "Jobs", url: "/admin/jobs", icon: FileText },
    { title: "Blog", url: "/admin/blog", icon: BookOpen },
    { title: "Webinars", url: "/admin/webinars", icon: Globe },
    { title: "Academy", url: "/admin/academy", icon: Calendar },
    { title: "Profiles", url: "/admin/profiles", icon: Settings },
  ];

  const teamItems = [
    { title: "Dashboard", url: "/team/dashboard", icon: LayoutDashboard },
    { title: "My Tasks", url: "/team/tasks", icon: FileText },
    { title: "Calendar", url: "/team/calendar", icon: Calendar },
    { title: "Profile", url: "/team/profile", icon: Users },
    { title: "Messages", url: "#", icon: MessageCircle, isAction: true as const },
  ];

  const items = userRole === 'admin' ? adminItems : teamItems;

  return (
    <Sidebar className={collapsed ? "w-14" : "w-60"}>
      <SidebarTrigger className="m-2 self-end" />
      
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>{userRole === 'admin' ? 'Admin Panel' : 'Team Panel'}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  {'isAction' in item && item.isAction ? (
                    <SidebarMenuButton onClick={onMessagingToggle} className="hover:bg-muted/50">
                      <item.icon className="mr-2 h-4 w-4" />
                      {!collapsed && <span>{item.title}</span>}
                      {!collapsed && hasUnreadMessages && (
                        <Badge variant="destructive" className="ml-auto h-5 px-1.5 text-xs">
                          •
                        </Badge>
                      )}
                      {collapsed && hasUnreadMessages && (
                        <div className="absolute top-1 right-1 w-2 h-2 bg-destructive rounded-full" />
                      )}
                    </SidebarMenuButton>
                  ) : (
                    <SidebarMenuButton asChild>
                      <NavLink to={item.url} className={getNavCls}>
                        <item.icon className="mr-2 h-4 w-4" />
                        {!collapsed && <span>{item.title}</span>}
                      </NavLink>
                    </SidebarMenuButton>
                  )}
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Communication section for admin users */}
        {userRole === 'admin' && (
          <SidebarGroup>
            <SidebarGroupLabel>Communication</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton onClick={onMessagingToggle} className="hover:bg-muted/50">
                    <MessageCircle className="mr-2 h-4 w-4" />
                    {!collapsed && (
                      <div className="flex items-center justify-between w-full">
                        <span>Messages</span>
                        {hasUnreadMessages && (
                          <Badge variant="destructive" className="h-5 px-1.5 text-xs">
                            •
                          </Badge>
                        )}
                      </div>
                    )}
                    {collapsed && hasUnreadMessages && (
                      <div className="absolute top-1 right-1 w-2 h-2 bg-destructive rounded-full" />
                    )}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>
    </Sidebar>
  );
}