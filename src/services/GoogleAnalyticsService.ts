// Google Analytics Configuration
export const CLIENT_ID = '937712530549-uk6rkli7ub8ch4cnffqj5e2ru3s6cm7i.apps.googleusercontent.com';
export const ANALYTICS_SCOPE = 'https://www.googleapis.com/auth/analytics.readonly';
export const DISCOVERY_DOCS = ['https://www.googleapis.com/discovery/v1/apis/analytics/v3/rest'];

type AnalyticsAccount = {
  id: string;
  name: string;
};

type AnalyticsProperty = {
  id: string;
  name: string;
  accountId: string;
  accountName: string;
  websiteUrl: string;
};

type AnalyticsProfile = {
  id: string;
  name: string;
  accountId: string;
  webPropertyId: string;
};

type RealTimeData = {
  activeUsers: number;
  pageViews: number;
  topCountries: { country: string, count: number }[];
  topPages: { page: string, count: number }[];
  lastUpdated: Date;
};

type VisitorData = {
  day: string;
  visitors: number;
}[];

type SourcesData = {
  name: string;
  value: number;
}[];

type PageViewsData = {
  page: string;
  views: number;
}[];

export class GoogleAnalyticsService {
  private static instance: GoogleAnalyticsService;
  private isApiLoaded = false;
  private isAuthenticated = false;
  private initializationError: Error | null = null;
  private lastApiResponse: any = null; // Store the last API response for debugging

  private constructor() {}

  public static getInstance(): GoogleAnalyticsService {
    if (!GoogleAnalyticsService.instance) {
      GoogleAnalyticsService.instance = new GoogleAnalyticsService();
    }
    return GoogleAnalyticsService.instance;
  }

  public async loadGapiClient(): Promise<void> {
    if (this.isApiLoaded) return;

    try {
      return new Promise((resolve, reject) => {
        console.log('Starting to load GAPI client...');
        
        if (typeof window === 'undefined') {
          reject(new Error('Window is not defined'));
          return;
        }
        
        if (window.gapi) {
          console.log('GAPI already loaded, initializing client...');
          this.initializeGapiClient()
            .then(() => {
              this.isApiLoaded = true;
              console.log('GAPI client initialized successfully');
              resolve();
            })
            .catch((error) => {
              console.error('Failed to initialize GAPI client:', error);
              this.initializationError = error;
              reject(error);
            });
        } else {
          console.log('Loading GAPI script...');
          const script = document.createElement('script');
          script.src = 'https://apis.google.com/js/api.js';
          script.async = true;
          script.defer = true;
          
          script.onload = () => {
            console.log('GAPI script loaded, initializing client...');
            this.initializeGapiClient()
              .then(() => {
                this.isApiLoaded = true;
                console.log('GAPI client initialized successfully after script load');
                resolve();
              })
              .catch((error) => {
                console.error('Failed to initialize GAPI client after script load:', error);
                this.initializationError = error;
                reject(error);
              });
          };
          
          script.onerror = (error) => {
            console.error('Failed to load Google API script:', error);
            this.initializationError = new Error('Failed to load Google API script');
            reject(this.initializationError);
          };
          
          document.head.appendChild(script);
        }
      });
    } catch (error) {
      console.error('Unexpected error in loadGapiClient:', error);
      this.initializationError = error instanceof Error ? error : new Error('Unknown error loading GAPI client');
      throw this.initializationError;
    }
  }

