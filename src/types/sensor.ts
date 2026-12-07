export interface SensorRecord {
  timestamp: number;

  latitude: number | null;
  longitude: number | null;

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
