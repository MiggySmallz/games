// Builds the play site into _site/: every folder with a package.json "build" script that
// makes a dist/ becomes <site>/<folder>/, and the front page lists them all.
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url)), out = path.join(root, '_site');
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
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
  games.push({ slug: d.name, name: pkg.displayName || pkg.name, text: pkg.description });
}
if (!games.length) throw new Error('No games were built');

fs.writeFileSync(path.join(out, 'index.html'), `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Games</title>
<style>
body{margin:0;min-height:100vh;background:#26323c;color:#eef0ee;font:19px/1.5 "Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif}
main{max-width:36em;margin:0 auto;padding:14vh 28px 10vh}
h1{font-size:clamp(40px,7vw,60px);font-weight:400;line-height:1.1;margin:0 0 1.1em}
ul{list-style:none;margin:0;padding:0}
li+li{margin-top:2.2em}
a{color:#ffc077;font-size:1.5em;text-underline-offset:.2em;text-decoration-thickness:1px}
a:hover,a:focus-visible{color:#fff}
p{margin:.35em 0 0;color:#cdd5d8}
</style>
</head>
<body>
<main>
<h1>Games</h1>
<ul>
${games.map((g) => `<li><a href="${encodeURIComponent(g.slug)}/">${esc(g.name)}</a><p>${esc(g.text)}</p></li>`).join('\n')}
</ul>
</main>
</body>
</html>
`);
console.log(`_site: ${games.map((g) => g.slug).join(', ')}`);
