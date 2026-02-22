import axios, { AxiosInstance } from 'axios';
import {
  AccessControlProfile,
  AccessControlProfileFilter,
  AccessControlProfileListResponse,
  FilterPager,
} from '@/types/accessControl';

class KalturaClient {
  private client: AxiosInstance;
  private ks: string | null = null;
  private serverUrl: string;

  constructor(serverUrl?: string) {
    this.serverUrl = serverUrl || import.meta.env.VITE_API_URL || 'https://www.kaltura.com';
    this.client = axios.create({
      baseURL: this.serverUrl,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  // Set server URL dynamically
  setServerUrl(serverUrl: string) {
    this.serverUrl = serverUrl;
    this.client = axios.create({
      baseURL: this.serverUrl,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  // Get current server URL
  getServerUrl(): string {
    return this.serverUrl;
  }

  // Generate Kaltura Session
  async generateSession(
    partnerId: string,
    secret: string,
    userId: string = 'admin',
    type: number = 2 // 2 = ADMIN
  ): Promise<string> {
    const response = await this.client.post('/api_v3/service/session/action/start', {
      secret,
      userId,
      type,
      partnerId,
      expiry: 86400, // 24 hours
      privileges: '',
      format: 1, // 1 = JSON format
    });

    // Extract KS from response
    let ks: string;

    if (typeof response.data === 'string') {
      // Check if it's XML response (fallback)
      if (response.data.startsWith('<xml>') || response.data.startsWith('<?xml')) {
        // Parse XML to extract the KS from <result> tag
        const resultMatch = response.data.match(/<result>(.*?)<\/result>/);
        if (resultMatch && resultMatch[1]) {
          ks = resultMatch[1];
        } else {
          throw new Error('Failed to parse KS from XML response');
        }
      } else {
        // Plain string response (expected with format: 1)
        ks = response.data;
      }
    } else {
      // Should not happen with format: 1, but handle just in case
      throw new Error('Unexpected response format from Kaltura API');
    }

    this.ks = ks;
    return ks;
  }

  // Set existing KS
  setKs(ks: string) {
    this.ks = ks;
  }

  // Get current KS
  getKs(): string | null {
    return this.ks;
  }

  // Helper to check for API errors in response
  private checkApiError(data: any) {
    // Check if response contains a Kaltura API error
    if (data && typeof data === 'object' && data.objectType === 'KalturaAPIException') {
      const errorMessage = data.message || 'Unknown API error';
      const errorCode = data.code || 'UNKNOWN_ERROR';
      throw new Error(`${errorCode}: ${errorMessage}`);
    }
    return data;
  }

  // Helper to build API request
  private buildRequest(_service: string, _action: string, params: any = {}) {
    if (!this.ks) {
      throw new Error('Kaltura Session (KS) not set. Please authenticate first.');
    }

    return {
      ...params,
      ks: this.ks,
      format: 1, // JSON format
      clientTag: 'access-control-ui',
    };
  }

  // Access Control Profile Service Methods

  async listProfiles(
    filter?: AccessControlProfileFilter,
    pager?: FilterPager
  ): Promise<AccessControlProfileListResponse> {
    const params = this.buildRequest('accesscontrolprofile', 'list', {
      filter,
      pager,
    });

    const response = await this.client.post(
      '/api_v3/service/accesscontrolprofile/action/list',
      params
    );

    const data = this.checkApiError(response.data);
    
    // Convert rules from object to array for each profile if necessary
    if (data.objects && Array.isArray(data.objects)) {
      data.objects = data.objects.map((profile: any) => {
        if (profile.rules && typeof profile.rules === 'object' && !Array.isArray(profile.rules)) {
          const rulesObj = profile.rules as Record<string, any>;
          const rulesArray = Object.keys(rulesObj)
            .sort((a, b) => parseInt(a) - parseInt(b)) // Sort by numeric key
            .map(key => rulesObj[key]);
          profile.rules = rulesArray;
        }
        return profile;
      });
    }
    
    return data;
  }

  async getProfile(id: number): Promise<AccessControlProfile> {
    const params = this.buildRequest('accesscontrolprofile', 'get', { id });

    const response = await this.client.post(
      '/api_v3/service/accesscontrolprofile/action/get',
      params
    );

    const data = this.checkApiError(response.data);
    
    // Convert rules from object to array if necessary, maintaining numeric key order
    if (data.rules && typeof data.rules === 'object' && !Array.isArray(data.rules)) {
      const rulesObj = data.rules as Record<string, any>;
      const rulesArray = Object.keys(rulesObj)
        .sort((a, b) => parseInt(a) - parseInt(b)) // Sort by numeric key
        .map(key => rulesObj[key]);
      data.rules = rulesArray;
    }
    
    return data;
  }

  async addProfile(profile: Partial<AccessControlProfile>): Promise<AccessControlProfile> {
    const params = this.buildRequest('accesscontrolprofile', 'add', {
      accessControlProfile: profile,
    });

    const response = await this.client.post(
      '/api_v3/service/accesscontrolprofile/action/add',
      params
    );

    const data = this.checkApiError(response.data);
    
    // Convert rules from object to array if necessary
    if (data.rules && typeof data.rules === 'object' && !Array.isArray(data.rules)) {
      const rulesObj = data.rules as Record<string, any>;
      const rulesArray = Object.keys(rulesObj)
        .sort((a, b) => parseInt(a) - parseInt(b))
        .map(key => rulesObj[key]);
      data.rules = rulesArray;
    }
    
    return data;
  }

  async updateProfile(
    id: number,
    profile: Partial<AccessControlProfile>
  ): Promise<AccessControlProfile> {
    console.log('Updating profile with data:', JSON.stringify(profile, null, 2));

    const params = this.buildRequest('accesscontrolprofile', 'update', {
      id,
      accessControlProfile: profile,
    });

    console.log('API request params:', JSON.stringify(params, null, 2));

    const response = await this.client.post(
      '/api_v3/service/accesscontrolprofile/action/update',
      params
    );

    console.log('API response:', response.data);

    const data = this.checkApiError(response.data);
    
    // Convert rules from object to array if necessary
    if (data.rules && typeof data.rules === 'object' && !Array.isArray(data.rules)) {
      const rulesObj = data.rules as Record<string, any>;
      const rulesArray = Object.keys(rulesObj)
        .sort((a, b) => parseInt(a) - parseInt(b))
        .map(key => rulesObj[key]);
      data.rules = rulesArray;
    }
    
    return data;
  }

  async deleteProfile(id: number): Promise<void> {
    const params = this.buildRequest('accesscontrolprofile', 'delete', { id });

    const response = await this.client.post('/api_v3/service/accesscontrolprofile/action/delete', params);
    
    this.checkApiError(response.data);
  }

  // Check system name uniqueness
  async isSystemNameUnique(systemName: string, excludeId?: number): Promise<boolean> {
    try {
      const filter: AccessControlProfileFilter = {
        systemNameEqual: systemName,
      };

      const result = await this.listProfiles(filter, { pageSize: 1, pageIndex: 1 });

      if (result.totalCount === 0) {
        return true;
      }

      // If we're updating, check if the only match is the current profile
      if (excludeId && result.objects.length === 1 && result.objects[0].id === excludeId) {
        return true;
      }

      return false;
    } catch (error) {
      console.error('Error checking system name uniqueness:', error);
      return false;
    }
  }
}

// Singleton instance
export const kalturaClient = new KalturaClient();

export default KalturaClient;
