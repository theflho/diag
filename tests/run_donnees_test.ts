/**
 * Script de test : exécute le moteur 3CL-DPE sur les 3 dossiers
 * de donnees_test_3cl.json et affiche les résultats.
 *
 * Les données du JSON sont partielles — on complète avec des valeurs
 * conventionnelles 3CL selon le type de bien et l'époque de construction.
 */

import { calculateDPE } from '../src/core/engine/dpe.js';
import type { DPEInput } from '../src/core/engine/dpe.js';
import type { BuildingEnvelope, Baie } from '../src/types/envelope.js';
import type { EnergySystems } from '../src/types/systems.js';
import {
  TypeMur, TypePlancher, TypeToiture,
  TypeBaie, TypeVitrage, TypeMenuiserie, TypeFermeture,
  Orientation, ClasseInertie,
  TypeChauffage, TypeEnergie, TypeECS, TypeVentilation,
  ZoneClimatique,
} from '../src/types/enums.js';
import type { ClimateContext, DonneesMensuelles } from '../src/types/climate.js';

// ----- Données climatiques H1a (Rouen / Seine-Maritime / 76) -----
const T_EXT_H1A: number[] = [
  3.8, 4.2, 7.0, 9.5, 13.2, 16.2, 18.5, 18.3, 15.5, 11.5, 7.2, 4.5,
];
const IRR_S: number[] = [28, 42, 75, 100, 120, 130, 135, 125, 95, 60, 32, 23];
const IRR_E: number[] = [14, 23, 47, 70, 95, 105, 110, 95, 65, 38, 16, 11];
const IRR_O: number[] = [14, 23, 47, 70, 95, 105, 110, 95, 65, 38, 16, 11];
const IRR_N: number[] = [7, 11, 20, 33, 52, 62, 58, 48, 30, 17, 9, 6];
const IRR_SE: number[] = IRR_S.map((v, i) => (v + IRR_E[i]) / 2);
const IRR_SO: number[] = IRR_S.map((v, i) => (v + IRR_O[i]) / 2);
const IRR_NE: number[] = IRR_N.map((v, i) => (v + IRR_E[i]) / 2);
const IRR_NO: number[] = IRR_N.map((v, i) => (v + IRR_O[i]) / 2);

const CLIMATE_H1A: ClimateContext = {
  zone: ZoneClimatique.H1a,
  altitude: 20,
  departement: '76',
};

const DONNEES_H1A: DonneesMensuelles = {
  temperature_ext: T_EXT_H1A,
  irradiance: {
    [Orientation.S]: IRR_S,
    [Orientation.SE]: IRR_SE,
    [Orientation.SO]: IRR_SO,
    [Orientation.E]: IRR_E,
    [Orientation.O]: IRR_O,
    [Orientation.NE]: IRR_NE,
    [Orientation.NO]: IRR_NO,
    [Orientation.N]: IRR_N,
  },
  DJU: [470, 414, 372, 285, 180, 84, 15, 21, 105, 232, 354, 449],
};

// ----- Helpers -----
function makeBaie(
  orientation: Orientation,
  surface: number,
  vitrage: TypeVitrage,
  menuiserie: TypeMenuiserie,
  Uw: number,
  Sw: number,
): Baie {
  return {
    surface,
    Uw,
    Ug: vitrage === TypeVitrage.Double ? 1.1 : 5.7,
    Uf: menuiserie === TypeMenuiserie.PVC ? 2.0 : 3.5,
    orientation,
    inclinaison: 90,
    type_baie: TypeBaie.Fenetre,
    type_vitrage: vitrage,
    type_menuiserie: menuiserie,
    fermeture: TypeFermeture.VoletRoulant,
    masques: { Fe1: 1, Fe2: 1 },
    Sw,
  };
}

