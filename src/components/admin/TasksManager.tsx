import { useState, useEffect } from 'react';
import { useTasks, Task, UserInfo } from '@/hooks/useTasks';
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
import { format, isValid } from 'date-fns';
import { Loader2, CalendarIcon, Search } from 'lucide-react';
import { toast } from 'sonner';

const TasksManager = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [users, setUsers] = useState<UserInfo[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    status: 'pending' as 'pending' | 'in_progress' | 'completed' | 'cancelled',
    priority: 'medium' as 'low' | 'medium' | 'high' | 'urgent',
    assigned_to: 'unassigned',
    due_date: null as string | null
  });
  
  const { 
    fetchTasks, 
    fetchTasksByAssignee,
    fetchUsers, 
    createTask, 
    updateTask, 
    deleteTask,
    fetchCurrentUser
  } = useTasks();
  
  const { userProfile, isLeader } = useUserProfile();
  
  const loadTasks = async () => {
    setIsLoading(true);
    try {
      let tasksData;
      
      if (isLeader) {
        const { data, error } = await fetchTasks();
        if (error) throw error;
        tasksData = data || [];
      } else {
        const currentUser = userProfile?.id;
        if (!currentUser) {
          console.error('Cannot load tasks: User ID not available');
          toast.error('Failed to load tasks: User not authenticated');
          setTasks([]);
          return;
        }
        
        const { data, error } = await fetchTasksByAssignee(currentUser);
        if (error) throw error;
        tasksData = data || [];
      }
      
      console.log('Tasks loaded:', tasksData);
      setTasks(tasksData);
    } catch (err: any) {
      console.error('Error loading tasks:', err);
      toast.error(`Failed to load tasks: ${err.message || 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };
  
  const loadUsers = async () => {
    try {
      const { data, error } = await fetchUsers();
      if (error) throw error;
      
      if (data) {
        console.log('Users loaded:', data);
        setUsers(data);
      }
    } catch (err: any) {
      console.error('Error loading users:', err);
      toast.error(`Failed to load team members: ${err.message || 'Unknown error'}`);
    }
  };
  
  useEffect(() => {
    loadTasks();
    if (isLeader) {
      loadUsers();
    }
  }, [isLeader, userProfile]);
  
  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const { data: currentUser } = await fetchCurrentUser();
      if (!currentUser) {
        toast.error('You must be logged in to create tasks');
        return;
      }
      
      const taskToCreate = {
        ...newTask,
        created_by: currentUser.id,
        team_id: null
      };
      
      if (taskToCreate.assigned_to === 'unassigned') {
        taskToCreate.assigned_to = null;
      }
      
      const result = await createTask(taskToCreate);
      
      if (result.success) {
        toast.success('Task created successfully');
        setNewTask({
          title: '',
          description: '',
          status: 'pending',
          priority: 'medium',
          assigned_to: 'unassigned',
          due_date: null
        });
        setIsCreateDialogOpen(false);
        setDate(undefined);
        loadTasks();
      }
    } catch (err: any) {
      console.error('Error creating task:', err);
      toast.error(`Failed to create task: ${err.message || 'Unknown error'}`);
    }
  };
  
  const handleUpdateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedTask) return;
    
    try {
      const { id, assignee_name, creator_name, ...taskWithoutId } = selectedTask;
      
      if (taskWithoutId.assigned_to === 'unassigned') {
        taskWithoutId.assigned_to = null;
      }
      
      const result = await updateTask(id, taskWithoutId);
      
      if (result.success) {
        toast.success('Task updated successfully');
        setIsEditDialogOpen(false);
        loadTasks();
      }
    } catch (err: any) {
      console.error('Error updating task:', err);
      toast.error(`Failed to update task: ${err.message || 'Unknown error'}`);
    }
  };
  
  const handleDeleteTask = async () => {
    if (!selectedTask) return;
    
    try {
      const result = await deleteTask(selectedTask.id);
      
      if (result.success) {
        toast.success('Task deleted successfully');
        setIsEditDialogOpen(false);
        loadTasks();
      }
    } catch (err: any) {
      console.error('Error deleting task:', err);
      toast.error(`Failed to delete task: ${err.message || 'Unknown error'}`);
    }
  };
  
  const openEditDialog = (task: Task) => {
    const taskWithUnassigned = {
      ...task,
      assigned_to: task.assigned_to || 'unassigned'
    };
    setSelectedTask(taskWithUnassigned);
    setIsEditDialogOpen(true);
  };
  
  const getPriorityBadgeColor = (priority: string) => {
    switch (priority) {
      case 'low':
        return 'bg-green-100 text-green-800';
      case 'medium':
        return 'bg-blue-100 text-blue-800';
      case 'high':
        return 'bg-yellow-100 text-yellow-800';
      case 'urgent':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };
  
  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-gray-100 text-gray-800';
      case 'in_progress':
        return 'bg-blue-100 text-blue-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };
  
  const filteredTasks = tasks.filter(task => {
    const searchMatch = 
      task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (task.description && task.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (task.assignee_name && task.assignee_name.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const statusMatch = filterStatus === 'all' || task.status === filterStatus;
    
    return searchMatch && statusMatch;
  });
  
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Tasks Manager</h2>
        <div className="flex gap-2">
          {isLeader && (
            <Button onClick={() => setIsCreateDialogOpen(true)}>Create New Task</Button>
          )}
          <Button variant="outline" onClick={loadTasks}>Refresh</Button>
        </div>
      </div>
      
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
        
        <div className="flex gap-2">
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      
      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="text-center py-12 border rounded-md">
          <p className="text-xl text-gray-500">
            {searchTerm || filterStatus !== 'all' 
              ? 'No tasks match your filter criteria.' 
              : 'No tasks available. Click "Create New Task" to add one.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredTasks.map((task) => (
            <div 
              key={task.id} 
              className="p-4 border rounded-lg hover:bg-gray-50 transition cursor-pointer"
              onClick={() => openEditDialog(task)}
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-medium">{task.title}</h3>
                  <p className="text-sm text-gray-500 mt-1 line-clamp-2">{task.description || 'No description'}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-1 rounded-full text-xs ${getPriorityBadgeColor(task.priority)}`}>
                    {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
                  </span>
                  <span className={`px-2 py-1 rounded-full text-xs ${getStatusBadgeColor(task.status)}`}>
                    {task.status === 'in_progress' ? 'In Progress' : task.status.charAt(0).toUpperCase() + task.status.slice(1)}
                  </span>
                </div>
              </div>
              <div className="flex justify-between items-center mt-4 text-xs text-gray-500">
                <div>
                  <span className="font-medium">Assigned to:</span> {task.assignee_name || 'Unassigned'}
                </div>
                {task.due_date && (
                  <div>
                    <span className="font-medium">Due:</span> {format(new Date(task.due_date), 'PP')}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Create New Task</DialogTitle>
            <DialogDescription>
              Add a new task for your team.
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleCreateTask} className="space-y-4">
            <div>
              <label htmlFor="title" className="block text-sm font-medium mb-1">
                Title
              </label>
              <Input
                id="title"
                value={newTask.title}
                onChange={(e) => setNewTask({...newTask, title: e.target.value})}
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
                value={newTask.description}
                onChange={(e) => setNewTask({...newTask, description: e.target.value})}
                placeholder="Enter task description"
                rows={3}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="priority" className="block text-sm font-medium mb-1">
                  Priority
                </label>
                <Select 
                  value={newTask.priority} 
                  onValueChange={(value: 'low' | 'medium' | 'high' | 'urgent') => setNewTask({...newTask, priority: value})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select priority" />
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
                <label htmlFor="status" className="block text-sm font-medium mb-1">
                  Status
                </label>
                <Select 
                  value={newTask.status} 
                  onValueChange={(value: 'pending' | 'in_progress' | 'completed' | 'cancelled') => setNewTask({...newTask, status: value})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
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
              <label htmlFor="assigned_to" className="block text-sm font-medium mb-1">
                Assigned To
              </label>
              <Select 
                value={newTask.assigned_to} 
                onValueChange={(value) => setNewTask({...newTask, assigned_to: value})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select team member" />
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
              <label htmlFor="due_date" className="block text-sm font-medium mb-1">
                Due Date
              </label>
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
                      if (newDate) {
                        setNewTask({
                          ...newTask, 
                          due_date: newDate.toISOString()
                        });
                      } else {
                        setNewTask({
                          ...newTask, 
                          due_date: null
                        });
                      }
                    }}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
            
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Create Task</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Task</DialogTitle>
            <DialogDescription>
              Update task details.
            </DialogDescription>
          </DialogHeader>
          
          {selectedTask && (
            <form onSubmit={handleUpdateTask} className="space-y-4">
              <div>
                <label htmlFor="edit-title" className="block text-sm font-medium mb-1">
                  Title
                </label>
                <Input
                  id="edit-title"
                  value={selectedTask.title}
                  onChange={(e) => setSelectedTask({...selectedTask, title: e.target.value})}
                  placeholder="Enter task title"
                  required
                  readOnly={!isLeader && selectedTask.status === 'completed'}
                />
              </div>
              
              <div>
                <label htmlFor="edit-description" className="block text-sm font-medium mb-1">
                  Description
                </label>
                <Textarea
                  id="edit-description"
                  value={selectedTask.description || ''}
                  onChange={(e) => setSelectedTask({...selectedTask, description: e.target.value})}
                  placeholder="Enter task description"
                  rows={3}
                  readOnly={!isLeader && selectedTask.status === 'completed'}
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="edit-priority" className="block text-sm font-medium mb-1">
                    Priority
                  </label>
                  <Select 
                    value={selectedTask.priority}
                    onValueChange={(value: 'low' | 'medium' | 'high' | 'urgent') => setSelectedTask({
                      ...selectedTask, priority: value
                    })}
                    disabled={!isLeader}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select priority" />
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
                  <label htmlFor="edit-status" className="block text-sm font-medium mb-1">
                    Status
                  </label>
                  <Select 
                    value={selectedTask.status}
                    onValueChange={(value: 'pending' | 'in_progress' | 'completed' | 'cancelled') => setSelectedTask({
                      ...selectedTask, status: value
                    })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="in_progress">In Progress</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      {isLeader && <SelectItem value="cancelled">Cancelled</SelectItem>}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              {isLeader && (
                <div>
                  <label htmlFor="edit-assigned_to" className="block text-sm font-medium mb-1">
                    Assigned To
                  </label>
                  <Select 
                    value={selectedTask.assigned_to || 'unassigned'}
                    onValueChange={(value) => setSelectedTask({...selectedTask, assigned_to: value === 'unassigned' ? null : value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select team member" />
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
              )}
              
              {isLeader && (
                <div>
                  <label htmlFor="edit-due_date" className="block text-sm font-medium mb-1">
                    Due Date
                  </label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-start text-left font-normal"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {selectedTask.due_date ? 
                          format(new Date(selectedTask.due_date), 'PPP') : 
                          <span>No due date</span>
                        }
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={selectedTask.due_date ? new Date(selectedTask.due_date) : undefined}
                        onSelect={(newDate) => {
                          setSelectedTask({
                            ...selectedTask, 
                            due_date: newDate ? newDate.toISOString() : null
                          });
                        }}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              )}
              
              <div className="text-xs text-gray-500">
                <p>Created by: {selectedTask.creator_name || 'Unknown'}</p>
                <p>Created on: {format(new Date(selectedTask.created_at), 'PP')}</p>
                {selectedTask.updated_at && (
                  <p>Last updated: {format(new Date(selectedTask.updated_at), 'PP')}</p>
                )}
              </div>
              
              <DialogFooter className="gap-2">
                <Button type="button" variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  Save Changes
                </Button>
                {isLeader && (
                  <Button type="button" variant="destructive" onClick={handleDeleteTask}>
                    Delete
                  </Button>
                )}
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TasksManager;
