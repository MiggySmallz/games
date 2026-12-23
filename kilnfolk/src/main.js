import body4 from '@fontsource/alegreya-sans/files/alegreya-sans-latin-400-normal.woff2';
import body7 from '@fontsource/alegreya-sans/files/alegreya-sans-latin-700-normal.woff2';
import showF from '@fontsource/caprasimo/files/caprasimo-latin-400-normal.woff2';
import { MAPS, SHARDS, TOWNS, solid } from './data/maps.js';
import { SCRIPTS, ENDINGS } from './data/story.js';
import { SPECIES, ORDER } from './data/species.js';
import { CARDS } from './data/cards.js';
import { look } from './data/people.js';
import { makeMon, gainXp } from './sim/mon.js';
import * as W from './sim/world.js';
import * as A from './art/world.js';
import { portrait, foot } from './art/creatures.js';
import * as ui from './ui.js';
import { Fight } from './fight.js';
import { wake, play, sfx, hush, vol } from './audio.js';

const { h, btn, layers } = ui, KEY = 'kilnfolk-save', CFG = 'kilnfolk-settings', wait = (ms) => new Promise((r) => setTimeout(r, ms));
const view = document.getElementById('view'), x = view.getContext('2d'), fade = document.getElementById('fade');
const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private window: play on without saving */ } };
const cfg = { music: .5, fx: .7, motion: !matchMedia('(prefers-reduced-motion:reduce)').matches, ...read(CFG) }; vol.music = cfg.music; vol.fx = cfg.fx;
let s = null, mode = 'title', scene = 0, fight = null, dpr = 1, T = 48, ground = null, groundKey = '', walk = null, route = [], goal = null, stride = 0, bubble = null, hud = null, titleEl = null, time = 0;
const keys = [], cam = { x: 0, y: 0 };

function size() { dpr = Math.min(2, devicePixelRatio || 1); view.width = innerWidth * dpr; view.height = innerHeight * dpr; T = Math.round(Math.max(38, Math.min(64, Math.min(innerWidth / 9.5, innerHeight / 10.5)))); groundKey = ''; fight?.place(); }
addEventListener('resize', size);
const save = () => { if (s) write(KEY, s); };

// ---- the title
function title() {
  save(); mode = 'title'; scene = 0; /* the menu that brought us here never finished */ hud?.remove(); hud = null; s = null; play('title'); const old = read(KEY);
  const begin = async () => { if (old && await ui.ask('Start again? Your saved game will be replaced.', ['Keep my game', 'Start again']) === 0) return; titleEl.remove(); s = W.newGame(); enter(); run(async () => { await ui.say('', ['Everything in the Basin is made of clay: the roofs, the roads, and the creatures in the long grass.', 'Last night, a little after two, something under the hills went crack.', 'It is now morning. More or less. The sun seems unsure.']); save(); }); };
  titleEl = h('div', { id: 'title' }, h('div', { class: 'panel plate' }, h('h1', {}, 'Kilnfolk'), h('p', {}, 'Four Weathers have cracked out of the floor of the world. Go and catch them, with a teapot.'), h('div', { class: 'opts' }, old && btn('Carry on', () => { titleEl.remove(); s = { ...W.newGame(), ...old }; enter(); }, { class: 'main' }), btn('New game', begin, { class: old ? '' : 'main' }))));
  ui.root.append(titleEl); titleEl.querySelector('button').focus();
}
function enter() { mode = 'world'; walk = null; route = []; snap(); makeHud(); play(MAPS[s.map].theme.music); }
function snap() { cam.x = s.x + .5; cam.y = s.y + .5; }
function makeHud() { hud?.remove(); hud = h('div', { id: 'hud' }, h('div', { id: 'place' }), h('div', { class: 'btns' }, btn('Menu', () => openMenu()))); ui.root.prepend(hud); drawHud(); }
function drawHud() { const p = hud?.querySelector('#place'); if (p) p.replaceChildren(MAPS[s.map].n, h('small', {}, `${s.coins} coins, ${s.items.tile + s.items.glazed} tiles, ${s.items.slip} slip`)); }
const saveCfg = () => write(CFG, cfg);
function openMenu(tab) { if (mode !== 'world' || scene || layers.length) return; route = []; run(() => ui.menu(s, cfg, tab, { save, saveCfg, title: () => { while (layers.length) { layers.pop().el.remove(); } title(); } })); }

