import type { RoadEvent } from "../types/roadEvent";

type Detection = { detected: false; severity: null } | { detected: true; severity: RoadEvent["severity"] };

export function detectShock(z: number): Detection {
  const value = Math.abs(z);

  if (value > 2.0) {
    return {
      detected: true,
      severity: "HIGH",
    };
  }

  if (value > 1.5) {
    return {
      detected: true,
      severity: "MEDIUM",
    };
  }

  if (value > 1.2) {
    return {
      detected: true,
      severity: "LOW",
    };
  }

  return {
    detected: false,
    severity: null,
  };
}
