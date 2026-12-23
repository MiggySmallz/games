// Bundles the whole game into one HTML file you can double-click.
import * as esbuild from 'esbuild';
import fs from 'node:fs';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));
export async function build() {
  const r = await esbuild.build({ entryPoints: [root + 'src/main.js'], bundle: true, minify: true, format: 'esm', target: 'es2022', loader: { '.woff2': 'dataurl' }, write: false, legalComments: 'eof' });
  const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script'), html = fs.readFileSync(root + 'src/index.html', 'utf8').replace('/*BUNDLE*/', () => js);
  fs.mkdirSync(root + 'dist', { recursive: true }); fs.writeFileSync(root + 'dist/index.html', html); return html;
}
// Every creature on one page, for checking the drawings: http://localhost:5181/sheet
async function sheet() {
  const r = await esbuild.build({ stdin: { contents: "import {portrait} from './src/art/creatures.js';import {SPECIES,ORDER} from './src/data/species.js';for(const s of ORDER){const d=document.createElement('div');d.append(portrait(s,320),SPECIES[s].n);document.body.append(d)}", resolveDir: root }, bundle: true, write: false, format: 'esm' });
  return `<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#9cc4a8;display:grid;grid-template-columns:repeat(8,1fr);font:13px sans-serif;text-align:center}canvas{width:100%;display:block}</style><script type="module">${r.outputFiles[0].text}</script>`;
}
const html = await build(); console.log(`dist/index.html ${(html.length / 1e3).toFixed(0)} KB`);
if (process.argv.includes('--serve')) {
  const port = +(process.env.PORT || 5181);
  http.createServer(async (q, s) => { const u = q.url.split('?')[0]; if (u === '/sheet') { s.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }).end(await sheet()); return; } if (u !== '/') { s.writeHead(404).end(); return; } try { s.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }).end(await build()); } catch (e) { s.writeHead(500).end(String(e)); } }).listen(port, '127.0.0.1', () => console.log('http://localhost:' + port));
}