// ---- scenes: while one runs, the player can't walk
async function run(fn) { if (scene) return; scene++; keys.length = 0; route = []; try { await fn(); } catch (e) { console.error(e); } finally { scene = Math.max(0, scene - 1); if (s) drawHud(); } }
async function dip(fn) { fade.style.opacity = 1; await wait(230); await fn(); await wait(60); fade.style.opacity = 0; }
async function battle(opts) {
  mode = 'fight'; hud.style.display = 'none'; play(opts.kind === 'master' || opts.kind === 'legend' ? 'boss' : 'battle'); sfx('wild');
  await dip(() => { fight = new Fight({ s, theme: MAPS[s.map].theme, cfg, ...opts }); }); const how = await fight.done, b = fight.b;
  await dip(() => { fight = null; mode = 'world'; hud.style.display = ''; }); play(MAPS[s.map].theme.music);
  if (how === 'won' || how === 'caught') await reward(b, opts.coins || 0); return { how, b };
}
async function reward(b, coins) {
  const xp = b.xp(), top = Math.max(...s.team.map((m) => m.lv)), ev = []; s.coins += coins; for (const m of s.team) ev.push(...gainXp(m, Math.round(xp * (m.lv < top - 2 ? 1.5 : 1))));
  const lines = [`Everyone gains ${xp} experience.${coins ? ` You receive ${coins} coins.` : ''}`], up = new Map(); for (const e of ev) if (e.k === 'level') up.set(e.mon, e.lv);
  for (const [m, lv] of up) lines.push(`${SPECIES[m.sp].n} reached level ${lv}.`); for (const e of ev) if (e.k === 'learn') lines.push(`${SPECIES[e.mon.sp].n} learned ${CARDS[e.card].n}.${e.equipped ? '' : ' You can add it from the menu, under Cards.'}`);
  if (up.size) sfx('level'); await ui.say('', lines); for (const e of ev) if (e.k === 'evolve') await refire(e.from, e.to); save();
}
async function refire(from, to) { s.seen[to] = s.caught[to] = 1; sfx('mark'); await ui.sheet(`${SPECIES[from].n} has been refired!`, () => h('div', { class: 'body', style: 'text-align:center' }, h('div', { style: 'display:flex;justify-content:center;align-items:end;gap:4vw' }, Object.assign(ui.pic(from, 300), { style: 'width:22vw;max-width:130px;opacity:.55' }), Object.assign(ui.pic(to, 480), { style: 'width:46vw;max-width:270px' })), h('p', { style: 'font-size:21px;margin-top:8px' }, `It came out of the fire as ${SPECIES[to].n}.`), h('p', {}, SPECIES[to].note)), { close: 'Lovely' }); }
async function lost() { const c = W.blackout(s); await dip(() => { snap(); groundKey = ''; play(MAPS[s.map].theme.music); }); await ui.say('', [`You carry everyone back to the kiln, and drop ${c} coins on the way.`, 'By morning they are mended, and slightly smug about it.']); save(); }

