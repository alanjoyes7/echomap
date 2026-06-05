import { Accelerometer, Gyroscope } from "expo-sensors";

export const startAccelerometer = (callback: (data: any) => void) => {
  Accelerometer.setUpdateInterval(200);

  return Accelerometer.addListener(callback);
};

export const startGyroscope = (callback: (data: any) => void) => {
  Gyroscope.setUpdateInterval(200);

  return Gyroscope.addListener(callback);
};
