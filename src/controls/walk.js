import * as THREE from 'three';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';
import { SHAPES } from '../world/shapes.js';

// First-person walking: WASD/arrows, Shift to run, Space to jump, mouse look
// (pointer lock, or drag to look where pointer lock is refused), and a
// left-thumb joystick + right-thumb look on touch screens.
//
// Collision: shapes are circles you can't walk through unless they are low
// enough to step over; plinths are boxes you can step (≤ 0.45 m) or jump onto.

const EYE = 1.65, RADIUS = 0.38, STEP = 0.45, WALK = 4.6, RUN = 9, JUMP = 6.8, GRAVITY = 20, LIMIT = 80;

export function createWalk({ camera, canvas, objects, plinths, onLockChange, onExit, joystickEl }) {
  const plc = new PointerLockControls(camera, document.body);
  const player = { p: new THREE.Vector3(), vy: 0, ground: true, bob: 0 };
  const keys = {};
  const joy = { x: 0, y: 0, id: null, ox: 0, oy: 0 };
  let look = null, active = false;

  plc.addEventListener('lock', () => onLockChange(true));
  plc.addEventListener('unlock', () => { onLockChange(false); if (active) onExit(); });

  addEventListener('keydown', (e) => {
    keys[e.code] = true;
    if (!active) return;
    if (e.code === 'Space') { e.preventDefault(); if (player.ground) { player.vy = JUMP; player.ground = false; } }
    if (e.code === 'Escape') onExit();
  });
  addEventListener('keyup', (e) => { keys[e.code] = false; });

  // Drag-to-look and touch joystick (used when the pointer isn't locked).
  const euler = new THREE.Euler(0, 0, 0, 'YXZ');
  const turn = (dx, dy) => {
    euler.setFromQuaternion(camera.quaternion);
    euler.y -= dx * 0.0045;
    euler.x = Math.max(-1.45, Math.min(1.45, euler.x - dy * 0.0045));
    camera.quaternion.setFromEuler(euler);
  };
  const knob = joystickEl.firstElementChild;
  canvas.addEventListener('pointerdown', (e) => {
    if (!active || plc.isLocked) return;
    if (e.pointerType === 'touch' && e.clientX < innerWidth / 2 && joy.id === null) {
      Object.assign(joy, { id: e.pointerId, ox: e.clientX, oy: e.clientY });
      Object.assign(joystickEl.style, { display: 'block', left: e.clientX + 'px', top: e.clientY + 'px' });
    } else if (!look) look = { id: e.pointerId, x: e.clientX, y: e.clientY };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerId === joy.id) {
      let dx = e.clientX - joy.ox, dy = e.clientY - joy.oy;
      const l = Math.hypot(dx, dy), max = 48;
      if (l > max) { dx *= max / l; dy *= max / l; }
      joy.x = dx / max; joy.y = dy / max;
      knob.style.transform = `translate(${dx}px,${dy}px)`;
    } else if (look && e.pointerId === look.id) {
      turn(e.clientX - look.x, e.clientY - look.y);
      look.x = e.clientX; look.y = e.clientY;
    }
  });
  const release = (e) => {
    if (e.pointerId === joy.id) { joy.id = null; joy.x = joy.y = 0; joystickEl.style.display = 'none'; knob.style.transform = ''; }
    if (look && e.pointerId === look.id) look = null;
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);

  const fwd = new THREE.Vector3(), right = new THREE.Vector3(), move = new THREE.Vector3();

  function collide() {
    const p = player.p;
    for (const o of objects) {
      const m = o.mesh;
      if (!m.visible || m.scale.x < 0.2) continue;
      const def = SHAPES[o.type], s = m.scale.x, top = m.position.y + def.height * s;
      if (p.y > top - STEP) continue;
      const dx = p.x - m.position.x, dz = p.z - m.position.z, d = Math.hypot(dx, dz), min = def.radius * s * 0.92 + RADIUS;
      if (d < min && d > 1e-4) { p.x = m.position.x + (dx / d) * min; p.z = m.position.z + (dz / d) * min; }
    }
    let floor = 0;
    for (const pl of plinths.all) {
      if (pl.k < 0.9) continue;
      const b = pl.box, dx = p.x - b.x, dz = p.z - b.z;
      const ox = b.hx + RADIUS - Math.abs(dx), oz = b.hz + RADIUS - Math.abs(dz);
      if (ox <= 0 || oz <= 0) continue;
      if (p.y >= b.top - STEP && Math.abs(dx) < b.hx + 0.05 && Math.abs(dz) < b.hz + 0.05) floor = Math.max(floor, b.top);
      else if (p.y < b.top - STEP) { if (ox < oz) p.x += Math.sign(dx || 1) * ox; else p.z += Math.sign(dz || 1) * oz; }
    }
    return floor;
  }

  return {
    get active() { return active; },

    enter(lookAt, touch) {
      const back = new THREE.Vector3().subVectors(camera.position, lookAt).setY(0);
      if (back.lengthSq() < 1) back.set(0, 0, 1);
      back.setLength(18);
      player.p.copy(lookAt).add(back).setY(0);
      if (player.p.length() > LIMIT - 10) player.p.setLength(LIMIT - 10);
      player.vy = 0;
      camera.position.set(player.p.x, EYE, player.p.z);
      camera.lookAt(lookAt.x, 1.4, lookAt.z);
      camera.fov = 68; camera.updateProjectionMatrix();
      active = true;
      if (touch) return 'touch';
      try {
        const r = plc.lock();
        if (r && r.catch) r.catch(() => onLockChange(false, true));
      } catch { onLockChange(false, true); }
      return 'lock';
    },

    exit() {
      if (!active) return;
      active = false;
      if (plc.isLocked) plc.unlock();
      camera.fov = 50; camera.updateProjectionMatrix();
    },

    update(dt) {
      camera.getWorldDirection(fwd); fwd.y = 0; fwd.normalize();
      right.set(-fwd.z, 0, fwd.x);
      const mx = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + joy.x;
      const mz = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) - joy.y;
      move.set(0, 0, 0).addScaledVector(fwd, mz).addScaledVector(right, mx);
      const moving = move.lengthSq() > 0.01;
      const running = keys.ShiftLeft || keys.ShiftRight;
      if (moving) player.p.add(move.clampLength(0, 1).multiplyScalar((running ? RUN : WALK) * dt));

      const floor = collide(), p = player.p;
      player.vy -= GRAVITY * dt;
      p.y += player.vy * dt;
      if (p.y <= floor) { p.y = floor; player.vy = 0; player.ground = true; }
      else if (p.y > floor + 0.05) player.ground = false;

      const d = Math.hypot(p.x, p.z);
      if (d > LIMIT) { p.x *= LIMIT / d; p.z *= LIMIT / d; }

      if (moving && player.ground) player.bob += dt * (running ? 14 : 9);
      const eye = p.y + EYE + (player.ground ? Math.sin(player.bob) * 0.045 : 0);
      camera.position.set(p.x, camera.position.y + (eye - camera.position.y) * Math.min(1, dt * 18), p.z);
    },
  };
}
