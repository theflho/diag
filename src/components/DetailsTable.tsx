import React from 'react';
import { Box, Text } from 'ink';
import type { DPEResult } from '../types/output.js';

interface DetailsTableProps {
  result: DPEResult;
  reference: string;
  adresse: string;
}

export function DetailsTable({ result, reference, adresse }: DetailsTableProps) {
  const sep = '─'.repeat(50);

  return (
    <Box flexDirection="column" marginBottom={1}>
      <Text color="gray">{sep}</Text>
      <Text bold> {reference}</Text>
      <Text color="gray"> {adresse}</Text>
      <Text color="gray">{sep}</Text>

      <Box flexDirection="column" paddingLeft={1}>
        <Text>Conso finale         : <Text bold>{result.conso_finale.toFixed(0)}</Text> kWhef/an</Text>
        <Text>Conso primaire       : <Text bold>{result.conso_primaire.toFixed(0)}</Text> kWhep/an</Text>
        <Text>Conso primaire/m²    : <Text bold>{result.conso_primaire_par_m2.toFixed(1)}</Text> kWhep/m².an</Text>
        <Text>Emissions GES        : <Text bold>{result.emissions_ges.toFixed(0)}</Text> kgCO₂/an</Text>
        <Text>Emissions GES/m²     : <Text bold>{result.emissions_ges_par_m2.toFixed(1)}</Text> kgCO₂/m².an</Text>
        <Text>Cout annuel          : <Text bold>{result.cout_min.toFixed(0)}</Text> - <Text bold>{result.cout_max.toFixed(0)}</Text> EUR/an</Text>
      </Box>
    </Box>
  );
}
