import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { kalturaClient } from '@/api/kaltura.client';

interface AuthContextType {
  isAuthenticated: boolean;
  isInitializing: boolean;
  ks: string | null;
  partnerId: string | null;
  serverUrl: string | null;
  login: (ks: string, serverUrl: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [ks, setKs] = useState<string | null>(null);
  const [partnerId, setPartnerId] = useState<string | null>(null);
  const [serverUrl, setServerUrl] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  // Check for query parameters or hash parameters first, then localStorage
  useEffect(() => {
    const initializeAuth = async () => {
      // Parse query parameters (standard URL)
      const urlParams = new URLSearchParams(window.location.search);
      let queryKs = urlParams.get('ks');
      let queryServiceUrl = urlParams.get('serviceUrl');

      // If not found in query params, check hash parameters
      // This supports URLs like: file.html#ks=xxx&serviceUrl=yyy
      if (!queryKs || !queryServiceUrl) {
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        queryKs = queryKs || hashParams.get('ks');
        queryServiceUrl = queryServiceUrl || hashParams.get('serviceUrl');
      }

      // If query parameters are provided, use them for authentication
      if (queryKs && queryServiceUrl) {
        try {
          // Set the server URL and KS
          kalturaClient.setServerUrl(queryServiceUrl);
          kalturaClient.setKs(queryKs);

          // Verify KS is valid and get partner ID from API response
          const apiResponse = await kalturaClient.listProfiles({}, { pageSize: 1, pageIndex: 1 });

          // Get partner ID from the API response
          let partnerIdFromApi: string | null = null;
          if (apiResponse.objects && apiResponse.objects.length > 0 && apiResponse.objects[0].partnerId) {
            partnerIdFromApi = String(apiResponse.objects[0].partnerId);
          }

          if (!partnerIdFromApi) {
            throw new Error('Unable to retrieve partner ID from API. Please ensure you have at least one access control profile.');
          }

          // Store in localStorage
          localStorage.setItem('kaltura_ks', queryKs);
          localStorage.setItem('kaltura_partner_id', partnerIdFromApi);
          localStorage.setItem('kaltura_server_url', queryServiceUrl);

          setKs(queryKs);
          setPartnerId(partnerIdFromApi);
          setServerUrl(queryServiceUrl);
          setIsAuthenticated(true);

          // Redirect to /profiles on successful authentication
          navigate('/profiles', { replace: true });
        } catch (error: any) {
          console.error('Failed to authenticate with query parameters:', error);

          // Check if it's a KalturaApiException
          const isKalturaException = error?.message?.includes('Kaltura') ||
                                     error?.code ||
                                     error?.objectType?.includes('KalturaApiException');

          if (isKalturaException) {
            // Clear any stored credentials
            localStorage.removeItem('kaltura_ks');
            localStorage.removeItem('kaltura_partner_id');
            localStorage.removeItem('kaltura_server_url');

            // Redirect to login page
            navigate('/login', { replace: true });
          }
        }
      } else {
        // Fall back to localStorage if no query parameters
        const storedKs = localStorage.getItem('kaltura_ks');
        const storedPartnerId = localStorage.getItem('kaltura_partner_id');
        const storedServerUrl = localStorage.getItem('kaltura_server_url');

        if (storedKs && storedPartnerId && storedServerUrl) {
          kalturaClient.setServerUrl(storedServerUrl);
          kalturaClient.setKs(storedKs);
          setKs(storedKs);
          setPartnerId(storedPartnerId);
          setServerUrl(storedServerUrl);
          setIsAuthenticated(true);
        }
      }

      setIsInitializing(false);
    };

    initializeAuth();
  }, [navigate]);

  const login = async (ks: string, serverUrl: string) => {
    try {
      // Set the server URL and KS
      kalturaClient.setServerUrl(serverUrl);
      kalturaClient.setKs(ks);

      // Verify KS is valid and get partner ID from API response
      let apiResponse;
      try {
        apiResponse = await kalturaClient.listProfiles({}, { pageSize: 1, pageIndex: 1 });
      } catch (error) {
        console.error('API call failed:', error);
        throw new Error('Invalid or expired KS');
      }

      // Get partner ID from the API response
      let partnerIdFromApi: string | null = null;
      if (apiResponse.objects && apiResponse.objects.length > 0 && apiResponse.objects[0].partnerId) {
        partnerIdFromApi = String(apiResponse.objects[0].partnerId);
      }

      if (!partnerIdFromApi) {
        throw new Error('Unable to retrieve partner ID from API. Please ensure you have at least one access control profile.');
      }

      // Store in localStorage
      localStorage.setItem('kaltura_ks', ks);
      localStorage.setItem('kaltura_partner_id', partnerIdFromApi);
      localStorage.setItem('kaltura_server_url', serverUrl);

      setKs(ks);
      setPartnerId(partnerIdFromApi);
      setServerUrl(serverUrl);
      setIsAuthenticated(true);
    } catch (error) {
      console.error('Login failed:', error);
      throw error instanceof Error ? error : new Error('Invalid KS or API error');
    }
  };

  const logout = () => {
    localStorage.removeItem('kaltura_ks');
    localStorage.removeItem('kaltura_partner_id');
    localStorage.removeItem('kaltura_server_url');
    setKs(null);
    setPartnerId(null);
    setServerUrl(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, isInitializing, ks, partnerId, serverUrl, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
