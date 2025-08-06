import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useOptimizedTasks, Task, UserInfo } from '@/hooks/useOptimizedTasks';
import { useTeams } from '@/hooks/useTeams';
import { useUserProfile } from '@/hooks/useUserProfile';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Checkbox } from '@/components/ui/checkbox';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, Search, Plus, MoreVertical, Trash2, Edit, FolderPlus, Folder, Clock, AlertTriangle, CheckCircle, Archive, Filter, Settings, Download, FileSpreadsheet } from 'lucide-react';
import { EnhancedTaskForm } from './EnhancedTaskForm';
import { toast } from 'sonner';
import { format } from 'date-fns';
import * as XLSX from 'xlsx';

// Priority indicators with animations
const getPriorityIcon = (priority: string) => {
  switch (priority) {
    case 'high':
      return <AlertTriangle className="w-4 h-4 text-red-500 animate-pulse" />;
    case 'medium':
      return <Clock className="w-4 h-4 text-yellow-500" />;
    case 'low':
      return <CheckCircle className="w-4 h-4 text-green-500" />;
    default:
      return <Clock className="w-4 h-4 text-gray-500" />;
  }
};

const getPriorityBadgeColor = (priority: string) => {
  switch (priority) {
    case 'high':
      return 'bg-red-100 text-red-800 border-red-200 hover:bg-red-200 animate-pulse';
    case 'medium':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200 hover:bg-yellow-200';
    case 'low':
      return 'bg-green-100 text-green-800 border-green-200 hover:bg-green-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200 hover:bg-gray-200';
  }
};

