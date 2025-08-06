import { Suspense, lazy } from 'react';
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import ScrollToTop from "./components/ScrollToTop";
import { usePerformanceMonitor } from "./hooks/usePerformanceMonitor";

// Import commonly used components directly for better performance
import AuthCheck from '@/components/admin/AuthCheck';
import AdminLayout from '@/components/admin/AdminLayout';
import TeamAuthCheck from '@/components/team/AuthCheck';
import TeamLayout from '@/components/team/TeamLayout';

// Critical route components - load immediately (no lazy loading)
import Index from './pages/Index';
import Services from './pages/Services';
import About from './pages/About';
import Academy from './pages/Academy';
import Webinars from './pages/Webinars';
import Booking from './pages/Booking';

// Admin components - frequently used after login
import AdminDashboard from '@/pages/admin/Dashboard';
import AdminTeam from '@/pages/admin/Team';
import EnhancedTaskManager from '@/components/admin/EnhancedTaskManager';
import Calendar from '@/components/admin/Calendar';
import TeamDashboard from '@/pages/team/Dashboard';
import TeamTasks from '@/pages/team/Tasks';

// Less critical components - still lazy load these
const AdminLogin = lazy(() => 
  import('./pages/admin/AdminLogin').then(module => {
    // Prefetch admin components after login page loads
    import('@/pages/admin/Dashboard');
    return module;
  })
);

const MemberLogin = lazy(() => import('./pages/member/MemberLogin'));

// Other lazy-loaded components with chunking
const Careers = lazy(() => import('./pages/Careers'));
const Blog = lazy(() => import('./pages/Blog'));
const BlogPost = lazy(() => import('./pages/BlogPost'));
const TermsOfService = lazy(() => import('./pages/TermsOfService'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));
const Cookies = lazy(() => import('./pages/Cookies'));
const NotFound = lazy(() => import('./pages/NotFound'));
const ServiceDetail = lazy(() => import('@/pages/ServiceDetail'));

// Admin pages - grouped lazy loading
const AdminAcademy = lazy(() => import('@/pages/admin/Academy'));
const AdminJobs = lazy(() => import('@/pages/admin/Jobs'));
const AdminServices = lazy(() => import('@/pages/admin/Services'));
const AdminBlog = lazy(() => import('@/pages/admin/Blog'));
const AdminWebinars = lazy(() => import('@/pages/admin/Webinars'));
const AdminCourses = lazy(() => import('@/pages/admin/Courses'));
const ProfilesPage = lazy(() => import('@/pages/admin/Profiles'));
const AdminClients = lazy(() => import('@/pages/admin/Clients'));
const AdminTeams = lazy(() => import('@/pages/admin/Teams'));
const TeamProfile = lazy(() => import('@/pages/team/Profile'));

// Optimized query client with aggressive caching
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 10 * 60 * 1000, // 10 minutes
      gcTime: 30 * 60 * 1000, // 30 minutes
      retry: false, // Reduce retry attempts for faster failures
      refetchOnMount: false,
      refetchOnReconnect: false,
    },
    mutations: {
      retry: false,
    },
  },
});

const AppContent = () => {
  usePerformanceMonitor();

  return (
    <QueryClientProvider client={queryClient}>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <ScrollToTop />
        <Suspense fallback={null}>
          <Routes>
            {/* Public routes - no loading screen */}
            <Route path="/" element={<Index />} />
            <Route path="/services" element={<Services />} />
            <Route path="/webinars" element={<Webinars />} />
            <Route path="/booking" element={<Booking />} />
            <Route path="/about" element={<About />} />
            <Route path="/academy" element={<Academy />} />
            <Route path="/careers" element={<Careers />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:slug" element={<BlogPost />} />
            <Route path="/terms-of-service" element={<TermsOfService />} />
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="/cookies" element={<Cookies />} />
            <Route path="/services/:id" element={<ServiceDetail />} />
            
            {/* Login routes */}
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/member/login" element={<MemberLogin />} />
            
            {/* Protected admin routes */}
            <Route path="/admin/dashboard" element={
              <AuthCheck>
                <AdminLayout>
                  <AdminDashboard />
                </AdminLayout>
              </AuthCheck>
            } />
            <Route path="/admin/calendar" element={
              <AuthCheck>
                <AdminLayout>
                  <Calendar />
                </AdminLayout>
              </AuthCheck>
            } />
            <Route path="/admin/team" element={
              <AuthCheck>
                <AdminLayout>
                  <AdminTeam />
                </AdminLayout>
              </AuthCheck>
            } />
            <Route path="/admin/tasks" element={
              <AuthCheck>
                <AdminLayout>
                  <EnhancedTaskManager />
                </AdminLayout>
              </AuthCheck>
            } />
            <Route path="/admin/teams" element={
              <AuthCheck>
                <AdminLayout>
                  <AdminTeams />
                </AdminLayout>
              </AuthCheck>
            } />
            <Route path="/admin/academy" element={
              <AuthCheck>
                <AdminLayout>
                  <AdminAcademy />
                </AdminLayout>
              </AuthCheck>
            } />
            <Route path="/admin/jobs" element={
              <AuthCheck>
                <AdminLayout>
                  <AdminJobs />
                </AdminLayout>
              </AuthCheck>
            } />
            <Route path="/admin/services" element={
              <AuthCheck>
                <AdminLayout>
                  <AdminServices />
                </AdminLayout>
              </AuthCheck>
            } />
            <Route path="/admin/profiles" element={
              <AuthCheck>
                <AdminLayout>
                  <ProfilesPage />
                </AdminLayout>
              </AuthCheck>
            } />
            <Route path="/admin/blog" element={
              <AuthCheck>
                <AdminLayout>
                  <AdminBlog />
                </AdminLayout>
              </AuthCheck>
            } />
            <Route path="/admin/webinars" element={
              <AuthCheck>
                <AdminLayout>
                  <AdminWebinars />
                </AdminLayout>
              </AuthCheck>
            } />
            <Route path="/admin/courses" element={
              <AuthCheck>
                <AdminLayout>
                  <AdminCourses />
                </AdminLayout>
              </AuthCheck>
            } />
            <Route path="/admin/clients" element={
              <AuthCheck>
                <AdminLayout>
                  <AdminClients />
                </AdminLayout>
              </AuthCheck>
            } />
            
            {/* Protected team member routes */}
            <Route path="/team/dashboard" element={
              <TeamAuthCheck>
                <TeamDashboard />
              </TeamAuthCheck>
            } />
            <Route path="/team/tasks" element={
              <TeamAuthCheck>
                <TeamLayout>
                  <TeamTasks />
                </TeamLayout>
              </TeamAuthCheck>
            } />
            <Route path="/team/calendar" element={
              <TeamAuthCheck>
                <TeamLayout>
                  <Calendar />
                </TeamLayout>
              </TeamAuthCheck>
            } />
            <Route path="/team/profile" element={
              <TeamAuthCheck>
                <TeamLayout>
                  <TeamProfile />
                </TeamLayout>
              </TeamAuthCheck>
            } />
            
            {/* Catch-all route */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </QueryClientProvider>
  );
};

const App = () => <AppContent />;

export default App;
