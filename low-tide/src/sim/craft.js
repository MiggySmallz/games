// Mixing, wrapping, naming and eating.
//
// A barrel's job: { stack, ingredient, left, total, done, steps }. stack is what went in until it's done, then what comes out.
import { CROPS, EFFECTS, INGREDIENTS, MAX_FX, WRAPS, mixEffects } from '../data/plants.js';
import { ITEMS } from '../data/items.js';
import { addXp, clamp, countItem, emit, fxKey, isProduct, pick, productKey, putIn, roomFor, stackName, takeAt, takeItem, unitValue } from '../core.js';

export const BATCH = 20;                               // most units in one barrel
export const mixCost = (n) => Math.ceil(n / 2);        // one ingredient does two units
export const mixTime = (n) => 30 + 2 * n;              // game minutes
const no = (why) => ({ ok: false, why });
export const slot = (list, i) => (Number.isInteger(i) && list?.[i]) || null;
const count = (n, max) => clamp(Math.floor(Number(n)) || 0, 0, max);
const natural = (st) => st.fx.length === 1 && st.fx[0] === CROPS[st.base].fx;

// Every effect the player can knowingly make right now, for customers to ask about.
export function knownFx(g) {
  const out = new Set(Object.keys(g.s.seenFx ?? {}));
  for (const r of Object.values(g.s.recipes)) for (const f of r.fx) out.add(f);
  return out;
}

// What mixing would give. Known once you've made that exact thing, or have already seen every reaction it involves.
// turns[].seen and addsSeen let a menu show the parts already learned while the rest stays a mystery.
export function mixPreview(g, stack, ingredient) {
  const ing = INGREDIENTS[ingredient];
  if (!isProduct(stack) || !ing) return null;
  const fx = mixEffects(stack.fx, ingredient), seen = g.s.seenTurns;
  const turns = stack.fx.filter((f) => ing.turns[f] && !stack.fx.includes(ing.turns[f])).map((f) => ({ from: f, to: ing.turns[f], seen: !!seen[ingredient + ':' + f] }));
  const addsSeen = !!seen[ingredient + ':+'], key = fxKey(stack.base, fx);
  return { fx, turns, adds: ing.adds, addsSeen, full: !fx.includes(ing.adds) && fx.length >= MAX_FX, key, known: !!g.s.recipes[key] || (addsSeen && turns.every((t) => t.seen)), value: unitValue({ ...stack, fx, wrap: 'loose' }) };
}

// Works on any list of stacks, so a hired mixer can use it with a chest.
export function startMixFrom(g, objId, list, index, ingredient, n = BATCH) {
  const o = g.s.objs.find((b) => b.id === objId), st = slot(list, index);
  if (o?.type !== 'barrel') return no('That isn\'t a barrel.');
  if (o.job) return no(o.job.done ? 'Empty the barrel first.' : 'It\'s already bubbling.');
  if (!isProduct(st)) return no('That won\'t mix. Banned produce only.');
  if (!INGREDIENTS[ingredient]) return no('Pick an ingredient.');
  if (st.wrap !== 'loose') return no('It has to be loose. Unwrapping a pie is a sad business.');
  if (mixEffects(st.fx, ingredient).join() === st.fx.join()) return no('That wouldn\'t change anything.');
  const have = countItem(list, ingredient);
  n = Math.min(count(n, BATCH), st.n, have * 2);
  if (!have) return no(`You need some ${ITEMS[ingredient].name.toLowerCase()}.`);
  if (n < 1) return no('Put at least one in.');
  takeItem(list, ingredient, mixCost(n));
  const total = mixTime(n);
  o.job = { stack: takeAt(list, index, n), ingredient, left: total, total, done: false, steps: null };
  emit(g, 'mix', { obj: objId, x: o.x, y: o.y, map: o.map });
  return { ok: true, n, used: mixCost(n), minutes: total };
}
export const startMix = (g, objId, bagIndex, ingredient, n) => startMixFrom(g, objId, g.s.bag, bagIndex, ingredient, n);

