import fs from 'node:fs';
import { LEVEL } from '../src/level.js';
import { LEVEL2, at, waterY } from '../src/level2.js';
const put = (f, o) => { fs.writeFileSync(new URL('../blender/' + f, import.meta.url), JSON.stringify(o)); console.log(`${o.items.length} items -> blender/${f}`); };
put('level.json', LEVEL);
const frames = []; for (let s = -40; s <= 279; s += 0.5) { const f = at(s); frames.push([f.x, f.z, f.th, waterY(s)]); }
put('level2.json', { items: LEVEL2.items, ground: LEVEL2.ground, spinners: LEVEL2.spinners, route: LEVEL2.route.map((q) => q.slice(0, 2)), frames, frame0: -40, frameStep: 0.5 });
