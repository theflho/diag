/** Zones climatiques selon la méthode 3CL-DPE 2021 */
export enum ZoneClimatique {
  H1a = 'H1a',
  H1b = 'H1b',
  H1c = 'H1c',
  H2a = 'H2a',
  H2b = 'H2b',
  H2c = 'H2c',
  H2d = 'H2d',
  H3 = 'H3',
}

export enum TypeMur {
  Ancien = 'ancien',
  IsoleInterieur = 'isole_interieur',
  IsoleExterieur = 'isole_exterieur',
  IsoleReparti = 'isole_reparti',
}

export enum TypePlancher {
  TerrePlein = 'terre_plein',
  VideSanitaire = 'vide_sanitaire',
  SousSol = 'sous_sol',
  SurExterieur = 'sur_exterieur',
}

export enum TypeToiture {
  Ancien = 'ancien',
  IsoleInterieur = 'isole_interieur',
  IsoleExterieur = 'isole_exterieur',
  Combles = 'combles',
}

export enum TypeBaie {
  Fenetre = 'fenetre',
  PorteFenetre = 'porte_fenetre',
  BaieVitree = 'baie_vitree',
}

export enum TypeVitrage {
  Simple = 'simple',
  Double = 'double',
  Triple = 'triple',
}

export enum TypeMenuiserie {
  Bois = 'bois',
  PVC = 'pvc',
  Aluminium = 'aluminium',
  AluminiumRPT = 'aluminium_rpt',
}

export enum TypeFermeture {
  VoletRoulant = 'volet_roulant',
  VoletBattant = 'volet_battant',
  Persienne = 'persienne',
  SansFermeture = 'sans_fermeture',
}

export enum Orientation {
  N = 'N',
  NE = 'NE',
  E = 'E',
  SE = 'SE',
  S = 'S',
  SO = 'SO',
  O = 'O',
  NO = 'NO',
}

export enum TypeChauffage {
  Chaudiere = 'chaudiere',
  PAC = 'pac',
  RadiateurElectrique = 'radiateur_electrique',
  PoeleBois = 'poele_bois',
  InsertBois = 'insert_bois',
  ReseauChaleur = 'reseau_chaleur',
}

export enum TypeECS {
  ChauffeEauElectrique = 'chauffe_eau_electrique',
  ChauffeEauThermo = 'chauffe_eau_thermodynamique',
  ChaudiereMixte = 'chaudiere_mixte',
  Solaire = 'solaire',
  Instantane = 'instantane',
}

export enum TypeVentilation {
  NaturelleReglable = 'naturelle_reglable',
  VMCSimpleFluxAutoReglable = 'vmc_sf_auto',
  VMCSimpleFluxHygroA = 'vmc_sf_hygro_a',
  VMCSimpleFluxHygroB = 'vmc_sf_hygro_b',
  VMCDoubleFlux = 'vmc_df',
}

export enum TypeEnergie {
  Electricite = 'electricite',
  GazNaturel = 'gaz_naturel',
  GPL = 'gpl',
  Fioul = 'fioul',
  BoisBuche = 'bois_buche',
  BoisGranules = 'bois_granules',
  ReseauChaleur = 'reseau_chaleur',
}

export enum ClasseInertie {
  Legere = 'legere',
  Moyenne = 'moyenne',
  Lourde = 'lourde',
}

export enum EtiquetteDPE {
  A = 'A',
  B = 'B',
  C = 'C',
  D = 'D',
  E = 'E',
  F = 'F',
  G = 'G',
}