export function craftTick(g, minutes) {
  if (!(minutes > 0)) return;
  for (const o of g.s.objs) {
    const j = o.job;
    if (!j || j.done) continue;
    j.left = Math.max(0, j.left - minutes);
    if (j.left > 0) continue;
    // Remember what happened, so learn() can write it down when someone lifts the lid.
    const from = j.stack.fx, before = g.s.recipes[productKey(j.stack)]?.steps ?? [], ing = INGREDIENTS[j.ingredient];
    j.steps = [...before, j.ingredient];
    j.saw = ['+', ...from.filter((f) => ing.turns[f] && !from.includes(ing.turns[f]))].map((f) => j.ingredient + ':' + f);
    j.stack = { ...j.stack, fx: mixEffects(from, j.ingredient) };
    j.done = true;
    emit(g, 'mixdone', { obj: o.id, x: o.x, y: o.y, map: o.map });
  }
}
function learn(g, j) {
  const st = j.stack, k = productKey(st), s = g.s;
  for (const t of j.saw ?? []) s.seenTurns[t] = true;
  if (s.recipes[k]) return false;
  s.recipes[k] = { base: st.base, fx: [...st.fx], steps: j.steps ?? [], day: s.day };
  s.stats.recipes++; s.stats.bestFx = Math.max(s.stats.bestFx, st.fx.length);
  addXp(g, Math.max(3, (st.fx.length * 60) / (9 + s.stats.recipes))); // plenty for early experiments, never worth farming
  emit(g, 'discover', { key: k, stack: { ...st, n: 1 } });
  return true;
}
export function collectMixTo(g, objId, list) {
  const o = g.s.objs.find((b) => b.id === objId), j = o?.job;
  if (!j) return no('Nothing in there.');
  if (!j.done) return no(`Not yet. About ${Math.ceil(j.left)} minutes.`);
  if (roomFor(list, j.stack) < j.stack.n) return no('Not enough room.');
  putIn(list, j.stack); o.job = null;
  return { ok: true, stack: j.stack, isNew: learn(g, j) };
}
export function collectMix(g, objId) {
  const r = collectMixTo(g, objId, g.s.bag);
  if (r.ok) emit(g, 'gain', { stack: r.stack });
  return r;
}

// One jar or pie case per unit. Tried on a copy of the bag first, so a full bag never loses anything.
export function pack(g, bagIndex, wrap, n = 99) {
  const st = slot(g.s.bag, bagIndex), w = WRAPS[wrap];
  if (!w?.uses) return no('Choose a jar or a pie case.');
  if (!isProduct(st)) return no('Only banned produce needs hiding.');
  if (st.wrap !== 'loose') return no('That\'s already wrapped.');
  n = Math.min(count(n, 99), st.n, countItem(g.s.bag, w.uses));
  if (n < 1) return no(countItem(g.s.bag, w.uses) ? 'Choose how many.' : `You're out of ${wrap === 'jar' ? 'jam jars' : 'pie cases'}.`);
  const bag = structuredClone(g.s.bag), out = { ...takeAt(bag, bagIndex, n), wrap };
  takeItem(bag, w.uses, n);
  if (putIn(bag, out)) return no('Your bag is full.');
  g.s.bag = bag;
  emit(g, 'pack', { stack: out });
  return { ok: true, stack: out };
}

export function eat(g, bagIndex) {
  const st = slot(g.s.bag, bagIndex), p = g.s.player, it = st && ITEMS[st.item];
  if (!st) return no('Nothing to eat.');
  if (isProduct(st)) {
    // Your own supply. It works on you too.
    const one = takeAt(g.s.bag, bagIndex, 1), until = g.s.day * 1440 + g.s.min + 90;
    p.fx = [...(p.fx ?? []).filter((f) => !one.fx.includes(f.id)), ...one.fx.map((id) => ({ id, until }))];
    if (one.fx.includes('zoomies')) p.boost = Math.max(p.boost, 60);
    p.energy = clamp(p.energy + 12, 0, p.maxEnergy);
    emit(g, 'eat', { stack: one });
    return { ok: true, text: `You eat your own ${stackName(g, one)}. ${EFFECTS[pick(g, one.fx)].name}, then.` };
  }
  if (!it?.energy) return no('You think about it, and decide not to.');
  if (p.energy >= p.maxEnergy && !it.speed) return no('You\'re full.');
  takeAt(g.s.bag, bagIndex, 1);
  p.energy = clamp(p.energy + it.energy, 0, p.maxEnergy);
  if (it.speed) p.boost = Math.max(p.boost, it.speed);
  emit(g, 'eat', { stack: { item: st.item, n: 1 } });
  return { ok: true, energy: it.energy, text: it.speed ? 'Your teeth hum. Your legs follow.' : 'That\'s better.' };
}

