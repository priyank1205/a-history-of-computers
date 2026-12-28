import {createTimeline,hashFor} from './timeline.js';
import {camera,sketch,glyph} from './artwork.js';
import {bindTuner,dial,tuner} from './tuner.js';

const base='#museum/time';
const storage='working-museum-time-v1';
const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const thumb=o=>`<img class="${o.modelPreview?'tm-model':''}" src="${esc(o.image)}" alt="" draggable="false">`;
const homeStrip=()=>`<a class="tm-banner" href="${base}">
  <span><strong>Time Machine<span>.</span></strong><span>Explore both histories together</span></span>
  <span class="tm-sample" aria-hidden="true">${[1946,1956,1969,1973,1984,1990,2007,2014,2023].map(y=>`<i>${y}</i>`).join('')}</span>
  ${dial()}
</a>`;
const playLabel=on=>`${on?glyph.pause:glyph.play}<span>${on?'Pause':'Play'}</span>`;
const artFor=item=>item.key==='design/icons'?sketch():thumb(item);
const nameFor=item=>`<span class="tm-meta"><i class="tm-point tm-${item.collection}"></i>${esc(item.history)}<span>·</span>${esc(item.date)}</span>`;

function object(item,extra){
  const tag=item.href?'a':'button';
  const attrs=item.href?`href="${item.href}" data-tm-exit`:'data-tm-story type="button"';
  return `<div class="tm-object tm-${item.collection}">
    <${tag} ${attrs} class="tm-opening" aria-label="Explore ${esc(item.title)}, ${esc(item.date)}">
      <span class="tm-plate">${artFor(item)}<span class="tm-hot">${glyph.add}</span></span>
      ${nameFor(item)}<strong>${esc(item.title)}</strong>
    </${tag}>
    ${extra.map(e=>`<a data-tm-exit href="${e.href}" class="tm-extra">Also in ${esc(e.date)} · ${esc(e.title)}</a>`).join('')}
  </div>`;
}
function panel(stop){
  const [a,b]=stop.pair;
  const length=stop.digits.length;
  return `<div class="tm-moment ${b?'':'tm-single'}">
    ${object(a,stop.extras.filter(e=>e.collection===a.collection||!b))}
    <div class="tm-focus">
      <h2 class="tm-year ${length>6?'tm-long':length>4?'tm-wide':''}" aria-label="${esc(stop.date)}">
        ${stop.before?`<small>${stop.before}</small>`:''}${stop.digits}${stop.after?`<small>${stop.after}</small>`:''}
      </h2>
      <div class="tm-copy">
        <h3>${esc(stop.title)}</h3><p>${esc(stop.text)}</p>
        <button class="tm-more" data-tm-story>${glyph.full}Look closer</button>
      </div>
    </div>
    ${b?object(b,stop.extras.filter(e=>e.collection!==a.collection)):''}
  </div>`;
}
function pixelCard(){
  return `<div class="tm-pixel">
    <div><svg viewBox="0 0 32 32" aria-hidden="true"><path fill="#232420"/></svg></div>
    <div><strong>One bit per pixel</strong><div role="group" aria-label="Pixels per side">${[8,16,32].map(n=>`<button data-grid="${n}" aria-label="${n} by ${n}">${n} × ${n}</button>`).join('')}</div>
    <output></output></div>
  </div>`;
}
function sheet(stop,labs,timeline){
  function timeLink(item){
    const year=item.key==='computers/macintosh'?1973:item.year;
    const other=timeline.stops.find(s=>s.year===year&&s!==stop);
    return other?`<a href="${hashFor(year)}">Visit ${esc(other.date)}</a>`:'';
  }
  const items=[...stop.pair,...stop.extras];
  const sources=new Map(items.flatMap(i=>i.sources.map(s=>[s.url,s.name])));
  const special=stop.year===1984;
  return `<div class="tm-detail">
    <div class="tm-kicker">${stop.date} · ${stop.pair.every(i=>i.year===stop.year)?'In the same year':'Across time'}</div>
    <h2 id="tm-dialog-title">${esc(stop.title)}</h2>
    ${special?`<p>Apple engineers saw overlapping windows on the Xerox Alto in 1979. The Macintosh that reached desks five years later had its own visual vocabulary. Susan Kare began sketching it on paper.</p>${pixelCard()}`:''}
    ${stop.prompt?`<p>${esc(stop.prompt)}</p>`:''}
    ${items.map(i=>`<article>
       <div class="tm-mini">${thumb(i)}</div>
       <div>${nameFor(i)}<h3>${esc(i.title)}</h3><p>${esc(i.summary)}</p>
        <div class="tm-inline">${i.href?`<a data-tm-exit href="${i.href}">Explore exhibit</a>`:`<a data-tm-exit href="#alto">Explore the Xerox Alto</a>`}
        ${labs.find(i.key)?`<a data-tm-exit href="${labs.find(i.key).href}">Open workshop</a>`:''}
        ${timeLink(i)}</div></div>
    </article>`).join('')}
    <details><summary>Sources &amp; object notes</summary>
      ${[...sources].map(([url,name])=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(name)}</a>`).join('')}
      <p>The dates refer to the objects and events shown. Pairings can illustrate a shared idea across time. A comparison alone is no evidence of influence.${special?' The camera is an original grid exercise inspired by Kare’s method. The drawing and the Macintosh illustration are interpretive.':''}</p>
    </details>
  </div>`;
}
function directory(){
  return `<div class="tm-directory">
    <h2 id="tm-dialog-title">Jump to a date</h2>
    <label>${glyph.find}<input type="search" placeholder="Year, object or person" aria-label="Year, object or person" autocomplete="off" spellcheck="false"></label>
    <div class="tm-count"><span role="status"></span><span>One step per date</span></div>
    <div class="tm-dates"></div>
  </div>`;
}

export function createTimeMachine(collections,rooms,labs){
  const timeline=createTimeline(collections,rooms);
  let dispose,exit,latest;
  try{latest=localStorage.getItem(storage);}catch{}
  const routeFor=id=>id==='museum/time'&&latest?.startsWith('museum/time/')?latest:id;
  const removeReturn=()=>document.getElementById('tm-return')?.remove();
  function backAt(hash,host){
    removeReturn();
    if(!host||exit?.href!==hash)return;
    host.insertAdjacentHTML('beforebegin',`<div id="tm-return"><a href="${exit.route}">${glyph.time}Back to Time Machine <b>${esc(exit.date)}</b></a></div>`);
  }

  function render(browser,route){
    const {list,thread,index:start}=timeline.resolve(routeFor(route));
    exit=null;
    let index=start,playing=false,timer,refresh,copyTimer;
    const page=document.createElement('section');
    page.className='tm-page';
    page.setAttribute('aria-labelledby','tm-title');
    browser.replaceChildren(page);
    page.innerHTML=`<div class="tm-top">
      <h1 id="tm-title" tabindex="-1">Time Machine<span>.</span></h1>
      <div class="tm-actions">
        <button class="tm-jump" aria-label="Jump to date" title="Jump to date" aria-haspopup="dialog">${glyph.index}<span>Jump to date</span></button>
        <button class="tm-play" aria-label="Play timeline" title="Play timeline" aria-pressed="false">${playLabel(false)}</button>
      </div>
    </div>
    <div class="tm-console">
      <div class="tm-view"></div>
      <div class="tm-controls">
        ${tuner()}
        <div class="tm-help">
          <span class="tm-range"></span>
          <p id="tm-help">Drag the scale or turn the dial</p>
          <button class="tm-copylink" aria-label="Copy link to this date" title="Copy link to this date">${glyph.link}<span>Copy link</span></button>
        </div>
      </div>
    </div>
    <div role="status" class="tm-sr"></div>
    <section class="tm-series"><div class="tm-line"><h2>Follow an idea</h2>
      <span>Explore a shorter timeline</span></div>
      <div class="tm-series-grid">${timeline.trails.map(t=>{
        const cover=t.stops.find(s=>s.year===({pattern:1883,hand:1968,page:1990,personal:1979})[t.id])||t.stops[0];
        const item=cover.pair[t.id==='page'?0:1]||cover.pair[0];
        return `<a href="${hashFor(t.stops[0].year,t)}" ${t===thread?'aria-current="true"':''}>
         <div>${thumb(item)}</div>
         <small>${t.stops.length} dates · ${t.stops[0].date} – ${t.stops.at(-1).date}</small>
         <strong>${t.title}</strong><p>${t.text}</p></a>`;
      }).join('')}</div>
    </section>
    <dialog class="tm-dialog" aria-labelledby="tm-dialog-title"><form method="dialog"><button aria-label="Close">${glyph.close}</button></form><div class="tm-sheet"></div></dialog>`;
    const $=sel=>page.querySelector(sel),view=$('.tm-view'),play=$('.tm-play'),modal=$('dialog');
    const current=()=>list[index],address=()=>hashFor(current().year,thread);
    const focusStory=()=>view.querySelector('.tm-more');
    function remember(){
      const hash=address();
      latest=hash.slice(1);
      if(location.hash!==hash){
        try{history.replaceState(history.state,'',hash);}catch{}
      }
      try{localStorage.setItem(storage,latest);}catch{}
    }
    function show(next,moving=false){
      index=next;
      const stop=current();
      const focused=view.contains(document.activeElement);
      view.innerHTML=panel(stop);
      if(focused)focusStory().focus({preventScroll:true});
      $('.tm-range').innerHTML=thread?`<a href="${hashFor(stop.year)}" aria-label="Show all dates at ${esc(stop.date)}">${thread.title} ${glyph.close}</a><span>${index+1} / ${list.length}</span>`:`<span>${index+1} of ${list.length} dates</span>`;
      $('.tm-sr').textContent=stop.date+' · '+stop.title+' · '+stop.pair.map(o=>o.title).join(' and ');
      document.title=stop.date+' · Time Machine · The Working Museum';
      clearTimeout(refresh);clearTimeout(copyTimer);$('.tm-copylink span').textContent='Copy link';
      if(moving)refresh=setTimeout(remember,90);else remember();
    }

    function pause(){
      clearTimeout(timer);
      if(!playing)return;
      playing=false;
      play.innerHTML=playLabel(false);
      play.setAttribute('aria-pressed','false');
      play.setAttribute('aria-label',play.title='Play timeline');
    }
    const scale=bindTuner(page,list,start,show,pause);
    function advance(){
      if(!playing)return;
      if(index===list.length-1){pause();return;}
      scale.set(index+1);
      timer=setTimeout(advance,10000);
    }
    play.onclick=()=>{
      if(playing){pause();return;}
      playing=true;
      play.innerHTML=playLabel(true);
      play.setAttribute('aria-pressed','true');
      play.setAttribute('aria-label',play.title='Pause timeline');
      if(index===list.length-1)scale.set(0);
      timer=setTimeout(advance,10000);
    };
    const hide=()=>{if(document.hidden)pause();};
    const hold=e=>{if(e.target.closest?.('.wm-head,.tm-opening,.tm-more,.tm-series'))pause();};
    document.addEventListener('pointerdown',hold);document.addEventListener('focusin',hold);
    document.addEventListener('visibilitychange',hide);
    function open(content,wide=false){
      pause();
      $('.tm-sheet').innerHTML=content;
      modal.classList.toggle('tm-index',wide);
      modal.showModal();modal.scrollTop=0;
    }
    function story(){
      open(sheet(current(),labs,timeline));
      const graphic=$('.tm-pixel svg');
      if(!graphic)return;
      const buttons=page.querySelectorAll('[data-grid]');
      function draw(size){
        for(const b of buttons)b.setAttribute('aria-pressed',+b.dataset.grid===size);
        graphic.setAttribute('viewBox',`0 0 ${size} ${size}`);
        graphic.firstElementChild.setAttribute('d',camera(size));
        $('.tm-pixel output').textContent=`${size*size} bits · ${size*size/8} bytes`;
      }
      buttons.forEach(b=>b.onclick=()=>draw(+b.dataset.grid));
      draw(32);
    }
    function jump(){
      open(directory(),true);
      const input=$('.tm-directory input'),rows=$('.tm-dates');
      function filter(){
        const results=timeline.search(input.value);
        const near=results.length&&/^\d{4}$/.test(input.value.trim())&&!results.some(s=>s.year===Number(input.value));
        $('.tm-count span').textContent=near?'Nearby dates':results.length+(results.length===1?' date':' dates');
        rows.innerHTML=results.map(s=>`<button data-year="${s.year}" ${s===current()?'aria-current="date"':''}>
           <b>${s.date}</b><span>${esc(s.title)}<small>${[...s.entries,...s.pair.filter(i=>i.year!==s.year)].map(i=>esc(i.title)+(i.year===s.year?'':' ('+esc(i.date)+')')).join(' · ')}</small></span>
        </button>`).join('')||'<p>Try a different year or object.</p>';
        const active=rows.querySelector('[aria-current]');
        rows.scrollTop=active&&!input.value?active.offsetTop-rows.clientHeight*.38:0;
      }
      input.oninput=filter;
      input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();rows.querySelector('button')?.click();}};
      rows.onclick=e=>{
        const button=e.target.closest('button');
        if(!button)return;
        const year=Number(button.dataset.year);
        modal.close();
        const n=list.findIndex(s=>s.year===year);
        if(n>=0)scale.set(n);else location.hash=hashFor(year);
      };
      filter();
      if(!matchMedia('(pointer:coarse)').matches)input.focus({preventScroll:true});
    }
    $('.tm-jump').onclick=jump;
    modal.onclick=e=>{if(e.target===modal)modal.close();};
    page.addEventListener('click',e=>{
      if(e.target.closest('[data-tm-story]'))story();
      const link=e.target.closest('[data-tm-exit]');
      if(link&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){
        remember();
        exit={href:link.hash,route:address(),date:current().date};
        pause();if(modal.open)modal.close();
      }
    });
    $('.tm-copylink').onclick=async()=>{
      pause();remember();
      const link=new URL(address(),location.href).href;
      try{
        await navigator.clipboard.writeText(link);
        $('.tm-copylink span').textContent='Copied';
        $('.tm-sr').textContent='Link copied';
        copyTimer=setTimeout(()=>$('.tm-copylink span').textContent='Copy link',2400);
      }catch{
        open(`<div class="tm-detail"><h2 id="tm-dialog-title">Copy link</h2><input class="tm-url" readonly aria-label="Link to this date" value="${esc(link)}"></div>`);
        $('.tm-url').select();
      }
    };
    dispose=()=>{
      pause();clearTimeout(refresh);clearTimeout(copyTimer);
      scale.leave();document.removeEventListener('visibilitychange',hide);
      document.removeEventListener('pointerdown',hold);document.removeEventListener('focusin',hold);
      if(modal.open)modal.close();
    };
    show(start);
  }
  function leave(){dispose?.();dispose=undefined;removeReturn();}
  return {render,leave,homeStrip,backAt,removeReturn};
}
