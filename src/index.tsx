#!/usr/bin/env node

import React from 'react';
import { render } from 'ink';
import { App } from './components/App.js';
import path from 'node:path';

const filePath = process.argv[2] ?? path.resolve(process.cwd(), 'donnees_test_3cl.json');

render(<App filePath={filePath} />);
