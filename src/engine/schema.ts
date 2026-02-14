/**
 * Schéma Zod pour valider la structure du fichier donnees_test_3cl.json.
 * Gestion d'erreur robuste : renvoie une erreur typée, pas de crash.
 */

import { z } from 'zod';

const AdresseSchema = z.object({
  voie: z.string(),
  code_postal: z.string(),
  commune: z.string(),
});

const CaracteristiquesSchema = z.object({
  type_batiment: z.string(),
  annee_construction: z.string().optional(),
  periode_construction: z.string().optional(),
  surface_habitable: z.number(),
  hauteur_sous_plafond: z.number().optional(),
  niveaux: z.number().optional(),
  inertie: z.string().optional(),
});

const MurSchema = z.object({
  id: z.string().optional(),
  orientation: z.string().optional(),
  surface: z.number().optional(),
  surface_totale_groupe: z.number().optional(),
  materiau: z.string().optional(),
  materiau_base: z.string().optional(),
  adjacence: z.string().optional(),
  epaisseur_structure: z.number().optional(),
  isolation: z.union([z.string(), z.object({
    presence: z.boolean().optional(),
    type: z.string().optional(),
    epaisseur: z.number().optional(),
  })]).optional(),
}).passthrough();

const PlancherSchema = z.object({
  type: z.string().optional(),
  surface: z.number().optional(),
}).passthrough();

const BaieSchema = z.object({
  orientation: z.string().optional(),
  surface: z.number().optional(),
  vitrage: z.string().optional(),
  menuiserie: z.string().optional(),
  dormant_cm: z.number().optional(),
}).passthrough();

const EnveloppeSchema = z.object({
  murs: z.array(MurSchema).optional(),
  planchers: z.array(PlancherSchema).optional(),
  toitures: z.array(z.any()).optional(),
  baies: z.array(BaieSchema).optional(),
  ponts_thermiques: z.array(z.any()).optional(),
}).optional();

const SystemeSchema = z.object({
  type: z.string().optional(),
  emetteur: z.string().optional(),
  energie: z.string().optional(),
  volume: z.number().optional(),
  annee: z.number().optional(),
  annee_installation: z.number().optional(),
}).passthrough();

const SystemesSchema = z.object({
  ventilation: SystemeSchema.optional(),
  chauffage: SystemeSchema.optional(),
  ecs: SystemeSchema.optional(),
}).optional();

const ResultatsSchema = z.object({
  etiquette_energie: z.string().optional(),
  conso_ep: z.number().optional(),
  etiquette_climat: z.string().optional(),
  emission_ges: z.number().optional(),
}).optional();

const LotSchema = z.object({
  id_lot: z.string(),
  adresse: AdresseSchema,
  caracteristiques_generales: CaracteristiquesSchema,
  enveloppe: EnveloppeSchema,
  systemes: SystemesSchema,
  resultats_dpe: ResultatsSchema,
});

export const DonneesTest3CLSchema = z.object({
  export_date: z.string().optional(),
  standard: z.string().optional(),
  source_documents: z.array(z.string()).optional(),
  lots: z.array(LotSchema).min(1),
});

export type Lot = z.infer<typeof LotSchema>;
export type DonneesTest3CL = z.infer<typeof DonneesTest3CLSchema>;

/** Résultat de la validation */
export type ValidationResult =
  | { success: true; data: DonneesTest3CL }
  | { success: false; error: string };

/**
 * Valide un objet JSON brut contre le schéma.
 * Ne lève jamais d'exception — retourne un résultat typé.
 */
export function validateDonneesTest(raw: unknown): ValidationResult {
  const result = DonneesTest3CLSchema.safeParse(raw);
  if (result.success) {
    return { success: true, data: result.data };
  }
  const messages = result.error.issues
    .map((i) => `${i.path.join('.')}: ${i.message}`)
    .join('; ');
  return { success: false, error: `Validation JSON echouee: ${messages}` };
}
