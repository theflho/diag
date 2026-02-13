/**
 * Calcul des apports solaires et de la Surface Sud Équivalente (Sse).
 * Méthode 3CL-DPE 2021.
 *
 * Règle Oct 2021 : Les baies < 0.7 m² sont exclues du calcul fin des masques
 * solaires (Fe1 = Fe2 = 1 pour ces baies).
 */

import type { Baie } from '../../types/envelope.js';
import { Orientation } from '../../types/enums.js';

/** Seuil de surface en dessous duquel les masques sont ignorés (Oct 2021) */
const SEUIL_PETITE_BAIE = 0.7;

/**
 * Surface sud équivalente d'une baie (m²).
 *
 * Sse_baie = Sw × S × Fe1 × Fe2
 *
 * Si la baie est < 0.7 m², les facteurs de masque sont neutralisés (Fe1=Fe2=1).
 */
export function sse_baie(baie: Baie): number {
  let Fe1 = baie.masques.Fe1;
  let Fe2 = baie.masques.Fe2;

  if (baie.surface < SEUIL_PETITE_BAIE) {
    Fe1 = 1;
    Fe2 = 1;
  }

  return baie.Sw * baie.surface * Fe1 * Fe2;
}

/**
 * Surface sud équivalente par orientation (m²).
 * Retourne un Record<Orientation, number>.
 */
export function sse_par_orientation(
  baies: Baie[]
): Record<Orientation, number> {
  const result = {} as Record<Orientation, number>;

  for (const o of Object.values(Orientation)) {
    result[o] = 0;
  }

  for (const baie of baies) {
    result[baie.orientation] += sse_baie(baie);
  }

  return result;
}

/**
 * Apports solaires mensuels Q_sol (kWh) pour un mois donné.
 *
 * Q_sol = Σ (Sse_orientation × E_orientation_mois)
 *
 * @param sse - Surface sud équivalente par orientation (m²)
 * @param irradiance_mois - Irradiance du mois par orientation (kWh/m²)
 */
export function apports_solaires_mensuels(
  sse: Record<Orientation, number>,
  irradiance_mois: Record<Orientation, number>
): number {
  let Q_sol = 0;

  for (const o of Object.values(Orientation)) {
    Q_sol += sse[o] * irradiance_mois[o];
  }

  return Q_sol;
}

/**
 * Apports internes conventionnels mensuels Q_int (kWh).
 *
 * Convention 3CL : 4.17 W/m² de gains internes moyens.
 * Q_int = 4.17 × S_hab × N_heures / 1000
 *
 * @param S_hab - Surface habitable (m²)
 * @param N_jours - Nombre de jours d'occupation du mois
 */
export function apports_internes_mensuels(
  S_hab: number,
  N_jours: number
): number {
  const GAINS_INTERNES = 4.17; // W/m²
  return (GAINS_INTERNES * S_hab * N_jours * 24) / 1000;
}
