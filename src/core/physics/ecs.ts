/**
 * Calcul des besoins en Eau Chaude Sanitaire (ECS).
 * Méthode 3CL-DPE 2021.
 *
 * Becs = Cw × V_ecs_jour × (T_ecs - T_ef) × N_jours
 */

/**
 * Nombre d'adultes équivalents N_adeq en fonction de la surface habitable.
 * Convention 3CL-DPE : formule forfaitaire.
 *
 * N_adeq = min(max(1, 0.035 × S_hab + 0.025), N_max)
 * où N_max est plafonné selon la méthode.
 */
export function calcul_N_adeq(S_hab: number): number {
  const N_adeq = 0.035 * S_hab + 0.025;
  return Math.min(Math.max(1, N_adeq), 8);
}

/**
 * Volume journalier d'ECS conventionnel (litres/jour).
 *
 * Convention 3CL : 56.6 litres/jour par adulte équivalent à 40°C.
 */
export function volume_ecs_jour(N_adeq: number): number {
  return 56.6 * N_adeq;
}

/** Capacité thermique volumique de l'eau : 1.163 Wh/(l.K) */
const CW = 1.163;

/** Température de puisage ECS conventionnelle (°C) */
const T_ECS = 40;

/**
 * Température d'eau froide conventionnelle par mois (°C).
 * Valeurs moyennes France métropolitaine (méthode 3CL).
 * Indices : 0 = janvier, 11 = décembre.
 */
const T_EF_DEFAUT: readonly number[] = [
  6.3, 7.1, 9.0, 11.2, 13.6, 16.1, 18.0, 17.7, 15.4, 12.5, 9.2, 6.9,
];

/**
 * Besoin ECS mensuel (kWh).
 *
 * Becs_mois = Cw × V_ecs_jour × (T_ecs - T_ef) × N_jours / 1000
 *
 * @param N_adeq - Nombre d'adultes équivalents
 * @param mois - Indice du mois (0 = janvier, 11 = décembre)
 * @param N_jours - Nombre de jours d'occupation du mois
 * @param T_ef - Température d'eau froide (°C), défaut = table conventionnelle
 */
export function besoin_ecs_mensuel(
  N_adeq: number,
  mois: number,
  N_jours: number,
  T_ef?: number
): number {
  const t_ef = T_ef ?? T_EF_DEFAUT[mois];
  const V = volume_ecs_jour(N_adeq);
  return (CW * V * (T_ECS - t_ef) * N_jours) / 1000;
}

/**
 * Besoin ECS annuel (kWh/an).
 *
 * @param N_adeq - Nombre d'adultes équivalents
 * @param jours_par_mois - Tableau de 12 valeurs (nombre de jours d'occupation)
 */
export function besoin_ecs_annuel(
  N_adeq: number,
  jours_par_mois: readonly number[]
): number {
  let total = 0;
  for (let m = 0; m < 12; m++) {
    total += besoin_ecs_mensuel(N_adeq, m, jours_par_mois[m]);
  }
  return total;
}
