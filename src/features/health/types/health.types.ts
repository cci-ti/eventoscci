export type HealthState = "degraded" | "ok";

export interface HealthResponse {
  status: HealthState;
  timestamp: string;
}
