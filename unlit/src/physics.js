import { World, Vec2, Circle, Polygon, MotorJoint, RopeJoint, Settings } from 'planck';

export const DT = 1 / 120;
export const TUNE = {
  gravity: 16,
  reach: 2.55,        // pole reach from the shoulders
  minReach: 0.35,
  handSpeed: 40,      // how fast the castaway can swing the pole (m/s)
  force: 2.55,        // arm strength, in body weights
  torque: 30,
  barrelFriction: 0.32,
  hookFriction: 1.6,
};
export const PIVOT = { x: 0, y: 0.62 }; // shoulders, relative to barrel centre

Settings.linearSlop = 0.003;

export class Sim {
  constructor(level) {
    const T = TUNE, C = level.C || 0;
    this.level = level; this.C = C; this.time = 0;
    this.world = new World({ gravity: new Vec2(0, -T.gravity) });
    // closed maps get three copies so the seam of the cylinder is invisible
    for (const off of C ? [-C, 0, C] : [0]) {
      const body = this.world.createBody({ type: 'static', position: new Vec2(off, 0) });
      for (const it of level.items) {
        if (it.spin) continue;
        const cx = it.p.reduce((a, q) => a + q[0], 0) / it.p.length;
        const wrap = C ? Math.floor(cx / C) * C : 0;
        const fx = body.createFixture({
          shape: new Polygon(it.p.map(([s, y]) => new Vec2(s - wrap, y))),
          friction: it.mu ?? 1,
        });
        fx.setUserData(it);
      }
    }
    // things that turn on their own, like windmill sails
    this.spinners = (level.spinners || []).map((sp) => {
      const body = this.world.createBody({ type: 'kinematic', position: new Vec2(sp.s, sp.y), angularVelocity: sp.w });
      for (const q of sp.shapes) body.createFixture({ shape: new Polygon(q.map(([x, y]) => new Vec2(x, y))), friction: 1 }).setUserData({ k: sp.k });
      return { body, ...sp };
    });
    const b = (this.barrel = this.world.createBody({
      type: 'dynamic', position: new Vec2(level.start.s, level.start.y), fixedRotation: true, bullet: true, linearDamping: 0.05,
    }));
    const bf = { friction: T.barrelFriction, filterGroupIndex: -1 };
    b.createFixture({ shape: new Circle(new Vec2(0, -0.1), 0.48), density: 9, ...bf });
    b.createFixture({ shape: new Polygon([[-0.46, -0.1], [0.46, -0.1], [0.42, 0.5], [-0.42, 0.5]].map((q) => new Vec2(...q))), density: 5, ...bf });
    b.createFixture({ shape: new Circle(new Vec2(0, 0.85), 0.26), density: 1, ...bf });
    this.mass = b.getMass();

    const h = (this.hook = this.world.createBody({
      type: 'dynamic', position: new Vec2(level.start.s + 1.2, level.start.y + 0.62), bullet: true, angularDamping: 1,
    }));
    const hf = { friction: T.hookFriction, density: 5, filterGroupIndex: -1 };
    // grapnel head: +x is along the pole, prongs sweep back
    h.createFixture({ shape: new Polygon([[-0.05, -0.07], [0.12, -0.05], [0.12, 0.05], [-0.05, 0.07]].map((q) => new Vec2(...q))), ...hf });
    h.createFixture({ shape: new Polygon([[0.08, 0], [0.02, 0.2], [-0.1, 0.27], [-0.05, 0.05]].map((q) => new Vec2(...q))), ...hf });
    h.createFixture({ shape: new Polygon([[0.08, 0], [-0.05, -0.05], [-0.1, -0.27], [0.02, -0.2]].map((q) => new Vec2(...q))), ...hf });

    this.joint = this.world.createJoint(new MotorJoint({
      maxForce: this.mass * T.gravity * T.force, maxTorque: T.torque, correctionFactor: 0.3,
      linearOffset: new Vec2(1.2, 0.62), angularOffset: 0,
    }, b, h));
    this.world.createJoint(new RopeJoint({
      localAnchorA: new Vec2(PIVOT.x, PIVOT.y), localAnchorB: new Vec2(0, 0), maxLength: T.reach + 0.12, collideConnected: false,
    }, b, h));

    this.target = { x: 1.2, y: 0 }; // where the player wants the hook, relative to the shoulders
    this.cmd = { x: 1.2, y: 0 };
    this.ang = 0;
    this.turns = 0; // how many times around the stack
    this.impact = 0; this.hookImpact = 0; this.hookItem = null;
    this.away = 9; this.touchAt = [0, 0]; // how far the hook has travelled since its last touch
    this.free = 1;     // seconds since the hook last touched anything
    this.strike = 0;   // speed of a fresh hit this step, otherwise 0
    this.scrape = 0;   // how fast the hook is sliding along a surface
    this.world.on('post-solve', (contact, imp) => {
      const fa = contact.getFixtureA(), fb = contact.getFixtureB();
      const n = Math.max(...imp.normalImpulses);
      const mine = fa.getBody() === b || fb.getBody() === b;
      if (mine) this.impact = Math.max(this.impact, n / this.mass);
      else { this.hookImpact = Math.max(this.hookImpact, n); this.hookItem = fa.getUserData() || fb.getUserData(); }
    });
  }

