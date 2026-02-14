import React from 'react';
import { Box, Text } from 'ink';

interface HeaderProps {
  status: 'idle' | 'loading' | 'ready' | 'error';
  filePath: string;
}

export function Header({ status, filePath }: HeaderProps) {
  const statusLabel =
    status === 'ready' ? '● En ecoute...' :
    status === 'loading' ? '○ Chargement...' :
    status === 'error' ? '✖ Erreur' :
    '○ En attente...';

  const statusColor =
    status === 'ready' ? 'green' :
    status === 'loading' ? 'yellow' :
    status === 'error' ? 'red' :
    'gray';

  return (
    <Box flexDirection="column" marginBottom={1}>
      <Box>
        <Text bold color="cyan">{'  Moteur 3CL-DPE 2021  '}</Text>
      </Box>
      <Box>
        <Text color={statusColor}>{statusLabel}</Text>
        <Text color="gray">{' '}{filePath}</Text>
      </Box>
    </Box>
  );
}
