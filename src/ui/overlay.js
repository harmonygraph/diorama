// The HTML overlay: caption, stage bar, tool buttons, hints.
// Purely presentational: it reports clicks through the handlers it's given.

const $ = (id) => document.getElementById(id);

export const HINTS = {
  orbit: 'Drag to orbit · scroll or pinch to zoom · keys 1–6 switch stages',
  walkLocked: 'WASD or arrows to move · Shift to run · Space to jump · mouse to look · Esc to exit',
  walkDrag: 'WASD or arrows to move · Shift to run · Space to jump · drag to look · Exit walk to leave',
  walkTouch: 'Left thumb: move · right thumb: look · tap Exit walk to leave',
};

export function createOverlay(stages, { onStage, onWalk, onTour, onLines, onQuality }) {
  const list = $('stages');
  list.innerHTML = stages.map((s, i) => `<li><button data-i="${i}"><b>${i + 1}</b></button></li>`).join('');
  // Names go in as text, never markup.
  list.querySelectorAll('button').forEach((b, i) => b.append(stages[i].name));
  $('stage-total').textContent = stages.length;

  list.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) onStage(+b.dataset.i);
  });
  $('btn-walk').onclick = onWalk;
  $('btn-tour').onclick = onTour;
  $('btn-lines').onclick = onLines;
  $('btn-quality').onclick = onQuality;

  return {
    setStage(i) {
      const s = stages[i], cap = $('caption');
      cap.style.opacity = 0;
      setTimeout(() => {
        $('stage-num').textContent = i + 1;
        $('stage-name').textContent = s.name;
        $('stage-desc').textContent = s.caption;
        cap.style.opacity = 1;
      }, 180);
      list.querySelectorAll('button').forEach((b) => b.removeAttribute('aria-current'));
      const btn = list.querySelector(`button[data-i="${i}"]`);
      btn.setAttribute('aria-current', 'step');
      btn.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    },
    setWalk(on) {
      $('btn-walk').textContent = on ? 'Exit walk' : 'Walk in first person';
      $('btn-walk').setAttribute('aria-pressed', on);
    },
    setTour(on) {
      $('btn-tour').textContent = on ? 'Pause tour' : 'Play tour';
      $('btn-tour').setAttribute('aria-pressed', on);
    },
    setLines(on) { $('btn-lines').setAttribute('aria-pressed', on); },
    setQuality(high) { $('btn-quality').textContent = 'Quality: ' + (high ? 'high' : 'fast'); },
    setHint(text) { $('hint').textContent = text; },
    setCrosshair(on) { $('crosshair').style.display = on ? 'block' : 'none'; },
    hideLoading() { $('loading').style.display = 'none'; },
    fail(message) { const l = $('loading'); l.style.display = 'grid'; l.textContent = message; },
    joystick: $('joystick'),
  };
}
