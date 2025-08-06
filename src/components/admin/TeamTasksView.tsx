import React, { useState, useEffect } from 'react';
import { ArrowLeft, Calendar, CheckCircle, Clock, AlertTriangle } from 'lucide-react';
import { format } from 'date-fns';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useTasks, Task } from '@/hooks/useTasks';
import { Team } from '@/hooks/useTeams';
import { EnhancedTaskForm } from './EnhancedTaskForm';
import { useTeams } from '@/hooks/useTeams';
import { useToast } from '@/hooks/use-toast';

interface TeamTasksViewProps {
  team: Team;
  onBack: () => void;
}

export const TeamTasksView: React.FC<TeamTasksViewProps> = ({ team, onBack }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [users, setUsers] = useState<any[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  
  const { fetchTasksByTeam, fetchUsers, createTask, updateTask, deleteTask } = useTasks();
  const { teams: allTeams } = useTeams();
  const { toast } = useToast();

  useEffect(() => {
    loadTeamTasks();
    loadUsers();
    setTeams(allTeams);
  }, [team.id, allTeams]);

  const loadTeamTasks = async () => {
    setLoading(true);
    try {
      const { data, error } = await fetchTasksByTeam(team.id);
      if (error) throw error;
      setTasks(data || []);
    } catch (err: any) {
      toast({
        title: "Error",
        description: `Failed to load team tasks: ${err.message}`,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    try {
      const { data, error } = await fetchUsers();
      if (error) throw error;
      setUsers(data || []);
    } catch (err: any) {
      console.error('Error loading users:', err);
    }
  };

  const handleCreateTask = async (taskData: any) => {
    try {
      const result = await createTask({
        ...taskData,
        team_id: team.id,
      });
      
      if (result.success) {
        toast({
          title: "Success",
          description: "Task created successfully",
        });
        setIsCreateDialogOpen(false);
        loadTeamTasks();
      }
    } catch (err: any) {
      toast({
        title: "Error",
        description: `Failed to create task: ${err.message}`,
        variant: "destructive",
      });
    }
  };

  const handleUpdateTask = async (taskData: any) => {
    if (!selectedTask) return;
    
    try {
      const result = await updateTask(selectedTask.id, taskData);
      
      if (result.success) {
        toast({
          title: "Success",
          description: "Task updated successfully",
        });
        setIsEditDialogOpen(false);
        setSelectedTask(null);
        loadTeamTasks();
      }
    } catch (err: any) {
      toast({
        title: "Error",
        description: `Failed to update task: ${err.message}`,
        variant: "destructive",
      });
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case 'high':
        return <Clock className="h-4 w-4 text-orange-500" />;
      default:
        return <Calendar className="h-4 w-4 text-blue-500" />;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'in_progress':
        return <Clock className="h-4 w-4 text-blue-500" />;
      default:
        return <Calendar className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'in_progress':
        return 'bg-blue-100 text-blue-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return 'bg-red-100 text-red-800';
      case 'high':
        return 'bg-orange-100 text-orange-800';
      case 'medium':
        return 'bg-blue-100 text-blue-800';
      case 'low':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-pulse">Loading team tasks...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="outline" size="sm" onClick={onBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Teams
          </Button>
          <div>
            <h1 className="text-2xl font-bold">{team.name} Tasks</h1>
            <p className="text-muted-foreground">
              {tasks.length} task{tasks.length !== 1 ? 's' : ''} total
            </p>
          </div>
        </div>
        <Button onClick={() => setIsCreateDialogOpen(true)}>
          Create Task for Team
        </Button>
      </div>

      {/* Task Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Calendar className="h-4 w-4 text-gray-500" />
              <div>
                <p className="text-sm text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold">
                  {tasks.filter(t => t.status === 'pending').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Clock className="h-4 w-4 text-blue-500" />
              <div>
                <p className="text-sm text-muted-foreground">In Progress</p>
                <p className="text-2xl font-bold">
                  {tasks.filter(t => t.status === 'in_progress').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <div>
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold">
                  {tasks.filter(t => t.status === 'completed').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="h-4 w-4 text-red-500" />
              <div>
                <p className="text-sm text-muted-foreground">Urgent</p>
                <p className="text-2xl font-bold">
                  {tasks.filter(t => t.priority === 'urgent').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tasks List */}
      {tasks.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Calendar className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold">No tasks yet</h3>
            <p className="text-muted-foreground text-center mb-4">
              This team doesn't have any tasks assigned yet.
            </p>
            <Button onClick={() => setIsCreateDialogOpen(true)}>
              Create First Task
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {tasks.map((task) => (
            <Card key={task.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => {
              setSelectedTask(task);
              setIsEditDialogOpen(true);
            }}>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg">{task.title}</CardTitle>
                    <CardDescription className="mt-1">
                      {task.description || 'No description'}
                    </CardDescription>
                  </div>
                  <div className="flex items-center space-x-2">
                    {getPriorityIcon(task.priority)}
                    {getStatusIcon(task.status)}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Badge className={getStatusColor(task.status)}>
                      {task.status.replace('_', ' ')}
                    </Badge>
                    <Badge className={getPriorityColor(task.priority)}>
                      {task.priority}
                    </Badge>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {task.assigned_to ? (
                      <span>Assigned to: {task.assignee_name}</span>
                    ) : (
                      <span>Unassigned</span>
                    )}
                  </div>
                </div>
                {task.due_date && (
                  <div className="mt-2 text-sm text-muted-foreground">
                    Due: {format(new Date(task.due_date), 'PPP')}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create Task Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create Task for {team.name}</DialogTitle>
            <DialogDescription>
              Create a new task for this team.
            </DialogDescription>
          </DialogHeader>
          <EnhancedTaskForm
            users={users}
            teams={teams}
            onSubmit={handleCreateTask}
            onCancel={() => setIsCreateDialogOpen(false)}
            isLoading={false}
          />
        </DialogContent>
      </Dialog>

      {/* Edit Task Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Task</DialogTitle>
            <DialogDescription>
              Update task details.
            </DialogDescription>
          </DialogHeader>
          {selectedTask && (
            <EnhancedTaskForm
              task={selectedTask}
              users={users}
              teams={teams}
              onSubmit={handleUpdateTask}
              onCancel={() => {
                setIsEditDialogOpen(false);
                setSelectedTask(null);
              }}
              isLoading={false}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};