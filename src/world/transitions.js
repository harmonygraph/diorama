// Animates every object from where it is now to its place in a new layout.
// Objects travel in an arc, staggered outward from the centre like a ripple.

const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export function createTransitions(objects, rnd, { duration, rippleSpread, jitter, maxArc }) {
  let start = 0;

  function apply(layout, now, instant = false) {
    start = now;
    objects.forEach((o, i) => {
      const m = o.mesh, target = layout[i];
      const a = { x: m.position.x, y: m.position.y, z: m.position.z, ry: m.rotation.y, s: m.scale.x };
      const b = target ? { ...target } : { ...a, s: 0 };
      // Hidden objects grow in place instead of flying in from wherever they vanished.
      if (a.s < 0.01 && target) Object.assign(a, { x: target.x, y: target.y, z: target.z, ry: target.ry, s: 0 });
      // Turn the short way round.
      const dr = (((b.ry - a.ry) % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2) - Math.PI;
      b.ry = a.ry + dr;
      const dist = Math.hypot(b.x - a.x, b.z - a.z);
      o.tween = {
        a, b,
        delay: instant ? -1e9 : Math.min(rippleSpread, Math.hypot(b.x, b.z) / 55) + rnd() * jitter,
        arc: Math.min(maxArc, dist * 0.22),
      };
    });
  }

  function step(now) {
    const T = now - start;
    for (const o of objects) {
      const w = o.tween;
      if (!w) continue;
      const u = Math.min(1, Math.max(0, (T - w.delay) / duration)), e = ease(u), m = o.mesh;
      m.position.set(lerp(w.a.x, w.b.x, e), lerp(w.a.y, w.b.y, e) + Math.sin(Math.PI * e) * w.arc, lerp(w.a.z, w.b.z, e));
      m.rotation.y = lerp(w.a.ry, w.b.ry, e);
      const s = lerp(w.a.s, w.b.s, e);
      m.scale.setScalar(Math.max(s, 1e-4));
      m.visible = s > 0.005;
      if (u >= 1) o.tween = null;
    }
  }

  return { apply, step };
}