  private async initializeGapiClient(): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      try {
        console.log('Loading GAPI client...');
        window.gapi.load('client:auth2', async () => {
          try {
            console.log('GAPI client:auth2 loaded, initializing client with discovery docs and scope...');
            console.log('Using CLIENT_ID:', CLIENT_ID);
            console.log('Using ANALYTICS_SCOPE:', ANALYTICS_SCOPE);
            console.log('Using DISCOVERY_DOCS:', DISCOVERY_DOCS);
            
            await window.gapi.client.init({
              clientId: CLIENT_ID,
              discoveryDocs: DISCOVERY_DOCS,
              scope: ANALYTICS_SCOPE
            });
            
            console.log('GAPI client initialized, setting up auth2...');
            // Initialize auth2 if it's not already initialized
            if (!window.gapi.auth2.getAuthInstance()) {
              console.log('Initializing auth2...');
              await window.gapi.auth2.init({
                client_id: CLIENT_ID
              });
            }
            
            console.log('Loading analytics API...');
            await window.gapi.client.load('analytics', 'v3');
            
            // Check if user is signed in
            const authInstance = window.gapi.auth2.getAuthInstance();
            this.isAuthenticated = authInstance.isSignedIn.get();
            
            console.log('GAPI client fully initialized, auth status:', this.isAuthenticated);
            resolve();
          } catch (err) {
            console.error('Error in GAPI client initialization:', err);
            console.error('Error details:', JSON.stringify(err, null, 2));
            reject(err);
          }
        });
      } catch (error) {
        console.error('Error in initializeGapiClient outer block:', error);
        console.error('Error details:', JSON.stringify(error, null, 2));
        reject(error);
      }
    });
  }

  public async signIn(): Promise<void> {
    try {
      if (!this.isApiLoaded) {
        await this.loadGapiClient();
      }

      console.log('Attempting to sign in with Google...');
      const authInstance = window.gapi.auth2.getAuthInstance();
      await authInstance.signIn({
        prompt: 'select_account'
      });
      this.isAuthenticated = true;
      console.log('Successfully signed in with Google');
      
      // Verify token validity
      const currentUser = authInstance.currentUser.get();
      const authResponse = currentUser.getAuthResponse(true);
      console.log('Auth token expires in:', authResponse.expires_in, 'seconds');
      console.log('Auth token scopes:', authResponse.scope);
    } catch (error) {
      console.error('Error signing in with Google:', error);
      console.error('Error details:', JSON.stringify(error, null, 2));
      throw error;
    }
  }

  public async signOut(): Promise<void> {
    if (!this.isApiLoaded) return;

    try {
      console.log('Attempting to sign out from Google...');
      const authInstance = window.gapi.auth2.getAuthInstance();
      await authInstance.signOut();
      this.isAuthenticated = false;
      console.log('Successfully signed out from Google');
    } catch (error) {
      console.error('Error signing out from Google:', error);
      throw error;
    }
  }

  public isSignedIn(): boolean {
    if (!this.isApiLoaded) return false;
    
    try {
      const authInstance = window.gapi.auth2.getAuthInstance();
      return authInstance.isSignedIn.get();
    } catch (error) {
      console.error('Error checking sign-in status:', error);
      return false;
    }
  }

  public getInitializationError(): Error | null {
    return this.initializationError;
  }

  public getLastApiResponse(): any {
    return this.lastApiResponse;
  }

  public async getAccounts(): Promise<AnalyticsAccount[]> {
    if (!this.isApiLoaded || !this.isAuthenticated) {
      throw new Error('Not authenticated with Google Analytics');
    }

    try {
      console.log('Fetching Google Analytics accounts...');
      const response = await window.gapi.client.analytics.management.accounts.list();
      this.lastApiResponse = response;
      
      if (!response.result.items || response.result.items.length === 0) {
        console.log('No Google Analytics accounts found');
        console.log('API Response:', JSON.stringify(response, null, 2));
        return [];
      }
      
      console.log(`Found ${response.result.items.length} Google Analytics accounts`);
      return response.result.items.map(account => ({
        id: account.id,
        name: account.name
      }));
    } catch (error) {
      console.error('Error fetching accounts:', error);
      console.error('Error details:', JSON.stringify(error, null, 2));
      throw error;
    }
  }

  public async getProperties(accountId: string): Promise<AnalyticsProperty[]> {
    if (!this.isApiLoaded || !this.isAuthenticated) {
      throw new Error('Not authenticated with Google Analytics');
    }

    try {
      console.log(`Fetching properties for account ${accountId}...`);
      const response = await window.gapi.client.analytics.management.webproperties.list({
        accountId
      });
      this.lastApiResponse = response;
      
      if (!response.result.items || response.result.items.length === 0) {
        console.log(`No properties found for account ${accountId}`);
        console.log('API Response:', JSON.stringify(response, null, 2));
        return [];
      }
      
      // Get account name for better display
      const accounts = await this.getAccounts();
      const accountName = accounts.find(a => a.id === accountId)?.name || accountId;
      
      console.log(`Found ${response.result.items.length} properties for account ${accountId}`);
      return response.result.items.map(property => ({
        id: property.id,
        name: property.name,
        websiteUrl: property.websiteUrl,
        accountId: property.accountId,
        accountName
      }));
    } catch (error) {
      console.error(`Error fetching properties for account ${accountId}:`, error);
      console.error('Error details:', JSON.stringify(error, null, 2));
      throw error;
    }
  }

  public async getProfiles(accountId: string, webPropertyId: string): Promise<AnalyticsProfile[]> {
    if (!this.isApiLoaded || !this.isAuthenticated) {
      throw new Error('Not authenticated with Google Analytics');
    }

    try {
      console.log(`Fetching profiles for account ${accountId} and property ${webPropertyId}...`);
      const response = await window.gapi.client.analytics.management.profiles.list({
        accountId,
        webPropertyId
      });
      this.lastApiResponse = response;
      
      if (!response.result.items || response.result.items.length === 0) {
        console.log(`No profiles found for account ${accountId} and property ${webPropertyId}`);
        console.log('API Response:', JSON.stringify(response, null, 2));
        return [];
      }
      
      console.log(`Found ${response.result.items.length} profiles for account ${accountId} and property ${webPropertyId}`);
      return response.result.items.map(profile => ({
        id: profile.id,
        name: profile.name,
        accountId: profile.accountId,
        webPropertyId: profile.webPropertyId
      }));
    } catch (error) {
      console.error(`Error fetching profiles for account ${accountId} and property ${webPropertyId}:`, error);
      console.error('Error details:', JSON.stringify(error, null, 2));
      throw error;
    }
  }

  public async getAllPropertiesWithProfiles(): Promise<AnalyticsProperty[]> {
    const accounts = await this.getAccounts();
    let properties: AnalyticsProperty[] = [];
    
    console.log(`Found ${accounts.length} accounts, fetching properties for each...`);
    
    for (const account of accounts) {
      const props = await this.getProperties(account.id);
      properties = [...properties, ...props];
    }
    
    console.log(`Found ${properties.length} total properties across all accounts`);
    return properties;
  }

  public async getRealTimeData(viewId: string): Promise<RealTimeData> {
    if (!this.isApiLoaded || !this.isAuthenticated) {
      throw new Error('Not authenticated with Google Analytics');
    }

    try {
      console.log(`Fetching real-time data for view ${viewId}...`);
      
      // Verify token validity before making requests
      const authInstance = window.gapi.auth2.getAuthInstance();
      const currentUser = authInstance.currentUser.get();
      const authResponse = currentUser.getAuthResponse(true);
      console.log('Auth token expires in:', authResponse.expires_in, 'seconds');
      
      // Fetch active users and pageviews together
      console.log(`Sending request for real-time metrics using view ID: ga:${viewId}`);
      const basicMetricsResponse = await window.gapi.client.analytics.data.realtime.get({
        'ids': `ga:${viewId}`,
        'metrics': 'rt:activeUsers,rt:pageviews'
      });
      
      this.lastApiResponse = basicMetricsResponse;
      console.log('Basic metrics response:', JSON.stringify(basicMetricsResponse, null, 2));
      
      const activeUsers = basicMetricsResponse.result.rows 
        ? parseInt(basicMetricsResponse.result.rows[0][0]) 
        : 0;
      
      const pageViews = basicMetricsResponse.result.rows 
        ? parseInt(basicMetricsResponse.result.rows[0][1]) 
        : 0;
      
      // Fetch top countries
      const topCountriesResponse = await window.gapi.client.analytics.data.realtime.get({
        'ids': `ga:${viewId}`,
        'metrics': 'rt:activeUsers',
        'dimensions': 'rt:country',
        'max-results': 5
      });
      
      console.log('Top countries response:', JSON.stringify(topCountriesResponse, null, 2));
      
      const topCountries = topCountriesResponse.result.rows 
        ? topCountriesResponse.result.rows.map(row => ({
            country: row[0],
            count: parseInt(row[1])
          }))
        : [];
      
      // Fetch top pages
      const topPagesResponse = await window.gapi.client.analytics.data.realtime.get({
        'ids': `ga:${viewId}`,
        'metrics': 'rt:activeUsers',
        'dimensions': 'rt:pagePath',
        'max-results': 5
      });
      
      console.log('Top pages response:', JSON.stringify(topPagesResponse, null, 2));
      
      const topPages = topPagesResponse.result.rows 
        ? topPagesResponse.result.rows.map(row => ({
            page: row[0],
            count: parseInt(row[1])
          }))
        : [];
      
      console.log('Successfully fetched real-time data');
      return {
        activeUsers,
        pageViews,
        topCountries,
        topPages,
        lastUpdated: new Date()
      };
    } catch (error: any) {
      console.error('Error fetching real-time data:', error);
      console.error('Error details:', JSON.stringify(error, null, 2));
      console.error('Last request parameters:', { viewId });
      throw error;
    }
  }

  public async getHistoricalData(viewId: string): Promise<{
    visitorData: VisitorData;
    sourcesData: SourcesData;
    pageViewsData: PageViewsData;
  }> {
    if (!this.isApiLoaded || !this.isAuthenticated) {
      throw new Error('Not authenticated with Google Analytics');
    }

    try {
      console.log(`Fetching historical data for view ${viewId}...`);
      
      // Verify token validity before making requests
      const authInstance = window.gapi.auth2.getAuthInstance();
      const currentUser = authInstance.currentUser.get();
      const authResponse = currentUser.getAuthResponse(true);
      console.log('Auth token expires in:', authResponse.expires_in, 'seconds');
      
      // Fetch visitor data for the past 7 days
      console.log(`Sending request for visitor data using view ID: ga:${viewId}`);
      const visitorResponse = await window.gapi.client.analytics.data.ga.get({
        'ids': `ga:${viewId}`,
        'start-date': '7daysAgo',
        'end-date': 'today',
        'metrics': 'ga:sessions',
        'dimensions': 'ga:date',
        'max-results': 7,
      });
      
      this.lastApiResponse = visitorResponse;
      console.log('Visitor data response:', JSON.stringify(visitorResponse, null, 2));

      const visitorData = visitorResponse.result.rows 
        ? visitorResponse.result.rows.map(row => ({
            day: new Date(
              parseInt(row[0].substring(0, 4)),
              parseInt(row[0].substring(4, 6)) - 1,
              parseInt(row[0].substring(6, 8))
            ).toLocaleDateString('en-US', { weekday: 'short' }),
            visitors: parseInt(row[1])
          }))
        : [];

      // Fetch traffic sources data
      const sourcesResponse = await window.gapi.client.analytics.data.ga.get({
        'ids': `ga:${viewId}`,
        'start-date': '30daysAgo',
        'end-date': 'today',
        'metrics': 'ga:sessions',
        'dimensions': 'ga:medium',
        'max-results': 5,
      });
      
      console.log('Sources data response:', JSON.stringify(sourcesResponse, null, 2));

      const sourcesData = sourcesResponse.result.rows 
        ? sourcesResponse.result.rows.map(row => ({
            name: row[0] || 'Other',
            value: parseInt(row[1])
          }))
        : [];

      // Fetch page views data
      const pageViewsResponse = await window.gapi.client.analytics.data.ga.get({
        'ids': `ga:${viewId}`,
        'start-date': '30daysAgo',
        'end-date': 'today',
        'metrics': 'ga:pageviews',
        'dimensions': 'ga:pagePath',
        'sort': '-ga:pageviews',
        'max-results': 5,
      });
      
      console.log('Page views data response:', JSON.stringify(pageViewsResponse, null, 2));

      const pageViewsData = pageViewsResponse.result.rows 
        ? pageViewsResponse.result.rows.map(row => ({
            page: row[0].split('/').filter(Boolean).pop() || 'Home',
            views: parseInt(row[1])
          }))
        : [];

      console.log('Successfully fetched historical data');
      return {
        visitorData,
        sourcesData,
        pageViewsData
      };
    } catch (error) {
      console.error('Error fetching historical data:', error);
      console.error('Error details:', JSON.stringify(error, null, 2));
      console.error('Last request parameters:', { viewId });
      throw error;
    }
  }
  
  // Method to check GA property and view permissions
  public async checkViewAccess(viewId: string): Promise<boolean> {
    if (!this.isApiLoaded || !this.isAuthenticated) {
      return false;
    }

    try {
      console.log(`Checking access for view ${viewId}...`);
      // Try to fetch a minimal amount of data to check permission
      const response = await window.gapi.client.analytics.data.ga.get({
        'ids': `ga:${viewId}`,
        'start-date': 'today',
        'end-date': 'today',
        'metrics': 'ga:sessions',
        'max-results': 1,
      });
      
      console.log('Access check response:', JSON.stringify(response, null, 2));
      return true;
    } catch (error) {
      console.error(`No access to view ${viewId}:`, error);
      console.error('Error details:', JSON.stringify(error, null, 2));
      return false;
    }
  }
}

export default GoogleAnalyticsService.getInstance();
