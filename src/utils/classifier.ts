import type { RoadEvent } from "../types/roadEvent";

export function classifyEvent(
  peak: number,
  average: number,
  highSamples: number,
): RoadEvent["eventType"] {
  if (peak > 2.2 && highSamples <= 2) {
    return "POTHOLE";
  }

  if (peak > 1.8 && highSamples >= 4) {
    return "SPEED_BREAKER";
  }

  return "ROUGH_ROAD";
}
