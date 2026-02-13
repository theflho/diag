/**
 * Estimation des coûts énergétiques annuels.
 * Méthode 3CL-DPE 2021.
 *
 * Règle Oct 2021 : Interdiction du prix unitaire simple.
 * L'implémentation utilise des formules de lissage affines par tranche :
 * Coût = PartFixe + PrixVariable × Conso
 *
 * Les tarifs sont donnés en fourchette min/max pour refléter
 * la variabilité des contrats.
 */

import { TypeEnergie } from '../../types/enums.js';

/** Tranche tarifaire : part fixe (€/an) + prix variable (€/kWh) */
interface Tranche {
  /** Seuil de consommation inférieur (kWh) */
  seuil_min: number;
  /** Seuil de consommation supérieur (kWh) */
  seuil_max: number;
  /** Part fixe (€/an) */
  part_fixe: number;
  /** Prix variable (€/kWh) */
  prix_variable: number;
}

/** Grille tarifaire : tranches min et max */
interface GrilleTarifaire {
  min: Tranche[];
  max: Tranche[];
}

// ---------------------------------------------------------------------------
// Grilles tarifaires conventionnelles (valeurs 2021 lissées)
// ---------------------------------------------------------------------------

const GRILLES: Record<TypeEnergie, GrilleTarifaire> = {
  [TypeEnergie.Electricite]: {
    min: [
      { seuil_min: 0, seuil_max: 1000, part_fixe: 100, prix_variable: 0.1740 },
      { seuil_min: 1000, seuil_max: 5000, part_fixe: 100, prix_variable: 0.1740 },
      { seuil_min: 5000, seuil_max: Infinity, part_fixe: 100, prix_variable: 0.1580 },
    ],
    max: [
      { seuil_min: 0, seuil_max: 1000, part_fixe: 150, prix_variable: 0.2100 },
      { seuil_min: 1000, seuil_max: 5000, part_fixe: 150, prix_variable: 0.2100 },
      { seuil_min: 5000, seuil_max: Infinity, part_fixe: 150, prix_variable: 0.1920 },
    ],
  },
  [TypeEnergie.GazNaturel]: {
    min: [
      { seuil_min: 0, seuil_max: 1000, part_fixe: 80, prix_variable: 0.0870 },
      { seuil_min: 1000, seuil_max: 6000, part_fixe: 80, prix_variable: 0.0870 },
      { seuil_min: 6000, seuil_max: Infinity, part_fixe: 80, prix_variable: 0.0750 },
    ],
    max: [
      { seuil_min: 0, seuil_max: 1000, part_fixe: 120, prix_variable: 0.1100 },
      { seuil_min: 1000, seuil_max: 6000, part_fixe: 120, prix_variable: 0.1100 },
      { seuil_min: 6000, seuil_max: Infinity, part_fixe: 120, prix_variable: 0.0960 },
    ],
  },
  [TypeEnergie.GPL]: {
    min: [
      { seuil_min: 0, seuil_max: Infinity, part_fixe: 0, prix_variable: 0.1300 },
    ],
    max: [
      { seuil_min: 0, seuil_max: Infinity, part_fixe: 0, prix_variable: 0.1700 },
    ],
  },
  [TypeEnergie.Fioul]: {
    min: [
      { seuil_min: 0, seuil_max: Infinity, part_fixe: 0, prix_variable: 0.0900 },
    ],
    max: [
      { seuil_min: 0, seuil_max: Infinity, part_fixe: 0, prix_variable: 0.1200 },
    ],
  },
  [TypeEnergie.BoisBuche]: {
    min: [
      { seuil_min: 0, seuil_max: Infinity, part_fixe: 0, prix_variable: 0.0380 },
    ],
    max: [
      { seuil_min: 0, seuil_max: Infinity, part_fixe: 0, prix_variable: 0.0580 },
    ],
  },
  [TypeEnergie.BoisGranules]: {
    min: [
      { seuil_min: 0, seuil_max: Infinity, part_fixe: 0, prix_variable: 0.0550 },
    ],
    max: [
      { seuil_min: 0, seuil_max: Infinity, part_fixe: 0, prix_variable: 0.0800 },
    ],
  },
  [TypeEnergie.ReseauChaleur]: {
    min: [
      { seuil_min: 0, seuil_max: Infinity, part_fixe: 300, prix_variable: 0.0650 },
    ],
    max: [
      { seuil_min: 0, seuil_max: Infinity, part_fixe: 500, prix_variable: 0.0950 },
    ],
  },
};

/**
 * Calcule le coût pour une consommation donnée selon une grille de tranches.
 *
 * Pour chaque tranche, le coût = part_fixe + prix_variable × Conso_tranche.
 * On applique la tranche correspondant au niveau de consommation totale
 * (la part fixe s'applique une seule fois, le prix variable s'applique
 * par tranche de consommation).
 */
function cout_par_tranches(
  cef: number,
  tranches: Tranche[]
): number {
  // Trouver la tranche applicable
  const tranche = tranches.find(
    (t) => cef >= t.seuil_min && cef < t.seuil_max
  ) ?? tranches[tranches.length - 1];

  return tranche.part_fixe + tranche.prix_variable * cef;
}

/** Résultat du calcul de coût pour une énergie */
export interface CoutEnergie {
  energie: TypeEnergie;
  cef: number;
  cout_min: number;
  cout_max: number;
}

/**
 * Estime le coût annuel min/max pour une consommation d'une énergie donnée.
 */
export function estimation_cout(
  cef: number,
  energie: TypeEnergie
): CoutEnergie {
  const grille = GRILLES[energie];
  return {
    energie,
    cef,
    cout_min: cout_par_tranches(cef, grille.min),
    cout_max: cout_par_tranches(cef, grille.max),
  };
}

/**
 * Estime le coût annuel total min/max pour un ensemble de consommations
 * par énergie.
 */
export function estimation_cout_total(
  postes: { energie: TypeEnergie; cef: number }[]
): { cout_min: number; cout_max: number } {
  let cout_min = 0;
  let cout_max = 0;

  for (const poste of postes) {
    const c = estimation_cout(poste.cef, poste.energie);
    cout_min += c.cout_min;
    cout_max += c.cout_max;
  }

  return { cout_min, cout_max };
}
