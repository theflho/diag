import {
  Orientation,
  TypeMur,
  TypePlancher,
  TypeToiture,
  TypeBaie,
  TypeVitrage,
  TypeMenuiserie,
  TypeFermeture,
  ClasseInertie,
} from './enums.js';

export interface Mur {
  /** Surface du mur (m²) */
  surface: number;
  /** Coefficient de transmission thermique (W/m².K) */
  U_mur: number;
  /** Coefficient de réduction des déperditions (local non chauffé) */
  b: number;
  orientation: Orientation;
  type: TypeMur;
}

export interface Plancher {
  /** Surface du plancher (m²) */
  surface: number;
  /** Coefficient de transmission thermique (W/m².K) */
  U_plancher: number;
  /** Coefficient de réduction des déperditions */
  b: number;
  type: TypePlancher;
}

export interface Toiture {
  /** Surface de la toiture (m²) */
  surface: number;
  /** Coefficient de transmission thermique (W/m².K) */
  U_toiture: number;
  /** Coefficient de réduction des déperditions */
  b: number;
  type: TypeToiture;
}

export interface MasqueSolaire {
  /** Facteur d'ombrage masque proche (0 à 1) */
  Fe1: number;
  /** Facteur d'ombrage masque lointain (0 à 1) */
  Fe2: number;
}

export interface Baie {
  /** Surface de la baie (m²) */
  surface: number;
  /** Coefficient de transmission thermique de la baie (W/m².K) */
  Uw: number;
  /** Coefficient de transmission thermique du vitrage (W/m².K) */
  Ug: number;
  /** Coefficient de transmission thermique du cadre (W/m².K) */
  Uf: number;
  orientation: Orientation;
  /** Inclinaison par rapport à l'horizontale (°) */
  inclinaison: number;
  type_baie: TypeBaie;
  type_vitrage: TypeVitrage;
  type_menuiserie: TypeMenuiserie;
  fermeture: TypeFermeture;
  masques: MasqueSolaire;
  /** Facteur solaire de la baie */
  Sw: number;
}

export interface PontThermique {
  /** Linéaire du pont thermique (m) */
  L: number;
  /** Coefficient de transmission linéique (W/m.K) */
  Psi: number;
  /** Description du type de liaison */
  type_liaison: string;
}

export interface BuildingEnvelope {
  murs: Mur[];
  planchers: Plancher[];
  toitures: Toiture[];
  baies: Baie[];
  ponts_thermiques: PontThermique[];
  /** Surface habitable (m²) */
  S_hab: number;
  /** Hauteur sous plafond moyenne (m) */
  hauteur_sous_plafond: number;
  /** Volume habitable (m³) */
  volume_habitable: number;
  inertie: ClasseInertie;
}
