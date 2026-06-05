export interface SensorRecord {
  timestamp: number;

  latitude: number;
  longitude: number;

  accelerometer: {
    x: number;
    y: number;
    z: number;
  };

  gyroscope: {
    x: number;
    y: number;
    z: number;
  };
}
