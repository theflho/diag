/**
 * Moteur DPE complet — Orchestrateur final.
 * Méthode 3CL-DPE 2021.
 *
 * Pipeline :
 *   1. GV (déperditions)          — Phase 2
 *   2. Besoins (Bch, Becs, Bfr)   — Phase 3
 *   3. Consommations finales (Cef) — Phase 4
 *   4. Conversion primaire & GES   — Phase 5
 *   5. Classement double seuil     — Phase 5
 *   6. Estimation des coûts        — Phase 5
 */

import type { BuildingEnvelope } from '../../types/envelope.js';
import type { EnergySystems } from '../../types/systems.js';
import type { ClimateContext, DonneesMensuelles } from '../../types/climate.js';
import type { DPEResult, DetailMensuel } from '../../types/output.js';
import { TypeEnergie } from '../../types/enums.js';

import { calculateGV } from './deperditions.js';
import { calculateBesoins } from './besoins.js';
import { calculateConsommations } from './consommations.js';
import { cef_vers_cep, cef_vers_ges } from '../physics/conversion.js';
import { classement_dpe } from '../physics/classement.js';
import { estimation_cout_total } from '../physics/couts.js';

/** Entrée complète du moteur DPE */
export interface DPEInput {
  envelope: BuildingEnvelope;
  systems: EnergySystems;
  climate: ClimateContext;
  donnees_climat: DonneesMensuelles;
}

/**
 * Calcul DPE complet.
 *
 * Fonction pure : prend toutes les données en entrée, retourne le DPEResult.
 */
export function calculateDPE(input: DPEInput): DPEResult {
  const { envelope, systems, donnees_climat } = input;

  // --- Phase 2 : Déperditions ---
  const gv = calculateGV(envelope, systems.ventilation);

  // --- Phase 3 : Besoins ---
  const besoins = calculateBesoins(envelope, gv.GV, donnees_climat);

  // --- Phase 4 : Consommations finales ---
  const consos = calculateConsommations(besoins, systems, donnees_climat);

  // --- Phase 5a : Conversion primaire & GES ---
  // Ventiler les consommations par énergie pour la conversion
  const postes_energie = ventiler_par_energie(consos, systems);

  let cep_total = 0;
  let ges_total = 0;
  for (const poste of postes_energie) {
    cep_total += cef_vers_cep(poste.cef, poste.energie);
    ges_total += cef_vers_ges(poste.cef, poste.energie);
  }

  const cep_par_m2 = cep_total / envelope.S_hab;
  const ges_par_m2 = ges_total / envelope.S_hab;

  // --- Phase 5b : Classement ---
  const classement = classement_dpe(cep_par_m2, ges_par_m2);

  // --- Phase 5c : Coûts ---
  const couts = estimation_cout_total(postes_energie);

  // --- Détail mensuel ---
  const detail_mensuel: DetailMensuel[] = consos.mensuel.map((cm, i) => ({
    mois: cm.mois,
    besoin_chauffage: besoins.mensuel[i].Bch,
    besoin_ecs: besoins.mensuel[i].Becs,
    conso_ventilation: cm.Cef_auxiliaires,
    production_pv: cm.production_pv,
  }));

  return {
    conso_finale: consos.Cef_total,
    conso_primaire: cep_total,
    conso_primaire_par_m2: cep_par_m2,
    emissions_ges: ges_total,
    emissions_ges_par_m2: ges_par_m2,
    etiquette_energie: classement.etiquette_energie,
    etiquette_climat: classement.etiquette_climat,
    cout_min: couts.cout_min,
    cout_max: couts.cout_max,
    detail_mensuel,
  };
}

/**
 * Ventile les consommations finales en postes par type d'énergie
 * pour la conversion primaire, les GES et les coûts.
 *
 * - Chauffage : énergie du système de chauffage
 * - ECS : énergie du système ECS
 * - Froid : électricité (convention)
 * - Auxiliaires : électricité (toujours)
 * - Autoconsommation PV : déduite de l'électricité
 */
function ventiler_par_energie(
  consos: ReturnType<typeof calculateConsommations>,
  systems: EnergySystems
): { energie: TypeEnergie; cef: number }[] {
  // Regrouper par énergie
  const map = new Map<TypeEnergie, number>();

  function ajouter(energie: TypeEnergie, cef: number): void {
    map.set(energie, (map.get(energie) ?? 0) + cef);
  }

  ajouter(systems.chauffage.energie, consos.Cef_chauffage_annuel);
  ajouter(systems.ecs.energie, consos.Cef_ecs_annuel);
  ajouter(TypeEnergie.Electricite, consos.Cef_froid_annuel);
  ajouter(TypeEnergie.Electricite, consos.Cef_auxiliaires_annuel);

  // Soustraire l'autoconsommation PV de l'électricité
  const elec = map.get(TypeEnergie.Electricite) ?? 0;
  map.set(
    TypeEnergie.Electricite,
    Math.max(0, elec - consos.autoconso_pv_annuel)
  );

  return Array.from(map.entries()).map(([energie, cef]) => ({
    energie,
    cef,
  }));
}
