/**
 * Cas Test : Maison 1970 — Non isolée.
 *
 * Profil :
 * - Maison individuelle ~100 m², zone H1b
 * - Murs pierre/parpaing non isolés (U ≈ 2.5)
 * - Simple vitrage bois (Uw ≈ 4.5)
 * - Toiture ancienne non isolée (U ≈ 2.0)
 * - Plancher terre-plein (U ≈ 1.2)
 * - Chaudière fioul ancienne (Rg ≈ 0.75)
 * - Chauffe-eau électrique
 * - Ventilation naturelle réglable
 * - Pas de PV
 *
 * Résultat attendu : étiquette F ou G (passoire énergétique).
 */

import { describe, it, expect } from 'vitest';
import { calculateDPE } from '../src/core/engine/dpe.js';
import type { DPEInput } from '../src/core/engine/dpe.js';
import {
  TypeMur, TypePlancher, TypeToiture,
  TypeBaie, TypeVitrage, TypeMenuiserie, TypeFermeture,
  Orientation, ClasseInertie, EtiquetteDPE,
  TypeChauffage, TypeEnergie, TypeECS, TypeVentilation,
} from '../src/types/enums.js';
import { CLIMATE_H1B, DONNEES_CLIMAT_H1B } from './fixtures/climate.js';

function makeBaie(orientation: Orientation, surface: number) {
  return {
    surface,
    Uw: 4.5,
    Ug: 5.7,
    Uf: 3.5,
    orientation,
    inclinaison: 90,
    type_baie: TypeBaie.Fenetre,
    type_vitrage: TypeVitrage.Simple,
    type_menuiserie: TypeMenuiserie.Bois,
    fermeture: TypeFermeture.VoletBattant,
    masques: { Fe1: 1, Fe2: 1 },
    Sw: 0.46,
  };
}

const input: DPEInput = {
  envelope: {
    murs: [
      { surface: 40, U_mur: 2.5, b: 1, orientation: Orientation.S, type: TypeMur.Ancien },
      { surface: 40, U_mur: 2.5, b: 1, orientation: Orientation.N, type: TypeMur.Ancien },
      { surface: 25, U_mur: 2.5, b: 1, orientation: Orientation.E, type: TypeMur.Ancien },
      { surface: 25, U_mur: 2.5, b: 1, orientation: Orientation.O, type: TypeMur.Ancien },
    ],
    planchers: [
      { surface: 100, U_plancher: 1.2, b: 0.7, type: TypePlancher.TerrePlein },
    ],
    toitures: [
      { surface: 100, U_toiture: 2.0, b: 1, type: TypeToiture.Ancien },
    ],
    baies: [
      makeBaie(Orientation.S, 4),
      makeBaie(Orientation.S, 2),
      makeBaie(Orientation.N, 1.5),
      makeBaie(Orientation.E, 1.5),
      makeBaie(Orientation.O, 1.5),
    ],
    ponts_thermiques: [
      { L: 40, Psi: 0.9, type_liaison: 'Mur/Plancher bas' },
      { L: 40, Psi: 0.5, type_liaison: 'Mur/Toiture' },
      { L: 20, Psi: 0.3, type_liaison: 'Mur/Refend' },
    ],
    S_hab: 100,
    hauteur_sous_plafond: 2.5,
    volume_habitable: 250,
    inertie: ClasseInertie.Lourde,
  },
  systems: {
    chauffage: {
      type: TypeChauffage.Chaudiere,
      energie: TypeEnergie.Fioul,
      puissance: 25,
      rendements: { Rg: 0.75, Re: 0.90, Rd: 0.90, Rr: 0.95 },
    },
    ecs: {
      type: TypeECS.ChauffeEauElectrique,
      energie: TypeEnergie.Electricite,
      volume_ballon: 200,
      rendement: 0.75,
    },
    ventilation: {
      type: TypeVentilation.NaturelleReglable,
      debit: 0,
      puissance_auxiliaire: 0,
    },
    photovoltaique: undefined,
  },
  climate: CLIMATE_H1B,
  donnees_climat: DONNEES_CLIMAT_H1B,
};

describe('Maison 1970 — Non isolée (Fioul)', () => {
  const result = calculateDPE(input);

  it('produit un résultat avec 12 mois de détail', () => {
    expect(result.detail_mensuel).toHaveLength(12);
  });

  it('a une consommation finale > 0', () => {
    expect(result.conso_finale).toBeGreaterThan(0);
  });

  it('a une consommation primaire > consommation finale (mix fioul+élec)', () => {
    expect(result.conso_primaire).toBeGreaterThan(result.conso_finale);
  });

  it('a une conso primaire/m² > 330 kWhep/m².an (passoire)', () => {
    expect(result.conso_primaire_par_m2).toBeGreaterThan(330);
  });

  it('a une étiquette énergie F ou G', () => {
    expect([EtiquetteDPE.F, EtiquetteDPE.G]).toContain(result.etiquette_energie);
  });

  it('a des émissions GES > 0', () => {
    expect(result.emissions_ges).toBeGreaterThan(0);
  });

  it('a un coût min < coût max', () => {
    expect(result.cout_min).toBeLessThan(result.cout_max);
  });

  it('a un coût min > 0', () => {
    expect(result.cout_min).toBeGreaterThan(0);
  });

  it('a des besoins de chauffage nuls en juillet et août', () => {
    expect(result.detail_mensuel[6].besoin_chauffage).toBe(0);
    expect(result.detail_mensuel[7].besoin_chauffage).toBe(0);
  });

  it('pas de production PV', () => {
    for (const mois of result.detail_mensuel) {
      expect(mois.production_pv).toBe(0);
    }
  });
});