const g = {
  get s() { return s; }, shardTotal: SHARDS, sfx, save, say: (who, ...l) => ui.say(who, l), note: (...l) => ui.say('', l), ask: (q, o) => ui.ask(q, o), pick: (q, sp, n) => ui.ask(q, n, sp),
  set: (k, v = 1) => { s.flags[k] = v; if (k === 'ending') W.returnLegends(s); }, give: (i, n) => { s.items[i] += n; drawHud(); },
  async join(sp, lv) { const m = makeMon(sp, lv), to = W.addMon(s, m); sfx('caught'); await ui.say('', [`${SPECIES[sp].n} joined you${to === 'box' ? ', and is waiting at the kiln' : ''}.`]); },
  async duel(d) { const { how } = await battle({ foes: d.team.map(([a, l]) => makeMon(a, l)), kind: d.master ? 'master' : 'duel', name: d.name, coins: d.coins }); if (how !== 'won') { await lost(); return false; } return true; },
  async legend(sp, lv) { const { how, b } = await battle({ foes: [makeMon(sp, lv)], kind: 'legend' }); if (how === 'lost') { await lost(); return how; } if (how === 'caught') await kept(b.foe.mon); return how; },
  async ending(e) { await dip(() => {}); play('title'); await ui.sheet(e === 'free' ? 'Left open' : 'Mended, together', () => h('div', { class: 'body' }, ENDINGS[e].map((p) => h('p', { style: 'font-size:21px;margin:0 0 14px;max-width:32em' }, p)), h('p', {}, `The end. You kept ${Object.keys(s.caught).length} of ${ORDER.length} kilnfolk and found ${s.shards.length} of ${SHARDS} shards.`), h('p', {}, 'You can keep walking. Any Weather that got away from you has been seen near its old spot.')), { close: 'Keep walking' }); play(MAPS[s.map].theme.music); },
};
async function kept(m) { const isNew = !s.caught[m.sp], to = W.addMon(s, m); await ui.say('', [`${SPECIES[m.sp].n} is yours${to === 'box' ? '. Your four places are full, so it is waiting at the kiln' : ''}.`, ...(isNew ? [SPECIES[m.sp].note] : [])]); save(); }
async function talk(n) {
  const opp = { up: 'down', down: 'up', left: 'right', right: 'left' }; if (n.look) n.face = opp[s.dir]; if (n.script) return SCRIPTS[n.script](g);
  if (n.team && !s.flags['beat_' + n.id]) { await ui.say(n.name, n.before); if (await g.duel({ name: n.name, team: n.team, coins: n.coins })) { s.flags['beat_' + n.id] = 1; await ui.say(n.name, n.after); save(); } return; } return ui.say(n.name, n.lines || n.after);
}
async function useHouse(o) {
  if (o.kind === 'kiln') { if (!s.team.length) return ui.say('', ['It is warm, and there is nobody in it. See Aunt Maud first.']); s.rest = [s.map, o.door[0], o.door[1] + 1]; W.healAll(s); if (s.flags.ending) W.returnLegends(s); sfx('heal'); save(); let to = null; await ui.kiln(s, (t) => { to = t; }); if (to) await go(to); return save(); }
  if (o.kind === 'shop') { sfx('door'); await ui.shop(s); return save(); } if (o.kind === 'home') return ui.say('', ['The shop is shut. The sign says GONE LOOKING FOR THE SUN, BACK SOON.']); if (o.kind === 'hall') return ui.say('', ['The hall door is hot to the touch. The Kilnmaster is outside, where the light is better.']); return ui.say('', ['Somebody is in, and pretending not to be.']);
}
async function go(town) { const k = MAPS[town].houses.find((q) => q.kind === 'kiln'); sfx('door'); await dip(() => { W.travel(s, town, k.door[0], k.door[1] + 1); s.dir = 'down'; enter(); }); }
function interact() {
  if (mode !== 'world' || scene || walk) return; const [X, Y] = W.facing(s), n = W.npcAt(s, X, Y); if (n) return run(() => talk(n));
  const o = MAPS[s.map].houses.find((q) => q.door[0] === X && q.door[1] === Y); if (o) return run(() => useHouse(o)); if (MAPS[s.map].g[Y]?.[X] === '~') return run(() => ui.say('', ['Clear water over blue tiles. Something down there winks.']));
}

