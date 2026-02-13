/**
 * Données climatiques de test — Zone H1b (Île-de-France / Paris).
 * Valeurs conventionnelles mensuelles pour la méthode 3CL-DPE.
 */

import { Orientation, ZoneClimatique } from '../../src/types/enums.js';
import type { ClimateContext, DonneesMensuelles } from '../../src/types/climate.js';

export const CLIMATE_H1B: ClimateContext = {
  zone: ZoneClimatique.H1b,
  altitude: 80,
  departement: '75',
};

/**
 * Températures extérieures moyennes mensuelles (°C) — Zone H1b.
 * Jan à Déc.
 */
const T_EXT: number[] = [
  3.3, 4.4, 7.8, 10.4, 14.3, 17.5, 19.8, 19.5, 16.0, 11.8, 7.0, 4.0,
];

/**
 * Irradiance solaire mensuelle par orientation (kWh/m²).
 * Valeurs conventionnelles simplifiées pour zone H1b.
 */
const IRR_S: number[] = [30, 45, 80, 105, 125, 135, 140, 130, 100, 65, 35, 25];
const IRR_E: number[] = [15, 25, 50, 75, 100, 110, 115, 100, 70, 40, 18, 12];
const IRR_O: number[] = [15, 25, 50, 75, 100, 110, 115, 100, 70, 40, 18, 12];
const IRR_N: number[] = [8, 12, 22, 35, 55, 65, 60, 50, 32, 18, 10, 7];
const IRR_SE: number[] = IRR_S.map((v, i) => (v + IRR_E[i]) / 2);
const IRR_SO: number[] = IRR_S.map((v, i) => (v + IRR_O[i]) / 2);
const IRR_NE: number[] = IRR_N.map((v, i) => (v + IRR_E[i]) / 2);
const IRR_NO: number[] = IRR_N.map((v, i) => (v + IRR_O[i]) / 2);

export const DONNEES_CLIMAT_H1B: DonneesMensuelles = {
  temperature_ext: T_EXT,
  irradiance: {
    [Orientation.S]: IRR_S,
    [Orientation.SE]: IRR_SE,
    [Orientation.SO]: IRR_SO,
    [Orientation.E]: IRR_E,
    [Orientation.O]: IRR_O,
    [Orientation.NE]: IRR_NE,
    [Orientation.NO]: IRR_NO,
    [Orientation.N]: IRR_N,
  },
  DJU: [
    486, 409, 347, 258, 146, 45, 0, 0, 90, 223, 360, 465,
  ],
};
