import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useUserProfile } from '@/hooks/useUserProfile';
import { useOptimizedTasks, Task } from '@/hooks/useOptimizedTasks';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { EnhancedMessagingSystem } from '@/components/messaging/EnhancedMessagingSystem';
import { 
  CalendarIcon, 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  TrendingUp, 
  Target,
  Calendar,
  User,
  RotateCcw
} from 'lucide-react';
import { format, isToday, isTomorrow, isThisWeek } from 'date-fns';

// Memoized Task Stats Card
const TaskStatsCard = React.memo(({ 
  title, 
  value, 
  icon: Icon, 
  color,
  description 
}: {
  title: string;
  value: number;
  icon: React.ElementType;
  color: string;
  description?: string;
}) => (
  <Card className="transition-all duration-200 hover:shadow-md">
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
      <div className={`p-2 rounded-full ${color}`}>
        <Icon className="h-4 w-4" />
      </div>
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-bold text-foreground">{value}</div>
      {description && (
        <p className="text-xs text-muted-foreground mt-1">{description}</p>
      )}
    </CardContent>
  </Card>
));

// Memoized Task Item Component
const TaskItem = React.memo(({ task, onUpdate }: { task: Task; onUpdate: () => void }) => {
  const [isUpdating, setIsUpdating] = useState(false);

  const handleStatusUpdate = useCallback(async (newStatus: string) => {
    setIsUpdating(true);
    try {
      // Update task status logic here
      onUpdate();
    } catch (error) {
      console.error('Error updating task:', error);
    } finally {
      setIsUpdating(false);
    }
  }, [onUpdate]);

  const getPriorityColor = useCallback((priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-100 dark:bg-red-900/20';
      case 'medium': return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/20';
      case 'low': return 'text-green-600 bg-green-100 dark:bg-green-900/20';
      default: return 'text-gray-600 bg-gray-100 dark:bg-gray-900/20';
    }
  }, []);

  const getStatusColor = useCallback((status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-500';
      case 'in_progress': return 'bg-blue-500';
      case 'pending': return 'bg-yellow-500';
      default: return 'bg-gray-400';
    }
  }, []);

  const getDueDateText = useCallback((dueDate: string | null) => {
    if (!dueDate) return null;
    
    const date = new Date(dueDate);
    if (isToday(date)) return 'Due today';
    if (isTomorrow(date)) return 'Due tomorrow';
    if (isThisWeek(date)) return `Due ${format(date, 'EEEE')}`;
    return `Due ${format(date, 'MMM dd')}`;
  }, []);

  return (
    <div className="p-4 rounded-lg border bg-card transition-all duration-200 hover:shadow-sm">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <div className={`w-3 h-3 rounded-full ${getStatusColor(task.status)}`} />
            <h4 className="font-medium text-sm truncate">{task.title}</h4>
            <Badge variant="outline" className={`text-xs px-2 py-0 ${getPriorityColor(task.priority)}`}>
              {task.priority}
            </Badge>
          </div>
          
          {task.description && (
            <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
              {task.description}
            </p>
          )}
          
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            {task.due_date && (
              <span className="flex items-center gap-1">
                <CalendarIcon className="h-3 w-3" />
                {getDueDateText(task.due_date)}
              </span>
            )}
            <span className="capitalize">{task.status.replace('_', ' ')}</span>
          </div>
        </div>
        
        {task.status !== 'completed' && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleStatusUpdate('completed')}
            disabled={isUpdating}
            className="ml-2 h-7 px-2 text-xs"
          >
            {isUpdating ? 'Updating...' : 'Complete'}
          </Button>
        )}
      </div>
    </div>
  );
});

