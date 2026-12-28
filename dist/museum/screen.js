import {drawBitmap, mirrorBitmap} from '../bitmap.js';

export function setupScreen(trigger, display) {
  display.dataset.ink = '#f1f4fc';
  display.setAttribute('aria-hidden', 'true');
  mirrorBitmap(display, document.getElementById('drawing'));

  const dialog = document.createElement('dialog');
  dialog.id = 'wm-screen';
  dialog.setAttribute('aria-labelledby', 'wm-screen-title');
  dialog.setAttribute('aria-describedby', 'wm-screen-help');
  dialog.innerHTML = `
    <header>
      <div><svg aria-hidden="true" width="23" height="20" viewBox="0 0 9 8" fill="currentColor">
        <path d="M1 0h2v1H1zM6 0h2v1H6zM0 1h9v3H8v1H7v1H6v1H5v1H4V7H3V6H2V5H1V4H0zM3 1h3v1H3z" fill-rule="evenodd"/>
      </svg> 8 × 8 pixels · 8 bytes</div>
      <button type="button" aria-label="Close drawing">
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 4l12 12M16 4 4 16"/></svg>
      </button>
    </header>
    <h2 id="wm-screen-title">Draw a <em>face<span>.</span></em></h2>
    <div id="wm-editor"></div>
    <footer>Use the Mac preset to <a href="#museum/workshops/jacquard">weave this drawing</a> or <a href="#museum/workshops/icons">turn it into an icon</a>.</footer>
  `;
  document.body.append(dialog);
  const panel = dialog.querySelector('#wm-editor');
  const heading = dialog.querySelector('h2');
  trigger.setAttribute('aria-haspopup','dialog');
  trigger.setAttribute('aria-controls',dialog.id);
  trigger.addEventListener('click', () => {
    drawBitmap(panel, display, {heading, action:'View on screen'});
    panel.querySelector('p').id = 'wm-screen-help';
    panel.querySelector('.pixel-board button').autofocus = true;
    dialog.showModal();
  });
  const close = () => { if (dialog.open) dialog.close(); };
  dialog.querySelector('header button').onclick = close;
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) close();
  });
  dialog.addEventListener('close', () => {
    if (!dialog.open) panel.replaceChildren();
  });
  // Release the native focus trap before the router focuses the next exhibit.
  window.addEventListener('hashchange', close, {capture:true});
}
