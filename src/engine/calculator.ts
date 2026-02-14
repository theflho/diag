/**
 * Point d'entrée du moteur de calcul 3CL-DPE.
 * Re-exporte calculateDPE comme fonction pure, sans console.log.
 */

export { calculateDPE } from '../core/engine/dpe.js';
export type { DPEInput } from '../core/engine/dpe.js';
export type { DPEResult, DetailMensuel } from '../types/output.js';
