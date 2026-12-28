import {eras, history} from './history-data.js';
import {drawBitmap} from './bitmap.js';
import {cover, plates} from './artwork.js';

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
const paths = {
  grid: '<path d="M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z"/>',
  list: '<path d="M8 5h13M8 12h13M8 19h13M3 5h1M3 12h1M3 19h1"/>',
  prior: '<path d="m14.5 5-7 7 7 7"/>',
  next: '<path d="m9.5 5 7 7-7 7"/>',
  play: '<path fill="currentColor" stroke="none" d="M4 3.5q0-2 1.8-1L21 11q1.8 1 0 2L5.8 21.5q-1.8 1-1.8-1z"/>',
  info: '<circle cx="12" cy="12" r="9.5"/><path d="M12 11v6M12 7v.2" stroke-width="2.3"/>',
};
const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24" class="symbol">${paths[name]}</svg>`;

function chapter(era, i, byId) {
  const plate = plates[i];
  const entries = era.rooms.map(id => {
    const note = id === 'param' ? 'Parallel path · India' : id === 'quantum' ? 'Experimental branch' : '';
    return `<button data-history-room="${id}">
      <span class="event-date">${esc(byId.get(id).date)}</span>
      <span><strong>${esc(history[id].title)}</strong>${note ? `<small>${note}</small>` : ''}</span>
      ${icon('next')}
    </button>`;
  }).join('');
  return `<section class="era-story" id="era-${era.id}" aria-labelledby="era-title-${i}" tabindex="-1">
    <div class="era-story-copy">
      <span class="history-eyebrow">Era 0${i+1} <b>/</b> ${esc(era.range)}</span>
      <h2 id="era-title-${i}">${esc(era.title)}</h2>
      <p class="era-summary">${esc(era.summary)}</p>
      <button class="era-feature" data-history-room="${plate.room}">
        <img loading="lazy" alt="" width="480" height="320" src="${plate.src}">
        <span>${icon('play')} Explore ${esc(history[plate.room].title)}</span>
      </button>
    </div>
    <div class="era-contents">
      <p class="era-question">${esc(era.question)}</p>
      <div class="era-room-list">${entries}</div>
    </div>
  </section>`;
}

export function historyMarkup(rooms) {
  const byId = new Map(rooms.map(room => [room.id, room]));
  return `
    <header class="history-cover">
      <div class="cover-copy">
        <div class="history-eyebrow"><span class="pixels" aria-hidden="true"></span>An interactive exhibition</div>
        <h1>A history of<br>computers<span class="period">.</span></h1>
        <p>From counting tables to AI chips, explore seven eras of computing through 32 hands&#8209;on exhibits.</p>
        <div class="history-cover-actions">
          <button id="begin-history" class="primary">${icon('play')}Begin the journey</button>
          <button id="browse-history" class="secondary">${icon('grid')}Browse exhibits</button>
          <button id="resume-history" class="secondary" hidden></button>
        </div>
      </div>
      <div class="showcase" role="group" aria-label="Featured objects" aria-roledescription="carousel">
        <div class="plate-field">
          <span class="registration" aria-hidden="true"></span>
          <button id="plate-open" aria-label="About the Apple Macintosh">
            <img width="1536" height="1024" id="plate" src="${cover.src}" alt="${cover.alt}" fetchpriority="high" draggable="false">
            <span class="screen-art" aria-hidden="true"><canvas width="8" height="8" id="drawing" hidden></canvas></span>
          </button>
          <span class="registration" aria-hidden="true"></span>
        </div>
        <div class="plate-control">
          <button class="plate-turn" id="plate-prev" aria-label="Previous featured object">${icon('prior')}</button>
          <button id="plate-label" aria-live="polite" aria-atomic="true"></button>
          <button class="plate-turn" id="plate-next" aria-label="Next featured object">${icon('next')}</button>
        </div>
      </div>
    </header>
    <section id="timeline" aria-labelledby="timeline-title" tabindex="-1">
      <div class="era-toolbar">
        <h2 id="timeline-title">Explore by era</h2>
        <button id="timeline-format" aria-pressed="false" aria-controls="era-options">
          ${icon('list')} List view
        </button>
      </div>
      <nav class="history-procession" id="era-options" aria-label="Seven eras in computing history">
        ${eras.map((era,i)=>`<button data-open-era="${era.id}">
          <span class="procession-art"><img alt="" width="450" height="300" src="${plates[i].src}" draggable="false"></span>
          <span class="timeline-mark" aria-hidden="true"></span>
          <span class="era-range">${esc(era.range)}</span>
          <strong>${esc(plates[i].short)}</strong>
          <span class="era-count">${era.rooms.length} exhibits ${icon('next')}</span>
        </button>`).join('')}
      </nav>
      <a class="tm-side" href="#museum/time">Time Machine <span>Explore Computers and Design together</span></a>
    </section>
    <div class="era-stories">${eras.map((era,i)=>chapter(era,i,byId)).join('')}</div>
    <footer class="history-afterword">
      <div><div class="history-eyebrow"><span class="pixels" aria-hidden="true"></span>About this collection</div>
      <h2>The people behind<br>the machines<span>.</span></h2></div>
      <div><p>Weavers stored patterns in cards. Teams of people divided the work of calculating tables. Programmers traced the paths of pulses through a room full of equipment. Their stories overlap, often across continents.</p>
        <p>These illustrations and working models simplify the originals. Open an exhibit’s object record to see the evidence behind it.</p>
        <button id="history-all-exhibits" class="secondary">${icon('grid')}Browse all ${rooms.length} exhibits</button>
      </div>
    </footer>
    <div class="end-nav"><button id="back-top">Back to top</button><button id="credits">Sources &amp; credits</button></div>`;
}

