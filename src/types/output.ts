import { EtiquetteDPE } from './enums.js';

export interface DetailMensuel {
  /** Mois (1 à 12) */
  mois: number;
  /** Besoin de chauffage (kWh) */
  besoin_chauffage: number;
  /** Besoin ECS (kWh) */
  besoin_ecs: number;
  /** Consommation auxiliaires ventilation (kWh) */
  conso_ventilation: number;
  /** Production photovoltaïque (kWh) */
  production_pv: number;
}

export interface DPEResult {
  /** Consommation finale totale (kWhef/an) */
  conso_finale: number;
  /** Consommation en énergie primaire (kWhep/an) */
  conso_primaire: number;
  /** Consommation primaire ramenée à la surface (kWhep/m².an) */
  conso_primaire_par_m2: number;
  /** Émissions de gaz à effet de serre (kgCO2/an) */
  emissions_ges: number;
  /** Émissions GES ramenées à la surface (kgCO2/m².an) */
  emissions_ges_par_m2: number;
  etiquette_energie: EtiquetteDPE;
  etiquette_climat: EtiquetteDPE;
  /** Estimation du coût annuel minimal (€/an) */
  cout_min: number;
  /** Estimation du coût annuel maximal (€/an) */
  cout_max: number;
  detail_mensuel: DetailMensuel[];
}