// =====================================================================
// DOSSIER 1 : Appartement Rouen — 25/IMO/5899
// Briques pleines, effet joule, ventilation naturelle, double vitrage argon
// =====================================================================
const dossier1: DPEInput = {
  envelope: {
    murs: [
      // Mur 1 Sud — briques pleines simples, non isolé → U ≈ 2.0
      { surface: 35.08, U_mur: 2.0, b: 1, orientation: Orientation.S, type: TypeMur.Ancien },
      // Mur 6 Ouest — inconnu structure lourde, isolation inconnue → U ≈ 2.5
      { surface: 20.86, U_mur: 2.5, b: 1, orientation: Orientation.O, type: TypeMur.Ancien },
      // Murs mitoyens (pas de déperdition)
      { surface: 30, U_mur: 1.5, b: 0, orientation: Orientation.N, type: TypeMur.Ancien },
      { surface: 15, U_mur: 1.5, b: 0, orientation: Orientation.E, type: TypeMur.Ancien },
    ],
    planchers: [
      // Appartement sur autre logement → b faible
      { surface: 55, U_plancher: 0.50, b: 0.2, type: TypePlancher.SousSol },
    ],
    toitures: [
      // Appartement intermédiaire ou dernier étage — pas d'info, hypothèse mitoyen
      { surface: 55, U_toiture: 0.40, b: 0, type: TypeToiture.Ancien },
    ],
    baies: [
      // Double vitrage argon, dormant 5cm → Uw ≈ 2.0
      makeBaie(Orientation.S, 3.0, TypeVitrage.Double, TypeMenuiserie.PVC, 2.0, 0.36),
      makeBaie(Orientation.S, 1.5, TypeVitrage.Double, TypeMenuiserie.PVC, 2.0, 0.36),
      makeBaie(Orientation.O, 1.5, TypeVitrage.Double, TypeMenuiserie.PVC, 2.0, 0.36),
    ],
    ponts_thermiques: [
      { L: 15, Psi: 0.5, type_liaison: 'Mur/Plancher' },
      { L: 10, Psi: 0.3, type_liaison: 'Menuiserie/Mur' },
    ],
    S_hab: 55,
    hauteur_sous_plafond: 2.5,
    volume_habitable: 137.5,
    inertie: ClasseInertie.Lourde, // briques = lourd
  },
  systems: {
    chauffage: {
      type: TypeChauffage.RadiateurElectrique,
      energie: TypeEnergie.Electricite,
      puissance: 5,
      rendements: { Rg: 1.0, Re: 0.88, Rd: 1.0, Rr: 0.90 },
      // Effet joule "autres émetteurs" → Re un peu plus bas
    },
    ecs: {
      type: TypeECS.ChauffeEauElectrique,
      energie: TypeEnergie.Electricite,
      volume_ballon: 100,
      rendement: 0.75,
    },
    ventilation: {
      type: TypeVentilation.NaturelleReglable,
      debit: 0,
      puissance_auxiliaire: 0,
    },
  },
  climate: CLIMATE_H1A,
  donnees_climat: DONNEES_H1A,
};

