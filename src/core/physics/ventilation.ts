/**
 * Calcul des déperditions aérauliques (ventilation et perméabilité).
 * Méthode 3CL-DPE 2021 (incluant correctifs Octobre 2021).
 *
 * Déperditions aérauliques = Hvent + Hperm
 * Hvent = 0.34 × Qvaconv  (W/K)
 * Hperm = 0.34 × Qvaperm  (W/K)
 */

import { TypeVentilation } from '../../types/enums.js';
import type { SystemeVentilation } from '../../types/systems.js';

/** Capacité thermique volumique de l'air : 0.34 Wh/(m³.K) */
const RHO_CP_AIR = 0.34;

/**
 * Valeurs par défaut du débit spécifique de ventilation Qvaconv_spec
 * en vol/h (renouvellements d'air par heure).
 *
 * Correctif Oct 2021 : la ventilation naturelle réglable utilise 0.45 vol/h
 * (au lieu de 0.3 dans certaines interprétations antérieures).
 */
export function debitSpecVentilation(type: TypeVentilation): number {
  switch (type) {
    case TypeVentilation.NaturelleReglable:
      return 0.45;
    case TypeVentilation.VMCSimpleFluxAutoReglable:
      return 0.40;
    case TypeVentilation.VMCSimpleFluxHygroA:
      return 0.35;
    case TypeVentilation.VMCSimpleFluxHygroB:
      return 0.25;
    case TypeVentilation.VMCDoubleFlux:
      return 0.20;
  }
}

/**
 * Calcul du débit de ventilation conventionnel Qvaconv (m³/h).
 *
 * Si le débit est fourni en entrée (ventilation.debit > 0), on l'utilise directement.
 * Sinon, on applique le débit spécifique par défaut × volume habitable.
 */
export function calcul_Qvaconv(
  ventilation: SystemeVentilation,
  volume_habitable: number
): number {
  if (ventilation.debit > 0) {
    return ventilation.debit;
  }
  return debitSpecVentilation(ventilation.type) * volume_habitable;
}

/**
 * Coefficient de perméabilité à l'air par défaut Q4Pa_surf (m³/h/m²)
 * à 4 Pa, selon le type de ventilation.
 *
 * Valeurs conventionnelles 3CL pour les logements existants.
 */
export function q4PaSurf_defaut(type: TypeVentilation): number {
  switch (type) {
    case TypeVentilation.NaturelleReglable:
      return 1.3;
    case TypeVentilation.VMCSimpleFluxAutoReglable:
      return 1.3;
    case TypeVentilation.VMCSimpleFluxHygroA:
      return 1.3;
    case TypeVentilation.VMCSimpleFluxHygroB:
      return 1.3;
    case TypeVentilation.VMCDoubleFlux:
      return 1.0;
  }
}

/**
 * Calcul du débit d'air dû à la perméabilité Qvaperm (m³/h).
 *
 * Qvaperm = Q4Pa_surf × S_dep × (4/ΔP_ref)^(2/3)
 * Avec ΔP_ref = 4 Pa en convention, donc le rapport vaut 1.
 * Simplifié : Qvaperm = Q4Pa_surf × S_dep
 *
 * S_dep = surface de l'enveloppe déperditrice (estimation : 2 × S_hab pour maison,
 * ajustable). On utilise ici S_hab comme proxy simplifié (surfaces exposées).
 */
export function calcul_Qvaperm(
  type: TypeVentilation,
  S_hab: number
): number {
  const q4 = q4PaSurf_defaut(type);
  return q4 * S_hab;
}

/**
 * Déperditions par renouvellement d'air Hvent (W/K).
 */
export function calcul_Hvent(
  ventilation: SystemeVentilation,
  volume_habitable: number
): number {
  const Qvaconv = calcul_Qvaconv(ventilation, volume_habitable);
  return RHO_CP_AIR * Qvaconv;
}

/**
 * Déperditions par perméabilité à l'air Hperm (W/K).
 */
export function calcul_Hperm(
  type: TypeVentilation,
  S_hab: number
): number {
  const Qvaperm = calcul_Qvaperm(type, S_hab);
  return RHO_CP_AIR * Qvaperm;
}

/**
 * Total des déperditions aérauliques DR = Hvent + Hperm (W/K).
 */
export function deperditionsAerauliques(
  ventilation: SystemeVentilation,
  volume_habitable: number,
  S_hab: number
): number {
  return (
    calcul_Hvent(ventilation, volume_habitable) +
    calcul_Hperm(ventilation.type, S_hab)
  );
}
