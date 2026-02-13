import {
  TypeChauffage,
  TypeECS,
  TypeVentilation,
  TypeEnergie,
  Orientation,
} from './enums.js';

export interface RendementsChauffage {
  /** Rendement de génération */
  Rg: number;
  /** Rendement d'émission */
  Re: number;
  /** Rendement de distribution */
  Rd: number;
  /** Rendement de régulation */
  Rr: number;
}

export interface SystemeChauffage {
  type: TypeChauffage;
  energie: TypeEnergie;
  /** Puissance nominale (kW) */
  puissance: number;
  rendements: RendementsChauffage;
  /** SCOP pour les pompes à chaleur */
  SCOP?: number;
}

export interface SystemeECS {
  type: TypeECS;
  energie: TypeEnergie;
  /** Volume du ballon de stockage (litres) */
  volume_ballon: number;
  /** Rendement global de production ECS */
  rendement: number;
}

export interface SystemeVentilation {
  type: TypeVentilation;
  /** Débit d'air (m³/h) */
  debit: number;
  /** Puissance des auxiliaires (W) */
  puissance_auxiliaire: number;
}

export interface SystemePV {
  /** Puissance crête (kWc) */
  puissance_crete: number;
  orientation: Orientation;
  /** Inclinaison par rapport à l'horizontale (°) */
  inclinaison: number;
  /** Surface des panneaux (m²) */
  surface: number;
}

export interface EnergySystems {
  chauffage: SystemeChauffage;
  ecs: SystemeECS;
  ventilation: SystemeVentilation;
  photovoltaique?: SystemePV;
}