// ---- walking
function tryStep(d) {
  const from = [s.x, s.y], r = W.step(s, d); if (r.blocked) { route = []; run(() => ui.say('', [r.blocked])); return false; } if (!r.moved) { route = []; return false; }
  walk = { from, t: 0, exit: r.exit }; stride = (stride + 1) % 2; return true;
}
async function landed(exit) {
  if (exit) { route = []; goal = null; return run(async () => { sfx('door'); await dip(() => { W.travel(s, exit.to, exit.tx, exit.ty); if (TOWNS.includes(s.map)) s.towns[s.map] = 1; enter(); }); save(); }); }
  const e = W.arrive(s);
  if (e.shard) return run(async () => { sfx('shard'); drawHud(); await ui.say('', [`A bit of painted tile with a gold edge. That makes ${s.shards.length} of ${SHARDS}.`, ...(s.shards.length === 1 ? ['Aunt Maud wanted these.'] : s.shards.length === SHARDS ? ['That is all of them. Aunt Maud will want to see this.'] : [])]); save(); });
  if (e.spotted) return run(async () => { bubble = { n: e.spotted, t: .8 }; sfx('spot'); await wait(650); const opp = { up: 'down', down: 'up', left: 'right', right: 'left' }; s.dir = opp[e.spotted.dir]; await talk(e.spotted); });
  if (e.wild) return run(async () => { const { how, b } = await battle({ foes: [e.wild], kind: 'wild', coins: 6 + e.wild.lv * 2 }); if (how === 'lost') await lost(); else if (how === 'caught') await kept(b.foe.mon); else save(); });
}
function pathTo(tx, ty) { // shortest walk to a square, or to just beside something solid
  const near = !W.walkable(s, tx, ty), K = (a, b) => b * 100 + a, from = new Map([[K(s.x, s.y), null]]), q = [[s.x, s.y]];
  while (q.length) { const [a, b] = q.shift(), hit = near ? Math.abs(a - tx) + Math.abs(b - ty) === 1 : a === tx && b === ty; if (hit) { const out = []; let k = K(a, b); while (from.get(k)) { const [p, d] = from.get(k); out.unshift(d); k = p; } const face = near ? Object.keys(W.DIRS).find((d) => W.DIRS[d][0] === tx - a && W.DIRS[d][1] === ty - b) : null; return { out, face }; } if (W.exitAt(s, a, b) && (a !== s.x || b !== s.y)) continue; for (const [d, [dx, dy]] of Object.entries(W.DIRS)) { const X = a + dx, Y = b + dy; if (!from.has(K(X, Y)) && W.walkable(s, X, Y)) { from.set(K(X, Y), [K(a, b), d]); q.push([X, Y]); } } } return null;
}
view.addEventListener('pointerdown', (e) => {
  wake(); if (mode !== 'world' || scene) return; const X = Math.floor((e.clientX - innerWidth / 2) / T + cam.x), Y = Math.floor((e.clientY - innerHeight / 2) / T + cam.y); const n = W.npcAt(s, X, Y) || W.npcAt(s, X, Y + 1); let t = n && MAPS[s.map].g[Y]?.[X] !== ',' || W.npcAt(s, X, Y) ? [Math.max(n.x, Math.min(n.x + n.w - 1, X)), Math.max(n.y, Math.min(n.y + n.h - 1, Y))] : [X, Y];
  const o = MAPS[s.map].houses.find((q) => X >= q.x && X < q.x + q.w && Y >= q.y - 1 && Y < q.y + q.h); if (o) t = o.door; const p = pathTo(...t); if (p) { route = p.out; goal = p.face; if (!route.length && !walk) arriveAtGoal(); }
});
function arriveAtGoal() { if (goal) { s.dir = goal; goal = null; interact(); } }

