import * as esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';

const watch = process.argv.includes('--watch');
const distDir = path.resolve('dist');
fs.mkdirSync(distDir, { recursive: true });

for (const file of ['index.html']) {
  const s = path.resolve('src', file);
  if (fs.existsSync(s)) fs.copyFileSync(s, path.join(distDir, file));
}

const contexts = await Promise.all([
  esbuild.context({
    entryPoints: ['src/app.bundle.readable.js'],
    bundle: false,
    minify: true,
    outfile: 'dist/app.js',
  }),
  esbuild.context({
    entryPoints: ['src/mobile-bridge.js'],
    bundle: false,
    minify: true,
    outfile: 'dist/mobile-bridge.js',
  }),
  esbuild.context({
    entryPoints: ['src/app.css'],
    bundle: false,
    minify: true,
    outfile: 'dist/app.css',
  }),
  esbuild.context({
    entryPoints: ['src/mobile.css'],
    bundle: false,
    minify: true,
    outfile: 'dist/mobile.css',
  }),
]);

if (watch) {
  await Promise.all(contexts.map((c) => c.watch()));
  console.log('Watching src/ for mobile...');
} else {
  await Promise.all(contexts.map((c) => c.rebuild()));
  await Promise.all(contexts.map((c) => c.dispose()));
  console.log('Built dist/app.js, dist/mobile-bridge.js, dist/app.css, dist/mobile.css');
}
