import { ZoneClimatique, Orientation } from './enums.js';

export interface ClimateContext {
  zone: ZoneClimatique;
  /** Altitude du site (m) */
  altitude: number;
  /** Numéro de département (ex: "75", "2A") */
  departement: string;
}

export interface DonneesMensuelles {
  /** Température extérieure moyenne par mois (°C) — 12 valeurs */
  temperature_ext: number[];
  /** Irradiance solaire par orientation (kWh/m²) — 12 valeurs par orientation */
  irradiance: Record<Orientation, number[]>;
  /** Degrés-jours unifiés par mois (°C.jour) — 12 valeurs */
  DJU: number[];
}
