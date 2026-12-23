// Keyboard and mouse. Menus have their own keys and get first refusal; this only listens while you're walking about.
const MOVE = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
export function createInput(canvas, { isPlaying, onSlot, onScroll }) {
  const down = new Set(), st = { act: false, click: null, mouse: null, sneakLock: false };
  addEventListener('keydown', (e) => {
    if (!isPlaying() || e.ctrlKey || e.metaKey || e.altKey) return;
    if (MOVE[e.code] || e.code === 'Space') e.preventDefault();
    if (e.repeat) return;
    down.add(e.code);
    if (e.code === 'Space' || e.code === 'KeyE' || e.code === 'Enter') st.act = true;
    if (e.code === 'KeyC') st.sneakLock = !st.sneakLock;
    if (/^Digit[1-8]$/.test(e.code)) onSlot(+e.code[5] - 1);
  });
  addEventListener('keyup', (e) => down.delete(e.code));
  addEventListener('blur', () => down.clear());
  canvas.addEventListener('pointermove', (e) => { st.mouse = e.pointerType === 'mouse' ? { x: e.clientX, y: e.clientY } : null; });
  canvas.addEventListener('pointerleave', () => { st.mouse = null; });
  canvas.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && isPlaying()) st.click = { x: e.clientX, y: e.clientY }; });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('wheel', (e) => { if (isPlaying() && Math.abs(e.deltaY) > 2) onScroll(Math.sign(e.deltaY)); }, { passive: true });
  return {
    // One frame's worth of input. touch comes from the on-screen stick.
    read(touch) {
      let ax = 0, ay = 0; for (const c of down) if (MOVE[c]) { ax += MOVE[c][0]; ay += MOVE[c][1]; }
      if (ax && ay) { ax *= Math.SQRT1_2; ay *= Math.SQRT1_2; }
      if (touch && (touch.ax || touch.ay)) { ax = touch.ax; ay = touch.ay; }
      const r = { ax: Math.max(-1, Math.min(1, ax)), ay: Math.max(-1, Math.min(1, ay)), act: st.act || !!touch?.act, sneak: st.sneakLock || down.has('ShiftLeft') || down.has('ShiftRight') || !!touch?.sneak, click: st.click, mouse: st.mouse };
      st.act = false; st.click = null; if (touch) touch.act = false; return r;
    },
    clear() { down.clear(); st.act = false; st.click = null; },
  };
}
