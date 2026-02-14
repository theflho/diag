/**
 * Hook personnalisé : surveillance d'un fichier JSON avec chokidar.
 * Debounce de 200ms pour éviter les lectures multiples.
 */

import { useState, useEffect, useRef } from 'react';
import chokidar from 'chokidar';
import fs from 'node:fs';

export interface FileWatcherState {
  data: unknown | null;
  error: string | null;
  status: 'idle' | 'loading' | 'ready' | 'error';
}

export function useFileWatcher(filePath: string): FileWatcherState {
  const [state, setState] = useState<FileWatcherState>({
    data: null,
    error: null,
    status: 'idle',
  });
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    function readAndParse() {
      setState((prev) => ({ ...prev, status: 'loading' }));
      try {
        const content = fs.readFileSync(filePath, 'utf-8');
        const parsed = JSON.parse(content);
        setState({ data: parsed, error: null, status: 'ready' });
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        setState((prev) => ({ ...prev, error: msg, status: 'error' }));
      }
    }

    function debouncedRead() {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(readAndParse, 200);
    }

    // Lecture initiale
    readAndParse();

    // Surveillance
    const watcher = chokidar.watch(filePath, {
      persistent: true,
      ignoreInitial: true,
    });

    watcher.on('change', debouncedRead);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      watcher.close();
    };
  }, [filePath]);

  return state;
}
