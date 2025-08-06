
import React from 'react';
import EnhancedTaskManager from '@/components/admin/EnhancedTaskManager';

const TeamTasks: React.FC = () => {
  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">My Tasks</h1>
        <p className="text-muted-foreground">Manage your assigned tasks</p>
      </div>
      <EnhancedTaskManager />
    </div>
  );
};

export default TeamTasks;
