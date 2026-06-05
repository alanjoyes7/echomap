import * as Location from "expo-location";

export async function startLocationTracking(
  callback: (location: Location.LocationObject) => void,
) {
  const { status } = await Location.requestForegroundPermissionsAsync();

  if (status !== "granted") {
    throw new Error("Location permission denied");
  }

  const subscription = await Location.watchPositionAsync(
    {
      accuracy: Location.Accuracy.High,
      timeInterval: 1000,
      distanceInterval: 1,
    },
    callback,
  );

  return subscription;
}
