export interface RoadEvent {
  timestamp: number;

  latitude: number;

  longitude: number;

  eventType: "POTHOLE" | "SPEED_BREAKER" | "ROUGH_ROAD";

  severity: "LOW" | "MEDIUM" | "HIGH";

  shockValue: number;
}
