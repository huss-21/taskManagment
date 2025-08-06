
import React, { useState } from 'react';
import OptimizedTeamDashboard from './OptimizedDashboard';
import TeamLayout from '@/components/team/TeamLayout';
import { EnhancedMessagingSystem } from '@/components/messaging/EnhancedMessagingSystem';
import { AdminThemeProvider } from '@/components/theme/AdminThemeProvider';

const TeamDashboard: React.FC = () => {
  const [isMessagingOpen, setIsMessagingOpen] = useState(false);

  return (
    <AdminThemeProvider>
      <TeamLayout onMessagingToggle={() => setIsMessagingOpen(!isMessagingOpen)}>
        <OptimizedTeamDashboard />
        <EnhancedMessagingSystem 
          isOpen={isMessagingOpen} 
          onToggle={() => setIsMessagingOpen(!isMessagingOpen)} 
        />
      </TeamLayout>
    </AdminThemeProvider>
  );
};

export default TeamDashboard;
