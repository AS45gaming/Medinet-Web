/**
 * Client-side service for tracking user searches
 * Integrates with backend outbreak monitoring system
 */

const API_URL = import.meta.env.VITE_API_URL || 
               import.meta.env.VITE_REACT_APP_API_URL || 
               `http://${window.location.hostname}:4000`;

interface SearchTrackingData {
  userId: string;
  searchQuery: string;
  location?: {
    city?: string;
    region?: string;
    state?: string;
    area?: string;
    coordinates?: {
      latitude?: number;
      longitude?: number;
    };
  };
  source?: 'search_bar' | 'chatbot' | 'voice_search' | 'api';
}

interface SearchTrackingResponse {
  success: boolean;
  data?: {
    tracked: boolean;
    searchType: string;
    diseaseKeywords: Array<{ keyword: string; confidence: number }>;
    alertsTriggered: boolean;
    alerts: any[];
  };
  error?: string;
}

class SearchTrackingService {
  /**
   * Track a user search
   */
  async trackSearch(data: SearchTrackingData): Promise<SearchTrackingResponse> {
    try {
      const response = await fetch(`${API_URL}/api/search-monitoring/track`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('❌ Failed to track search:', error);
      // Fail silently - search tracking should not break user experience
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Get user's location from browser
   */
  async getBrowserLocation(): Promise<SearchTrackingData['location'] | null> {
    return new Promise((resolve) => {
      if (!('geolocation' in navigator)) {
        resolve(null);
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            coordinates: {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude
            }
          });
        },
        (error) => {
          console.warn('Geolocation error:', error);
          resolve(null);
        },
        {
          timeout: 5000,
          maximumAge: 300000 // 5 minutes
        }
      );
    });
  }

  /**
   * Get location from user profile (if available)
   */
  getProfileLocation(user: any): SearchTrackingData['location'] | null {
    if (!user?.address) return null;

    const { city, state, country } = user.address;
    
    if (!city && !state) return null;

    return {
      city: city || '',
      region: state || '',
      state: state || '',
      area: `${city || ''}, ${state || ''}`.trim(),
    };
  }

  /**
   * Build location data for tracking
   * Priority: Profile > Browser > None
   */
  async buildLocationData(user?: any): Promise<SearchTrackingData['location']> {
    // Try profile location first
    if (user) {
      const profileLocation = this.getProfileLocation(user);
      if (profileLocation) {
        console.log('📍 Using profile location:', profileLocation);
        return profileLocation;
      }
    }

    // Fallback to browser location
    const browserLocation = await this.getBrowserLocation();
    if (browserLocation) {
      console.log('📍 Using browser location:', browserLocation);
      return browserLocation;
    }

    // No location available
    console.log('📍 No location data available');
    return undefined;
  }

  /**
   * Convenience method to track search with automatic location detection
   */
  async trackSearchWithLocation(
    userId: string,
    searchQuery: string,
    user?: any,
    source: SearchTrackingData['source'] = 'search_bar'
  ): Promise<SearchTrackingResponse> {
    const location = await this.buildLocationData(user);

    return this.trackSearch({
      userId,
      searchQuery,
      location,
      source
    });
  }

  /**
   * Check if a search query contains disease keywords
   * (client-side check for UI feedback)
   */
  containsDiseaseKeywords(query: string): boolean {
    const diseaseKeywords = [
      'dengue', 'malaria', 'covid', 'coronavirus', 'flu', 'influenza',
      'cholera', 'typhoid', 'tuberculosis', 'tb', 'hepatitis',
      'fever', 'chikungunya', 'swine flu', 'h1n1', 'japanese encephalitis',
      'pneumonia', 'diarrhea', 'dysentery', 'measles', 'mumps',
      'chickenpox', 'rubella', 'whooping cough', 'pertussis',
      'leptospirosis', 'scrub typhus', 'zika', 'symptoms', 'treatment'
    ];

    const lowerQuery = query.toLowerCase();
    return diseaseKeywords.some(keyword => lowerQuery.includes(keyword));
  }
}

export default new SearchTrackingService();






