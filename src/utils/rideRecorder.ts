import { SensorRecord } from "../types/sensor";

let rideData: SensorRecord[] = [];

export const startNewRide = () => {
  rideData = [];
};

export const addRecord = (record: SensorRecord) => {
  rideData.push(record);
};

export const getRideData = () => {
  return rideData;
};