// ---- keys
const DIRKEY = { w: 'up', arrowup: 'up', s: 'down', arrowdown: 'down', a: 'left', arrowleft: 'left', d: 'right', arrowright: 'right' };
function moveFocus(d) { // arrow keys move between buttons, by where they are on screen
  const box = layers.at(-1)?.el || (mode === 'fight' ? fight?.el : titleEl); if (!box) return; const all = [...box.querySelectorAll('button:not(:disabled),input')], cur = document.activeElement; if (!all.includes(cur)) { all[0]?.focus(); return; } const c = cur.getBoundingClientRect(), [dx, dy] = W.DIRS[d]; let best = null, bv = 1e9;
  for (const e of all) { if (e === cur) continue; const r = e.getBoundingClientRect(), X = r.x + r.width / 2 - c.x - c.width / 2, Y = r.y + r.height / 2 - c.y - c.height / 2, f = X * dx + Y * dy; if (f < 4) continue; const v = f + Math.abs(X * dy + Y * dx) * 2.4; if (v < bv) { bv = v; best = e; } } best?.focus();
}
addEventListener('keydown', (e) => {
  wake(); const k = e.key.toLowerCase(), d = DIRKEY[k]; if (e.ctrlKey || e.metaKey || e.altKey) return; const top = layers.at(-1), ok = k === 'e' || k === ' ' || k === 'enter', onBtn = document.activeElement?.tagName === 'BUTTON', onInput = document.activeElement?.tagName === 'INPUT';
  if (d && (top || mode !== 'world')) { if (onInput && (d === 'left' || d === 'right')) return; e.preventDefault(); moveFocus(d); return; }
  if (top) { if (top.onKey && (ok || k === 'escape')) { if (e.repeat) { e.preventDefault(); return; } if (ok && onBtn && !(top.el.id === 'say')) return; if (top.onKey(k === 'escape' ? 'back' : 'ok')) e.preventDefault(); } else if (k === 'e' && onBtn && !e.repeat) document.activeElement.click(); return; }
  if (mode === 'fight') { fight?.key(k, e); return; } if (mode !== 'world') return;
  if (d) { e.preventDefault(); if (!keys.includes(d)) keys.push(d); route = []; goal = null; } else if (ok && !e.repeat) { e.preventDefault(); interact(); } else if ((k === 'm' || k === 'escape') && !e.repeat) { e.preventDefault(); openMenu(); }
});
addEventListener('keyup', (e) => { const d = DIRKEY[e.key.toLowerCase()], i = keys.indexOf(d); if (i >= 0) keys.splice(i, 1); });
addEventListener('pointerdown', wake); addEventListener('blur', () => { keys.length = 0; }); document.addEventListener('visibilitychange', () => { keys.length = 0; hush(document.hidden); if (document.hidden && mode === 'world' && !scene) save(); });

