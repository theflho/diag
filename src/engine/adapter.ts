/**
 * Adaptateur : transforme un Lot (données brutes du JSON)
 * en DPEInput exploitable par le moteur de calcul.
 *
 * Complète les données manquantes avec des valeurs conventionnelles 3CL
 * selon le type de bien et l'époque de construction.
 */

import type { DPEInput } from '../core/engine/dpe.js';
import type { BuildingEnvelope, Baie, Mur } from '../types/envelope.js';
import type { EnergySystems } from '../types/systems.js';
import type { ClimateContext, DonneesMensuelles } from '../types/climate.js';
import {
  TypeMur, TypePlancher, TypeToiture,
  TypeBaie, TypeVitrage, TypeMenuiserie, TypeFermeture,
  Orientation, ClasseInertie,
  TypeChauffage, TypeEnergie, TypeECS, TypeVentilation,
  ZoneClimatique,
} from '../types/enums.js';
import type { Lot } from './schema.js';

// ----- Données climatiques H1a (Seine-Maritime / 76) -----
const T_EXT: number[] = [3.8, 4.2, 7.0, 9.5, 13.2, 16.2, 18.5, 18.3, 15.5, 11.5, 7.2, 4.5];
const IRR_S: number[] = [28, 42, 75, 100, 120, 130, 135, 125, 95, 60, 32, 23];
const IRR_E: number[] = [14, 23, 47, 70, 95, 105, 110, 95, 65, 38, 16, 11];
const IRR_O: number[] = [14, 23, 47, 70, 95, 105, 110, 95, 65, 38, 16, 11];
const IRR_N: number[] = [7, 11, 20, 33, 52, 62, 58, 48, 30, 17, 9, 6];

const DONNEES_H1A: DonneesMensuelles = {
  temperature_ext: T_EXT,
  irradiance: {
    [Orientation.S]: IRR_S,
    [Orientation.SE]: IRR_S.map((v, i) => (v + IRR_E[i]) / 2),
    [Orientation.SO]: IRR_S.map((v, i) => (v + IRR_O[i]) / 2),
    [Orientation.E]: IRR_E,
    [Orientation.O]: IRR_O,
    [Orientation.NE]: IRR_N.map((v, i) => (v + IRR_E[i]) / 2),
    [Orientation.NO]: IRR_N.map((v, i) => (v + IRR_O[i]) / 2),
    [Orientation.N]: IRR_N,
  },
  DJU: [470, 414, 372, 285, 180, 84, 15, 21, 105, 232, 354, 449],
};

function parseOrientation(s?: string): Orientation {
  const map: Record<string, Orientation> = {
    'NORD': Orientation.N, 'SUD': Orientation.S,
    'EST': Orientation.E, 'OUEST': Orientation.O,
    'N': Orientation.N, 'S': Orientation.S,
    'E': Orientation.E, 'O': Orientation.O,
  };
  return map[s?.toUpperCase() ?? ''] ?? Orientation.S;
}

function isAncien(annee?: string): boolean {
  if (!annee) return true;
  const y = parseInt(annee, 10);
  return isNaN(y) || y < 1975;
}

function isModerne(annee?: string): boolean {
  if (!annee) return false;
  const y = parseInt(annee, 10);
  return !isNaN(y) && y >= 1989;
}

function hasIsolation(iso: unknown): boolean {
  if (typeof iso === 'string') return iso.toLowerCase().includes('iti') || iso.toLowerCase().includes('ite');
  if (typeof iso === 'object' && iso !== null && 'presence' in iso) return !!(iso as { presence: boolean }).presence;
  return false;
}

