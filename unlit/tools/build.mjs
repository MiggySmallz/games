// Bundles everything (code + models) into one HTML file you can double-click.
import * as esbuild from 'esbuild';
import fs from 'node:fs';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));
export async function build() {
  const r = await esbuild.build({ entryPoints: [root + 'src/main.js'], bundle: true, minify: true, format: 'esm', target: 'es2022', loader: { '.glb': 'binary' }, write: false, legalComments: 'none' });
  const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script'), html = fs.readFileSync(root + 'src/index.html', 'utf8').replace('/*BUNDLE*/', () => js);
  fs.mkdirSync(root + 'dist', { recursive: true }); fs.writeFileSync(root + 'dist/index.html', html); return html;
}
const html = await build(); console.log(`dist/index.html ${(html.length / 1e6).toFixed(1)} MB`);
if (process.argv.includes('--serve')) {
  const port = +(process.env.PORT || 5178);
  http.createServer(async (q, s) => { if (q.url.split('?')[0] !== '/') { s.writeHead(404).end(); return; } try { s.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }).end(await build()); } catch (e) { s.writeHead(500).end(String(e)); } }).listen(port, '127.0.0.1', () => console.log('http://localhost:' + port));
}
