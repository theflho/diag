/**
 * Calcul des déperditions à travers les parois opaques (murs, planchers, toitures).
 * Méthode 3CL-DPE 2021.
 */

import type { Mur, Plancher, Toiture } from '../../types/envelope.js';

/**
 * Déperdition surfacique d'un mur : H = U × b × S  (W/K)
 */
export function deperditionMur(mur: Mur): number {
  return mur.U_mur * mur.b * mur.surface;
}

/**
 * Déperdition surfacique d'un plancher : H = U × b × S  (W/K)
 */
export function deperditionPlancher(plancher: Plancher): number {
  return plancher.U_plancher * plancher.b * plancher.surface;
}

/**
 * Déperdition surfacique d'une toiture : H = U × b × S  (W/K)
 */
export function deperditionToiture(toiture: Toiture): number {
  return toiture.U_toiture * toiture.b * toiture.surface;
}

/**
 * Somme des déperditions par les murs (W/K).
 */
export function deperditionsMurs(murs: Mur[]): number {
  return murs.reduce((sum, m) => sum + deperditionMur(m), 0);
}

/**
 * Somme des déperditions par les planchers (W/K).
 */
export function deperditionsPlanchers(planchers: Plancher[]): number {
  return planchers.reduce((sum, p) => sum + deperditionPlancher(p), 0);
}

/**
 * Somme des déperditions par les toitures (W/K).
 */
export function deperditionsToitures(toitures: Toiture[]): number {
  return toitures.reduce((sum, t) => sum + deperditionToiture(t), 0);
}

/**
 * Total des déperditions par les parois opaques Htr_op (W/K).
 */
export function deperditionsParoisOpaques(
  murs: Mur[],
  planchers: Plancher[],
  toitures: Toiture[]
): number {
  return (
    deperditionsMurs(murs) +
    deperditionsPlanchers(planchers) +
    deperditionsToitures(toitures)
  );
}
