export interface RoadEvent {
  timestamp: number;

  latitude: number | null;

  longitude: number | null;

  eventType: "POTHOLE" | "SPEED_BREAKER" | "ROUGH_ROAD";

  severity: "LOW" | "MEDIUM" | "HIGH";

  shockValue: number;
}
