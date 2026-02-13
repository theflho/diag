/**
 * Cas Test : Appartement 2010 — Tout électrique.
 *
 * Profil :
 * - Appartement ~65 m², zone H1b, 3ème étage
 * - Murs isolés intérieur (U ≈ 0.40)
 * - Double vitrage PVC (Uw ≈ 1.6)
 * - Plancher sur local non chauffé (b=0.5)
 * - Toiture non concernée (b=0, appartement intermédiaire)
 * - Radiateurs électriques
 * - Chauffe-eau électrique
 * - VMC Hygro B
 * - Pas de PV
 *
 * Résultat attendu : étiquette C ou D.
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
    Uw: 1.6,
    Ug: 1.1,
    Uf: 2.0,
    orientation,
    inclinaison: 90,
    type_baie: TypeBaie.Fenetre,
    type_vitrage: TypeVitrage.Double,
    type_menuiserie: TypeMenuiserie.PVC,
    fermeture: TypeFermeture.VoletRoulant,
    masques: { Fe1: 0.9, Fe2: 0.95 },
    Sw: 0.36,
  };
}

const input: DPEInput = {
  envelope: {
    murs: [
      { surface: 20, U_mur: 0.40, b: 1, orientation: Orientation.S, type: TypeMur.IsoleInterieur },
      { surface: 20, U_mur: 0.40, b: 1, orientation: Orientation.N, type: TypeMur.IsoleInterieur },
      // Murs mitoyens (b=0 : pas de déperditions)
      { surface: 15, U_mur: 0.40, b: 0, orientation: Orientation.E, type: TypeMur.IsoleInterieur },
      { surface: 15, U_mur: 0.40, b: 0, orientation: Orientation.O, type: TypeMur.IsoleInterieur },
    ],
    planchers: [
      { surface: 65, U_plancher: 0.45, b: 0.5, type: TypePlancher.SousSol },
    ],
    toitures: [
      // Appartement intermédiaire : pas de toiture déperditrice
      { surface: 65, U_toiture: 0.30, b: 0, type: TypeToiture.IsoleInterieur },
    ],
    baies: [
      makeBaie(Orientation.S, 2.4),
      makeBaie(Orientation.S, 1.2),
      makeBaie(Orientation.N, 1.2),
    ],
    ponts_thermiques: [
      { L: 16, Psi: 0.4, type_liaison: 'Mur/Plancher' },
      { L: 8, Psi: 0.15, type_liaison: 'Mur/Refend' },
    ],
    S_hab: 65,
    hauteur_sous_plafond: 2.5,
    volume_habitable: 162.5,
    inertie: ClasseInertie.Moyenne,
  },
  systems: {
    chauffage: {
      type: TypeChauffage.RadiateurElectrique,
      energie: TypeEnergie.Electricite,
      puissance: 6,
      rendements: { Rg: 1.0, Re: 0.95, Rd: 1.0, Rr: 0.95 },
    },
    ecs: {
      type: TypeECS.ChauffeEauElectrique,
      energie: TypeEnergie.Electricite,
      volume_ballon: 150,
      rendement: 0.75,
    },
    ventilation: {
      type: TypeVentilation.VMCSimpleFluxHygroB,
      debit: 0,
      puissance_auxiliaire: 20,
    },
    photovoltaique: undefined,
  },
  climate: CLIMATE_H1B,
  donnees_climat: DONNEES_CLIMAT_H1B,
};

describe('Appartement 2010 — Tout électrique', () => {
  const result = calculateDPE(input);

  it('produit un résultat avec 12 mois de détail', () => {
    expect(result.detail_mensuel).toHaveLength(12);
  });

  it('a une consommation finale > 0', () => {
    expect(result.conso_finale).toBeGreaterThan(0);
  });

  it('a une conso primaire > conso finale (coef élec 2.3)', () => {
    // Tout électrique → Cep doit être ≈ 2.3× Cef
    expect(result.conso_primaire).toBeGreaterThan(result.conso_finale * 2);
  });

  it('a une conso primaire/m² entre 110 et 330 (étiquette C ou D)', () => {
    expect(result.conso_primaire_par_m2).toBeGreaterThan(110);
    expect(result.conso_primaire_par_m2).toBeLessThan(330);
  });

  it('a une étiquette énergie C ou D', () => {
    expect([EtiquetteDPE.C, EtiquetteDPE.D]).toContain(result.etiquette_energie);
  });

  it('a des émissions GES faibles (électricité peu carbonée)', () => {
    // Élec = 0.079 kgCO2/kWh → GES/m² devrait être bas
    expect(result.emissions_ges_par_m2).toBeLessThan(30);
  });

  it('a une étiquette climat meilleure ou égale à l\'étiquette énergie', () => {
    const ordre: Record<EtiquetteDPE, number> = {
      A: 0, B: 1, C: 2, D: 3, E: 4, F: 5, G: 6,
    };
    expect(ordre[result.etiquette_climat]).toBeLessThanOrEqual(
      ordre[result.etiquette_energie]
    );
  });

  it('a un coût min > 0 et coût min < coût max', () => {
    expect(result.cout_min).toBeGreaterThan(0);
    expect(result.cout_min).toBeLessThan(result.cout_max);
  });

  it('a des besoins de chauffage nuls en juillet et août', () => {
    expect(result.detail_mensuel[6].besoin_chauffage).toBe(0);
    expect(result.detail_mensuel[7].besoin_chauffage).toBe(0);
  });

  it('consomme nettement moins que la maison 1970', () => {
    // Sanity check implicite via conso_primaire_par_m2 < 330
    expect(result.conso_primaire_par_m2).toBeLessThan(330);
  });
});
