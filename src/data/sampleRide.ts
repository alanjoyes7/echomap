import { classifyEvent } from "../utils/classifier";
import { detectShock } from "../utils/shockDetector";

export const sampleRide = [
  1, 1.02, 0.98, 1.01, 2.42, 1.08, 1, 0.98, 1, 1.05, 0.99, 1.01, 1, 0.96,
  1.28, 1.05, 1.37, 1.07, 1, 1.02, 0.98, 1.01, 1.07, 1.62, 1.72, 1.86, 1.98, 1.1, 1, 0.98,
];

export function analyzeSample(index: number) {
  const values = sampleRide.slice(Math.max(0, index - 9), index + 1).map(Math.abs);
  const peak = Math.max(...values);
  const average = values.reduce((sum, value) => sum + value, 0) / values.length;
  const highSamples = values.filter(value => value > 1.5).length;
  const shock = detectShock(sampleRide[index]);
  return {
    peak,
    average,
    highSamples,
    event: shock.detected ? classifyEvent(peak, average, highSamples) : null,
  };
}
