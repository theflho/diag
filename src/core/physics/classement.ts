/**
 * Algorithme de classement DPE — logique "Double Seuil".
 * Méthode 3CL-DPE 2021.
 *
 * L'étiquette finale est le pire entre l'étiquette énergie et
 * l'étiquette climat.
 */

import { EtiquetteDPE } from '../../types/enums.js';

// ---------------------------------------------------------------------------
// Seuils énergie primaire (kWhep/m².an)
// ---------------------------------------------------------------------------

const SEUILS_ENERGIE: { max: number; etiquette: EtiquetteDPE }[] = [
  { max: 70, etiquette: EtiquetteDPE.A },
  { max: 110, etiquette: EtiquetteDPE.B },
  { max: 180, etiquette: EtiquetteDPE.C },
  { max: 250, etiquette: EtiquetteDPE.D },
  { max: 330, etiquette: EtiquetteDPE.E },
  { max: 420, etiquette: EtiquetteDPE.F },
  { max: Infinity, etiquette: EtiquetteDPE.G },
];

// ---------------------------------------------------------------------------
// Seuils émissions GES (kgCO2/m².an)
// ---------------------------------------------------------------------------

const SEUILS_CLIMAT: { max: number; etiquette: EtiquetteDPE }[] = [
  { max: 6, etiquette: EtiquetteDPE.A },
  { max: 11, etiquette: EtiquetteDPE.B },
  { max: 30, etiquette: EtiquetteDPE.C },
  { max: 50, etiquette: EtiquetteDPE.D },
  { max: 70, etiquette: EtiquetteDPE.E },
  { max: 100, etiquette: EtiquetteDPE.F },
  { max: Infinity, etiquette: EtiquetteDPE.G },
];

/**
 * Détermine l'étiquette énergie à partir de la consommation primaire par m².
 */
export function etiquette_energie(cep_par_m2: number): EtiquetteDPE {
  for (const seuil of SEUILS_ENERGIE) {
    if (cep_par_m2 <= seuil.max) {
      return seuil.etiquette;
    }
  }
  return EtiquetteDPE.G;
}

/**
 * Détermine l'étiquette climat à partir des émissions GES par m².
 */
export function etiquette_climat(ges_par_m2: number): EtiquetteDPE {
  for (const seuil of SEUILS_CLIMAT) {
    if (ges_par_m2 <= seuil.max) {
      return seuil.etiquette;
    }
  }
  return EtiquetteDPE.G;
}

/** Ordre numérique des étiquettes pour comparaison */
const ORDRE: Record<EtiquetteDPE, number> = {
  [EtiquetteDPE.A]: 0,
  [EtiquetteDPE.B]: 1,
  [EtiquetteDPE.C]: 2,
  [EtiquetteDPE.D]: 3,
  [EtiquetteDPE.E]: 4,
  [EtiquetteDPE.F]: 5,
  [EtiquetteDPE.G]: 6,
};

/**
 * Logique "Double Seuil" : retourne la pire des deux étiquettes.
 */
export function etiquette_double_seuil(
  etiq_energie: EtiquetteDPE,
  etiq_climat: EtiquetteDPE
): EtiquetteDPE {
  return ORDRE[etiq_energie] >= ORDRE[etiq_climat]
    ? etiq_energie
    : etiq_climat;
}

/**
 * Calcul complet du classement DPE.
 *
 * @param cep_par_m2 - Consommation primaire par m² (kWhep/m².an)
 * @param ges_par_m2 - Émissions GES par m² (kgCO2/m².an)
 */
export function classement_dpe(
  cep_par_m2: number,
  ges_par_m2: number
): {
  etiquette_energie: EtiquetteDPE;
  etiquette_climat: EtiquetteDPE;
  etiquette_finale: EtiquetteDPE;
} {
  const e_energie = etiquette_energie(cep_par_m2);
  const e_climat = etiquette_climat(ges_par_m2);
  return {
    etiquette_energie: e_energie,
    etiquette_climat: e_climat,
    etiquette_finale: etiquette_double_seuil(e_energie, e_climat),
  };
}
