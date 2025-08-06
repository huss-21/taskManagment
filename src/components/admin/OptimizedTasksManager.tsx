import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useOptimizedTasks, Task, UserInfo } from '@/hooks/useOptimizedTasks';
import { useTeams } from '@/hooks/useTeams';
import { useUserProfile } from '@/hooks/useUserProfile';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle 
} from '@/components/ui/dialog';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';
import { Loader2, CalendarIcon, Search, Plus, RotateCcw } from 'lucide-react';
import { EnhancedTaskForm } from './EnhancedTaskForm';
import { toast } from 'sonner';

// Memoized Task Item Component
const TaskItem = React.memo(({ task, onEdit }: { task: Task; onEdit: (task: Task) => void }) => {
  const getPriorityColor = useMemo(() => {
    switch (task.priority) {
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      case 'medium': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'high': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'urgent': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  }, [task.priority]);

  const getStatusColor = useMemo(() => {
    switch (task.status) {
      case 'pending': return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'in_progress': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'completed': return 'bg-green-100 text-green-800 border-green-200';
      case 'cancelled': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  }, [task.status]);

  const isOverdue = useMemo(() => {
    return task.due_date && new Date(task.due_date) < new Date() && task.status !== 'completed';
  }, [task.due_date, task.status]);

  return (
    <div 
      className={`p-4 border rounded-lg hover:shadow-md transition-all duration-200 cursor-pointer ${
        isOverdue ? 'border-red-300 bg-red-50' : 'hover:bg-gray-50'
      }`}
      onClick={() => onEdit(task)}
    >
      <div className="flex justify-between items-start">
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-gray-900 truncate">{task.title}</h3>
          <p className="text-sm text-gray-500 mt-1 line-clamp-2">
            {task.description || 'No description'}
          </p>
        </div>
        <div className="flex items-center gap-2 ml-4">
          <span className={`px-2 py-1 rounded-full text-xs border ${getPriorityColor}`}>
            {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
          </span>
          <span className={`px-2 py-1 rounded-full text-xs border ${getStatusColor}`}>
            {task.status === 'in_progress' ? 'In Progress' : 
             task.status.charAt(0).toUpperCase() + task.status.slice(1)}
          </span>
        </div>
      </div>
      
      <div className="flex justify-between items-center mt-4 text-xs text-gray-500">
        <div className="flex items-center gap-4">
          <span>
            <span className="font-medium">Assigned to:</span> {task.assignee_name || 'Unassigned'}
          </span>
        </div>
        {task.due_date && (
          <div className={`flex items-center gap-1 ${isOverdue ? 'text-red-600 font-medium' : ''}`}>
            <CalendarIcon className="h-3 w-3" />
            <span>Due: {format(new Date(task.due_date), 'PP')}</span>
            {isOverdue && <span className="text-red-600">(Overdue)</span>}
          </div>
        )}
      </div>
    </div>
  );
});

TaskItem.displayName = 'TaskItem';

// Task Form Component
const TaskForm = React.memo(({ 
  task, 
  users, 
  onSubmit, 
  onCancel, 
  isLoading 
}: {
  task: Partial<Task> | null;
  users: UserInfo[];
  onSubmit: (taskData: any) => void;
  onCancel: () => void;
  isLoading: boolean;
}) => {
  const [formData, setFormData] = useState({
    title: task?.title || '',
    description: task?.description || '',
    status: task?.status || 'pending' as Task['status'],
    priority: task?.priority || 'medium' as Task['priority'],
    assigned_to: task?.assigned_to || 'unassigned',
    due_date: task?.due_date || null
  });
  const [date, setDate] = useState<Date | undefined>(
    task?.due_date ? new Date(task.due_date) : undefined
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="title" className="block text-sm font-medium mb-1">
          Title
        </label>
        <Input
          id="title"
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          placeholder="Enter task title"
          required
        />
      </div>
      
      <div>
        <label htmlFor="description" className="block text-sm font-medium mb-1">
          Description
        </label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Enter task description"
          rows={3}
        />
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Priority</label>
          <Select 
            value={formData.priority} 
            onValueChange={(value: Task['priority']) => setFormData({ ...formData, priority: value })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="urgent">Urgent</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">Status</label>
          <Select 
            value={formData.status} 
            onValueChange={(value: Task['status']) => setFormData({ ...formData, status: value })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      
      <div>
        <label className="block text-sm font-medium mb-1">Assigned To</label>
        <Select 
          value={formData.assigned_to} 
          onValueChange={(value) => setFormData({ ...formData, assigned_to: value })}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="unassigned">Unassigned</SelectItem>
            {users.map((user) => (
              <SelectItem key={user.id} value={user.id}>
                {user.name || user.email}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      
      <div>
        <label className="block text-sm font-medium mb-1">Due Date</label>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className="w-full justify-start text-left font-normal"
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {date ? format(date, 'PPP') : <span>Pick a date</span>}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0">
            <Calendar
              mode="single"
              selected={date}
              onSelect={(newDate) => {
                setDate(newDate);
                setFormData({
                  ...formData, 
                  due_date: newDate ? newDate.toISOString() : null
                });
              }}
              initialFocus
            />
          </PopoverContent>
        </Popover>
      </div>
      
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
          {task?.id ? 'Update Task' : 'Create Task'}
        </Button>
      </DialogFooter>
    </form>
  );
});

TaskForm.displayName = 'TaskForm';

const OptimizedTasksManager = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [users, setUsers] = useState<UserInfo[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  
  
  const { 
    fetchTasks: fetchOptimizedTasks, 
    fetchTasksByAssignee,
    fetchUsers: fetchOptimizedUsers, 
    createTask: createOptimizedTask, 
    updateTask: updateOptimizedTask, 
    deleteTask: deleteOptimizedTask,
    fetchCurrentUser,
    invalidateCache,
    getTaskStats,
    isLoading: apiLoading
  } = useOptimizedTasks();
  const { teams } = useTeams();
  
  const { userProfile, isLeader } = useUserProfile();
  
  // Load data efficiently
  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const promises: Promise<any>[] = [];
      
      // Load tasks based on user role
      if (isLeader) {
        promises.push(fetchOptimizedTasks());
        promises.push(fetchOptimizedUsers());
      } else if (userProfile?.id) {
        promises.push(fetchTasksByAssignee(userProfile.id));
      }
      
      const results = await Promise.all(promises);
      
      if (isLeader) {
        const [tasksResult, usersResult] = results;
        if (tasksResult.data) setTasks(tasksResult.data);
        if (usersResult.data) setUsers(usersResult.data);
      } else {
        const [tasksResult] = results;
        if (tasksResult.data) setTasks(tasksResult.data);
      }
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Failed to load data');
    } finally {
      setIsLoading(false);
    }
  }, [isLeader, userProfile?.id, fetchOptimizedTasks, fetchTasksByAssignee, fetchOptimizedUsers]);

  useEffect(() => {
    if (userProfile) {
      loadData();
    }
  }, [userProfile, loadData]);

  // Memoized filtered tasks
  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const searchMatch = 
        task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (task.description && task.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (task.assignee_name && task.assignee_name.toLowerCase().includes(searchTerm.toLowerCase()));
      
      const statusMatch = filterStatus === 'all' || task.status === filterStatus;
      
      return searchMatch && statusMatch;
    });
  }, [tasks, searchTerm, filterStatus]);

  // Memoized task statistics
  const taskStats = useMemo(() => {
    return getTaskStats(tasks, isLeader ? undefined : userProfile?.id);
  }, [tasks, isLeader, userProfile?.id, getTaskStats]);

  const handleCreateTask = async (formData: any) => {
    try {
      const currentUser = await fetchCurrentUser();
      if (!currentUser.data) {
        toast.error('You must be logged in to create tasks');
        return;
      }
      
      const taskToCreate = {
        ...formData,
        created_by: currentUser.data.id,
        assigned_to: formData.assigned_to === 'unassigned' ? null : formData.assigned_to
      };
      
      const result = await createOptimizedTask(taskToCreate);
      
      if (result.success) {
        setIsDialogOpen(false);
        setSelectedTask(null);
        loadData(); // Refresh data
      }
    } catch (error) {
      console.error('Error creating task:', error);
    }
  };

  const handleUpdateTask = async (formData: any) => {
    if (!selectedTask) return;
    
    try {
      const updateData = {
        ...formData,
        assigned_to: formData.assigned_to === 'unassigned' ? null : formData.assigned_to
      };
      
      const result = await updateOptimizedTask(selectedTask.id, updateData);
      
      if (result.success) {
        setIsDialogOpen(false);
        setSelectedTask(null);
        loadData(); // Refresh data
      }
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const handleDeleteTask = async () => {
    if (!selectedTask) return;
    
    try {
      const result = await deleteOptimizedTask(selectedTask.id);
      
      if (result.success) {
        setIsDialogOpen(false);
        setSelectedTask(null);
        loadData(); // Refresh data
      }
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  const openCreateDialog = () => {
    setSelectedTask(null);
    setIsDialogOpen(true);
  };

  const openEditDialog = (task: Task) => {
    setSelectedTask(task);
    setIsDialogOpen(true);
  };

  const handleRefresh = () => {
    invalidateCache();
    loadData();
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Tasks Manager</h2>
          <div className="flex items-center gap-4 mt-2">
            <span className="text-sm text-gray-500">
              Total: {taskStats.total} | Pending: {taskStats.pending} | 
              In Progress: {taskStats.inProgress} | Completed: {taskStats.completed}
              {taskStats.overdue > 0 && (
                <span className="text-red-600 font-medium"> | Overdue: {taskStats.overdue}</span>
              )}
            </span>
          </div>
        </div>
        <div className="flex gap-2">
          {isLeader && (
            <Button onClick={openCreateDialog}>
              <Plus className="h-4 w-4 mr-2" />
              Create Task
            </Button>
          )}
          <Button variant="outline" onClick={handleRefresh}>
            <RotateCcw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>
      
      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 md:items-center justify-between">
        <div className="relative w-full md:max-w-xs">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search tasks..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8"
          />
        </div>
        
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="in_progress">In Progress</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>
      
      {/* Tasks List */}
      {filteredTasks.length === 0 ? (
        <div className="text-center py-12 border rounded-md bg-gray-50">
          <p className="text-xl text-gray-500">
            {searchTerm || filterStatus !== 'all' 
              ? 'No tasks match your filter criteria.' 
              : 'No tasks available. Click "Create Task" to add one.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredTasks.map((task) => (
            <TaskItem key={task.id} task={task} onEdit={openEditDialog} />
          ))}
        </div>
      )}
      
      {/* Task Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {selectedTask ? 'Edit Task' : 'Create New Task'}
            </DialogTitle>
            <DialogDescription>
              {selectedTask ? 'Update task details.' : 'Add a new task for your team.'}
            </DialogDescription>
          </DialogHeader>
          
          <EnhancedTaskForm
            task={selectedTask}
            users={users}
            teams={teams}
            onSubmit={selectedTask ? handleUpdateTask : handleCreateTask}
            onCancel={() => setIsDialogOpen(false)}
            isLoading={apiLoading}
          />
          
          {selectedTask && (
            <div className="mt-4 pt-4 border-t">
              <Button 
                variant="destructive" 
                onClick={handleDeleteTask}
                disabled={apiLoading}
              >
                Delete Task
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default OptimizedTasksManager;