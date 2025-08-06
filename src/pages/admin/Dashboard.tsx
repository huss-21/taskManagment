
import React from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { AdminThemeProvider } from '@/components/theme/AdminThemeProvider';
import OptimizedAdminDashboard from './OptimizedDashboard';

const AdminDashboard: React.FC = () => {
  return (
    <AdminThemeProvider>
      <AdminLayout>
        <OptimizedAdminDashboard />
      </AdminLayout>
    </AdminThemeProvider>
  );
};

export default AdminDashboard;
