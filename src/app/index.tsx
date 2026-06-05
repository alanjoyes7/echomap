import { useEffect, useRef, useState } from "react";
import { Button, ScrollView, Text, View } from "react-native";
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
    latitude: 0,
    longitude: 0,
    accuracy: 0,
  });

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
  useEffect(() => {
    isRecordingRef.current = isRecording;
  }, [isRecording]);
  const startRecording = () => {
    startNewRide();

    clearEvents();
    setPotholes(0);

    setSpeedBreakers(0);

    setRoughRoads(0);

    setSampleCount(0);

    setEventCount(0);

    setIsRecording(true);

    console.log("Recording Started");
  };

  const stopRecording = () => {
    setIsRecording(false);

    const data = getRideData();
    console.log("Events:", getEvents());

    console.log(`Recording stopped. ${data.length} samples collected.`);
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

          severity: shock.severity as any,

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

        console.log(
          "Event:",
          eventType,
          "Peak:",
          getPeak().toFixed(2),
          "Avg:",
          getAverage().toFixed(2),
        );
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

    let locationSub: any;

    startLocationTracking((loc) => {
      setLocation({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
        accuracy: loc.coords.accuracy ?? 0,
      });
    })
      .then((sub) => {
        locationSub = sub;
      })
      .catch(console.error);

    return () => {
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
