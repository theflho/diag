/**
 * Calcul de la production photovoltaïque et de l'autoconsommation.
 * Méthode 3CL-DPE 2021.
 */

import type { SystemePV } from '../../types/systems.js';
import { Orientation } from '../../types/enums.js';

/**
 * Facteur de performance (performance ratio) conventionnel.
 * Inclut les pertes onduleur, câblage, température, salissures.
 */
const PR = 0.80;

/**
 * Coefficient d'orientation et d'inclinaison.
 * Rapport entre l'irradiance reçue par le panneau et l'irradiance
 * sur un plan orienté plein sud à 30° d'inclinaison (optimum France).
 *
 * Valeurs simplifiées selon la méthode 3CL.
 */
export function coefficient_orientation(
  orientation: Orientation,
  inclinaison: number
): number {
  // Facteur d'orientation (base 1.0 = Sud)
  const f_orientation: Record<Orientation, number> = {
    [Orientation.S]: 1.0,
    [Orientation.SE]: 0.95,
    [Orientation.SO]: 0.95,
    [Orientation.E]: 0.82,
    [Orientation.O]: 0.82,
    [Orientation.NE]: 0.65,
    [Orientation.NO]: 0.65,
    [Orientation.N]: 0.55,
  };

  // Facteur d'inclinaison (optimum à 30°, pénalité aux extrêmes)
  // Modèle simplifié : f_incl = 1 - 0.0002 × (inclinaison - 30)²
  const f_inclinaison = Math.max(0.6, 1 - 0.0002 * (inclinaison - 30) ** 2);

  return f_orientation[orientation] * f_inclinaison;
}

/**
 * Production PV mensuelle (kWh).
 *
 * P_pv = Pc × PR × C_orient × E_sud_mois
 *
 * @param pv - Système photovoltaïque
 * @param irradiance_sud_mois - Irradiance mensuelle sur plan Sud (kWh/m²)
 */
export function production_pv_mensuelle(
  pv: SystemePV,
  irradiance_sud_mois: number
): number {
  const C = coefficient_orientation(pv.orientation, pv.inclinaison);
  return pv.puissance_crete * PR * C * irradiance_sud_mois;
}

/**
 * Production PV annuelle (kWh/an).
 *
 * @param pv - Système photovoltaïque
 * @param irradiance_sud - 12 valeurs d'irradiance mensuelle Sud (kWh/m²)
 */
export function production_pv_annuelle(
  pv: SystemePV,
  irradiance_sud: readonly number[]
): number {
  let total = 0;
  for (let m = 0; m < 12; m++) {
    total += production_pv_mensuelle(pv, irradiance_sud[m]);
  }
  return total;
}

/**
 * Autoconsommation PV mensuelle (kWh).
 *
 * La production PV est soustraite de la consommation électrique totale,
 * plafonnée à cette consommation (pas d'injection nette dans le DPE).
 *
 * @param production - Production PV du mois (kWh)
 * @param conso_electrique - Consommation électrique du mois (kWh)
 */
export function autoconsommation_pv(
  production: number,
  conso_electrique: number
): number {
  return Math.min(production, Math.max(0, conso_electrique));
}