const OptimizedTeamDashboard: React.FC = () => {
  const { userProfile: profile, loading: profileLoading } = useUserProfile();
  const { isLoading: tasksLoading } = useOptimizedTasks();
  
  const [refreshing, setRefreshing] = useState(false);

  // Simplified data for now
  const userTasks = [];
  const taskStats = { total: 0, completed: 0, pending: 0, inProgress: 0, overdue: 0 };
  const upcomingTasks = [];

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  const handleTaskUpdate = useCallback(() => {
    // Placeholder
  }, []);

  if (profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="p-6 max-w-md">
          <CardHeader>
            <CardTitle className="text-center">Access Denied</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-center text-muted-foreground">
              Please log in to access your dashboard.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
        <main className="overflow-auto">
          <div className="p-6 space-y-6">
            {/* Welcome Message */}
            <Card className="bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20">
              <CardContent className="pt-6">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-primary/10 rounded-full">
                    <Target className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="font-semibold">Welcome back, {profile.name}!</h2>
                    <p className="text-sm text-muted-foreground">
                      You have {taskStats.pending} pending tasks and {taskStats.inProgress} in progress.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Task Statistics */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <TaskStatsCard
                title="Total Tasks"
                value={taskStats.total}
                icon={CalendarIcon}
                color="bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400"
                description="Assigned to you"
              />
              <TaskStatsCard
                title="Completed"
                value={taskStats.completed}
                icon={CheckCircle}
                color="bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400"
                description={taskStats.total > 0 ? `${Math.round((taskStats.completed / taskStats.total) * 100)}% completion rate` : ""}
              />
              <TaskStatsCard
                title="In Progress"
                value={taskStats.inProgress}
                icon={Clock}
                color="bg-yellow-100 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400"
                description="Currently working on"
              />
              <TaskStatsCard
                title="Overdue"
                value={taskStats.overdue}
                icon={AlertCircle}
                color="bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400"
                description="Need immediate attention"
              />
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              {/* Upcoming Tasks */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5" />
                    Upcoming Tasks
                  </CardTitle>
                  <CardDescription>
                    Your next priorities sorted by due date
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {tasksLoading ? (
                    <div className="space-y-3">
                      {[...Array(3)].map((_, i) => (
                        <div key={i} className="animate-pulse p-3 rounded border">
                          <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                          <div className="h-3 bg-muted rounded w-1/2"></div>
                        </div>
                      ))}
                    </div>
                  ) : upcomingTasks.length > 0 ? (
                    <div className="space-y-3">
                      {upcomingTasks.map((task) => (
                        <TaskItem
                          key={task.id}
                          task={task}
                          onUpdate={handleTaskUpdate}
                        />
                      ))}
                      <Button asChild variant="outline" className="w-full">
                        <Link to="/team/tasks">View All Tasks</Link>
                      </Button>
                    </div>
                  ) : (
                    <div className="text-center py-6">
                      <Calendar className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">No upcoming tasks</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Performance Overview */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Your Performance
                  </CardTitle>
                  <CardDescription>
                    Track your productivity and achievements
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="text-center p-3 bg-muted rounded-lg">
                        <div className="text-xl font-bold text-primary">{taskStats.completed}</div>
                        <p className="text-xs text-muted-foreground">Completed</p>
                      </div>
                      <div className="text-center p-3 bg-muted rounded-lg">
                        <div className="text-xl font-bold text-primary">
                          {taskStats.total > 0 ? Math.round((taskStats.completed / taskStats.total) * 100) : 0}%
                        </div>
                        <p className="text-xs text-muted-foreground">Success Rate</p>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Monthly Goal</span>
                        <span>{Math.min(taskStats.completed, 20)}/20</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div 
                          className="bg-primary h-2 rounded-full transition-all duration-300" 
                          style={{ width: `${Math.min((taskStats.completed / 20) * 100, 100)}%` }}
                        ></div>
                      </div>
                    </div>

                    {taskStats.overdue > 0 && (
                      <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-900/10 rounded-lg">
                        <AlertCircle className="h-4 w-4 text-red-600" />
                        <p className="text-sm text-red-800 dark:text-red-400">
                          You have {taskStats.overdue} overdue task{taskStats.overdue !== 1 ? 's' : ''}
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>
  );
};

export default OptimizedTeamDashboard;