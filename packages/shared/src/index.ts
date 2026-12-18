export interface HealthResponse {
  status: 'ok' | 'degraded';
  service: string;
  timestamp: string;
}
