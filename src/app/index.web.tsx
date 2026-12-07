import { Link } from "expo-router";
import { useEffect, useState } from "react";
import { Button, ScrollView, StyleSheet, Text, View } from "react-native";
import { analyzeSample, sampleRide } from "../data/sampleRide";

const labels = { POTHOLE: "Pothole", SPEED_BREAKER: "Speed breaker", ROUGH_ROAD: "Rough road" };
const last = sampleRide.length - 1;

export default function RideReplay() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const current = analyzeSample(index);
  const events = sampleRide.slice(0, index + 1).flatMap((_, sample) => {
    const event = analyzeSample(sample).event;
    return event ? [{ sample, event }] : [];
  });

  useEffect(() => {
    if (!playing) return;
    if (index === last) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => setIndex(index + 1), 200);
    return () => clearTimeout(timer);
  }, [playing, index]);

  return (
    <ScrollView style={styles.background} contentContainerStyle={styles.content}>
      <Text accessibilityRole="header" style={styles.title}>EchoMap ride replay</Text>
      <Text style={styles.copy}>Replay synthetic phone motion to see how EchoMap classifies road bumps. The browser demo uses a fixed recording and does not request location.</Text>
      <Link href={"https://alanjoyes-echomap.onrender.com/account/"}>Log in or sign up</Link>
      <View style={styles.panel}>
        <Text accessibilityRole="header" style={styles.heading}>Motion timeline</Text>
        <View style={styles.chart} accessibilityLabel="Vertical acceleration by sample">
          {sampleRide.map((value, sample) => (
            <View key={sample} style={[
              styles.bar,
              { height: Math.round(value * 35), opacity: sample <= index ? 1 : 0.24 },
              sample === index && styles.current,
            ]} />
          ))}
        </View>
        <Text style={styles.copy}>Sample {index + 1} of {sampleRide.length} · {(index * 0.2).toFixed(1)} s</Text>
        <View style={styles.controls}>
          <Button title={playing ? "Pause" : index === last ? "Replay" : "Play ride"} onPress={() => {
            if (index === last) setIndex(0);
            setPlaying(!playing);
          }} />
          <Button title="Next sample" disabled={playing || index === last} onPress={() => setIndex(index + 1)} />
          <Button title="Reset ride" onPress={() => { setIndex(0); setPlaying(false); }} />
        </View>
      </View>
      <View style={styles.panel}>
        <Text accessibilityRole="header" style={styles.heading}>Classifier output</Text>
        <Text style={styles.copy}>Peak {current.peak.toFixed(2)} g · Average {current.average.toFixed(2)} g · High samples {current.highSamples}</Text>
        <Text accessibilityLiveRegion="polite" style={styles.copy}>
          {current.event ? `Current candidate: ${labels[current.event]}` : "No candidate at this sample"}
        </Text>
        {events.length === 0 && <Text style={styles.copy}>Detected candidates will appear here.</Text>}
        {[...events].reverse().map(({ sample, event }) => (
          <Text key={sample} style={styles.event}>{(sample * 0.2).toFixed(1)} s · {labels[event]}</Text>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  background: { backgroundColor: "#eef5f3" },
  content: { width: "100%", maxWidth: 760, padding: 24, paddingTop: 48, gap: 16, alignSelf: "center" },
  title: { color: "#14382d", fontSize: 42, fontWeight: "800" },
  heading: { color: "#14382d", fontSize: 21, fontWeight: "700" },
  copy: { color: "#325447", fontSize: 16, lineHeight: 23 },
  panel: { padding: 18, backgroundColor: "#fff", borderColor: "#c3d7ce", borderWidth: 1, borderRadius: 12, gap: 10 },
  chart: { height: 100, flexDirection: "row", alignItems: "flex-end", gap: 3 },
  bar: { flex: 1, backgroundColor: "#278665", borderTopLeftRadius: 3, borderTopRightRadius: 3 },
  current: { backgroundColor: "#ad541f" },
  controls: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  event: { color: "#14382d", fontSize: 16, paddingVertical: 5 },
});
