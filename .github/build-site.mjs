// Builds the play site into _site/: every folder with a package.json "build" script that
// makes a dist/ becomes <site>/<folder>/, and the front page lists them all.
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { frontPage } from './front-page.mjs';

const root = fileURLToPath(new URL('..', import.meta.url)), out = path.join(root, '_site');
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out);

const games = [];
for (const d of fs.readdirSync(root, { withFileTypes: true })) {
  const dir = path.join(root, d.name), file = path.join(dir, 'package.json');
  if (!d.isDirectory() || /^[._]/.test(d.name) || !fs.existsSync(file)) continue;
  const pkg = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (!pkg.scripts?.build) continue;
  for (const cmd of ['npm ci', 'npm run build']) execSync(cmd, { cwd: dir, stdio: 'inherit' });
  if (!fs.existsSync(path.join(dir, 'dist/index.html'))) throw new Error(`${d.name}: the build made no dist/index.html`);
  fs.cpSync(path.join(dir, 'dist'), path.join(out, d.name), { recursive: true });
  const cover = fs.existsSync(path.join(dir, 'cover.webp')); if (cover) fs.copyFileSync(path.join(dir, 'cover.webp'), path.join(out, d.name, 'cover.webp'));
  games.push({ slug: d.name, name: pkg.displayName || pkg.name, text: pkg.description, color: pkg.color, cover });
}
if (!games.length) throw new Error('No games were built');

fs.writeFileSync(path.join(out, 'index.html'), frontPage(games));
console.log(`_site: ${games.map((g) => g.slug).join(', ')}`);