// ---- drawing
const drops = Array.from({ length: 150 }, () => ({ x: Math.random(), y: Math.random(), v: .6 + Math.random() * .8 }));
function weather(w, wd, ht, dt) {
  if (!w) return; if (w === 'heat') { x.fillStyle = `rgba(255,170,40,${.13 + Math.sin(time * 1.4) * .03})`; x.fillRect(0, 0, wd, ht); return; } if (w === 'rain') { x.fillStyle = 'rgba(30,50,95,.2)'; x.fillRect(0, 0, wd, ht); } if (!cfg.motion) return;
  x.strokeStyle = w === 'rain' ? 'rgba(220,235,255,.5)' : 'rgba(255,255,255,.55)'; x.fillStyle = 'rgba(255,255,255,.8)'; x.lineWidth = 1.6; x.beginPath();
  for (const d of drops) { if (w === 'rain') { d.y += d.v * dt * 1.5; d.x -= d.v * dt * .25; const X = d.x * wd, Y = d.y * ht; x.moveTo(X, Y); x.lineTo(X - 5, Y + 20 * d.v); } else if (w === 'wind') { if (d.v > .95) continue; d.x -= d.v * dt * 1.3; const X = d.x * wd, Y = d.y * ht; x.moveTo(X, Y); x.quadraticCurveTo(X + 30, Y - 6, X + 74 * d.v, Y); } else { d.y += d.v * dt * .09; d.x += Math.sin(time + d.v * 20) * dt * .02; const X = d.x * wd, Y = d.y * ht; x.moveTo(X + 3, Y); x.arc(X, Y, 1.4 + d.v * 1.5, 0, 7); } if (d.y > 1) d.y -= 1.05; if (d.x < -.1) d.x += 1.2; if (d.x > 1.1) d.x -= 1.2; } if (w === 'snow') x.fill(); else x.stroke();
}
function drawWorld(dt) {
  const m = MAPS[s.map], wd = innerWidth, ht = innerHeight, k = T / 48, sc = k * dpr; if (groundKey !== m.id + sc) { ground = A.paintGround(m, sc); groundKey = m.id + sc; }
  if (walk) { walk.t += dt / .17; if (walk.t >= 1) { const e = walk.exit; walk = null; landed(e); if (s && !scene && !walk) { if (!route.length && goal) arriveAtGoal(); } } }
  if (!walk && !scene && !layers.length) { const d = keys.at(-1) || route.shift(); if (d) tryStep(d); }
  const t = walk ? Math.min(1, walk.t) : 1, px = walk ? walk.from[0] + (s.x - walk.from[0]) * t : s.x, py = walk ? walk.from[1] + (s.y - walk.from[1]) * t : s.y; // Follow the player exactly, but stop at the edges of the map.
  const lim = (v, n, span) => n <= span ? n / 2 : Math.max(span / 2, Math.min(n - span / 2, v)); cam.x = lim(px + .5, m.w, wd / T); cam.y = lim(py + .5, m.h, ht / T); const ox = Math.round((wd / 2 - cam.x * T) * dpr) / dpr, oy = Math.round((ht / 2 - cam.y * T) * dpr) / dpr;
  x.fillStyle = m.theme.dark ? '#1c1f42' : '#182e6b'; x.fillRect(0, 0, wd, ht); x.drawImage(ground, ox, oy, m.w * T, m.h * T);
  const put = (c, X, Y) => x.drawImage(c, ox + X * T, oy + Y * T, c.w * k, c.h * k), list = [], x0 = Math.floor(-ox / T) - 1, x1 = x0 + wd / T + 3, y0 = Math.floor(-oy / T) - 1, y1 = y0 + ht / T + 4;
  for (let j = Math.max(0, y0); j < Math.min(m.h, y1); j++) for (let i = Math.max(0, x0); i < Math.min(m.w, x1); i++) { const c = m.g[j][i], v = (i * 7 + j * 13) % 3 === 0; if (c === 'T') list.push([j + 1, () => put(A.tree(m.theme, v, sc), i - .125, j - .72)]); else if (c === 'R') list.push([j + .9, () => put(A.rock(m.theme, v, sc), i - .12, j - .1)]); else if (c === 'w') list.push([j + 1.01, () => put(A.tuft(m.theme, sc), i, j + .2)]); }
  for (const o of m.houses) list.push([o.y + o.h, () => put(A.house(o, sc, 'Caprasimo'), o.x - 8 / 48, o.y - 52 / 48)]); for (const o of m.shards) if (!s.shards.includes(o.id)) list.push([o.y + .8, () => { put(A.shard(sc), o.x + .08, o.y + .05); const q = (time * .8) % 1; x.fillStyle = `rgba(255,236,150,${1 - q})`; x.beginPath(); const X = ox + (o.x + .62) * T, Y = oy + (o.y + .2) * T, r = T * .16 * (.4 + q); x.moveTo(X, Y - r); x.quadraticCurveTo(X, Y, X + r, Y); x.quadraticCurveTo(X, Y, X, Y + r); x.quadraticCurveTo(X, Y, X - r, Y); x.quadraticCurveTo(X, Y, X, Y - r); x.fill(); }]);
  for (const n of W.npcsOn(s)) list.push([n.y + n.h - .05, () => { if (n.beast) { const z = T * 2.7, b = cfg.motion ? Math.sin(time * 2) * .02 : 0; x.fillStyle = 'rgba(20,18,50,.25)'; x.beginPath(); x.ellipse(ox + (n.x + n.w / 2) * T, oy + (n.y + n.h) * T - 4, z * .36, z * .07, 0, 0, 7); x.fill(); x.drawImage(portrait(n.beast, 320), ox + (n.x + n.w / 2) * T - z / 2, oy + (n.y + n.h) * T - 4 - z * (1 + b) * foot(n.beast), z, z * (1 + b)); } else { put(A.person(x, n.look, scene && n.face || n.dir, -1, sc), n.x, n.y - .42); if (n.team && !s.flags['beat_' + n.id] || /^(master|pim\d|lorne)/.test(n.script || '') && !s.flags[n.script.replace('master', 'mark')] && !(n.id === 'lorne' && s.flags.ending)) { const Y = oy + (n.y - .56 + Math.sin(time * 3) * .04) * T, X = ox + (n.x + .5) * T; x.fillStyle = '#c9673d'; x.strokeStyle = '#f0f2ec'; x.lineWidth = 2; x.save(); x.translate(X, Y); x.rotate(.785); x.fillRect(-5, -5, 10, 10); x.strokeRect(-5, -5, 10, 10); x.restore(); } } }]);
  list.push([py + .95, () => put(A.person(x, look.you, s.dir, walk ? (walk.t * .5 + stride * .5) % 1 : -1, sc), px, py - .42)]); list.sort((a, b) => a[0] - b[0]); for (const l of list) l[1]();
  if (goal === null && route.length || goal) { let X = s.x, Y = s.y; for (const d of route) { X += W.DIRS[d][0]; Y += W.DIRS[d][1]; } if (route.length) { x.strokeStyle = '#ffffffcc'; x.lineWidth = 3; x.beginPath(); x.roundRect(ox + (X + .2) * T, oy + (Y + .2) * T, T * .6, T * .6, 5); x.stroke(); } }
  if (m.theme.dark) { const X = ox + (px + .5) * T, Y = oy + (py + .3) * T, gr = x.createRadialGradient(X, Y, T * 2.4, X, Y, T * 9); gr.addColorStop(0, 'rgba(18,20,50,0)'); gr.addColorStop(1, 'rgba(18,20,50,.72)'); x.fillStyle = gr; x.fillRect(0, 0, wd, ht); }
  let w = m.theme.weather; if (w && W.calmWeather(s)) w = null; weather(w, wd, ht, dt);
  if (bubble) { bubble.t -= dt; const X = ox + (bubble.n.x + .5) * T, Y = oy + (bubble.n.y - .75) * T; x.fillStyle = '#f0f2ec'; x.strokeStyle = '#24479b'; x.lineWidth = 3; x.beginPath(); x.roundRect(X - 16, Y - 32, 32, 34, 7); x.fill(); x.stroke(); x.fillStyle = '#c9452f'; x.font = '26px Caprasimo'; x.textAlign = 'center'; x.fillText('!', X, Y - 5); if (bubble.t <= 0) bubble = null; }
}
function drawTitle() { // a wall of tiles, one for each creature
  const wd = innerWidth, ht = innerHeight, z = Math.max(104, Math.min(170, wd / 8)), off = cfg.motion ? (time * 9) % (z * 8) : 0; x.fillStyle = '#182e6b'; x.fillRect(0, 0, wd, ht);
  for (let j = 0; j * z < ht + z; j++) for (let i = 0; i * z < wd + z * 9; i++) { const X = i * z - off, Y = j * z; if (X > wd || X < -z) continue; const n = ((i % 8) + j * 8) % 32, bl = (i + j) % 2; x.fillStyle = bl ? '#e9ece6' : '#a9c6dc'; x.beginPath(); x.roundRect(X + 2, Y + 2, z - 4, z - 4, 5); x.fill(); x.strokeStyle = '#24479b'; x.lineWidth = 2.5; x.beginPath(); x.roundRect(X + 8, Y + 8, z - 16, z - 16, 3); x.stroke(); x.fillStyle = '#24479b'; for (const [a, b] of [[8, 8], [z - 8, 8], [8, z - 8], [z - 8, z - 8]]) { x.beginPath(); x.arc(X + a, Y + b, 6, 0, 7); x.fill(); } x.drawImage(portrait(ORDER[n], 320), X + z * .14, Y + z * .14, z * .72, z * .72); }
}
let last = 0;
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; time += dt; x.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (mode === 'title') drawTitle(); else if (mode === 'fight' && fight) fight.render(x, innerWidth, innerHeight, dt, time); else if (s) { s.time += dt; drawWorld(dt); }
}
async function boot() {
  await Promise.all([['Alegreya Sans', body4, '400'], ['Alegreya Sans', body7, '700'], ['Caprasimo', showF, '400']].map(async ([n, d, weight]) => { const f = new FontFace(n, `url(${d})`, { weight }); document.fonts.add(await f.load()); })).catch(() => {});
  size(); title(); requestAnimationFrame(frame);
  if (location.hostname === 'localhost') window.kiln = { get s() { return s; }, get fight() { return fight; }, get scene() { return scene; }, MAPS, W, makeMon, run, g, enter, interact, pathTo, solid, set route(r) { route = r; } }; // for testing by hand
}
boot();
