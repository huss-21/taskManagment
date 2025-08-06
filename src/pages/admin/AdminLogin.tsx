import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Loader2, AlertCircle, Shield } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

const AdminLogin = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Check for existing session on mount
  useEffect(() => {
    let isMounted = true;
    
    const checkSession = async () => {
      try {
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        
        if (sessionError || !session || !isMounted) return;

        // Check user profile type to redirect appropriately
        const { data: profileData, error: profileError } = await supabase
          .from('user_profiles')
          .select('profile_type')
          .eq('id', session.user.id)
          .maybeSingle();

        if (!profileError && profileData && isMounted) {
          // Only allow team leaders on admin login
          if (profileData.profile_type === 'team_leader') {
            navigate('/admin/dashboard');
          } else {
            toast.error('Admin access only. Team members should use /member/login');
            await supabase.auth.signOut();
          }
        }
      } catch (err) {
        console.error('Error checking session:', err);
      }
    };
    
    checkSession();
    
    return () => {
      isMounted = false;
    };
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError) throw authError;

      if (data?.session && data?.user) {
        // Wait for session to be established
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Check user profile type
        const { data: profileData, error: profileError } = await supabase
          .from('user_profiles')
          .select('profile_type')
          .eq('id', data.user.id)
          .maybeSingle();

        if (profileError) {
          toast.error('Authentication error. Please contact administrator.');
          return;
        }

        if (!profileData) {
          toast.error('Profile not found. Please contact administrator.');
          return;
        }

        // Only allow team leaders
        if (profileData.profile_type === 'team_leader') {
          toast.success('Welcome back, Admin!');
          navigate('/admin/dashboard');
        } else {
          toast.error('Admin access only. Team members should use /member/login');
          await supabase.auth.signOut();
        }
      } else {
        setError('Login failed. Please try again.');
      }
    } catch (error: any) {
      let errorMessage = 'An error occurred during login';
      
      if (error.message?.includes('Invalid login credentials')) {
        errorMessage = 'Invalid email or password. Please try again.';
      } else if (error.message?.includes('Email not confirmed')) {
        errorMessage = 'Please check your email and confirm your account before signing in.';
      } else if (error.message?.includes('Too many requests')) {
        errorMessage = 'Too many login attempts. Please wait a moment and try again.';
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="space-y-1">
          <div className="flex justify-center mb-4">
            <div className="p-3 bg-blue-100 rounded-full">
              <Shield className="h-8 w-8 text-blue-600" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold text-center text-gray-900">
            Admin Portal
          </CardTitle>
          <CardDescription className="text-center text-gray-600">
            Sign in to access the admin dashboard
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <AlertCircle className="h-5 w-5 text-red-400" />
                </div>
                <div className="ml-3">
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              </div>
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Admin Email</Label>
              <Input 
                id="email" 
                type="email"
                placeholder="Enter your admin email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
                required
                autoComplete="email"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input 
                id="password" 
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                required
                autoComplete="current-password"
              />
            </div>
            
            <Button 
              type="submit" 
              className="w-full" 
              disabled={isLoading || !email || !password}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                'Sign In to Admin Portal'
              )}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col">
          <div className="text-center mt-2 space-y-2">
            <p className="text-sm text-gray-500">
              Team member? <button 
                onClick={() => navigate('/member/login')} 
                className="text-blue-600 hover:underline"
              >
                Sign in here
              </button>
            </p>
            <p className="text-xs text-gray-400">
              Contact your administrator if you need access
            </p>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
};

export default AdminLogin;