import { useEffect, useRef, useState } from "react";
import { Button, Platform, ScrollView, Share, Text, View } from "react-native";
import type { LocationSubscription } from "expo-location";
import { startLocationTracking } from "../services/locationService";
import { startAccelerometer, startGyroscope } from "../services/sensorService";
import { classifyEvent } from "../utils/classifier";
import { addEvent, clearEvents, getEvents } from "../utils/eventRecorder";
import { addRecord, getRideData, startNewRide } from "../utils/rideRecorder";
import { detectShock } from "../utils/shockDetector";
import {
  addSample,
  getAverage,
  getPeak,
  getHighSamples,
  resetSamples,
} from "../utils/windowAnalyzer";
export default function HomeScreen() {
  const [accel, setAccel] = useState({
    x: 0,
    y: 0,
    z: 0,
  });

  const [gyro, setGyro] = useState({
    x: 0,
    y: 0,
    z: 0,
  });

  const [location, setLocation] = useState({
    latitude: null as number | null,
    longitude: null as number | null,
    accuracy: 0,
  });

  const [locationError, setLocationError] = useState("");
  const [shareError, setShareError] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [sampleCount, setSampleCount] = useState(0);
  const [eventCount, setEventCount] = useState(0);
  const [peakZ, setPeakZ] = useState(0);
  const [potholes, setPotholes] = useState(0);

  const [speedBreakers, setSpeedBreakers] = useState(0);

  const [roughRoads, setRoughRoads] = useState(0);
  const [avgZ, setAvgZ] = useState(0);
  const gyroRef = useRef(gyro);
  const locationRef = useRef(location);
  const isRecordingRef = useRef(false);

  useEffect(() => {
    gyroRef.current = gyro;
  }, [gyro]);

  useEffect(() => {
    locationRef.current = location;
  }, [location]);
  const startRecording = () => {
    setShareError("");
    startNewRide();
    resetSamples();
    setPeakZ(0);
    setAvgZ(0);

    clearEvents();
    setPotholes(0);

    setSpeedBreakers(0);

    setRoughRoads(0);

    setSampleCount(0);

    setEventCount(0);

    isRecordingRef.current = true;
    setIsRecording(true);
  };

  const stopRecording = () => {
    isRecordingRef.current = false;
    setIsRecording(false);
  };

  const shareRide = async () => {
    setShareError("");
    try {
      await Share.share({
        message: JSON.stringify({ version: 1, events: getEvents(), samples: getRideData() }),
      });
    } catch {
      setShareError("Unable to share the ride on this device.");
    }
  };

  useEffect(() => {
    const accelSub = startAccelerometer((data) => {
      setAccel(data);
      addSample(data.z);

      setPeakZ(getPeak());

      setAvgZ(getAverage());

      if (!isRecordingRef.current) return;

      const shock = detectShock(data.z);

      if (shock.detected) {
        const eventType = classifyEvent(
          getPeak(),
          getAverage(),
          getHighSamples(),
        );

        addEvent({
          timestamp: Date.now(),

          latitude: locationRef.current.latitude,

          longitude: locationRef.current.longitude,

          eventType,

          severity: shock.severity,

          shockValue: Math.abs(data.z),
        });

        if (eventType === "POTHOLE") {
          setPotholes((p) => p + 1);
        }

        if (eventType === "SPEED_BREAKER") {
          setSpeedBreakers((p) => p + 1);
        }

        if (eventType === "ROUGH_ROAD") {
          setRoughRoads((p) => p + 1);
        }

        setEventCount((prev) => prev + 1);

      }
      addRecord({
        timestamp: Date.now(),

        latitude: locationRef.current.latitude,

        longitude: locationRef.current.longitude,

        accelerometer: {
          x: data.x,
          y: data.y,
          z: data.z,
        },

        gyroscope: gyroRef.current,
      });

      setSampleCount((prev) => prev + 1);
    });

    const gyroSub = startGyroscope(setGyro);

    let locationSub: LocationSubscription | undefined;
    let cancelled = false;

    startLocationTracking((loc) => {
      if (cancelled) return;
      setLocation({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
        accuracy: loc.coords.accuracy ?? 0,
      });
    })
      .then((sub) => {
        if (cancelled) sub.remove();
        else locationSub = sub;
      })
      .catch(() => {
        if (!cancelled) setLocationError("GPS is unavailable. Samples will keep their sensor readings.");
      });

    return () => {
      cancelled = true;
      accelSub.remove();
      gyroSub.remove();

      if (locationSub) {
        locationSub.remove();
      }
    };
  }, []);

  return (
    <ScrollView
      contentContainerStyle={{
        padding: 20,
        marginTop: 50,
      }}
    >
      <Text
        style={{
          fontSize: 30,
          fontWeight: "bold",
        }}
      >
        EchoMap
      </Text>
      <Text>Record phone motion and review candidate road-surface events.</Text>
      {locationError ? <Text accessibilityRole="alert">{locationError}</Text> : null}
      {shareError ? <Text accessibilityRole="alert">{shareError}</Text> : null}
      {Platform.OS !== "web" && !isRecording && sampleCount > 0 ? (
        <Button title="Share ride JSON (includes GPS if available)" onPress={shareRide} />
      ) : null}

      <View
        style={{
          marginTop: 20,
        }}
      >
        <Text>Accelerometer</Text>

        <Text>X: {accel.x.toFixed(2)}</Text>

        <Text>Y: {accel.y.toFixed(2)}</Text>

        <Text>Z: {accel.z.toFixed(2)}</Text>
      </View>

      <View
        style={{
          marginTop: 20,
        }}
      >
        <Text>Gyroscope</Text>

        <Text>X: {gyro.x.toFixed(2)}</Text>

        <Text>Y: {gyro.y.toFixed(2)}</Text>

        <Text>Z: {gyro.z.toFixed(2)}</Text>
      </View>

      <View
        style={{
          marginTop: 20,
        }}
      >
        <Text>GPS</Text>

        <Text>Latitude: {location.latitude}</Text>

        <Text>Longitude: {location.longitude}</Text>

        <Text>Accuracy: {location.accuracy}m</Text>
      </View>

      <View
        style={{
          marginTop: 20,
        }}
      >
        <Text>
          Recording:
          {isRecording ? " YES" : " NO"}
        </Text>

        <Text>Samples: {sampleCount}</Text>

        <Text>Road Events: {eventCount}</Text>

        <Text>Peak Z: {peakZ.toFixed(2)}</Text>

        <Text>Avg Z: {avgZ.toFixed(2)}</Text>

        <Text>Potholes: {potholes}</Text>

        <Text>Speed Breakers: {speedBreakers}</Text>

        <Text>Rough Roads: {roughRoads}</Text>
      </View>

      <View
        style={{
          marginTop: 30,
        }}
      >
        <Button title="Start Recording" onPress={startRecording} />

        <View
          style={{
            height: 10,
          }}
        />

        <Button title="Stop Recording" onPress={stopRecording} />
      </View>
    </ScrollView>
  );
}
