// Numbers for how the hook feels, for several tunings. usage: node tools/feel.mjs
import { Sim, DT, TUNE, PIVOT } from '../src/physics.js';
import { LEVEL } from '../src/level.js';
const base = { ...TUNE };
const variants = { current: {}, fast: { handSpeed: 24 }, faster: { handSpeed: 40 }, 'fast+g16': { handSpeed: 30, gravity: 16, force: 2.5 }, 'fast+g16+f2.7': { handSpeed: 30, gravity: 16, force: 2.7 }, 'fast+g18+f2.6': { handSpeed: 30, gravity: 18, force: 2.6 } };
for (const [name, v] of Object.entries(variants)) {
  Object.assign(TUNE, base, v); const sim = new Sim(LEVEL);
  const off = () => { const b = sim.barrel.getPosition(), h = sim.hook.getPosition(); return [h.x - b.x - PIVOT.x, h.y - b.y - PIVOT.y]; };
  const run = (t) => { let mx = -99; for (let i = 0; i < t / DT; i++) { sim.step(); mx = Math.max(mx, sim.y); } return mx; };
  // lag: hook held out right, mouse flicked to the left; time until 90% there
  sim.place(2, 1); sim.setTarget(2.2, 1); run(1); sim.setTarget(-2.2, 1); let lag = 0; while (off()[0] > -1.76 && lag < 3) { sim.step(); lag += DT; }
  let over = 0; for (let i = 0; i < 60; i++) { sim.step(); over = Math.max(over, -2.2 - off()[0]); }
  // vault: push straight down off the sand
  sim.place(2, 1); run(1); const y0 = sim.y; sim.setTarget(0.3, -0.6); run(0.4); sim.setTarget(0.3, -2.5); let t = 0, top = y0, tt = 0; while (t < 1.6) { sim.step(); t += DT; if (sim.y > top) { top = sim.y; tt = t; } }
  console.log(`${name.padEnd(15)} flick lag ${(lag * 1000).toFixed(0)} ms, overshoot ${over.toFixed(2)} m, vault ${(top - y0).toFixed(2)} m, reaching the top in ${(tt * 1000).toFixed(0)} ms`);
}
