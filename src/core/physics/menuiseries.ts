/**
 * Calcul des déperditions à travers les menuiseries (baies vitrées).
 * Méthode 3CL-DPE 2021.
 *
 * Inclut le calcul de Ujn (coefficient jour/nuit tenant compte des fermetures)
 * et les déperditions surfaciques par les baies.
 */

import type { Baie } from '../../types/envelope.js';
import { TypeFermeture } from '../../types/enums.js';

/**
 * Résistance additionnelle de la fermeture (volet) ΔR (m².K/W).
 * Valeurs conventionnelles 3CL-DPE selon le type de fermeture.
 */
export function deltaR_fermeture(fermeture: TypeFermeture): number {
  switch (fermeture) {
    case TypeFermeture.VoletRoulant:
      return 0.15;
    case TypeFermeture.VoletBattant:
      return 0.10;
    case TypeFermeture.Persienne:
      return 0.08;
    case TypeFermeture.SansFermeture:
      return 0;
  }
}

/**
 * Coefficient de transmission jour/nuit Ujn (W/m².K).
 *
 * Ujn = Uw × (1 - fvolet) + Uw_volet × fvolet
 * où Uw_volet = 1 / (1/Uw + ΔR)
 * et fvolet = fraction de temps avec volets fermés (convention 3CL : 1/3 du temps).
 */
export function calcul_Ujn(Uw: number, fermeture: TypeFermeture): number {
  const dR = deltaR_fermeture(fermeture);

  if (dR === 0) {
    return Uw;
  }

  /** Fraction du temps avec fermeture activée (convention 3CL = 1/3) */
  const f_volet = 1 / 3;

  /** U de la baie avec fermeture */
  const Uw_volet = 1 / (1 / Uw + dR);

  return Uw * (1 - f_volet) + Uw_volet * f_volet;
}

/**
 * Déperdition surfacique d'une baie : H = Ujn × S  (W/K).
 * Utilise Ujn pour tenir compte de l'impact des fermetures.
 */
export function deperditionBaie(baie: Baie): number {
  const Ujn = calcul_Ujn(baie.Uw, baie.fermeture);
  return Ujn * baie.surface;
}

/**
 * Somme des déperditions par les baies Htr_baies (W/K).
 */
export function deperditionsBaies(baies: Baie[]): number {
  return baies.reduce((sum, b) => sum + deperditionBaie(b), 0);
}
