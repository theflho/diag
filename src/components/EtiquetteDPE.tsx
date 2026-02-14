import React from 'react';
import { Box, Text } from 'ink';
import type { EtiquetteDPE as EtiquetteType } from '../types/enums.js';

const COLORS: Record<string, string> = {
  A: '#009B4E',
  B: '#50B848',
  C: '#B5CC18',
  D: '#F9E814',
  E: '#F5A623',
  F: '#E8461E',
  G: '#D0021B',
};

interface EtiquetteDPEProps {
  label: string;
  etiquette: EtiquetteType;
  valeur: string;
}

export function EtiquetteDPE({ label, etiquette, valeur }: EtiquetteDPEProps) {
  const color = COLORS[etiquette] ?? 'white';

  return (
    <Box>
      <Text>{label}: </Text>
      <Text bold color={color}>
        {'  '}{etiquette}{'  '}
      </Text>
      <Text color="gray"> ({valeur})</Text>
    </Box>
  );
}
