import * as game from './game.js';
import { createView } from './view/view.js';
import { createUI } from './ui/ui.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { ITEMS } from './data/items.js';

const SAVE = 'low-tide-save', PREFS = 'low-tide-settings';
const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const write = (k, v) => { try { localStorage.setItem(k, v); return true; } catch { return false; } };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const settings = { music: 0.6, sound: 0.8, shake: calm ? 0 : 1, flash: !calm, textSize: 1, ...read(PREFS) };

const canvas = document.getElementById('game'), view = createView(canvas), audio = createAudio(settings);
view.settings.shake = settings.shake; view.settings.flash = settings.flash;
let g = null, demo = game.newGame(7), playing = false;
demo.s.player.map = 'world'; demo.s.min = 1090;

const save = () => g && write(SAVE, game.saveGame(g));
function start(next) { g = next; playing = true; input.clear(); frame.last = 0; }
function endDay(how) { game.sleep(g, how); save(); input.clear(); }

const ui = createUI(game, document.getElementById('ui')).initUI({
  getGame: () => g, view, settings,
  hasSave: () => !!read(SAVE)?.v,
  onNewGame() { start(game.newGame()); save(); },
  onContinue() { const next = game.loadGame(read(SAVE)); if (!next) return false; start(next); return true; },
  onTitle() { save(); g = null; playing = false; },
  onSettings() { write(PREFS, JSON.stringify(settings)); audio.volume(); view.settings.shake = settings.shake; view.settings.flash = settings.flash; },
  onSleep: () => endDay('bed'), onSave: save, onReset() { try { localStorage.removeItem(SAVE); } catch {} g = null; playing = false; },
  sound: (name) => audio.play(name),
});
const hold = (i) => { if (g) g.s.held = i; };
const input = createInput(canvas, { isPlaying: () => playing && !ui.isOpen(), onSlot: hold, onScroll: (d) => hold((g.s.held + d + game.HOTBAR) % game.HOTBAR) });
for (const t of ['pointerdown', 'keydown']) addEventListener(t, () => audio.unlock(), { capture: true });
addEventListener('resize', () => view.resize()); view.resize();
const away = () => { audio.pause(document.hidden); if (document.hidden || !document.hasFocus()) { input.clear(); if (playing && !ui.isOpen()) ui.open('pause'); if (document.hidden) save(); } };
document.addEventListener('visibilitychange', away); addEventListener('blur', () => setTimeout(away, 0)); addEventListener('pagehide', save);

// A click acts on the tile under it if that's within reach. Otherwise you turn that way and act in front of you.
function aim(at) {
  const t = view.toTile(at.x, at.y), p = g.s.player, x = Math.floor(t.x), y = Math.floor(t.y), dx = x + 0.5 - p.x, dy = y + 0.5 - (p.y - 0.15);
  return { x, y, dx, dy, near: Math.max(Math.abs(dx), Math.abs(dy)) < 1.75 };
}
function drain(from) { for (const e of from.ev.splice(0)) { audio.event(e); view.on(e, from); if (from === g) ui.event(e, from); } }

function frame(now) { requestAnimationFrame(frame); const dt = Math.min(0.1, (now - (frame.last || now)) / 1000); frame.last = now; run(dt); }
function run(dt) {
  if (!g) { game.tick(demo, { ax: 0, ay: 0 }, dt); demo.s.min = Math.min(demo.s.min, 1150); demo.ev.length = 0; demo.rt.endDay = null; view.draw(demo, dt, { title: true }); ui.update(null, dt); audio.update(null); return; }
  let opts = {};
  if (!ui.isOpen()) {
    const i = input.read(ui.touch), step = { ax: i.ax, ay: i.ay, sneak: i.sneak, act: i.act };
    let target = null;
    if (i.click) { const a = aim(i.click); if (a.near) target = { x: a.x, y: a.y }; if (Math.abs(a.dx) > 0.4 || Math.abs(a.dy) > 0.4) g.s.player.dir = game.dirTo(a.dx, a.dy); step.act = true; step.target = target; }
    // Short steps keep collisions honest if a frame runs long.
    for (let left = dt; left > 1e-4 && !ui.isOpen(); left -= 1 / 30) { game.tick(g, step, Math.min(left, 1 / 30)); step.act = false; if (g.rt.endDay) { const how = g.rt.endDay; endDay(how); break; } }
    const over = i.mouse && aim(i.mouse), h = game.hint(g, over?.near ? { x: over.x, y: over.y } : null) || game.hint(g);
    g.rt.hint = h; const it = game.held(g);
    opts = { target: h?.tile, marker: game.questTarget(g), ghost: ITEMS[it?.item]?.kind === 'placeable' ? { type: ITEMS[it.item].places, ...(over?.near ? { x: over.x, y: over.y } : game.front(g)) } : null };
  } else opts.marker = game.questTarget(g);
  drain(g); view.draw(g, ui.isOpen() ? 0 : dt, opts); ui.update(g, dt); audio.update(g);
}
ui.showTitle(); requestAnimationFrame(frame);
if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) window.low = { game, view, ui, audio, get g() { return g; }, save, endDay, step(sec) { for (let t = 0; t < sec; t += 1 / 30) run(1 / 30); } }; // for testing
