/**
 * Calcul des déperditions par les ponts thermiques.
 * Méthode 3CL-DPE 2021.
 */

import type { PontThermique } from '../../types/envelope.js';

/**
 * Déperdition d'un pont thermique : H = Psi × L  (W/K).
 */
export function deperditionPontThermique(pt: PontThermique): number {
  return pt.Psi * pt.L;
}

/**
 * Somme des déperditions par les ponts thermiques Htr_pt (W/K).
 */
export function deperditionsPontsThermiques(ponts: PontThermique[]): number {
  return ponts.reduce((sum, pt) => sum + deperditionPontThermique(pt), 0);
}