export function wireOverview({go, index, showHistory, openPanel}) {
  const $ = id => document.getElementById(id);
  const objects = [cover,...plates];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const showcase = document.querySelector('.showcase');
  let active = 0;
  function turn(delta) {
    active = (active + delta + objects.length) % objects.length;
    const obj = objects[active];
    $('plate').src = obj.src;
    $('plate').alt = obj.alt || 'Illustration of ' + obj.name;
    $('plate-open').setAttribute('aria-label', active ? 'About ' + obj.name : 'Apple Macintosh · Draw on the screen');
    $('plate-label').innerHTML = `<span>${esc(obj.name)}</span><b aria-hidden="true"></b>${esc(obj.date)} ${icon('info')}`;
    showcase.dataset.cover = String(!active);
    if (delta && !reduced.matches) {
      $('plate').animate?.([{opacity:0, transform:'translateX('+delta*14+'px)'}, {opacity:1,transform:'none'}],{duration:260,easing:'ease-out'});
    }
  }
  turn(0);
  $('plate-prev').onclick = () => turn(-1);
  $('plate-next').onclick = () => turn(1);
  showcase.onkeydown = e => {
    if (['ArrowRight','ArrowLeft'].includes(e.key)) {
      e.preventDefault();
      turn(e.key === 'ArrowRight' ? 1 : -1);
    }
  };
  let start = null, swiped = false;
  $('plate-open').onpointerdown = e => {
    swiped = false;
    start = [e.clientX,e.clientY];
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  $('plate-open').onpointercancel = () => { start = null; };
  $('plate-open').onpointerup = e => {
    if (!start) return;
    const dx = e.clientX - start[0];
    if (Math.abs(dx) > Math.max(35,Math.abs(e.clientY-start[1]))) {
      swiped = true;
      turn(dx < 0 ? 1 : -1);
    }
    start = null;
  };
  $('plate-open').onclick = $('plate-label').onclick = e => {
    if (swiped && e.currentTarget === $('plate-open') && e.detail) return;
    const obj = objects[active];
    const target = obj.room || 'alto';
    const description = active ? history[target].summary :
      'Apple introduced the Macintosh in 1984. With a mouse, a user could point to an icon, open a window or draw a picture. A decade earlier, researchers at Xerox PARC were experimenting with many of the same ideas on the Alto.';
    $('drawer-body').innerHTML = `
      <span class="history-eyebrow">Illustration · ${esc(obj.date)}</span>
      <h2 id="drawer-title">${esc(obj.name)}</h2>
      ${active?`<img class="detail-plate" src="${obj.src}" alt="${esc($('plate').alt)}">`:'<section id="bitmap-editor"></section>'}
      <p>${esc(description)}</p>
      ${active ? '' : '<p><a href="https://www.computerhistory.org/revolution/personal-computers/17/303/1203" target="_blank" rel="noopener">Computer History Museum object record</a></p>'}
      <button id="related-exhibit">Explore ${esc(history[target].title)}</button>
      <p class="source-footnote">This is an AI-generated illustration. The details and display are interpretive.</p>`;
    if(!active)drawBitmap($('bitmap-editor'),$('drawing'));
    $('related-exhibit').onclick = () => go(target,true,true);
    openPanel('notes');
  };
  $('timeline-format').onclick = () => {
    const list = $('era-options').classList.toggle('is-list');
    $('timeline-format').setAttribute('aria-pressed', String(list));
    $('timeline-format').innerHTML = list ? icon('grid') + ' Gallery view' : icon('list') + ' List view';
  };
  $('timeline-link').onclick = () => showHistory(true,'timeline');
  $('back-top').onclick = () => showHistory();
  $('credits').onclick = () => $('notes').click();
  $('browse-history').onclick = index;
  // Let the underline follow readers who scroll instead of using the nav.
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!document.body.classList.contains('history-home')) return;
      const inTimeline = !entry.isIntersecting && entry.boundingClientRect.bottom < 145;
      $(inTimeline ? 'gallery' : 'timeline-link').removeAttribute('aria-current');
      $(inTimeline ? 'timeline-link' : 'gallery').setAttribute('aria-current', 'page');
    }, {rootMargin:'-105px 0px 0px'});
    observer.observe(document.querySelector('.history-cover'));
  }
  const menu = $('menu');
  const hideMenu = () => menu.setAttribute('aria-expanded','false');
  menu.onclick = () => {
    const expanded = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(expanded));
    if (expanded) $('gallery').focus();
  };
  document.addEventListener('click', e => {
    if (!menu.contains(e.target)) hideMenu();
  });
  document.addEventListener('focusin', e => {
    if (!e.target.closest('.mast')) hideMenu();
  });
  const search = () => {
    index();
    $('find-room').focus();
  };
  $('search').onclick = search;
  window.addEventListener('keydown', e => {
    if (document.body.matches('.design-mode,.museum-mode')) return;
    if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      hideMenu();
      menu.focus();
    }
    if (e.key === '/' && !e.ctrlKey && !e.altKey && !e.metaKey && !$('drawer').open &&
        !document.activeElement?.matches('input,textarea,select,[contenteditable]')) {
      e.preventDefault();
      search();
    }
  });
}