// =====================================================================
// DOSSIER 2 : Maison avant 1948 — 2025/8154/VIE — Bois-Guillaume
// 78.06 m², très peu de données → hypothèse passoire ancienne
// =====================================================================
const dossier2: DPEInput = {
  envelope: {
    murs: [
      { surface: 30, U_mur: 2.5, b: 1, orientation: Orientation.S, type: TypeMur.Ancien },
      { surface: 30, U_mur: 2.5, b: 1, orientation: Orientation.N, type: TypeMur.Ancien },
      { surface: 20, U_mur: 2.5, b: 1, orientation: Orientation.E, type: TypeMur.Ancien },
      { surface: 20, U_mur: 2.5, b: 1, orientation: Orientation.O, type: TypeMur.Ancien },
    ],
    planchers: [
      { surface: 78.06, U_plancher: 1.2, b: 0.7, type: TypePlancher.VideSanitaire },
    ],
    toitures: [
      { surface: 78.06, U_toiture: 2.5, b: 1, type: TypeToiture.Ancien },
    ],
    baies: [
      makeBaie(Orientation.S, 3.0, TypeVitrage.Simple, TypeMenuiserie.Bois, 4.5, 0.46),
      makeBaie(Orientation.N, 1.5, TypeVitrage.Simple, TypeMenuiserie.Bois, 4.5, 0.46),
      makeBaie(Orientation.E, 1.0, TypeVitrage.Simple, TypeMenuiserie.Bois, 4.5, 0.46),
      makeBaie(Orientation.O, 1.0, TypeVitrage.Simple, TypeMenuiserie.Bois, 4.5, 0.46),
    ],
    ponts_thermiques: [
      { L: 36, Psi: 0.9, type_liaison: 'Mur/Plancher bas' },
      { L: 36, Psi: 0.5, type_liaison: 'Mur/Toiture' },
      { L: 15, Psi: 0.3, type_liaison: 'Mur/Refend' },
    ],
    S_hab: 78.06,
    hauteur_sous_plafond: 2.6,
    volume_habitable: 202.96,
    inertie: ClasseInertie.Lourde,
  },
  systems: {
    chauffage: {
      // Hypothèse maison avant 1948 : chaudière fioul ancienne
      type: TypeChauffage.Chaudiere,
      energie: TypeEnergie.Fioul,
      puissance: 20,
      rendements: { Rg: 0.72, Re: 0.88, Rd: 0.88, Rr: 0.93 },
    },
    ecs: {
      type: TypeECS.ChauffeEauElectrique,
      energie: TypeEnergie.Electricite,
      volume_ballon: 150,
      rendement: 0.70,
    },
    ventilation: {
      type: TypeVentilation.NaturelleReglable,
      debit: 0,
      puissance_auxiliaire: 0,
    },
  },
  climate: CLIMATE_H1A,
  donnees_climat: DONNEES_H1A,
};

// =====================================================================
// DOSSIER 3 : Maison 1989-2000 — 2026/8745/DEL — Bois-Guillaume
// 160.68 m², chauffage élec + bois, VMC SF auto, toiture isolée
// =====================================================================
const dossier3: DPEInput = {
  envelope: {
    murs: [
      { surface: 50, U_mur: 0.50, b: 1, orientation: Orientation.S, type: TypeMur.IsoleInterieur },
      { surface: 50, U_mur: 0.50, b: 1, orientation: Orientation.N, type: TypeMur.IsoleInterieur },
      { surface: 35, U_mur: 0.50, b: 1, orientation: Orientation.E, type: TypeMur.IsoleInterieur },
      { surface: 35, U_mur: 0.50, b: 1, orientation: Orientation.O, type: TypeMur.IsoleInterieur },
    ],
    planchers: [
      { surface: 160.68, U_plancher: 0.50, b: 0.7, type: TypePlancher.VideSanitaire },
    ],
    toitures: [
      // Toiture isolée (mentionné dans les données)
      { surface: 160.68, U_toiture: 0.30, b: 1, type: TypeToiture.IsoleInterieur },
    ],
    baies: [
      makeBaie(Orientation.S, 6.0, TypeVitrage.Double, TypeMenuiserie.PVC, 1.8, 0.36),
      makeBaie(Orientation.S, 3.0, TypeVitrage.Double, TypeMenuiserie.PVC, 1.8, 0.36),
      makeBaie(Orientation.N, 3.0, TypeVitrage.Double, TypeMenuiserie.PVC, 1.8, 0.36),
      makeBaie(Orientation.E, 2.5, TypeVitrage.Double, TypeMenuiserie.PVC, 1.8, 0.36),
      makeBaie(Orientation.O, 2.5, TypeVitrage.Double, TypeMenuiserie.PVC, 1.8, 0.36),
    ],
    ponts_thermiques: [
      { L: 52, Psi: 0.4, type_liaison: 'Mur/Plancher bas' },
      { L: 52, Psi: 0.2, type_liaison: 'Mur/Toiture' },
      { L: 20, Psi: 0.15, type_liaison: 'Mur/Refend' },
    ],
    S_hab: 160.68,
    hauteur_sous_plafond: 2.5,
    volume_habitable: 401.7,
    inertie: ClasseInertie.Moyenne,
  },
  systems: {
    chauffage: {
      // Chauffage principal élec (effet joule), appoint bois non modélisé séparément
      type: TypeChauffage.RadiateurElectrique,
      energie: TypeEnergie.Electricite,
      puissance: 12,
      rendements: { Rg: 1.0, Re: 0.95, Rd: 0.95, Rr: 0.95 },
    },
    ecs: {
      type: TypeECS.ChauffeEauElectrique,
      energie: TypeEnergie.Electricite,
      volume_ballon: 200,
      rendement: 0.75,
    },
    ventilation: {
      type: TypeVentilation.VMCSimpleFluxAutoReglable,
      debit: 0,
      puissance_auxiliaire: 35,
    },
  },
  climate: CLIMATE_H1A,
  donnees_climat: DONNEES_H1A,
};

