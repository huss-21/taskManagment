
// Type definitions for Google Analytics API
interface Window {
  ga?: (command: string, ...fields: any[]) => void;
  gtag?: (command: string, ...fields: any[]) => void;
  gapi: {
    client: {
      init: (config: {
        apiKey?: string;
        clientId?: string;
        discoveryDocs?: string[];
        scope?: string;
      }) => Promise<void>;
      load: (apiName: string, apiVersion: string) => Promise<void>;
      analytics: {
        management: {
          accounts: {
            list: () => Promise<{
              result: {
                items: Array<{
                  id: string;
                  name: string;
                  created: string;
                  updated: string;
                }>;
              }
            }>;
          };
          webproperties: {
            list: (params: {
              accountId: string;
            }) => Promise<{
              result: {
                items: Array<{
                  id: string;
                  name: string;
                  websiteUrl: string;
                  accountId: string;
                  created: string;
                  updated: string;
                }>;
              }
            }>;
          };
          profiles: {
            list: (params: {
              accountId: string;
              webPropertyId: string;
            }) => Promise<{
              result: {
                items: Array<{
                  id: string;
                  name: string;
                  type: string;
                  webPropertyId: string;
                  accountId: string;
                  created: string;
                  updated: string;
                }>;
              }
            }>;
          };
        };
        data: {
          ga: {
            get: (params: {
              'ids': string;
              'start-date': string;
              'end-date': string;
              'metrics': string;
              'dimensions'?: string;
              'sort'?: string;
              'max-results'?: number;
            }) => Promise<{
              result: {
                rows?: Array<Array<string>>;
                columnHeaders: Array<{name: string; columnType: string}>;
                totalResults: number;
                totalsForAllResults: {[key: string]: string};
                containsSampledData?: boolean;
              }
            }>;
          };
          realtime: {
            get: (params: {
              'ids': string;
              'metrics': string;
              'dimensions'?: string;
              'max-results'?: number;
            }) => Promise<{
              result: {
                rows?: Array<Array<string>>;
                columnHeaders: Array<{name: string; columnType: string}>;
                totalResults: number;
                totalsForAllResults: {[key: string]: string};
              }
            }>;
          };
        };
      };
    };
    load: (service: string, callback: () => void) => void;
    auth2: {
      init: (params: {client_id: string}) => Promise<any>;
      getAuthInstance: () => {
        isSignedIn: {
          get: () => boolean;
          listen: (callback: (isSignedIn: boolean) => void) => void;
        };
        signIn: (options?: {prompt?: string}) => Promise<void>;
        signOut: () => Promise<void>;
        currentUser: {
          get: () => {
            getBasicProfile: () => {
              getName: () => string;
              getEmail: () => string;
              getImageUrl: () => string;
            };
            getAuthResponse: (includeAuthorizationData?: boolean) => {
              access_token: string;
              id_token: string;
              scope: string;
              expires_in: number;
              first_issued_at: number;
              expires_at: number;
            };
          }
        };
      };
    };
  };
}
