import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { AlertCircle, Users, Eye, Globe, Clock, RefreshCw, Info } from 'lucide-react';
import GoogleAnalyticsService, { CLIENT_ID } from '@/services/GoogleAnalyticsService';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface RealTimeData {
  activeUsers: number;
  pageViews: number;
  topCountries: { country: string, count: number }[];
  topPages: { page: string, count: number }[];
  lastUpdated: Date;
}

const initialRealTimeData: RealTimeData = {
  activeUsers: 0,
  pageViews: 0,
  topCountries: [],
  topPages: [],
  lastUpdated: new Date()
};

const RealTimeAnalytics = () => {
  const [realTimeData, setRealTimeData] = useState<RealTimeData>(initialRealTimeData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [refreshInterval, setRefreshInterval] = useState<NodeJS.Timeout | null>(null);
  const [properties, setProperties] = useState<any[]>([]);
  const [profiles, setProfiles] = useState<any[]>([]);
  const [selectedProperty, setSelectedProperty] = useState<string | null>(null);
  const [selectedProfile, setSelectedProfile] = useState<string | null>(null);
  const [initAttempted, setInitAttempted] = useState(false);
  const [debugMode, setDebugMode] = useState(false);
  const [lastApiResponse, setLastApiResponse] = useState<any>(null);

  const loadAnalytics = useCallback(async () => {
    try {
      console.log('Loading Google Analytics in RealTimeAnalytics...');
      setLoading(true);
      setError(null);
      
      await GoogleAnalyticsService.loadGapiClient();
      setInitAttempted(true);
      
      const signedIn = GoogleAnalyticsService.isSignedIn();
      console.log('Google Analytics signed in status:', signedIn);
      setIsSignedIn(signedIn);
      
      if (signedIn) {
        try {
          console.log('Fetching Google Analytics properties...');
          const properties = await GoogleAnalyticsService.getAllPropertiesWithProfiles();
          setProperties(properties);
          
          if (properties.length > 0 && !selectedProperty) {
            console.log('Selecting first property:', properties[0].name);
            setSelectedProperty(`${properties[0].accountId}:${properties[0].id}`);
            
            console.log('Fetching profiles for property:', properties[0].id);
            const profiles = await GoogleAnalyticsService.getProfiles(
              properties[0].accountId, 
              properties[0].id
            );
            
            setProfiles(profiles);
            
            if (profiles.length > 0) {
              console.log('Selecting first profile:', profiles[0].name);
              setSelectedProfile(profiles[0].id);
              
              const hasAccess = await GoogleAnalyticsService.checkViewAccess(profiles[0].id);
              
              if (hasAccess) {
                await fetchRealTimeData(profiles[0].id);
              } else {
                setError(`You don't have sufficient permissions for the view: ${profiles[0].name}`);
              }
            }
          }
        } catch (fetchError) {
          console.error('Error fetching properties:', fetchError);
          setError('Failed to fetch analytics properties. Please try again.');
        }
      }
    } catch (error: any) {
      console.error('Error initializing Google Analytics:', error);
      const initError = GoogleAnalyticsService.getInitializationError();
      if (initError) {
        console.error('Initialization error details:', initError);
      }
      setError(`Failed to initialize Google Analytics: ${error.message}`);
    } finally {
      setLoading(false);
    }
  }, [selectedProperty]);

  const fetchRealTimeData = async (viewId?: string) => {
    try {
      setLoading(true);
      
      if (!viewId && !selectedProfile) {
        setError('No view selected');
        return;
      }
      
      const profileId = viewId || selectedProfile;
      
      if (!profileId) {
        setError('No view selected');
        return;
      }
      
      console.log('Fetching real-time data for profile:', profileId);
      const data = await GoogleAnalyticsService.getRealTimeData(profileId);
      setRealTimeData(data);
      setError(null);
      
      const lastApiResponse = GoogleAnalyticsService.getLastApiResponse();
      setLastApiResponse(lastApiResponse);
    } catch (error: any) {
      console.error('Error fetching real-time data:', error);
      setError(`Failed to fetch real-time data: ${error.message}`);
      
      const lastApiResponse = GoogleAnalyticsService.getLastApiResponse();
      setLastApiResponse(lastApiResponse);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    console.log('RealTimeAnalytics component mounted');
    loadAnalytics();
    
    return () => {
      console.log('RealTimeAnalytics component unmounted');
      if (refreshInterval) {
        clearInterval(refreshInterval);
      }
    };
  }, [loadAnalytics]);

  useEffect(() => {
    if (isSignedIn && selectedProfile) {
      console.log('Setting up refresh interval for real-time data');
      const interval = setInterval(() => {
        fetchRealTimeData();
      }, 60000);
      
      setRefreshInterval(interval);
      
      return () => {
        clearInterval(interval);
      };
    }
  }, [isSignedIn, selectedProfile]);

  const handleSignIn = async () => {
    try {
      console.log('Initiating Google sign-in...');
      setLoading(true);
      setError(null);
      
      await GoogleAnalyticsService.signIn();
      setIsSignedIn(true);
      
      await loadAnalytics();
      toast.success('Successfully signed in to Google Analytics');
    } catch (error: any) {
      console.error('Error signing in with Google:', error);
      setError(`Failed to sign in with Google: ${error.message}`);
      toast.error('Failed to sign in with Google');
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      console.log('Signing out from Google Analytics...');
      await GoogleAnalyticsService.signOut();
      setIsSignedIn(false);
      setRealTimeData(initialRealTimeData);
      setSelectedProperty(null);
      setSelectedProfile(null);
      setProperties([]);
      setProfiles([]);
      
      if (refreshInterval) {
        clearInterval(refreshInterval);
        setRefreshInterval(null);
      }
      
      toast.info('Signed out from Google Analytics');
    } catch (error) {
      console.error('Error signing out:', error);
      toast.error('Failed to sign out');
    }
  };

  const handlePropertyChange = async (value: string) => {
    try {
      console.log('Changing selected property to:', value);
      setLoading(true);
      setSelectedProperty(value);
      
      const [accountId, propertyId] = value.split(':');
      
      console.log('Fetching profiles for new property:', propertyId);
      const profiles = await GoogleAnalyticsService.getProfiles(accountId, propertyId);
      setProfiles(profiles);
      
      if (profiles.length > 0) {
        console.log('Selecting first profile for new property:', profiles[0].name);
        setSelectedProfile(profiles[0].id);
        
        const hasAccess = await GoogleAnalyticsService.checkViewAccess(profiles[0].id);
        
        if (hasAccess) {
          await fetchRealTimeData(profiles[0].id);
        } else {
          setError(`You don't have sufficient permissions for the view: ${profiles[0].name}`);
        }
      } else {
        setError('No views found for the selected property');
      }
    } catch (error) {
      console.error('Error changing property:', error);
      setError('Failed to fetch views for the selected property');
    } finally {
      setLoading(false);
    }
  };

  const handleProfileChange = async (value: string) => {
    try {
      console.log('Changing selected profile to:', value);
      setLoading(true);
      setSelectedProfile(value);
      
      const hasAccess = await GoogleAnalyticsService.checkViewAccess(value);
      
      if (hasAccess) {
        await fetchRealTimeData(value);
      } else {
        setError(`You don't have sufficient permissions for the view with ID: ${value}`);
      }
    } catch (error) {
      console.error('Error changing profile:', error);
      setError('Failed to fetch data for the selected view');
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString(undefined, { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const getInitializationStatus = () => {
    const initError = GoogleAnalyticsService.getInitializationError();
    if (initError) {
      return (
        <div className="text-xs text-destructive mt-1">
          Initialization Error: {initError.message}
        </div>
      );
    }
    return null;
  };

  const toggleDebugMode = () => {
    setDebugMode(!debugMode);
  };

  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Real-Time Analytics</CardTitle>
          {realTimeData.lastUpdated && isSignedIn && !error && (
            <div className="text-xs text-muted-foreground flex items-center mt-1">
              <Clock className="h-3 w-3 mr-1" /> 
              Last updated at {formatTime(realTimeData.lastUpdated)}
            </div>
          )}
          {initAttempted && getInitializationStatus()}
        </div>
        
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={toggleDebugMode}
          >
            <Info className="h-4 w-4 mr-1" />
            {debugMode ? 'Hide Debug' : 'Debug'}
          </Button>
          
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
              size="sm"
              onClick={handleSignIn}
              disabled={loading}
            >
              {loading ? 'Connecting...' : 'Sign In with Google'}
            </Button>
          )}
        </div>
      </CardHeader>
      
      <CardContent>
        {error ? (
          <div className="bg-destructive/10 p-4 rounded-md flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-destructive mb-1">Error</p>
              <p className="text-sm text-muted-foreground">{error}</p>
              
              <Button
                variant="outline"
                size="sm"
                className="mt-2"
                onClick={loadAnalytics}
                disabled={loading}
              >
                {loading ? 'Retrying...' : 'Retry Connection'}
              </Button>
            </div>
          </div>
        ) : loading && !isSignedIn ? (
          <div className="flex justify-center items-center py-8">
            <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
          </div>
        ) : !isSignedIn ? (
          <div className="text-center py-6">
            <p className="text-muted-foreground mb-4">Sign in with Google to view real-time analytics data</p>
            
            <Alert className="mb-4">
              <Info className="h-4 w-4" />
              <AlertTitle>Important</AlertTitle>
              <AlertDescription>
                Make sure your Google account has access to a Google Analytics property. If you're seeing errors after signing in, check your Google Analytics permissions.
              </AlertDescription>
            </Alert>
          </div>
        ) : (
          <div className="space-y-6">
            {properties.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
          
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-muted/50 p-4 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Users className="h-4 w-4 text-primary" />
                  <h3 className="text-sm font-medium">Active Users</h3>
                </div>
                <p className="text-3xl font-bold">
                  {loading ? (
                    <span className="animate-pulse">...</span>
                  ) : (
                    realTimeData.activeUsers
                  )}
                </p>
              </div>
              
              <div className="bg-muted/50 p-4 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Eye className="h-4 w-4 text-primary" />
                  <h3 className="text-sm font-medium">Page Views</h3>
                </div>
                <p className="text-3xl font-bold">
                  {loading ? (
                    <span className="animate-pulse">...</span>
                  ) : (
                    realTimeData.pageViews
                  )}
                </p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-sm font-medium mb-3 flex items-center">
                  <Globe className="h-4 w-4 mr-1 text-primary" /> Top Countries
                </h3>
                {realTimeData.topCountries.length === 0 ? (
                  <p className="text-muted-foreground text-sm">No active users by country</p>
                ) : (
                  <ul className="space-y-2">
                    {realTimeData.topCountries.map((country, index) => (
                      <li key={index} className="flex items-center justify-between">
                        <span className="text-sm">{country.country}</span>
                        <Badge variant="outline">{country.count}</Badge>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              
              <div>
                <h3 className="text-sm font-medium mb-3">Top Pages</h3>
                {realTimeData.topPages.length === 0 ? (
                  <p className="text-muted-foreground text-sm">No active page views</p>
                ) : (
                  <ul className="space-y-2">
                    {realTimeData.topPages.map((page, index) => (
                      <li key={index} className="flex items-center justify-between">
                        <span className="text-sm truncate max-w-[200px]" title={page.page}>
                          {page.page === '/' ? 'Home' : page.page}
                        </span>
                        <Badge variant="outline">{page.count}</Badge>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
            
            <Button
              variant="outline"
              className="w-full gap-2"
              onClick={() => fetchRealTimeData()}
              disabled={loading}
            >
              <RefreshCw className="h-4 w-4" />
              {loading ? 'Refreshing...' : 'Refresh Data'}
            </Button>
            
            {debugMode && (
              <div className="mt-6 p-4 bg-muted rounded-lg text-xs">
                <h3 className="font-medium mb-2">Debug Information</h3>
                <div className="space-y-2">
                  <p><strong>Client ID:</strong> {CLIENT_ID}</p>
                  <p><strong>Signed in:</strong> {isSignedIn ? 'Yes' : 'No'}</p>
                  <p><strong>Selected profile:</strong> {selectedProfile || 'None'}</p>
                  <p><strong>API initialized:</strong> {initAttempted ? 'Yes' : 'No'}</p>
                  <p><strong>Last updated:</strong> {realTimeData.lastUpdated.toISOString()}</p>
                  
                  <div>
                    <p className="font-medium mt-2">Last API Response:</p>
                    <pre className="bg-black/10 p-2 rounded mt-1 overflow-auto max-h-40">
                      {lastApiResponse ? JSON.stringify(lastApiResponse, null, 2) : 'No response data'}
                    </pre>
                  </div>
                </div>
                
                <p className="mt-4 text-muted-foreground">
                  If you're seeing "No data" or empty results, make sure:
                  <ol className="list-decimal pl-4 mt-2 space-y-1">
                    <li>Your Google account has access to an Analytics property</li>
                    <li>The selected view has data and active users</li>
                    <li>Your Analytics property is properly tracking website activity</li>
                    <li>You have the correct permission level (at least Read & Analyze)</li>
                  </ol>
                </p>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default RealTimeAnalytics;
