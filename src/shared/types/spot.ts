/**
 * LAYER    shared/types
 * ROLE     Spots and forecast hours as the backend returns them (contracts/openapi/spots.yaml). Shared because
 *          the map, the spot page and the session logger all read spots.
 * RULES    Mirror the contract exactly; change only with the contract.
 */
export type Seabed = 'sand' | 'rock' | 'reef' | 'mixed' | 'unknown';
export type BreakType = 'beach' | 'reef' | 'point' | 'rivermouth' | 'other';

export interface ISpotSummary {
  id: string;
  name: string;
  city: string;
  countryCode: string;
  lat: number;
  lng: number;
}

export interface ISpot extends ISpotSummary {
  timezone: string;
  seabed: Seabed;
  breakType: BreakType;
}

export interface ISpotList {
  items: ISpotSummary[];
  truncated: boolean;
}

export interface IForecastHour {
  time: string;
  waveHeightM: number | null;
  wavePeriodS: number | null;
  waveDirectionDeg: number | null;
  swellHeightM: number | null;
  swellPeriodS: number | null;
  swellDirectionDeg: number | null;
  windSpeedKmh: number | null;
  windGustsKmh: number | null;
  windDirectionDeg: number | null;
  seaLevelHeightM: number | null;
  seaSurfaceTemperatureC: number | null;
}

export interface ISpotForecast {
  spotId: string;
  fetchedAt: string;
  source: 'open-meteo';
  stale: boolean;
  attribution: string;
  hours: IForecastHour[];
}

export type SpotStatus = 'pending' | 'verified' | 'rejected';

/** A spot as its submitter and moderators see it (task 014, contracts/openapi/moderation.yaml ReviewSpot). */
export interface IReviewSpot extends ISpot {
  adminAreaCode: string;
  status: SpotStatus;
  createdAt: string;
}

/** POST /v1/spots body (task 014). */
export interface ISpotSubmission {
  name: string;
  city: string;
  countryCode: string;
  adminAreaCode: string;
  lat: number;
  lng: number;
  timezone: string;
  seabed: Seabed;
  breakType: BreakType;
}

/** GET /v1/spots/signals (task 021): spots with pollution reports in the last `recentHours`. */
export interface ISpotSignalList {
  recentHours: number;
  items: { spotId: string; reports: number; latestAt: string }[];
}

export type SpotSignalHealth =
  | null
  | { minGroupSize: number; suppressed: true }
  | { minGroupSize: number; suppressed: false; reports: number; otitis: number; gastroenteritis: number; skinIrritation: number; none: number };

/** GET /v1/spots/{id}/signal (task 021): community water-quality signal of one spot, aggregates only. */
export interface ISpotSignal {
  spotId: string;
  recentHours: number;
  trendDays: number;
  recentReports: number;
  latestReportAt: string | null;
  sessions: number;
  pollutionReports: number;
  types: { debris: number; chemical: number; bacteriological: number };
  /** null when the health feature is off; suppressed below minGroupSize check-ins (k-anonymity). */
  health: SpotSignalHealth;
}
