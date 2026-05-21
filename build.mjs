// build.mjs — called via `npm run build`
import { build } from 'esbuild';
import { readFileSync, chmodSync } from 'fs';

const { version } = JSON.parse(readFileSync('./package.json', 'utf-8'));

await build({
  entryPoints: ['src/cli.ts'],
  bundle: true,
  platform: 'node',
  target: 'node18',
  outfile: 'dist/cli.cjs',
  format: 'cjs',
  define: {
    __CLI_VERSION__: JSON.stringify(version),
  },
});

// Make executable on Unix (no-op on Windows, but harmless)
try { chmodSync('dist/cli.cjs', 0o755); } catch { /* Windows */ }

console.log(`Built dist/cli.cjs  (v${version})`);
