const esbuild = require('esbuild');
const path = require('path');

// Plugin to stub react-devtools-core (optional dep of ink, not needed)
const stubDevtools = {
  name: 'stub-react-devtools',
  setup(build) {
    build.onResolve({ filter: /^react-devtools-core$/ }, () => ({
      path: 'react-devtools-core',
      namespace: 'stub',
    }));
    build.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({
      contents: 'export default undefined;',
      loader: 'js',
    }));
  },
};

esbuild
  .build({
    entryPoints: ['src/index.tsx'],
    bundle: true,
    outfile: 'dist/bundle.mjs',
    format: 'esm',
    platform: 'node',
    target: 'node20',
    external: ['fsevents'],
    plugins: [stubDevtools],
    sourcemap: false,
    minify: false,
    banner: {
      js: `
import { createRequire } from 'node:module';
import { fileURLToPath as __fileURLToPath } from 'node:url';
import { dirname as __dirname_fn } from 'node:path';
const require = createRequire(import.meta.url);
const __filename = __fileURLToPath(import.meta.url);
const __dirname = __dirname_fn(__filename);
`.trim(),
    },
  })
  .then(() => {
    console.log('Build successful: dist/bundle.mjs');
  })
  .catch((err) => {
    console.error('Build failed:', err);
    process.exit(1);
  });
