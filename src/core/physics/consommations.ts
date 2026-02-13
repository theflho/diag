/**
 * Calcul de la consommation finale (Cef) à partir des besoins et des rendements.
 * Méthode 3CL-DPE 2021.
 *
 * Cef = Besoins / R_global
 *
 * Les consommations des auxiliaires (ventilateurs, circulateurs) sont ajoutées
 * séparément.
 */

import type { SystemeVentilation } from '../../types/systems.js';

/**
 * Consommation finale d'un poste pour un mois (kWh).
 *
 * Cef = Besoin / R_global
 * Si le rendement est nul ou le besoin est nul, la consommation est nulle.
 */
export function cef_mensuel(besoin: number, rendement_global: number): number {
  if (besoin <= 0 || rendement_global <= 0) return 0;
  return besoin / rendement_global;
}

/**
 * Consommation des auxiliaires de ventilation pour un mois (kWh).
 *
 * C_aux_vent = P_aux × N_jours × 24 / 1000
 *
 * @param ventilation - Système de ventilation
 * @param N_jours - Nombre de jours d'occupation du mois
 */
export function conso_auxiliaires_ventilation(
  ventilation: SystemeVentilation,
  N_jours: number
): number {
  return (ventilation.puissance_auxiliaire * N_jours * 24) / 1000;
}

/**
 * Consommation annuelle des auxiliaires de ventilation (kWh/an).
 *
 * @param ventilation - Système de ventilation
 * @param jours_par_mois - 12 valeurs de jours d'occupation
 */
export function conso_auxiliaires_ventilation_annuelle(
  ventilation: SystemeVentilation,
  jours_par_mois: readonly number[]
): number {
  let total = 0;
  for (let m = 0; m < 12; m++) {
    total += conso_auxiliaires_ventilation(ventilation, jours_par_mois[m]);
  }
  return total;
}
