const API_BASE_URL = 'http://localhost:5000/api/location';

export const locationService = {
  // Get current GPS position with high accuracy
  async getCurrentPosition() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported by this browser'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            timestamp: position.timestamp
          });
        },
        (error) => {
          let errorMessage = 'Unable to retrieve your location';
          switch (error.code) {
            case error.PERMISSION_DENIED:
              errorMessage = 'Location access denied. Please enable location permissions.';
              break;
            case error.POSITION_UNAVAILABLE:
              errorMessage = 'Location information is unavailable.';
              break;
            case error.TIMEOUT:
              errorMessage = 'Location request timed out.';
              break;
          }
          reject(new Error(errorMessage));
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000 // 5 minutes
        }
      );
    });
  },

  // Watch position for live tracking
  watchPosition(callback, errorCallback) {
    if (!navigator.geolocation) {
      errorCallback(new Error('Geolocation is not supported by this browser'));
      return null;
    }

    return navigator.geolocation.watchPosition(
      (position) => {
        callback({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: position.timestamp
        });
      },
      errorCallback,
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000 // 1 minute
      }
    );
  },

  // Clear position watch
  clearWatch(watchId) {
    if (watchId !== null) {
      navigator.geolocation.clearWatch(watchId);
    }
  },

  // Update user location on server
  async updateLocation(token, coordinates, accuracy, timestamp) {
    const response = await fetch(`${API_BASE_URL}/update`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({
        coordinates, // [longitude, latitude]
        accuracy,
        timestamp
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to update location');
    }

    return data;
  },

  // Get current user location from server
  async getCurrentLocation(token) {
    const response = await fetch(`${API_BASE_URL}/current`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to get location');
    }

    return data;
  },

  // Get nearby rescue teams
  async getNearbyTeams(token, longitude, latitude, maxDistance = 15000) {
    const params = new URLSearchParams({
      longitude,
      latitude,
      maxDistance
    });

    const response = await fetch(`${API_BASE_URL}/nearby-teams?${params}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to get nearby teams');
    }

    return data;
  },

  // Calculate distance between two coordinates (in meters)
  calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lon2 - lon1) * Math.PI / 180;

    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // Distance in meters
  },

  // Auto-update location with interval
  startAutoUpdate(token, intervalMs = 30000) { // Default 30 seconds
    let watchId = null;
    
    const updateServerLocation = async () => {
      try {
        const position = await this.getCurrentPosition();
        await this.updateLocation(
          token,
          [position.longitude, position.latitude],
          position.accuracy,
          position.timestamp
        );
        console.log('Location updated successfully');
      } catch (error) {
        console.error('Failed to update location:', error.message);
      }
    };

    // Initial update
    updateServerLocation();

    // Set up interval for periodic updates
    const intervalId = setInterval(updateServerLocation, intervalMs);

    // Set up watch for real-time updates
    watchId = this.watchPosition(
      async (position) => {
        try {
          await this.updateLocation(
            token,
            [position.longitude, position.latitude],
            position.accuracy,
            position.timestamp
          );
        } catch (error) {
          console.error('Failed to update location in real-time:', error.message);
        }
      },
      (error) => {
        console.error('Position watch error:', error.message);
      }
    );

    return {
      stop: () => {
        clearInterval(intervalId);
        this.clearWatch(watchId);
      }
    };
  }
};
