import { Accelerometer } from 'expo-sensors';
import * as Location from 'expo-location';
import { Platform } from 'react-native';

class SensorService {
  constructor() {
    this.accelerometerSubscription = null;
    this.locationSubscription = null;
    this.stepCount = 0;
    this.listeners = [];
    this.sessionStartTime = null;
    this.lastActivityTime = null;
    
    // Simple step detection parameters
    this.lastMagnitude = 0;
    this.stepThreshold = 1.2;
    this.lastStepTime = 0;
    this.minStepInterval = 250;
    
    // GPS tracking
    this.gpsDistance = 0;
    this.lastLocation = null;
    this.totalGpsDistance = 0;
    this.isMoving = false;
  }

  async startPedometer(callback) {
    console.log('Starting accelerometer + GPS-based step counter');
    this.sessionStartTime = Date.now();
    this.lastActivityTime = Date.now();
    this.stepCount = 0;
    this.gpsDistance = 0;
    this.totalGpsDistance = 0;
    this.lastLocation = null;
    
    // Start GPS tracking
    await this.startGPSTracking(callback);
    
    // Set update interval to 100ms
    Accelerometer.setUpdateInterval(100);
    
    this.accelerometerSubscription = Accelerometer.addListener(data => {
      const { x, y, z } = data;
      
      // Calculate total acceleration magnitude
      const magnitude = Math.sqrt(x * x + y * y + z * z);
      
      // Simple peak detection - when magnitude crosses threshold
      const now = Date.now();
      
      if (magnitude > this.stepThreshold && 
          this.lastMagnitude <= this.stepThreshold &&
          (now - this.lastStepTime) > this.minStepInterval) {
        
        this.stepCount++;
        this.lastStepTime = now;
        this.lastActivityTime = now;
        this.isMoving = true;
        this.updateCallback(callback);
        console.log('Step detected:', this.stepCount, 'GPS distance:', this.totalGpsDistance.toFixed(2), 'km');
      }
      
      this.lastMagnitude = magnitude;
    });
    
    // Initial callback
    this.updateCallback(callback);
  }
  
  async startGPSTracking(callback) {
    try {
      // Request location permissions
      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== 'granted') {
        console.log('Location permission not granted');
        return;
      }
      
      console.log('GPS tracking enabled');
      
      // Watch position with high accuracy
      this.locationSubscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.BestForNavigation,
          timeInterval: 1000, // Update every second
          distanceInterval: 1, // Update every 1 meter
        },
        (location) => {
          this.updateGPSLocation(location, callback);
        }
      );
    } catch (error) {
      console.log('Error starting GPS tracking:', error);
    }
  }
  
  updateGPSLocation(location, callback) {
    if (!location || !location.coords) return;
    
    const { latitude, longitude, speed } = location.coords;
    
    if (this.lastLocation) {
      // Calculate distance between two GPS points using Haversine formula
      const distance = this.calculateDistance(
        this.lastLocation.latitude,
        this.lastLocation.longitude,
        latitude,
        longitude
      );
      
      // Only add distance if we're actually moving (speed > 0.3 m/s ~= 1 km/h)
      // This filters out GPS drift when stationary
      if (speed && speed > 0.3 && distance < 0.1) { // Distance less than 100m (reasonable)
        this.totalGpsDistance += distance;
        console.log('GPS: +', distance.toFixed(3), 'km, Total:', this.totalGpsDistance.toFixed(2), 'km, Speed:', speed.toFixed(1), 'm/s');
        this.updateCallback(callback);
      }
    }
    
    this.lastLocation = { latitude, longitude };
  }
  
  calculateDistance(lat1, lon1, lat2, lon2) {
    // Haversine formula to calculate distance between two coordinates
    const R = 6371; // Earth's radius in km
    const dLat = this.toRadians(lat2 - lat1);
    const dLon = this.toRadians(lon2 - lon1);
    
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c; // Distance in km
    
    return distance;
  }
  
  toRadians(degrees) {
    return degrees * (Math.PI / 180);
  }

  updateCallback(callback) {
    // Use GPS distance if available, otherwise estimate from steps
    const distance = this.totalGpsDistance > 0 
      ? this.totalGpsDistance.toFixed(2)
      : (this.stepCount * 0.0008).toFixed(2);
    
    // Calculate calories based on distance (more accurate than step count)
    // Average: 60 calories per km for walking
    const calories = Math.round(parseFloat(distance) * 60);
    
    callback({
      steps: this.stepCount,
      distance: parseFloat(distance),
      calories: calories,
      gpsEnabled: this.totalGpsDistance > 0,
    });
  }

  async startAccelerometer(callback) {
    Accelerometer.setUpdateInterval(100);
    
    this.accelerometerSubscription = Accelerometer.addListener(data => {
      const { x, y, z } = data;
      const magnitude = Math.sqrt(x * x + y * y + z * z);
      
      // Detect movement intensity
      const intensity = magnitude > 1.2 ? 'high' : magnitude > 1.0 ? 'medium' : 'low';
      
      callback({ magnitude, intensity });
    });
  }

  stopPedometer() {
    if (this.accelerometerSubscription) {
      this.accelerometerSubscription.remove();
      this.accelerometerSubscription = null;
    }
    if (this.locationSubscription) {
      this.locationSubscription.remove();
      this.locationSubscription = null;
    }
  }

  stopAccelerometer() {
    if (this.accelerometerSubscription) {
      this.accelerometerSubscription.remove();
      this.accelerometerSubscription = null;
    }
  }

  stopAll() {
    this.stopPedometer();
    this.stopAccelerometer();
  }

  async getStepHistory(days = 7) {
    // Return mock history data since we're using accelerometer
    console.log('Step history not available with accelerometer');
    const history = [];
    for (let i = 0; i < days; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      history.push({
        date: date.toLocaleDateString(),
        steps: Math.floor(Math.random() * 5000) + 2000, // Mock data
      });
    }
    return history.reverse();
  }
}

export default new SensorService();
