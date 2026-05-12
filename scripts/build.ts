import { mkdir, cp, rm, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';

await rm('dist', { recursive: true, force: true });
await mkdir('dist', { recursive: true });

const result = await Bun.build({
  entrypoints: ['src/main.ts', 'src/vectorization/worker.ts'],
  outdir: 'dist',
  target: 'browser',
  format: 'esm',
  sourcemap: 'external',
  minify: false,
  splitting: false,
});

if (!result.success) {
  for (const log of result.logs) console.error(log);
  process.exit(1);
}

let html = await readFile('index.html', 'utf8');
html = html.replace('/src/main.ts', '/main.js');
if (!html.includes('/main.css')) {
  html = html.replace('</head>', '    <link rel="stylesheet" href="/main.css" />\n  </head>');
}
await writeFile('dist/index.html', html);
if (existsSync('public')) await cp('public', 'dist', { recursive: true });
console.log('Built static site into dist/');
