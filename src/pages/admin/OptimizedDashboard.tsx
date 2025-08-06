import React, { useEffect, useState, useMemo } from 'react';
import { useUserProfile } from '@/hooks/useUserProfile';
import { useOptimizedDashboard } from '@/hooks/useOptimizedDashboard';
import { useOptimizedTasks } from '@/hooks/useOptimizedTasks';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import EnhancedTaskManager from '@/components/admin/EnhancedTaskManager';
import { Badge } from '@/components/ui/badge';
import { 
  Users, 
  Briefcase, 
  Calendar, 
  Building2, 
  CheckCircle, 
  Clock, 
  AlertTriangle,
  TrendingUp,
  Activity,
  RotateCcw
} from 'lucide-react';

// Memoized Stats Card Component
const StatsCard = React.memo(({ 
  title, 
  value, 
  icon: Icon, 
  description, 
  trend,
  color = "blue" 
}: {
  title: string;
  value: number | string;
  icon: React.ElementType;
  description?: string;
  trend?: string;
  color?: "blue" | "green" | "yellow" | "red" | "purple";
}) => {
  const colorClasses = useMemo(() => {
    const colors = {
      blue: "text-primary bg-primary/10",
      green: "text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/20", 
      yellow: "text-yellow-600 dark:text-yellow-400 bg-yellow-100 dark:bg-yellow-900/20",
      red: "text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/20",
      purple: "text-purple-600 dark:text-purple-400 bg-purple-100 dark:bg-purple-900/20"
    };
    return colors[color];
  }, [color]);

  return (
    <Card className="transition-all duration-200 hover:shadow-md">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <div className={`p-2 rounded-full ${colorClasses}`}>
          <Icon className="h-4 w-4" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-foreground">{value}</div>
        {description && (
          <p className="text-xs text-muted-foreground mt-1">{description}</p>
        )}
        {trend && (
          <p className="text-xs text-green-600 dark:text-green-400 mt-1">{trend}</p>
        )}
      </CardContent>
    </Card>
  );
});

const OptimizedAdminDashboard: React.FC = () => {
  const { userProfile: profile, loading: profileLoading } = useUserProfile();
  const { isLoading: dashboardLoading, error: dashboardError } = useOptimizedDashboard();
  const { isLoading: tasksLoading } = useOptimizedTasks();

  const [refreshing, setRefreshing] = useState(false);

  // Simplified stats for display
  const taskStats = { total: 0, completed: 0, pending: 0, inProgress: 0 };
  const recentActivities: Array<{ title: string; description: string }> = [];
  const performanceData = { weeklyProgress: 75 };
  const isLoading = profileLoading || dashboardLoading || tasksLoading;
  const hasError = dashboardError;

  const handleRefresh = async () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  if (profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!profile || profile.profile_type !== 'team_leader') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="p-6 max-w-md">
          <CardHeader>
            <CardTitle className="text-center">Access Denied</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-center text-muted-foreground">
              You don't have permission to access the admin dashboard.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Admin Dashboard</h1>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={refreshing}
            className="hidden sm:flex"
          >
            <RotateCcw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Badge variant="outline">Welcome, {profile.name}</Badge>
        </div>
      </div>

      {hasError && (
        <Card className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/10">
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="h-4 w-4 text-red-600" />
              <p className="text-sm text-red-800 dark:text-red-400">
                Unable to load some dashboard data. Please try refreshing.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Key Metrics Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Team Members"
          value={0}
          icon={Users}
          description="Active team members"
          color="blue"
        />
        <StatsCard
          title="Active Projects"
          value={0}
          icon={Briefcase}
          description="Currently in progress"
          color="green"
        />
        <StatsCard
          title="Completed Tasks"
          value={taskStats.completed}
          icon={CheckCircle}
          description={`${Math.round((taskStats.completed / Math.max(taskStats.total, 1)) * 100)}% completion rate`}
          color="green"
        />
        <StatsCard
          title="Pending Tasks"
          value={taskStats.pending}
          icon={Clock}
          description="Awaiting action"
          color="yellow"
        />
      </div>

      {/* Dashboard Content Sections */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Activities */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Recent Activities
            </CardTitle>
            <CardDescription>
              Latest updates and changes in your workspace
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-2">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="animate-pulse flex space-x-4">
                    <div className="rounded-full bg-muted h-8 w-8"></div>
                    <div className="flex-1 space-y-1">
                      <div className="h-3 bg-muted rounded w-3/4"></div>
                      <div className="h-2 bg-muted rounded w-1/2"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : recentActivities && recentActivities.length > 0 ? (
              <div className="space-y-3">
                {recentActivities.slice(0, 5).map((activity, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{activity.title}</p>
                      <p className="text-xs text-muted-foreground">{activity.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">
                No recent activities to display
              </p>
            )}
          </CardContent>
        </Card>

        {/* Performance Overview */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Performance Overview
            </CardTitle>
            <CardDescription>
              Team productivity and project metrics
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-3 bg-muted rounded-lg">
                  <div className="text-lg font-bold text-primary">{taskStats.total}</div>
                  <p className="text-xs text-muted-foreground">Total Tasks</p>
                </div>
                <div className="text-center p-3 bg-muted rounded-lg">
                  <div className="text-lg font-bold text-green-600">
                    {Math.round((taskStats.completed / Math.max(taskStats.total, 1)) * 100)}%
                  </div>
                  <p className="text-xs text-muted-foreground">Completion Rate</p>
                </div>
              </div>
              
              {performanceData && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Weekly Progress</span>
                    <span>{performanceData.weeklyProgress}%</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div 
                      className="bg-primary h-2 rounded-full transition-all duration-300" 
                      style={{ width: `${performanceData.weeklyProgress}%` }}
                    ></div>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tasks Management Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Tasks Management
          </CardTitle>
          <CardDescription>
            Manage and monitor team tasks and assignments
          </CardDescription>
        </CardHeader>
        <CardContent>
          <EnhancedTaskManager />
        </CardContent>
      </Card>
    </div>
  );
};

export default OptimizedAdminDashboard;