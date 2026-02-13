/**
 * Assemblage du coefficient GV (déperditions totales du bâtiment).
 * Méthode 3CL-DPE 2021.
 *
 * GV = Htr + DR
 * Htr = Htr_op + Htr_baies + Htr_pt  (déperditions par transmission)
 * DR  = Hvent + Hperm                  (déperditions aérauliques)
 */

import type { BuildingEnvelope } from '../../types/envelope.js';
import type { SystemeVentilation } from '../../types/systems.js';
import { deperditionsParoisOpaques } from '../physics/parois.js';
import { deperditionsBaies } from '../physics/menuiseries.js';
import { deperditionsPontsThermiques } from '../physics/ponts_thermiques.js';
import { deperditionsAerauliques } from '../physics/ventilation.js';

/** Détail des composantes du GV (W/K) */
export interface GVDetail {
  /** Déperditions par parois opaques (murs + planchers + toitures) */
  Htr_op: number;
  /** Déperditions par les baies vitrées */
  Htr_baies: number;
  /** Déperditions par les ponts thermiques */
  Htr_pt: number;
  /** Déperditions par transmission totales */
  Htr: number;
  /** Déperditions aérauliques (ventilation + perméabilité) */
  DR: number;
  /** Coefficient GV total (W/K) */
  GV: number;
}

/**
 * Calcul du coefficient GV avec le détail de chaque composante.
 */
export function calculateGV(
  envelope: BuildingEnvelope,
  ventilation: SystemeVentilation
): GVDetail {
  const Htr_op = deperditionsParoisOpaques(
    envelope.murs,
    envelope.planchers,
    envelope.toitures
  );

  const Htr_baies = deperditionsBaies(envelope.baies);

  const Htr_pt = deperditionsPontsThermiques(envelope.ponts_thermiques);

  const Htr = Htr_op + Htr_baies + Htr_pt;

  const DR = deperditionsAerauliques(
    ventilation,
    envelope.volume_habitable,
    envelope.S_hab
  );

  const GV = Htr + DR;

  return { Htr_op, Htr_baies, Htr_pt, Htr, DR, GV };
}
