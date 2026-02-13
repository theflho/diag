/**
 * Conversion énergie finale → énergie primaire et émissions GES.
 * Méthode 3CL-DPE 2021.
 *
 * Coefficient CEP électricité = 2.3 (Arrêté Oct 2021, et non 2.58).
 * Toutes les autres énergies = 1.0.
 */

import { TypeEnergie } from '../../types/enums.js';

// ---------------------------------------------------------------------------
// Coefficients de conversion énergie finale → énergie primaire
// ---------------------------------------------------------------------------

const COEF_EP: Record<TypeEnergie, number> = {
  [TypeEnergie.Electricite]: 2.3,
  [TypeEnergie.GazNaturel]: 1.0,
  [TypeEnergie.GPL]: 1.0,
  [TypeEnergie.Fioul]: 1.0,
  [TypeEnergie.BoisBuche]: 1.0,
  [TypeEnergie.BoisGranules]: 1.0,
  [TypeEnergie.ReseauChaleur]: 1.0,
};

/**
 * Convertit une consommation finale (kWhef) en énergie primaire (kWhep).
 */
export function cef_vers_cep(cef: number, energie: TypeEnergie): number {
  return cef * COEF_EP[energie];
}

// ---------------------------------------------------------------------------
// Facteurs d'émission GES (kgCO2/kWhef)
// ---------------------------------------------------------------------------

const FACTEUR_GES: Record<TypeEnergie, number> = {
  [TypeEnergie.Electricite]: 0.079,
  [TypeEnergie.GazNaturel]: 0.227,
  [TypeEnergie.GPL]: 0.272,
  [TypeEnergie.Fioul]: 0.324,
  [TypeEnergie.BoisBuche]: 0.030,
  [TypeEnergie.BoisGranules]: 0.030,
  [TypeEnergie.ReseauChaleur]: 0.180,
};

/**
 * Calcule les émissions GES (kgCO2) à partir d'une consommation finale (kWhef).
 */
export function cef_vers_ges(cef: number, energie: TypeEnergie): number {
  return cef * FACTEUR_GES[energie];
}

// ---------------------------------------------------------------------------
// Conversion multi-énergie
// ---------------------------------------------------------------------------

/** Consommation par type d'énergie (kWhef) */
export interface ConsommationParEnergie {
  energie: TypeEnergie;
  cef: number;
}

/**
 * Convertit un ensemble de consommations finales en énergie primaire totale.
 */
export function total_cep(postes: ConsommationParEnergie[]): number {
  return postes.reduce((sum, p) => sum + cef_vers_cep(p.cef, p.energie), 0);
}

/**
 * Calcule les émissions GES totales à partir de consommations finales.
 */
export function total_ges(postes: ConsommationParEnergie[]): number {
  return postes.reduce((sum, p) => sum + cef_vers_ges(p.cef, p.energie), 0);
}
