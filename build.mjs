import { build } from 'esbuild';
import { cpSync, rmSync, copyFileSync } from 'node:fs';
rmSync('dist', { recursive: true, force: true });
cpSync('public', 'dist', { recursive: true });
copyFileSync('src/index.html', 'dist/index.html');
copyFileSync('src/style.css', 'dist/style.css');
await build({ entryPoints: ['src/main.js'], bundle: true, format: 'esm', splitting: true, outdir: 'dist', minify: true, target: 'es2022', logLevel: 'info', legalComments: 'linked' });