const getStatusBadgeColor = (status: string) => {
  switch (status) {
    case 'completed':
      return 'bg-green-100 text-green-800 border-green-200';
    case 'in_progress':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'pending':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

interface TaskItemProps {
  task: Task;
  isSelected: boolean;
  onSelect: (taskId: string, selected: boolean) => void;
  onEdit: (task: Task) => void;
  users: UserInfo[];
}

const TaskItem = React.memo(({ task, isSelected, onSelect, onEdit, users }: TaskItemProps) => {
  const isOverdue = task.due_date && new Date(task.due_date) < new Date() && task.status !== 'completed';
  const assigneeName = users.find(u => u.id === task.assigned_to)?.name || 'Unassigned';

  return (
    <Card className={`mb-3 transition-all duration-200 hover:shadow-md ${isSelected ? 'ring-2 ring-primary' : ''} ${isOverdue ? 'border-red-200 bg-red-50' : ''}`}>
      <CardContent className="p-4">
        <div className="flex items-start space-x-3">
          <Checkbox
            checked={isSelected}
            onCheckedChange={(checked) => onSelect(task.id, checked as boolean)}
            className="mt-1"
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2 mb-2">
              {getPriorityIcon(task.priority)}
              <h3 className="font-medium truncate">{task.title}</h3>
              {isOverdue && (
                <Badge variant="destructive" className="text-xs animate-pulse">
                  Overdue
                </Badge>
              )}
            </div>
            
            {task.description && (
              <p className="text-sm text-muted-foreground mb-2 line-clamp-2">{task.description}</p>
            )}
            
            <div className="flex items-center space-x-2 text-xs text-muted-foreground">
              <Badge className={getPriorityBadgeColor(task.priority)}>
                {task.priority}
              </Badge>
              <Badge className={getStatusBadgeColor(task.status)}>
                {task.status.replace('_', ' ')}
              </Badge>
              <span>Assigned to: {assigneeName}</span>
              {task.due_date && (
                <span>Due: {format(new Date(task.due_date), 'MMM dd, yyyy')}</span>
              )}
            </div>
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreVertical className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(task)}>
                <Edit className="w-4 h-4 mr-2" />
                Edit
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardContent>
    </Card>
  );
});

const EnhancedTaskManager: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [users, setUsers] = useState<UserInfo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [selectedTasks, setSelectedTasks] = useState<Set<string>>(new Set());
  const [isNewCategoryOpen, setIsNewCategoryOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [isBulkDeleteOpen, setIsBulkDeleteOpen] = useState(false);
  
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

  // Load data
  const loadData = useCallback(async () => {
    if (!userProfile) return;
    
    setIsLoading(true);
    try {
      const promises = [];
      
      if (isLeader) {
        promises.push(fetchOptimizedTasks());
        promises.push(fetchOptimizedUsers());
      } else if (userProfile?.id) {
        promises.push(fetchTasksByAssignee(userProfile.id));
      }

      const results = await Promise.all(promises);
      
      if (results[0]?.data) {
        setTasks(results[0].data);
      }
      
      if (results[1]?.data && isLeader) {
        setUsers(results[1].data);
      }
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Failed to load tasks');
    } finally {
      setIsLoading(false);
    }
  }, [isLeader, userProfile?.id, fetchOptimizedTasks, fetchTasksByAssignee, fetchOptimizedUsers]);

  useEffect(() => {
    if (userProfile) {
      loadData();
    }
  }, [userProfile, loadData]);

  // Get unique categories
  const categories = useMemo(() => {
    const uniqueCategories = [...new Set(tasks.map(task => task.category || 'General'))];
    return uniqueCategories.sort();
  }, [tasks]);

  // Filter tasks
  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          task.description?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === 'all' || task.status === filterStatus;
      const matchesCategory = filterCategory === 'all' || (task.category || 'General') === filterCategory;
      
      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [tasks, searchTerm, filterStatus, filterCategory]);

  // Task statistics
  const taskStats = useMemo(() => {
    return getTaskStats(filteredTasks, userProfile?.id);
  }, [filteredTasks, userProfile?.id, getTaskStats]);

  // Handle task selection
  const handleTaskSelect = (taskId: string, selected: boolean) => {
    const newSelected = new Set(selectedTasks);
    if (selected) {
      newSelected.add(taskId);
    } else {
      newSelected.delete(taskId);
    }
    setSelectedTasks(newSelected);
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedTasks(new Set(filteredTasks.map(task => task.id)));
    } else {
      setSelectedTasks(new Set());
    }
  };

  // Handle task operations
  const handleCreateTask = async (formData: any) => {
    try {
      const taskToCreate = {
        title: formData.title,
        description: formData.description,
        priority: formData.priority,
        status: formData.status,
        due_date: formData.due_date,
        team_id: formData.team_id,
        category: formData.category || 'General',
        created_by: userProfile!.id,
        assigned_to: formData.assigned_to === 'unassigned' ? null : formData.assigned_to
      };
      
      const result = await createOptimizedTask(taskToCreate);
      
      if (result.success) {
        setIsDialogOpen(false);
        await loadData();
        toast.success('Task created successfully');
      } else {
        toast.error('Failed to create task');
      }
    } catch (error) {
      toast.error('Error creating task');
    }
  };

  const handleUpdateTask = async (formData: any) => {
    if (!selectedTask) return;
    
    try {
      const updateData = {
        title: formData.title,
        description: formData.description,
        priority: formData.priority,
        status: formData.status,
        due_date: formData.due_date,
        team_id: formData.team_id,
        category: formData.category || 'General',
        assigned_to: formData.assigned_to === 'unassigned' ? null : formData.assigned_to
      };
      
      const result = await updateOptimizedTask(selectedTask.id, updateData);
      
      if (result.success) {
        setIsDialogOpen(false);
        setSelectedTask(null);
        await loadData();
        toast.success('Task updated successfully');
      } else {
        toast.error('Failed to update task');
      }
    } catch (error) {
      toast.error('Error updating task');
    }
  };

  const handleDeleteTask = async () => {
    if (!selectedTask) return;
    
    try {
      const result = await deleteOptimizedTask(selectedTask.id);
      
      if (result.success) {
        setIsDialogOpen(false);
        setSelectedTask(null);
        await loadData();
        toast.success('Task deleted successfully');
      } else {
        toast.error('Failed to delete task');
      }
    } catch (error) {
      toast.error('Error deleting task');
    }
  };

  const handleBulkDelete = async () => {
    try {
      const deletePromises = Array.from(selectedTasks).map(taskId => 
        deleteOptimizedTask(taskId)
      );
      
      await Promise.all(deletePromises);
      setSelectedTasks(new Set());
      setIsBulkDeleteOpen(false);
      await loadData();
      toast.success(`${selectedTasks.size} tasks deleted successfully`);
    } catch (error) {
      toast.error('Error deleting tasks');
    }
  };

  const handleBulkStatusUpdate = async (newStatus: string) => {
    try {
      const updatePromises = Array.from(selectedTasks).map(taskId => {
        const task = tasks.find(t => t.id === taskId);
        if (task) {
          return updateOptimizedTask(taskId, { status: newStatus as any });
        }
        return Promise.resolve({ success: false });
      });
      
      await Promise.all(updatePromises);
      setSelectedTasks(new Set());
      await loadData();
      toast.success(`${selectedTasks.size} tasks updated successfully`);
    } catch (error) {
      toast.error('Error updating tasks');
    }
  };

  const handleExportToExcel = () => {
    try {
      // Get selected tasks or all filtered tasks if none selected
      const tasksToExport = selectedTasks.size > 0 
        ? filteredTasks.filter(task => selectedTasks.has(task.id))
        : filteredTasks;

      // Prepare data for Excel
      const exportData = tasksToExport.map(task => {
        const assigneeName = users.find(u => u.id === task.assigned_to)?.name || 'Unassigned';
        const creatorName = users.find(u => u.id === task.created_by)?.name || 'Unknown';
        
        return {
          'Title': task.title,
          'Description': task.description || '',
          'Status': task.status.replace('_', ' '),
          'Priority': task.priority,
          'Category': task.category || 'General',
          'Assigned To': assigneeName,
          'Created By': creatorName,
          'Due Date': task.due_date ? format(new Date(task.due_date), 'yyyy-MM-dd') : '',
          'Created At': format(new Date(task.created_at), 'yyyy-MM-dd HH:mm'),
          'Updated At': format(new Date(task.updated_at), 'yyyy-MM-dd HH:mm'),
        };
      });

      // Create workbook and worksheet
      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet(exportData);

      // Set column widths
      const columnWidths = [
        { wch: 25 }, // Title
        { wch: 40 }, // Description
        { wch: 12 }, // Status
        { wch: 10 }, // Priority
        { wch: 15 }, // Category
        { wch: 20 }, // Assigned To
        { wch: 20 }, // Created By
        { wch: 12 }, // Due Date
        { wch: 18 }, // Created At
        { wch: 18 }, // Updated At
      ];
      ws['!cols'] = columnWidths;

      // Add worksheet to workbook
      XLSX.utils.book_append_sheet(wb, ws, 'Tasks');

      // Generate filename with current date
      const now = new Date();
      const filename = `tasks_export_${format(now, 'yyyy-MM-dd_HH-mm')}.xlsx`;

      // Save file
      XLSX.writeFile(wb, filename);

      toast.success(`Exported ${tasksToExport.length} tasks to Excel successfully`);
      
      // Clear selection after export
      setSelectedTasks(new Set());
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Failed to export tasks to Excel');
    }
  };

  const handleCreateCategory = async () => {
    if (!newCategoryName.trim()) return;
    
    // Categories are created dynamically when tasks are assigned to them
    setNewCategoryName('');
    setIsNewCategoryOpen(false);
    toast.success(`Category "${newCategoryName}" will be available when creating tasks`);
  };

  const openCreateDialog = () => {
    setSelectedTask(null);
    setIsDialogOpen(true);
  };

  const openEditDialog = (task: Task) => {
    setSelectedTask(task);
    setIsDialogOpen(true);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  if (!userProfile) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <p>Please log in to access task management.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-primary">{taskStats.total}</div>
            <div className="text-sm text-muted-foreground">Total Tasks</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-yellow-600">{taskStats.pending}</div>
            <div className="text-sm text-muted-foreground">Pending</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-blue-600">{taskStats.inProgress}</div>
            <div className="text-sm text-muted-foreground">In Progress</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-green-600">{taskStats.completed}</div>
            <div className="text-sm text-muted-foreground">Completed</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Controls */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
            <div className="flex flex-col sm:flex-row gap-4 flex-1">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search tasks..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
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
                </SelectContent>
              </Select>
              
              <Select value={filterCategory} onValueChange={setFilterCategory}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filter by folder" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Folders</SelectItem>
                  {categories.map(category => (
                    <SelectItem key={category} value={category}>
                      <div className="flex items-center space-x-2">
                        <Folder className="w-4 h-4" />
                        <span>{category}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-2 flex-wrap">
              {selectedTasks.size > 0 && (
                <>
                  {/* Bulk Actions Dropdown */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm">
                        <Settings className="w-4 h-4 mr-2" />
                        Bulk Actions ({selectedTasks.size})
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleBulkStatusUpdate('pending')}>
                        <Clock className="w-4 h-4 mr-2" />
                        Mark as Pending
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleBulkStatusUpdate('in_progress')}>
                        <AlertTriangle className="w-4 h-4 mr-2" />
                        Mark as In Progress
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleBulkStatusUpdate('completed')}>
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Mark as Completed
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={handleExportToExcel}>
                        <FileSpreadsheet className="w-4 h-4 mr-2" />
                        Export Selected to Excel
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>

                  <AlertDialog open={isBulkDeleteOpen} onOpenChange={setIsBulkDeleteOpen}>
                    <AlertDialogTrigger asChild>
                      <Button variant="destructive" size="sm">
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete ({selectedTasks.size})
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Selected Tasks</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to delete {selectedTasks.size} selected tasks? This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleBulkDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                          Delete Tasks
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </>
              )}
              
              {/* Export All Button */}
              <Button variant="outline" size="sm" onClick={handleExportToExcel}>
                <FileSpreadsheet className="w-4 h-4 mr-2" />
                Export to Excel
              </Button>
              
              <Sheet open={isNewCategoryOpen} onOpenChange={setIsNewCategoryOpen}>
                <SheetTrigger asChild>
                  <Button variant="outline" size="sm">
                    <FolderPlus className="w-4 h-4 mr-2" />
                    New Folder
                  </Button>
                </SheetTrigger>
                <SheetContent>
                  <SheetHeader>
                    <SheetTitle>Create New Folder</SheetTitle>
                    <SheetDescription>
                      Create a new folder to organize your tasks
                    </SheetDescription>
                  </SheetHeader>
                  <div className="mt-6 space-y-4">
                    <Input
                      placeholder="Folder name"
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                    />
                    <div className="flex gap-2">
                      <Button onClick={handleCreateCategory} className="flex-1">
                        Create Folder
                      </Button>
                      <Button variant="outline" onClick={() => setIsNewCategoryOpen(false)}>
                        Cancel
                      </Button>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
              
              {isLeader && (
                <Button onClick={openCreateDialog}>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Task
                </Button>
              )}
            </div>
          </div>
          
          {filteredTasks.length > 0 && (
            <div className="flex items-center justify-between mt-4 pt-4 border-t">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    checked={selectedTasks.size === filteredTasks.length && filteredTasks.length > 0}
                    onCheckedChange={handleSelectAll}
                  />
                  <span className="text-sm text-muted-foreground">
                    Select all ({filteredTasks.length} tasks)
                  </span>
                </div>
                {selectedTasks.size > 0 && (
                  <Badge variant="secondary" className="text-primary">
                    {selectedTasks.size} selected
                  </Badge>
                )}
              </div>
              
              {selectedTasks.size === 0 && (
                <div className="text-sm text-muted-foreground">
                  Select tasks to perform bulk actions or export
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Tasks organized by folders */}
      <Tabs value={filterCategory} onValueChange={setFilterCategory}>
        <TabsList className="grid w-full grid-cols-auto overflow-x-auto">
          <TabsTrigger value="all">All Tasks</TabsTrigger>
          {categories.map(category => (
            <TabsTrigger key={category} value={category}>
              <div className="flex items-center space-x-2">
                <Folder className="w-4 h-4" />
                <span>{category}</span>
                <Badge variant="secondary" className="ml-1">
                  {tasks.filter(t => (t.category || 'General') === category).length}
                </Badge>
              </div>
            </TabsTrigger>
          ))}
        </TabsList>
        
        <TabsContent value={filterCategory} className="mt-6">
          {filteredTasks.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Archive className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No tasks found</h3>
                <p className="text-muted-foreground mb-4">
                  {searchTerm ? 'No tasks match your search criteria.' : 'No tasks in this folder yet.'}
                </p>
                {isLeader && (
                  <Button onClick={openCreateDialog}>
                    <Plus className="w-4 h-4 mr-2" />
                    Create First Task
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2">
              {filteredTasks.map(task => (
                <TaskItem
                  key={task.id}
                  task={task}
                  isSelected={selectedTasks.has(task.id)}
                  onSelect={handleTaskSelect}
                  onEdit={openEditDialog}
                  users={users}
                />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Create/Edit Task Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {selectedTask ? 'Edit Task' : 'Create New Task'}
            </DialogTitle>
            <DialogDescription>
              {selectedTask ? 'Update the task details below.' : 'Fill in the details to create a new task.'}
            </DialogDescription>
          </DialogHeader>
          
          <EnhancedTaskForm
            task={selectedTask}
            users={users}
            teams={teams}
            categories={categories}
            onSubmit={selectedTask ? handleUpdateTask : handleCreateTask}
            onCancel={() => setIsDialogOpen(false)}
            isLoading={apiLoading}
          />
          
          {selectedTask && (
            <div className="flex justify-end pt-4 border-t">
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" size="sm">
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete Task
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete Task</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to delete "{selectedTask.title}"? This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDeleteTask} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                      Delete Task
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default EnhancedTaskManager;