function makeBaie(orientation: Orientation, surface: number, isDouble: boolean): Baie {
  return {
    surface,
    Uw: isDouble ? 1.8 : 4.5,
    Ug: isDouble ? 1.1 : 5.7,
    Uf: 2.0,
    orientation,
    inclinaison: 90,
    type_baie: TypeBaie.Fenetre,
    type_vitrage: isDouble ? TypeVitrage.Double : TypeVitrage.Simple,
    type_menuiserie: TypeMenuiserie.PVC,
    fermeture: TypeFermeture.VoletRoulant,
    masques: { Fe1: 1, Fe2: 1 },
    Sw: isDouble ? 0.36 : 0.46,
  };
}

/**
 * Convertit un Lot du JSON en DPEInput pour le moteur.
 */
export function adapterLot(lot: Lot): DPEInput {
  const carac = lot.caracteristiques_generales;
  const isAppart = carac.type_batiment.includes('APPARTEMENT');
  const ancien = isAncien(carac.annee_construction);
  const moderne = isModerne(carac.annee_construction);

  const S_hab = carac.surface_habitable;
  const hsp = carac.hauteur_sous_plafond ?? 2.5;
  const vol = S_hab * hsp;

  const U_mur_defaut = ancien ? 2.5 : moderne ? 0.50 : 1.5;

  // --- Murs ---
  const mursData = lot.enveloppe?.murs ?? [];
  let murs: Mur[];
  if (mursData.length > 0) {
    murs = mursData.map((m) => {
      const surf = m.surface ?? m.surface_totale_groupe ?? S_hab * 0.3;
      const isole = hasIsolation(m.isolation);
      return {
        surface: surf,
        U_mur: isole ? 0.45 : U_mur_defaut,
        b: (m.adjacence?.includes('EXT') ?? true) ? 1 : 0,
        orientation: parseOrientation(m.orientation),
        type: isole ? TypeMur.IsoleInterieur : TypeMur.Ancien,
      };
    });
  } else {
    murs = [
      { surface: S_hab * 0.35, U_mur: U_mur_defaut, b: 1, orientation: Orientation.S, type: ancien ? TypeMur.Ancien : TypeMur.IsoleInterieur },
      { surface: S_hab * 0.35, U_mur: U_mur_defaut, b: 1, orientation: Orientation.N, type: ancien ? TypeMur.Ancien : TypeMur.IsoleInterieur },
      { surface: S_hab * 0.20, U_mur: U_mur_defaut, b: isAppart ? 0 : 1, orientation: Orientation.E, type: ancien ? TypeMur.Ancien : TypeMur.IsoleInterieur },
      { surface: S_hab * 0.20, U_mur: U_mur_defaut, b: isAppart ? 0 : 1, orientation: Orientation.O, type: ancien ? TypeMur.Ancien : TypeMur.IsoleInterieur },
    ];
  }

  // --- Baies ---
  const baiesData = lot.enveloppe?.baies ?? [];
  const isDoubleVitrage = moderne || baiesData.some((b) => b.vitrage?.includes('DOUBLE'));
  let baies: Baie[];
  if (baiesData.length > 0) {
    baies = baiesData.map((b) => makeBaie(
      parseOrientation(b.orientation),
      b.surface ?? 1.5,
      b.vitrage?.includes('DOUBLE') ?? isDoubleVitrage,
    ));
  } else {
    baies = [
      makeBaie(Orientation.S, S_hab * 0.04, isDoubleVitrage),
      makeBaie(Orientation.N, S_hab * 0.02, isDoubleVitrage),
      makeBaie(Orientation.O, S_hab * 0.015, isDoubleVitrage),
    ];
  }

  // --- Ventilation ---
  const ventType = lot.systemes?.ventilation?.type ?? '';
  let typeVent = TypeVentilation.NaturelleReglable;
  if (ventType.includes('DOUBLE')) typeVent = TypeVentilation.VMCDoubleFlux;
  else if (ventType.includes('HYGRO_B')) typeVent = TypeVentilation.VMCSimpleFluxHygroB;
  else if (ventType.includes('HYGRO_A')) typeVent = TypeVentilation.VMCSimpleFluxHygroA;
  else if (ventType.includes('SF_AUTO') || ventType.includes('SIMPLE')) typeVent = TypeVentilation.VMCSimpleFluxAutoReglable;

  // --- Chauffage ---
  const chType = lot.systemes?.chauffage?.type ?? '';
  const chEnergie = lot.systemes?.chauffage?.energie ?? '';
  let typeCh = TypeChauffage.RadiateurElectrique;
  let energieCh = TypeEnergie.Electricite;
  if (chType.includes('PAC')) {
    typeCh = TypeChauffage.PAC;
    energieCh = TypeEnergie.Electricite;
  } else if (chType.includes('JOULE') || chEnergie.includes('ELEC')) {
    typeCh = TypeChauffage.RadiateurElectrique;
    energieCh = TypeEnergie.Electricite;
  } else if (chEnergie.includes('GAZ')) {
    typeCh = TypeChauffage.Chaudiere;
    energieCh = TypeEnergie.GazNaturel;
  } else if (chEnergie.includes('FIOUL')) {
    typeCh = TypeChauffage.Chaudiere;
    energieCh = TypeEnergie.Fioul;
  } else if (ancien) {
    typeCh = TypeChauffage.Chaudiere;
    energieCh = TypeEnergie.Fioul;
  }

  // --- ECS ---
  const ecsEnergie = lot.systemes?.ecs?.energie ?? '';
  let energieEcs = TypeEnergie.Electricite;
  if (ecsEnergie.includes('GAZ')) energieEcs = TypeEnergie.GazNaturel;
  else if (ecsEnergie.includes('FIOUL')) energieEcs = TypeEnergie.Fioul;

  const envelope: BuildingEnvelope = {
    murs,
    planchers: [{ surface: S_hab, U_plancher: ancien ? 1.2 : 0.50, b: isAppart ? 0.2 : 0.7, type: TypePlancher.VideSanitaire }],
    toitures: [{ surface: S_hab, U_toiture: moderne ? 0.30 : ancien ? 2.5 : 1.0, b: isAppart ? 0 : 1, type: ancien ? TypeToiture.Ancien : TypeToiture.IsoleInterieur }],
    baies,
    ponts_thermiques: [
      { L: Math.sqrt(S_hab) * 4, Psi: ancien ? 0.9 : 0.4, type_liaison: 'Mur/Plancher' },
      { L: Math.sqrt(S_hab) * 4, Psi: ancien ? 0.5 : 0.2, type_liaison: 'Mur/Toiture' },
    ],
    S_hab,
    hauteur_sous_plafond: hsp,
    volume_habitable: vol,
    inertie: carac.inertie?.includes('LOURDE') ? ClasseInertie.Lourde : ancien ? ClasseInertie.Lourde : ClasseInertie.Moyenne,
  };

  const systems: EnergySystems = {
    chauffage: {
      type: typeCh,
      energie: energieCh,
      puissance: S_hab * 0.08,
      rendements: {
        Rg: typeCh === TypeChauffage.Chaudiere ? (ancien ? 0.72 : 0.90) : 1.0,
        Re: ancien ? 0.88 : 0.95,
        Rd: ancien ? 0.88 : 0.95,
        Rr: ancien ? 0.93 : 0.95,
      },
      SCOP: typeCh === TypeChauffage.PAC ? 3.5 : undefined,
    },
    ecs: {
      type: TypeECS.ChauffeEauElectrique,
      energie: energieEcs,
      volume_ballon: lot.systemes?.ecs?.volume ?? Math.max(100, S_hab * 2),
      rendement: 0.75,
    },
    ventilation: {
      type: typeVent,
      debit: 0,
      puissance_auxiliaire: typeVent === TypeVentilation.NaturelleReglable ? 0 : 30,
    },
  };

  return {
    envelope,
    systems,
    climate: { zone: ZoneClimatique.H1a, altitude: 20, departement: '76' },
    donnees_climat: DONNEES_H1A,
  };
}
