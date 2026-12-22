import * as THREE from 'three';
import { place, headingAt } from './world.js';
import { PIVOT } from './physics.js';

const X = new THREE.Vector3(1, 0, 0), UP = new THREE.Vector3(0, 1, 0);
const v = () => new THREE.Vector3();
const a = v(), b = v(), d = v(), e = v(), pole = v(), q = new THREE.Quaternion(), L1 = 0.44, L2 = 0.46;

export class Castaway {
  constructor(A, scene) {
    this.root = new THREE.Group(); scene.add(this.root);
    this.body = new THREE.Group(); this.root.add(this.body);
    this.torso = new THREE.Group(); this.torso.position.y = 0.42; this.head = new THREE.Group(); this.head.position.y = 0.4;
    this.body.add(A.Barrel, this.torso); this.torso.add(A.Torso, this.head); this.head.add(A.Head);
    this.grapnel = A.Grapnel; this.root.add(this.grapnel);
    this.arms = [-1, 1].map((side) => {
      const o = { side, up: side < 0 ? A.UpperArm : A.UpperArm.clone(), fore: side < 0 ? A.Forearm : A.Forearm.clone(), hand: side < 0 ? A.Hand : A.Hand.clone() };
      this.root.add(o.up, o.fore, o.hand); return o;
    });
    this.lead = 1; this.tilt = 0; this.look = 0; this.lean = 0;
  }
  // s,y = barrel centre; hs,hy = hook head; vx for a bit of life
  update(s, y, hs, hy, vx, dt, t) {
    place(s, y, 0, this.root.position); this.root.rotation.y = headingAt(s); this.root.updateMatrixWorld();
    const k = 1 - Math.exp(-dt * 9), dx = hs - s, dy = hy - y - PIVOT.y, len = Math.hypot(dx, dy) || 1e-4;
    this.tilt += (Math.max(-0.16, Math.min(0.16, -vx * 0.035)) - this.tilt) * k;
    this.body.rotation.z = this.tilt; this.lean += (Math.max(-0.3, Math.min(0.3, -dx * 0.12)) - this.lean) * k; this.torso.rotation.z = this.lean;
    this.torso.position.y = 0.42 + Math.sin(t * 1.7) * 0.008;
    this.look += (Math.atan2(dx, 1.5) - this.look) * k; this.head.rotation.y = this.look; this.head.rotation.x = -Math.max(-0.5, Math.min(0.6, dy * 0.25)); this.head.rotation.z = -this.lean * 0.8;
    // pole: from the hands (in front of the barrel) to the hook head (at the lip of the ledges)
    place(hs, hy, 0.82, a); this.root.worldToLocal(a);
    b.set(0, PIVOT.y, 0.6); pole.subVectors(a, b).normalize();
    this.grapnel.position.copy(a); this.grapnel.quaternion.setFromUnitVectors(X, pole);
    if (Math.abs(dx) > 0.35) this.lead = Math.sign(dx);
    for (const m of this.arms) {
      const far = m.side === this.lead ? Math.min(0.72, Math.max(0.2, len - 0.42)) : Math.min(0.24, len - 0.6);
      m.d = m.d === undefined ? far : m.d + (far - m.d) * k;
      a.copy(b).addScaledVector(pole, m.d);            // hand
      e.set(m.side * 0.25, 0.68, 0.06).applyAxisAngle(d.set(0, 0, 1), this.tilt + this.lean * 0.6); // shoulder
      d.subVectors(a, e); let D = d.length(); const mx = L1 + L2 - 0.01; if (D > mx) { D = mx; }
      d.normalize(); const x = (L1 * L1 - L2 * L2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, L1 * L1 - x * x));
      const n = this._n ||= v(); n.set(m.side * 0.7, -0.8, 0.1); n.addScaledVector(d, -n.dot(d)).normalize();
      const el = (this._e ||= v()).copy(e).addScaledVector(d, x).addScaledVector(n, h);
      m.up.position.copy(e); m.up.quaternion.setFromUnitVectors(X, q && d.subVectors(el, e).normalize()); m.up.scale.set(L1 + 0.03, 1, 1);
      d.subVectors(a, el); m.fore.position.copy(el); m.fore.scale.set(d.length(), 1, 1); m.fore.quaternion.setFromUnitVectors(X, d.normalize());
      m.hand.position.copy(a); m.hand.quaternion.copy(this.grapnel.quaternion);
    }
  }
}
