/**
 * Orchestrateur Phase 4 : Calcul des consommations finales (Cef).
 * Méthode 3CL-DPE 2021.
 *
 * Assemble : rendements → Cef chauffage/ECS/froid + auxiliaires ventilation
 *            − autoconsommation PV.
 *
 * Produit des résultats mensuels et annuels par poste et par énergie.
 */

import type { EnergySystems, SystemePV } from '../../types/systems.js';
import type { DonneesMensuelles } from '../../types/climate.js';
import type { BesoinsAnnuels } from './besoins.js';
import { TypeEnergie, Orientation } from '../../types/enums.js';
import { rendement_global_mensuel } from '../physics/rendements.js';
import { cef_mensuel, conso_auxiliaires_ventilation } from '../physics/consommations.js';
import { production_pv_mensuelle, autoconsommation_pv } from '../physics/photovoltaique.js';

/**
 * Nombre de jours d'occupation (identique à besoins.ts).
 * Décembre = 24 jours (Oct 2021).
 */
const JOURS_OCCUPATION: readonly number[] = [
  31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 24,
];

/** Détail mensuel des consommations finales */
export interface ConsommationMensuelle {
  mois: number;
  /** Consommation finale chauffage (kWh) */
  Cef_chauffage: number;
  /** Consommation finale ECS (kWh) */
  Cef_ecs: number;
  /** Consommation finale froid (kWh) */
  Cef_froid: number;
  /** Consommation auxiliaires ventilation (kWh) */
  Cef_auxiliaires: number;
  /** Production PV du mois (kWh) */
  production_pv: number;
  /** Autoconsommation PV déduite (kWh) */
  autoconso_pv: number;
  /** Consommation finale nette totale du mois (kWh) */
  Cef_net: number;
}

/** Résultat annuel des consommations finales */
export interface ConsommationsAnnuelles {
  mensuel: ConsommationMensuelle[];
  /** Consommation finale chauffage annuelle (kWh/an) */
  Cef_chauffage_annuel: number;
  /** Consommation finale ECS annuelle (kWh/an) */
  Cef_ecs_annuel: number;
  /** Consommation finale froid annuelle (kWh/an) */
  Cef_froid_annuel: number;
  /** Consommation auxiliaires ventilation annuelle (kWh/an) */
  Cef_auxiliaires_annuel: number;
  /** Production PV annuelle (kWh/an) */
  production_pv_annuel: number;
  /** Autoconsommation PV annuelle déduite (kWh/an) */
  autoconso_pv_annuel: number;
  /** Consommation finale nette totale annuelle (kWhef/an) */
  Cef_total: number;
  /** Énergie du chauffage */
  energie_chauffage: TypeEnergie;
  /** Énergie de l'ECS */
  energie_ecs: TypeEnergie;
}

/**
 * Calcul des consommations finales mensuelles et annuelles.
 *
 * @param besoins - Résultat de calculateBesoins (Phase 3)
 * @param systems - Systèmes énergétiques du logement
 * @param donnees_climat - Données climatiques mensuelles
 */
export function calculateConsommations(
  besoins: BesoinsAnnuels,
  systems: EnergySystems,
  donnees_climat: DonneesMensuelles
): ConsommationsAnnuelles {
  const mensuel: ConsommationMensuelle[] = [];
  let Cef_chauffage_annuel = 0;
  let Cef_ecs_annuel = 0;
  let Cef_froid_annuel = 0;
  let Cef_auxiliaires_annuel = 0;
  let production_pv_annuel = 0;
  let autoconso_pv_annuel = 0;

  for (let m = 0; m < 12; m++) {
    const bm = besoins.mensuel[m];
    const N_jours = JOURS_OCCUPATION[m];
    const T_ext = donnees_climat.temperature_ext[m];

    // --- Chauffage ---
    const R_ch = rendement_global_mensuel(
      systems.chauffage,
      bm.Bch,
      N_jours,
      T_ext
    );
    const Cef_chauffage = cef_mensuel(bm.Bch, R_ch);

    // --- ECS ---
    // Rendement ECS = rendement global fourni en entrée
    const Cef_ecs = cef_mensuel(bm.Becs, systems.ecs.rendement);

    // --- Froid ---
    // Convention simplifiée : rendement froid = 1 (pas de système de clim modélisé en 3CL existant)
    const Cef_froid = bm.Bfr;

    // --- Auxiliaires ventilation ---
    const Cef_auxiliaires = conso_auxiliaires_ventilation(
      systems.ventilation,
      N_jours
    );

    // --- Photovoltaïque ---
    let prod_pv = 0;
    let autoconso = 0;
    if (systems.photovoltaique) {
      const irr_sud = donnees_climat.irradiance[Orientation.S][m];
      prod_pv = production_pv_mensuelle(systems.photovoltaique, irr_sud);

      // L'autoconsommation PV ne se soustrait que de la consommation électrique
      const conso_elec_mois = consoElectriqueMois(
        Cef_chauffage,
        systems.chauffage.energie,
        Cef_ecs,
        systems.ecs.energie,
        Cef_auxiliaires
      );
      autoconso = autoconsommation_pv(prod_pv, conso_elec_mois);
    }

    const Cef_net =
      Cef_chauffage + Cef_ecs + Cef_froid + Cef_auxiliaires - autoconso;

    mensuel.push({
      mois: m + 1,
      Cef_chauffage,
      Cef_ecs,
      Cef_froid,
      Cef_auxiliaires,
      production_pv: prod_pv,
      autoconso_pv: autoconso,
      Cef_net,
    });

    Cef_chauffage_annuel += Cef_chauffage;
    Cef_ecs_annuel += Cef_ecs;
    Cef_froid_annuel += Cef_froid;
    Cef_auxiliaires_annuel += Cef_auxiliaires;
    production_pv_annuel += prod_pv;
    autoconso_pv_annuel += autoconso;
  }

  const Cef_total =
    Cef_chauffage_annuel +
    Cef_ecs_annuel +
    Cef_froid_annuel +
    Cef_auxiliaires_annuel -
    autoconso_pv_annuel;

  return {
    mensuel,
    Cef_chauffage_annuel,
    Cef_ecs_annuel,
    Cef_froid_annuel,
    Cef_auxiliaires_annuel,
    production_pv_annuel,
    autoconso_pv_annuel,
    Cef_total,
    energie_chauffage: systems.chauffage.energie,
    energie_ecs: systems.ecs.energie,
  };
}

/**
 * Somme la consommation électrique d'un mois (seuls les postes
 * alimentés en électricité contribuent).
 */
function consoElectriqueMois(
  Cef_chauffage: number,
  energie_chauffage: TypeEnergie,
  Cef_ecs: number,
  energie_ecs: TypeEnergie,
  Cef_auxiliaires: number
): number {
  let total = Cef_auxiliaires; // auxiliaires toujours électriques
  if (energie_chauffage === TypeEnergie.Electricite) {
    total += Cef_chauffage;
  }
  if (energie_ecs === TypeEnergie.Electricite) {
    total += Cef_ecs;
  }
  return total;
}