  setTarget(x, y) {
    const l = Math.hypot(x, y) || 1e-6;
    const k = Math.min(l, TUNE.reach) / l;
    this.target.x = x * k; this.target.y = y * k;
  }

  step() {
    const T = TUNE, c = this.cmd;
    let dx = this.target.x - c.x, dy = this.target.y - c.y;
    const d = Math.hypot(dx, dy), m = T.handSpeed * DT;
    if (d > m) { dx *= m / d; dy *= m / d; }
    c.x += dx; c.y += dy;
    const l = Math.hypot(c.x, c.y);
    if (l > T.minReach) {
      let a = Math.atan2(c.y, c.x);
      const cur = this.hook.getAngle();
      a += Math.round((cur - a) / (2 * Math.PI)) * 2 * Math.PI;
      this.ang = a;
    }
    this.joint.setLinearOffset(new Vec2(PIVOT.x + c.x, PIVOT.y + c.y));
    this.joint.setAngularOffset(this.ang);
    this.barrel.setAwake(true); this.hook.setAwake(true);
    this.wet = 0; if (this.level.water) this.float();
    const before = this.hook.getLinearVelocity().length();
    this.world.step(DT, 8, 4);
    // A strike is the first touch after a moment in the air. Holding on, pulling and
    // the tiny bounces of a loaded hook are not strikes.
    let touching = false;
    for (let ce = this.hook.getContactList(); ce; ce = ce.next) if (ce.contact.isTouching()) { touching = true; break; }
    const hp = this.hook.getPosition(), gone = Math.hypot(hp.x - this.touchAt[0], hp.y - this.touchAt[1]);
    this.away = Math.max(this.away, gone);
    this.strike = touching && this.free > 0.12 && this.away > 0.6 && before > 1.2 ? before : 0;
    if (touching) { this.away = 0; this.touchAt = [hp.x, hp.y]; }
    this.scrape = touching ? this.hook.getLinearVelocity().length() : 0;
    this.free = touching ? 0 : this.free + DT;
    this.time += DT;
    const p = this.barrel.getPosition();
    if (this.C) { if (p.x >= this.C) this.shift(-1); else if (p.x < 0) this.shift(1); }
  }

  // barrels float: buoyancy, drag, and a current that carries you
  float() {
    const p = this.barrel.getPosition(), w = this.level.water(p.x); if (!w) return;
    const f = Math.max(0, Math.min(1, (w.y - p.y + 0.58) / 1.15)); this.wet = f; if (!f) return;
    const v = this.barrel.getLinearVelocity(), m = this.mass;
    this.barrel.applyForceToCenter(new Vec2(m * f * 2.6 * (w.v - v.x), m * f * (TUNE.gravity * 1.9 - 4.2 * v.y)), true);
  }

  shift(n) {
    for (const b of [this.barrel, this.hook]) {
      const p = b.getPosition();
      b.setPosition(new Vec2(p.x + n * this.C, p.y));
    }
    this.turns -= n;
  }

  get s() { return this.barrel.getPosition().x + this.turns * this.C; }
  get y() { return this.barrel.getPosition().y; }

  save() {
    const b = this.barrel, h = this.hook, v = (q) => [q.x, q.y];
    return {
      b: v(b.getPosition()), bv: v(b.getLinearVelocity()), h: v(h.getPosition()), hv: v(h.getLinearVelocity()),
      ha: h.getAngle(), hw: h.getAngularVelocity(), c: { ...this.cmd }, t: { ...this.target }, a: this.ang, n: this.turns, T: this.time,
    };
  }

  load(o) {
    const b = this.barrel, h = this.hook;
    b.setTransform(new Vec2(...o.b), 0); b.setLinearVelocity(new Vec2(...o.bv));
    h.setTransform(new Vec2(...o.h), o.ha); h.setLinearVelocity(new Vec2(...o.hv)); h.setAngularVelocity(o.hw);
    this.cmd = { ...o.c }; this.target = { ...o.t }; this.ang = o.a; this.turns = o.n;
    this.time = o.T ?? this.time; for (const q of this.spinners) q.body.setTransform(new Vec2(q.s, q.y), q.w * this.time);
  }

  // put the castaway somewhere, at rest
  place(s, y) {
    const n = this.C ? Math.floor(s / this.C) : 0, x = s - n * this.C;
    this.load({ b: [x, y], bv: [0, 0], h: [x + 0.9, y + 0.9], hv: [0, 0], ha: 0, hw: 0, c: { x: 0.9, y: 0.28 }, t: { x: 0.9, y: 0.28 }, a: 0, n });
  }
}