// =====================================================================
// EXECUTION
// =====================================================================
const dossiers = [
  { ref: '25/IMO/5899', label: 'Appart. Rouen — Briques, effet joule', input: dossier1 },
  { ref: '2025/8154/VIE', label: 'Maison avant 1948 — Bois-Guillaume', input: dossier2 },
  { ref: '2026/8745/DEL', label: 'Maison 1989-2000 — Bois-Guillaume', input: dossier3 },
];

console.log('='.repeat(70));
console.log('  MOTEUR 3CL-DPE 2021 — Test avec donnees_test_3cl.json');
console.log('='.repeat(70));
console.log();

for (const d of dossiers) {
  console.log('-'.repeat(70));
  console.log(`  Dossier : ${d.ref}`);
  console.log(`  ${d.label}`);
  console.log(`  Surface : ${d.input.envelope.S_hab} m²`);
  console.log('-'.repeat(70));

  try {
    const result = calculateDPE(d.input);

    console.log(`  [OK] Calcul exécuté avec succès`);
    console.log();
    console.log(`  Consommation finale        : ${result.conso_finale.toFixed(0)} kWhef/an`);
    console.log(`  Consommation primaire      : ${result.conso_primaire.toFixed(0)} kWhep/an`);
    console.log(`  Conso primaire / m²        : ${result.conso_primaire_par_m2.toFixed(1)} kWhep/m².an`);
    console.log(`  Émissions GES              : ${result.emissions_ges.toFixed(0)} kgCO₂/an`);
    console.log(`  Émissions GES / m²         : ${result.emissions_ges_par_m2.toFixed(1)} kgCO₂/m².an`);
    console.log();
    console.log(`  ┌─────────────────────────────────────────────┐`);
    console.log(`  │  ÉTIQUETTE ÉNERGIE :   ${result.etiquette_energie}                      │`);
    console.log(`  │  ÉTIQUETTE CLIMAT  :   ${result.etiquette_climat}                      │`);
    console.log(`  ├─────────────────────────────────────────────┤`);
    console.log(`  │  NOTE FINALE DPE   :   ${result.etiquette_energie}                      │`);
    console.log(`  └─────────────────────────────────────────────┘`);
    console.log();
    console.log(`  Coût annuel estimé         : ${result.cout_min.toFixed(0)} € — ${result.cout_max.toFixed(0)} €`);
    console.log(`  Mois de détail             : ${result.detail_mensuel.length}`);
    console.log();
  } catch (err) {
    console.log(`  [ERREUR] ${err instanceof Error ? err.message : err}`);
    console.log();
  }
}

console.log('='.repeat(70));
console.log('  Fin des tests');
console.log('='.repeat(70));
