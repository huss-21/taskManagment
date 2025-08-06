
import React, { useState, useEffect, useCallback } from 'react';
import { 
  BarChart, Bar, LineChart, Line, PieChart, Pie, 
  ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip, Legend, Cell 
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { toast } from 'sonner';
import { AlertCircle, Info, RefreshCw, ExternalLink } from 'lucide-react';
import GoogleAnalyticsService from '@/services/GoogleAnalyticsService';

const initialVisitorData = [
  { day: 'Mon', visitors: 120 },
  { day: 'Tue', visitors: 170 },
  { day: 'Wed', visitors: 140 },
  { day: 'Thu', visitors: 190 },
  { day: 'Fri', visitors: 220 },
  { day: 'Sat', visitors: 100 },
  { day: 'Sun', visitors: 80 },
];

const initialSourcesData = [
  { name: 'Organic Search', value: 45 },
  { name: 'Direct', value: 25 },
  { name: 'Social', value: 15 },
  { name: 'Referral', value: 10 },
  { name: 'Other', value: 5 },
];

const initialPageViewsData = [
  { page: 'Home', views: 2200 },
  { page: 'Services', views: 1800 },
  { page: 'About', views: 950 },
  { page: 'Blog', views: 1400 },
  { page: 'Contact', views: 700 },
];

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#6366f1', '#ec4899'];

const AnalyticsDashboard = () => {
  const [visitorData, setVisitorData] = useState(initialVisitorData);
  const [sourcesData, setSourcesData] = useState(initialSourcesData);
  const [pageViewsData, setPageViewsData] = useState(initialPageViewsData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [usingSampleData, setUsingSampleData] = useState(true);
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [properties, setProperties] = useState<any[]>([]);
  const [profiles, setProfiles] = useState<any[]>([]);
  const [selectedProperty, setSelectedProperty] = useState<string | null>(null);
  const [selectedProfile, setSelectedProfile] = useState<string | null>(null);

  const loadAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      await GoogleAnalyticsService.loadGapiClient();
      
      // Check if user is signed in
      const signedIn = GoogleAnalyticsService.isSignedIn();
      setIsSignedIn(signedIn);
      
      if (signedIn) {
        try {
          const properties = await GoogleAnalyticsService.getAllPropertiesWithProfiles();
          setProperties(properties);
          
          // If we have properties but none selected, select the first one
          if (properties.length > 0 && !selectedProperty) {
            setSelectedProperty(`${properties[0].accountId}:${properties[0].id}`);
            
            // Get profiles for this property
            const profiles = await GoogleAnalyticsService.getProfiles(
              properties[0].accountId, 
              properties[0].id
            );
            
            setProfiles(profiles);
            
            // If we have profiles, select the first one
            if (profiles.length > 0) {
              setSelectedProfile(profiles[0].id);
              
              // Fetch data for this profile
              await fetchAnalyticsData(profiles[0].id);
              setUsingSampleData(false);
            } else {
              setUsingSampleData(true);
            }
          }
        } catch (fetchError) {
          console.error('Error fetching properties:', fetchError);
          setError('Failed to fetch analytics properties. Please try again.');
          setUsingSampleData(true);
        }
      } else {
        setUsingSampleData(true);
      }
    } catch (error: any) {
      console.error('Error initializing Google Analytics:', error);
      setError('Failed to initialize Google Analytics. Please check your credentials.');
      setUsingSampleData(true);
    } finally {
      setLoading(false);
    }
  }, [selectedProperty]);

  const fetchAnalyticsData = async (viewId?: string) => {
    try {
      setLoading(true);
      
      if (!viewId && !selectedProfile) {
        setUsingSampleData(true);
        return;
      }
      
      const profileId = viewId || selectedProfile;
      
      if (!profileId) {
        setUsingSampleData(true);
        return;
      }
      
      const data = await GoogleAnalyticsService.getHistoricalData(profileId);
      
      setVisitorData(data.visitorData.length > 0 ? data.visitorData : initialVisitorData);
      setSourcesData(data.sourcesData.length > 0 ? data.sourcesData : initialSourcesData);
      setPageViewsData(data.pageViewsData.length > 0 ? data.pageViewsData : initialPageViewsData);
      
      setUsingSampleData(data.visitorData.length === 0 || 
                         data.sourcesData.length === 0 || 
                         data.pageViewsData.length === 0);
      
      setError(null);
    } catch (error: any) {
      console.error('Error fetching analytics data:', error);
      setError('Failed to fetch analytics data. Using sample data instead.');
      setUsingSampleData(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const handleSignIn = async () => {
    try {
      setLoading(true);
      
      await GoogleAnalyticsService.signIn();
      setIsSignedIn(true);
      
      await loadAnalytics();
      toast.success('Successfully signed in to Google Analytics');
    } catch (error: any) {
      console.error('Error signing in with Google:', error);
      setError('Failed to sign in with Google. Please try again.');
      toast.error('Failed to sign in with Google');
      setUsingSampleData(true);
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await GoogleAnalyticsService.signOut();
      setIsSignedIn(false);
      setSelectedProperty(null);
      setSelectedProfile(null);
      setProperties([]);
      setProfiles([]);
      setUsingSampleData(true);
      toast.info('Signed out from Google Analytics');
    } catch (error) {
      console.error('Error signing out:', error);
      toast.error('Failed to sign out');
    }
  };

  const handlePropertyChange = async (value: string) => {
    try {
      setLoading(true);
      setSelectedProperty(value);
      
      const [accountId, propertyId] = value.split(':');
      
      // Get profiles for this property
      const profiles = await GoogleAnalyticsService.getProfiles(accountId, propertyId);
      setProfiles(profiles);
      
      // If we have profiles, select the first one
      if (profiles.length > 0) {
        setSelectedProfile(profiles[0].id);
        
        // Fetch data for this profile
        await fetchAnalyticsData(profiles[0].id);
      } else {
        setError('No views found for the selected property');
        setUsingSampleData(true);
      }
    } catch (error) {
      console.error('Error changing property:', error);
      setError('Failed to fetch views for the selected property');
      setUsingSampleData(true);
    } finally {
      setLoading(false);
    }
  };

  const handleProfileChange = async (value: string) => {
    try {
      setLoading(true);
      setSelectedProfile(value);
      
      // Fetch data for this profile
      await fetchAnalyticsData(value);
    } catch (error) {
      console.error('Error changing profile:', error);
      setError('Failed to fetch data for the selected view');
      setUsingSampleData(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Website Analytics</h2>
        
        {isSignedIn ? (
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleSignOut}
          >
            Sign Out
          </Button>
        ) : (
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleSignIn}
            disabled={loading}
          >
            Sign In with Google
          </Button>
        )}
      </div>
      
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {usingSampleData && !loading && (
        <Alert>
          <Info className="h-4 w-4" />
          <AlertTitle>Sample Data</AlertTitle>
          <AlertDescription>
            Currently displaying sample data. Sign in to Google Analytics to view real data.
          </AlertDescription>
        </Alert>
      )}
      
      {isSignedIn && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {properties.length > 0 && (
            <div>
              <label className="block text-sm font-medium mb-1">Select Property</label>
              <Select 
                value={selectedProperty || ''}
                onValueChange={handlePropertyChange}
                disabled={loading}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a property" />
                </SelectTrigger>
                <SelectContent>
                  {properties.map((prop) => (
                    <SelectItem key={`${prop.accountId}:${prop.id}`} value={`${prop.accountId}:${prop.id}`}>
                      {prop.accountName} - {prop.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          
          {profiles.length > 0 && (
            <div>
              <label className="block text-sm font-medium mb-1">Select View</label>
              <Select 
                value={selectedProfile || ''}
                onValueChange={handleProfileChange}
                disabled={loading}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a view" />
                </SelectTrigger>
                <SelectContent>
                  {profiles.map((profile) => (
                    <SelectItem key={profile.id} value={profile.id}>
                      {profile.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>
      )}
      
      {loading ? (
        <div className="flex justify-center p-8">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Visitors (Last 7 days)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={visitorData}
                      margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="day" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line 
                        type="monotone" 
                        dataKey="visitors" 
                        stroke="#3b82f6" 
                        strokeWidth={2} 
                        activeDot={{ r: 8 }} 
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Traffic Sources</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={sourcesData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {sourcesData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
            
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Page Views</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={pageViewsData}
                      layout="vertical"
                      margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" />
                      <YAxis type="category" dataKey="page" />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="views" fill="#3b82f6">
                        {pageViewsData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
          
          {isSignedIn && selectedProfile && (
            <div className="flex justify-end">
              <Button
                variant="outline"
                size="sm"
                className="gap-2"
                onClick={() => fetchAnalyticsData()}
                disabled={loading}
              >
                <RefreshCw className="h-4 w-4" />
                Refresh Data
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AnalyticsDashboard;
