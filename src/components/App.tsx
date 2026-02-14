import React from 'react';
import { Box, Text } from 'ink';
import { Header } from './Header.js';
import { EtiquetteDPE } from './EtiquetteDPE.js';
import { DetailsTable } from './DetailsTable.js';
import { useFileWatcher } from '../hooks/useFileWatcher.js';
import { validateDonneesTest } from '../engine/schema.js';
import { adapterLot } from '../engine/adapter.js';
import { calculateDPE } from '../engine/calculator.js';
import type { DPEResult } from '../types/output.js';
import type { Lot } from '../engine/schema.js';

interface LotResult {
  lot: Lot;
  result?: DPEResult;
  error?: string;
}

interface AppProps {
  filePath: string;
}

export function App({ filePath }: AppProps) {
  const { data, error: watchError, status } = useFileWatcher(filePath);

  let lotResults: LotResult[] = [];
  let validationError: string | null = null;

  if (data !== null && status !== 'error') {
    const validation = validateDonneesTest(data);
    if (!validation.success) {
      validationError = validation.error;
    } else {
      lotResults = validation.data.lots.map((lot) => {
        try {
          const input = adapterLot(lot);
          const result = calculateDPE(input);
          return { lot, result };
        } catch (err) {
          return {
            lot,
            error: err instanceof Error ? err.message : String(err),
          };
        }
      });
    }
  }

  const displayError = watchError ?? validationError;

  return (
    <Box flexDirection="column">
      <Header status={status} filePath={filePath} />

      {displayError && (
        <Box marginBottom={1} paddingLeft={1}>
          <Text color="red" bold>Erreur: </Text>
          <Text color="red">{displayError}</Text>
        </Box>
      )}

      {lotResults.map((lr, i) => (
        <Box key={i} flexDirection="column" marginBottom={1}>
          {lr.error ? (
            <Box paddingLeft={1}>
              <Text color="red">
                {lr.lot.id_lot}: {lr.error}
              </Text>
            </Box>
          ) : lr.result ? (
            <Box flexDirection="column">
              <DetailsTable
                result={lr.result}
                reference={lr.lot.id_lot}
                adresse={`${lr.lot.adresse.voie}, ${lr.lot.adresse.code_postal} ${lr.lot.adresse.commune}`}
              />
              <Box paddingLeft={1} flexDirection="column">
                <EtiquetteDPE
                  label="Energie"
                  etiquette={lr.result.etiquette_energie}
                  valeur={`${lr.result.conso_primaire_par_m2.toFixed(1)} kWhep/m2.an`}
                />
                <EtiquetteDPE
                  label="Climat "
                  etiquette={lr.result.etiquette_climat}
                  valeur={`${lr.result.emissions_ges_par_m2.toFixed(1)} kgCO2/m2.an`}
                />
              </Box>
            </Box>
          ) : null}
        </Box>
      ))}

      {status === 'ready' && lotResults.length > 0 && !displayError && (
        <Box marginTop={1} paddingLeft={1}>
          <Text color="gray" italic>
            Modifiez {filePath} pour recalculer automatiquement. Ctrl+C pour quitter.
          </Text>
        </Box>
      )}
    </Box>
  );
}
