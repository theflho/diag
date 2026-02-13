/**
 * Calcul des rendements des systèmes de chauffage et ECS.
 * Méthode 3CL-DPE 2021.
 *
 * Rendement global = Rg × Re × Rd × Rr
 * - Rg : rendement de génération (inclut interpolation par taux de charge
 *        pour les chaudières, et SCOP pour les PAC)
 * - Re : rendement d'émission
 * - Rd : rendement de distribution
 * - Rr : rendement de régulation
 */

import { TypeChauffage } from '../../types/enums.js';
import type { SystemeChauffage, RendementsChauffage } from '../../types/systems.js';

// ---------------------------------------------------------------------------
// Rendement de génération des chaudières (interpolation par taux de charge)
// ---------------------------------------------------------------------------

/**
 * Taux de charge mensuel Tch = Besoin_mois / (Puissance × heures_mois).
 *
 * @param besoin_mois - Besoin de chauffage du mois (kWh)
 * @param puissance - Puissance nominale du générateur (kW)
 * @param N_jours - Nombre de jours d'occupation du mois
 */
export function taux_de_charge(
  besoin_mois: number,
  puissance: number,
  N_jours: number
): number {
  if (puissance <= 0) return 0;
  const heures = N_jours * 24;
  const Tch = besoin_mois / (puissance * heures);
  return Math.min(Tch, 1);
}

/**
 * Rendement de génération d'une chaudière interpolé selon le taux de charge.
 *
 * Convention 3CL : le rendement chute à faible charge.
 * Rg(Tch) = Rg_100 × Tch + Rg_30 × (1 - Tch)
 *
 * où Rg_100 est le rendement à pleine charge et
 * Rg_30 est le rendement à 30% de charge (conventionnellement Rg_100 × 0.90).
 *
 * @param Rg_nominal - Rendement de génération nominal (à 100% de charge)
 * @param Tch - Taux de charge (0 à 1)
 */
export function Rg_chaudiere_interpole(
  Rg_nominal: number,
  Tch: number
): number {
  const Rg_30 = Rg_nominal * 0.90;
  return Rg_nominal * Tch + Rg_30 * (1 - Tch);
}

// ---------------------------------------------------------------------------
// SCOP des pompes à chaleur
// ---------------------------------------------------------------------------

/**
 * Matrice SCOP conventionnelle par type de PAC (air/air, air/eau, eau/eau).
 * Le SCOP est fourni en entrée sur SystemeChauffage ; cette fonction
 * convertit le SCOP en rendement de génération équivalent Rg.
 *
 * Dans la méthode 3CL, le SCOP remplace Rg pour les PAC :
 * Rg_pac = SCOP (sans dimension, typiquement 2.5 à 5).
 *
 * Pour les mois très froids, on applique un coefficient de dégradation :
 * Rg_effectif = SCOP × Cdeg
 *
 * @param SCOP - Coefficient de performance saisonnier
 * @param T_ext - Température extérieure moyenne du mois (°C)
 */
export function Rg_pac(SCOP: number, T_ext: number): number {
  // Coefficient de dégradation en dessous de 7°C (performance réduite par le givre)
  let Cdeg = 1.0;
  if (T_ext < 7) {
    // Dégradation linéaire : perd ~3% par degré en dessous de 7°C, plancher à 0.7
    Cdeg = Math.max(0.7, 1 - 0.03 * (7 - T_ext));
  }
  return SCOP * Cdeg;
}

// ---------------------------------------------------------------------------
// Rendement de génération effectif
// ---------------------------------------------------------------------------

/**
 * Rendement de génération effectif Rg selon le type de système.
 *
 * - Chaudière : interpolation par taux de charge
 * - PAC : SCOP avec dégradation par froid
 * - Autres : rendement nominal direct
 *
 * @param chauffage - Système de chauffage
 * @param besoin_mois - Besoin chauffage du mois (kWh)
 * @param N_jours - Nombre de jours d'occupation
 * @param T_ext - Température extérieure moyenne du mois (°C)
 */
export function Rg_effectif(
  chauffage: SystemeChauffage,
  besoin_mois: number,
  N_jours: number,
  T_ext: number
): number {
  switch (chauffage.type) {
    case TypeChauffage.Chaudiere: {
      const Tch = taux_de_charge(besoin_mois, chauffage.puissance, N_jours);
      return Rg_chaudiere_interpole(chauffage.rendements.Rg, Tch);
    }
    case TypeChauffage.PAC: {
      const scop = chauffage.SCOP ?? 3.0;
      return Rg_pac(scop, T_ext);
    }
    default:
      return chauffage.rendements.Rg;
  }
}

// ---------------------------------------------------------------------------
// Rendement global
// ---------------------------------------------------------------------------

/**
 * Rendement global du système de chauffage pour un mois donné.
 * R_global = Rg_eff × Re × Rd × Rr
 */
export function rendement_global_mensuel(
  chauffage: SystemeChauffage,
  besoin_mois: number,
  N_jours: number,
  T_ext: number
): number {
  const Rg = Rg_effectif(chauffage, besoin_mois, N_jours, T_ext);
  const { Re, Rd, Rr } = chauffage.rendements;
  return Rg * Re * Rd * Rr;
}
