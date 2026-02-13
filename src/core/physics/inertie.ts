/**
 * Calcul du facteur d'utilisation des apports gratuits (η).
 * Méthode 3CL-DPE 2021.
 *
 * Le facteur d'utilisation dépend du ratio γ (apports/déperditions)
 * et du paramètre d'inertie 'a'.
 */

import { ClasseInertie } from '../../types/enums.js';

/**
 * Paramètre numérique d'inertie 'a' utilisé dans la formule du facteur
 * d'utilisation. Plus l'inertie est forte, plus 'a' est grand, et plus
 * le bâtiment peut « absorber » les apports gratuits.
 */
export function parametre_inertie(inertie: ClasseInertie): number {
  switch (inertie) {
    case ClasseInertie.Legere:
      return 2.5;
    case ClasseInertie.Moyenne:
      return 3.0;
    case ClasseInertie.Lourde:
      return 3.5;
  }
}

/**
 * Facteur d'utilisation des apports gratuits η.
 *
 * - Si γ = 0 (pas d'apports) : η = 1
 * - Si γ ≠ 1 : η = (1 - γ^a) / (1 - γ^(a+1))
 * - Si γ = 1 : η = a / (a + 1)
 * - Si déperditions ≤ 0 : η = 0 (pas de besoin de chauffage)
 *
 * @param apports - Apports gratuits totaux (kWh)
 * @param deperditions - Déperditions totales (kWh)
 * @param inertie - Classe d'inertie du bâtiment
 */
export function facteur_utilisation(
  apports: number,
  deperditions: number,
  inertie: ClasseInertie
): number {
  if (deperditions <= 0) {
    return 0;
  }

  const gamma = apports / deperditions;

  if (gamma === 0) {
    return 1;
  }

  const a = parametre_inertie(inertie);

  // Tolérance numérique pour γ ≈ 1
  if (Math.abs(gamma - 1) < 1e-10) {
    return a / (a + 1);
  }

  return (1 - Math.pow(gamma, a)) / (1 - Math.pow(gamma, a + 1));
}