// ---- Names
const HOW = {
  dozy: ['Sleepy', 'Forty Winks', 'Sunday'], dizzy: ['Wonky', 'Spinny', 'Merry-Go'], loud: ['Shouty', 'Foghorn', 'Bellowing'], giggles: ['Titter', 'Tee-Hee', 'Chuckle'],
  chilly: ['Frosty', 'Brass Monkey', 'Nippy'], stripy: ['Deckchair', 'Barcode', 'Humbug'], jelly: ['Wibble', 'Trifle', 'Wobbly'], bubbly: ['Fizzy', 'Bath Time', 'Frothy'],
  backwards: ['Reverse', 'Yadnus', 'Wrong Way'], moustache: ['Whiskery', 'Handlebar', 'Colonel'], lovestruck: ['Swoony', 'Smitten', 'Soppy'], honking: ['Goosey', 'Honky', 'Gander'],
  gulls: ['Chip Thief', 'Pecky', 'Flappy'], glowing: ['Lamp Post', 'Neon', 'Beacon'], musical: ['Oompah', 'Jingly', 'Brass Band'], sparkly: ['Glitter', 'Twinkly', 'Bling'],
  tiny: ['Teeny', 'Thimble', 'Half Pint'], floaty: ['Hovering', 'Airborne', 'Drifty'], bighead: ['Balloon', 'Swollen', 'Hat Buster'], zoomies: ['Turbo', 'Whippet', 'Legging It'],
  hotbreath: ['Dragon', 'Toasty', 'Vindaloo'], rainbow: ['Technicolour', 'Paintbox', 'Disco'], seethrough: ['Ghostly', 'Now You Don\'t', 'Vanishing'], golden: ['Posh', 'Bullion', 'Gilded'],
};
const WHAT = {
  giggleroot: ['Root', 'Carrot', 'Giggler', 'Tickler'], wobblewort: ['Wort', 'Wobbler', 'Blancmange', 'Jiggle'], yellcorn: ['Cob', 'Earful', 'Kernel', 'Racket'], blushberry: ['Blush', 'Berry', 'Crush', 'Valentine'],
  moonmelon: ['Melon', 'Moon', 'Lifter', 'Orbit'], ghostchard: ['Chard', 'Spook', 'Phantom', 'Boo'], bubblekelp: ['Kelp', 'Soak', 'Mermaid', 'Gargle'], cometcress: ['Cress', 'Comet', 'Wish', 'Stargazer'],
};
const FORMS = [
  (a, b, c) => `${a} ${b}`, (a, b, c) => `${a} ${c} ${b}`, (a, b) => `Nan's ${a} ${b}`, (a, b) => `The ${a} ${b}`, (a, b) => `Old ${a} ${b}`, (a, b) => `Mizzle Bay ${b}`, (a, b) => `${a} ${b} No. 9`,
  (a, b) => `${b} of Shame`, (a, b) => `Sir ${a} ${b}`, (a, b) => `${a} ${b} Deluxe`, (a, b) => `${a} Surprise`, (a, b) => `Council ${b}`, (a, b) => `Extra ${a} ${b}`, (a, b) => `${b} on Sea`,
];
export function suggestName(g, stack) {
  if (!isProduct(stack)) return '';
  const taken = new Set(Object.values(g.s.names)), fx = natural(stack) ? stack.fx : stack.fx.filter((f) => f !== CROPS[stack.base].fx);
  for (let i = 0; i < 30; i++) {
    const a = pick(g, HOW[pick(g, fx)]), name = pick(g, FORMS)(a, pick(g, WHAT[stack.base]), pick(g, HOW[pick(g, stack.fx)]));
    if (name.length <= 24 && !taken.has(name) && new Set(name.split(' ')).size === name.split(' ').length) return name;
  }
  return pick(g, WHAT[stack.base]) + ' No. ' + (g.s.stats.recipes + 1);
}
export function nameProduct(g, key, name) {
  name = String(name ?? '').replace(/\s+/g, ' ').trim().slice(0, 24).trim();
  if (typeof key !== 'string' || !g.s.recipes[key]) return no('You haven\'t made that yet.');
  if (!name) return no('It needs a name.');
  g.s.names[key] = name;
  return { ok: true, name };
}
