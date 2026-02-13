/**
 * Calcul mensuel des besoins énergétiques : chauffage (Bch), ECS (Becs), froid (Bfr).
 * Méthode 3CL-DPE 2021.
 *
 * Règle Oct 2021 : Décembre = 24 jours d'occupation (absence conventionnelle d'une semaine).
 * Seuil de froid : T_consigne_froid = 28°C.
 */

import type { BuildingEnvelope } from '../../types/envelope.js';
import type { DonneesMensuelles } from '../../types/climate.js';
import { Orientation } from '../../types/enums.js';
import { sse_par_orientation, apports_solaires_mensuels, apports_internes_mensuels } from '../physics/apports_solaires.js';
import { facteur_utilisation } from '../physics/inertie.js';
import { calcul_N_adeq, besoin_ecs_mensuel } from '../physics/ecs.js';

/** Température intérieure de consigne chauffage (°C) */
const T_CONSIGNE_CHAUD = 19;

/** Température intérieure de consigne froid (°C) */
const T_CONSIGNE_FROID = 28;

/**
 * Nombre de jours d'occupation conventionnel par mois.
 * Décembre = 24 jours (absence d'une semaine — Arrêté Oct 2021).
 */
const JOURS_OCCUPATION: readonly number[] = [
  31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 24,
];

/** Résultat mensuel des besoins */
export interface BesoinsMensuels {
  mois: number;
  /** Nombre de jours d'occupation */
  N_jours: number;
  /** Déperditions du mois (kWh) */
  deperditions: number;
  /** Apports solaires du mois (kWh) */
  Q_sol: number;
  /** Apports internes du mois (kWh) */
  Q_int: number;
  /** Apports gratuits totaux (kWh) */
  apports: number;
  /** Ratio apports/déperditions γ */
  gamma: number;
  /** Facteur d'utilisation η */
  eta: number;
  /** Besoin de chauffage du mois (kWh) */
  Bch: number;
  /** Besoin ECS du mois (kWh) */
  Becs: number;
  /** Besoin de froid du mois (kWh) */
  Bfr: number;
}

/** Résultat annuel des besoins */
export interface BesoinsAnnuels {
  /** Détail mensuel */
  mensuel: BesoinsMensuels[];
  /** Besoin de chauffage annuel (kWh/an) */
  Bch_annuel: number;
  /** Besoin ECS annuel (kWh/an) */
  Becs_annuel: number;
  /** Besoin de froid annuel (kWh/an) */
  Bfr_annuel: number;
}

/**
 * Extrait l'irradiance d'un mois donné depuis les données mensuelles.
 * Retourne un Record<Orientation, number> pour le mois.
 */
function irradiance_du_mois(
  donnees: DonneesMensuelles,
  mois: number
): Record<Orientation, number> {
  const result = {} as Record<Orientation, number>;
  for (const o of Object.values(Orientation)) {
    result[o] = donnees.irradiance[o][mois];
  }
  return result;
}

/**
 * Calcul des besoins mensuels et annuels : chauffage, ECS, froid.
 *
 * @param envelope - Enveloppe du bâtiment
 * @param GV - Coefficient de déperditions totales (W/K) issu de calculateGV
 * @param donnees_climat - Données climatiques mensuelles
 */
export function calculateBesoins(
  envelope: BuildingEnvelope,
  GV: number,
  donnees_climat: DonneesMensuelles
): BesoinsAnnuels {
  const sse = sse_par_orientation(envelope.baies);
  const N_adeq = calcul_N_adeq(envelope.S_hab);

  const mensuel: BesoinsMensuels[] = [];
  let Bch_annuel = 0;
  let Becs_annuel = 0;
  let Bfr_annuel = 0;

  for (let m = 0; m < 12; m++) {
    const N_jours = JOURS_OCCUPATION[m];
    const T_ext = donnees_climat.temperature_ext[m];

    // --- Chauffage ---
    const delta_T_chaud = T_CONSIGNE_CHAUD - T_ext;
    // Déperditions mensuelles (kWh) : GV (W/K) × ΔT × heures / 1000
    const deperditions =
      delta_T_chaud > 0
        ? (GV * delta_T_chaud * N_jours * 24) / 1000
        : 0;

    const irr_mois = irradiance_du_mois(donnees_climat, m);
    const Q_sol = apports_solaires_mensuels(sse, irr_mois);
    const Q_int = apports_internes_mensuels(envelope.S_hab, N_jours);
    const apports = Q_sol + Q_int;

    let gamma = 0;
    let eta = 1;
    let Bch = 0;

    if (deperditions > 0) {
      gamma = apports / deperditions;
      eta = facteur_utilisation(apports, deperditions, envelope.inertie);
      Bch = Math.max(0, deperditions - eta * apports);
    }

    // --- ECS ---
    const Becs = besoin_ecs_mensuel(N_adeq, m, N_jours);

    // --- Froid ---
    const delta_T_froid = T_ext - T_CONSIGNE_FROID;
    const Bfr =
      delta_T_froid > 0
        ? (GV * delta_T_froid * N_jours * 24) / 1000
        : 0;

    mensuel.push({
      mois: m + 1,
      N_jours,
      deperditions,
      Q_sol,
      Q_int,
      apports,
      gamma,
      eta,
      Bch,
      Becs,
      Bfr,
    });

    Bch_annuel += Bch;
    Becs_annuel += Becs;
    Bfr_annuel += Bfr;
  }

  return { mensuel, Bch_annuel, Becs_annuel, Bfr_annuel };
}
