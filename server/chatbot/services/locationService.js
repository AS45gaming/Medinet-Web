import axios from 'axios';

class LocationService {
  async getLocationFromIP(ipAddress) {
    try {
      // For local development/testing
      if (ipAddress === '127.0.0.1' || ipAddress === '::1') {
        return this.getMockLocation();
      }

      // Use ip-api.com (free)
      const response = await axios.get(`http://ip-api.com/json/${ipAddress}`);
      const data = response.data;
      
      if (data.status === 'success') {
        return {
          city: data.city,
          region: data.regionName,
          country: data.country,
          countryCode: data.countryCode,
          coordinates: {
            latitude: data.lat,
            longitude: data.lon
          },
          zipcode: data.zip,
          timezone: data.timezone,
          district: data.regionName, // Added district
          area: `${data.city}, ${data.regionName}`, // Combined area
          source: 'ip-api'
        };
      }
    } catch (error) {
      console.log('❌ IP geolocation failed:', error.message);
    }

    return this.getFallbackLocation();
  }

  getMockLocation() {
    const indianCities = [
      { city: 'Delhi', lat: 28.6139, lon: 77.2090, region: 'Delhi', district: 'Central Delhi' },
      { city: 'Mumbai', lat: 19.0760, lon: 72.8777, region: 'Maharashtra', district: 'Mumbai City' },
      { city: 'Bangalore', lat: 12.9716, lon: 77.5946, region: 'Karnataka', district: 'Bangalore Urban' },
      { city: 'Chennai', lat: 13.0827, lon: 80.2707, region: 'Tamil Nadu', district: 'Chennai' },
      { city: 'Kolkata', lat: 22.5726, lon: 88.3639, region: 'West Bengal', district: 'Kolkata' },
      { city: 'Hyderabad', lat: 17.3850, lon: 78.4867, region: 'Telangana', district: 'Hyderabad' },
      { city: 'Pune', lat: 18.5204, lon: 73.8567, region: 'Maharashtra', district: 'Pune' },
      { city: 'Ahmedabad', lat: 23.0225, lon: 72.5714, region: 'Gujarat', district: 'Ahmedabad' }
    ];
    
    const randomCity = indianCities[Math.floor(Math.random() * indianCities.length)];
    
    return {
      city: randomCity.city,
      region: randomCity.region,
      district: randomCity.district,
      country: 'India',
      countryCode: 'IN',
      coordinates: {
        latitude: randomCity.lat,
        longitude: randomCity.lon
      },
      area: `${randomCity.city}, ${randomCity.region}`,
      source: 'mock'
    };
  }

  getFallbackLocation() {
    return {
      city: 'Unknown',
      region: 'Unknown',
      district: 'Unknown',
      country: 'Unknown',
      coordinates: {
        latitude: 0,
        longitude: 0
      },
      area: 'Unknown',
      source: 'fallback'
    };
  }

  // Extract area key for grouping
  getAreaKey(location) {
    return `${location.city}, ${location.region}`;
  }
}

export default new LocationService();