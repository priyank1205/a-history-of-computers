// One byte per row. The highest bit is the leftmost pixel.
const smile = [0, 0x24, 0x24, 0, 0x81, 0x42, 0x3c, 0];
const rows = [...smile];
const drawingKey = 'working-museum-drawing-v1';
try {
  const restored = JSON.parse(localStorage.getItem(drawingKey));
  if (Array.isArray(restored) && restored.length===8 && restored.every(n=>Number.isInteger(n)&&n>=0&&n<=255))
    rows.splice(0,8,...restored);
} catch {}

// A snapshot prevents the loom and icon editor from changing the original drawing.
export const coverRows = () => rows.slice();
export const hasDrawing = () => rows.some((n,i)=>n!==smile[i]);
export function doublePixels(bytes) {
  return bytes.flatMap(row=>{
    let word=0;
    for(let i=7;i>=0;i--) word=word*4+((row>>i)&1)*3;
    return [word,word];
  });
}
const binary = n => n.toString(2).padStart(8, '0');
const bit = i => 128 >> (i % 8);

// Both covers remain mounted. Each glass has its own phosphor color.
const screens = new Set();
export function mirrorBitmap(...displays) {
  for (const display of displays) if (display) screens.add(display);
  const original = !hasDrawing();
  for (const display of screens) {
    display.hidden = original;
    if (original) continue;
    const ctx = display.getContext('2d');
    ctx.clearRect(0,0,8,8);
    ctx.fillStyle = display.dataset.ink || '#ff9a14';
    rows.forEach((n,y) => {
      for (let x=0;x<8;x++) if (n & bit(x)) ctx.fillRect(x,y,1,1);
    });
  }
}

export function drawBitmap(panel, display, {heading, action} = {}) {
  panel.innerHTML = `
    ${heading ? '' : '<h3 id="bitmap-title">Draw on the cover</h3>'}
    <p>Tap or drag to draw. A lit pixel is 1 and a dark pixel is 0. Each row of eight pixels fits in one byte.</p>
    <div class="bitmap" role="group" aria-labelledby="${heading?.id || 'bitmap-title'}">
      <div class="pixel-board"></div>
      <div class="bit-rows" aria-hidden="true"></div>
    </div>
    <div class="bitmap-options"><button>Clear</button><button>Reset face</button><button>View on cover</button></div>`;
  const board = panel.querySelector('.pixel-board');
  const digits = panel.querySelector('.bit-rows');
  const cells = Array.from({length:64}, (_, i) => {
    const el = document.createElement('button');
    el.tabIndex = i ? -1 : 0;
    el.setAttribute('aria-label', `Row ${Math.floor(i/8)+1}, column ${i%8+1}`);
    el.onclick = e => { if (!e.detail) change(i); };
    el.onkeydown = e => {
      const delta = {ArrowDown:8,ArrowUp:-8,ArrowLeft:-1,ArrowRight:1}[e.key];
      if (delta) {
        e.preventDefault();
        const next = (i + delta + 64) % 64;
        moveFocus(next);
        cells[next].focus();
      }
    };
    board.append(el);
    return el;
  });
  function moveFocus(i) {
    board.querySelector('[tabindex="0"]').tabIndex = -1;
    cells[i].tabIndex = 0;
  }
  function paint(row) {
    cells.forEach((cell,i) => cell.setAttribute('aria-pressed', !!(rows[i>>3] & bit(i))));
    digits.innerHTML = rows.map((n,i) => `<span class="${i===row?'lit':''}">${binary(n)}</span>`).join('');
    mirrorBitmap(display);
    try {
      if(hasDrawing()) localStorage.setItem(drawingKey,JSON.stringify(rows));
      else localStorage.removeItem(drawingKey);
    } catch {}
  }
  function change(i, value) {
    const y = i >> 3;
    if(value === undefined) rows[y] ^= bit(i);
    else if(value) rows[y] |= bit(i);
    else rows[y] &= ~bit(i);
    paint(y);
  }
  function point(e) {
    const bounds = board.getBoundingClientRect();
    const x = Math.floor((e.clientX-bounds.left)*8/bounds.width);
    const y = Math.floor((e.clientY-bounds.top)*8/bounds.height);
    return x>=0 && y>=0 && x<8 && y<8 ? 8*y+x : -1;
  }
  let drag = null;
  board.onpointerdown = e => {
    if(e.button !== 0 || !e.isPrimary) return;
    const i = point(e);
    if(i < 0) return;
    board.setPointerCapture(e.pointerId);
    drag = {id:e.pointerId, value:!(rows[i>>3] & bit(i)), i};
    moveFocus(i);
    change(i,drag.value);
  };
  board.onpointermove = e => {
    if (drag?.id !== e.pointerId) return;
    const i = point(e);
    if (i<0 || drag.i === i) return;
    change(i,drag.value);
    drag.i=i;
  };
  board.onlostpointercapture = () => { drag = null; };
  const [clear,reset,show] = panel.querySelectorAll('.bitmap-options button');
  if (action) show.textContent = action;
  clear.onclick = () => { rows.fill(0); paint(); };
  reset.onclick = () => { rows.splice(0,8,...smile); paint(); };
  show.onclick = () => panel.closest('dialog').close();
  paint();
}
