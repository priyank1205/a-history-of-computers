// Attach to the permanent frame. A committed step replaces all SVG children.
export function wireGestures(box, id, read, set) {
  if (id !== 'ipod' && id !== 'touch') return;
  const capture = pointerId => box.setPointerCapture(pointerId);
  const turn = degrees => box.querySelector('[data-wheel-marker]')?.setAttribute('transform', `rotate(${degrees})`);
  const zoom = factor => box.querySelector('[data-photo]')?.setAttribute('transform', `scale(${factor})`);
  const touches = new Map();
  let wheel, pinch, consumed = false;

  function separation() {
    const [a,b] = touches.values();
    return Math.hypot(a.clientX-b.clientX, a.clientY-b.clientY);
  }

  box.addEventListener('pointerdown', e => {
    if (!wheel && !touches.size) consumed = false;
    if (e.button !== 0) return;
    const target = e.target.closest('[data-gesture]');
    if (id === 'ipod' && target?.dataset.gesture === 'wheel' && !wheel) {
      const rect = target.querySelector('[data-wheel-face]').getBoundingClientRect();
      const x = rect.left + rect.width/2, y = rect.top + rect.height/2;
      const dx = e.clientX-x, dy = e.clientY-y;
      const radius = Math.hypot(dx,dy);
      if (radius < rect.width*.16 || radius > rect.width*.5) return;
      const [track,step] = read();
      wheel = {pointer:e.pointerId, x, y, startX:e.clientX, startY:e.clientY,
        angle:Math.atan2(dy,dx), travel:0, tick:0, track, stride:step+1, deadZone:rect.width*.08};
    }
    if (id === 'touch' && target?.dataset.gesture === 'pinch' && e.pointerType === 'touch' && touches.size < 2) {
      touches.set(e.pointerId,e);
      if (touches.size === 2) {
        for (const pointer of touches.keys()) capture(pointer);
        consumed = true;
        pinch = {distance:Math.max(1,separation()), scale:read()[0]+1};
        target.style.opacity = '0';
      }
    }
  });

  function dragWheel(e) {
    // Let ordinary button clicks reach their original target until a real drag begins.
    if (!consumed) {
      if (Math.hypot(e.clientX-wheel.startX,e.clientY-wheel.startY) < 5) return;
      capture(e.pointerId);
      consumed = true;
    }
    const dx = e.clientX-wheel.x, dy = e.clientY-wheel.y;
    if (Math.hypot(dx,dy) < wheel.deadZone) {
      wheel.angle = null;
      return;
    }
    const angle = Math.atan2(dy,dx);
    if (wheel.angle !== null) {
      const delta = angle-wheel.angle;
      // Normalize across the -π/π boundary, then count quarter turns.
      wheel.travel += Math.atan2(Math.sin(delta),Math.cos(delta))/(Math.PI/2);
    }
    wheel.angle = angle;
    if (Math.abs(wheel.travel-wheel.tick) > .55) {
      wheel.tick = Math.round(wheel.travel);
      const track = (wheel.track + wheel.tick*wheel.stride) % 4;
      set(0,(track+4)%4);
    }
    turn((wheel.track/wheel.stride + wheel.travel)*90);
  }

  box.addEventListener('pointermove', e => {
    if (wheel?.pointer === e.pointerId) dragWheel(e);
    if (!touches.has(e.pointerId)) return;
    touches.set(e.pointerId,e);
    if (!pinch || read()[1] !== 0) return;
    const scale = Math.max(1,Math.min(3,pinch.scale*separation()/pinch.distance));
    if (Math.abs(scale-(read()[0]+1)) > .55) set(0,Math.round(scale)-1);
    // Track the fingers continuously between the three discrete zoom levels.
    zoom(scale);
    box.querySelector('[data-gesture="pinch"]').style.opacity = '0';
  });

  function end(e) {
    if (e.type === 'lostpointercapture' && e.target !== box) return;
    if (wheel?.pointer === e.pointerId) {
      if (consumed) turn(read()[0]*90/wheel.stride);
      wheel = null;
    }
    if (touches.delete(e.pointerId) && pinch) {
      pinch = null;
      zoom(read()[0]+1);
      box.querySelector('[data-gesture="pinch"]')?.style.removeProperty('opacity');
    }
  }
  for (const type of ['pointerup','pointercancel','lostpointercapture']) box.addEventListener(type,end);
  box.addEventListener('pointerleave', e => {
    if (!consumed && e.pointerType === 'mouse') end(e);
  });
  box.addEventListener('click', e => {
    // Some platforms synthesize a click after a drag. Keyboard activations have detail 0.
    if (consumed && e.detail) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  },true);
}
