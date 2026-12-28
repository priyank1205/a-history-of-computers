import {createCatalog,searchCatalog} from './catalog.js';
import {createVisit,tours} from './visit.js';
import {atrium} from './artwork.js';
import {createTimeMachine} from '../time/machine.js';
import {createWorkshops} from '../workshop/index.js';
import {setupScreen} from './screen.js';

const brand='The Working Museum';
const mark=`<svg class="wm-symbol" viewBox="0 0 46 36" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
 <path fill="#b32b0b" d="M1 9 12 2l11 7v25l-11-7L1 34zM23 9l11-7 11 7v25l-11-7-11 7z"/>
 <path fill="#fa4b18" d="M1 9 12 2v25L1 34zm22 0 11-7v25l-11 7z"/>
 <path fill="#ea3612" d="M34 2l11 7v25l-11-7z"/></svg>`;
const paths={
  search:'M17.5 10.5a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM16 16l5 5',
  save:'M5 21V4q0-1 1-1h12q1 0 1 1v17l-7-4.5Z',
  dice:'M6 3h12q3 0 3 3v12q0 3-3 3H6q-3 0-3-3V6q0-3 3-3ZM7.4 7.4h.9v.9h-.9zm8.3 0h.9v.9h-.9zm-4.15 4.15h.9v.9h-.9zM7.4 15.7h.9v.9h-.9zm8.3 0h.9v.9h-.9z',
  books:'M3 4h5v16H3zM8 4h5v16H8zM14 5l4-1 3.5 15-4 1z',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  lines:'M7 5h14M7 12h14M7 19h14M3 5h.2M3 12h.2M3 19h.2',
  close:'M5 5l14 14M5 19 19 5', menu:'M3 6h18M3 12h18M3 18h18',
  play:'M6 4.5q0-1.5 1.5-.8l12 7.4q1.3.9 0 1.8l-12 7.4q-1.5.7-1.5-.8Z',
  plus:'M5 12h14M12 5v14',done:'m4 12 5 5 11-11',
  clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0Zm-9-5v5l3.6 2',
  link:'M9 15l6-6m-5-2 2-2a5 5 0 0 1 7 7l-2 2M7 10l-2 2a5 5 0 0 0 7 7l2-2',
  route:'M8 5a2.5 2.5 0 1 0-5 0 2.5 2.5 0 1 0 5 0zm13 14a2.5 2.5 0 1 0-5 0 2.5 2.5 0 1 0 5 0zM8 5h9a3.5 3.5 0 1 1 0 7H7a3.5 3.5 0 0 0 0 7h9'
};
const icon=(name,size=20)=>`<svg class="wm-icon wm-i-${name}" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" fill="${name==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
const logo=`<a href="#museum" class="wm-logo">${mark}${brand}</a>`;
const $=id=>document.getElementById('wm-'+id);
const amount=(n,word)=>`${n} ${word}${n===1?'':'s'}`;

export function createMuseum(rooms) {
  const collections=createCatalog(rooms);
  const items=collections.flatMap(c=>c.items).sort((a,b)=>a.year-b.year);
  const names=new Map(collections.map(c=>[c.id,c.name]));
  const visit=createVisit(items);
  const labs=createWorkshops(visit);
  const machine=createTimeMachine(collections,rooms,labs);
  document.getElementById('timeline')?.insertAdjacentHTML('afterend',labs.strip('computers'));
  for(const item of items){
    const w=labs.find(item.key);
    if(w)item.keywords+=' workshop workshops '+w.title;
  }
  const byKey=key=>visit.index.get(key);
  const root=document.createElement('div');
  const siteIcon=document.querySelector('link[rel="icon"]');
  const defaultIcon=siteIcon.href;
  const homeIcon='data:image/svg+xml,'+encodeURIComponent(mark);
  root.hidden=true;
  root.id='wm-hall';
  root.innerHTML=`
   <header class="wm-head">
    ${logo}
    <nav id="wm-nav" aria-label="Museum">
      <a href="#museum/histories">Histories</a><a href="#museum/time">Time Machine</a><a href="#museum/exhibits">All exhibits</a>
      <a href="#museum/workshops">Workshops</a><a href="#museum/tours">Tours</a><button data-about>About</button>
    </nav>
    <div class="wm-tools">
      <a href="#museum/exhibits" aria-label="Search the museum" title="Search the museum (/)" id="wm-find" aria-keyshortcuts="/">${icon('search',22)}<kbd>/</kbd></a>
      <a href="#museum/visit" aria-label="My visit" title="My visit" id="wm-visit">${icon('save')}<span>My visit</span></a>
      <button id="wm-menu" aria-expanded="false" aria-label="Menu" aria-controls="wm-nav">${icon('menu',24)}</button>
    </div>
   </header>
   <div role="main"><div id="wm-entrance" hidden></div><div id="wm-browser" hidden></div></div>
   <footer class="wm-foot">${logo}<a href="#museum/histories">Histories</a><a href="#design/connections">Connections</a><button data-about>About</button><a href="#museum/visit">My visit</a></footer>
   <dialog id="wm-info" aria-labelledby="wm-dialog-title"><form method="dialog"><button aria-label="Close">${icon('close',24)}</button></form><div id="wm-sheet"></div></dialog>`;
  document.body.append(root);
  const dialog=$('info'),entrance=$('entrance'),browser=$('browser'),menu=$('menu');
  let category='',query='',sort='early',list=false,tab='recent',focusSearch=false,route='',activeTour;
  let tourPlace;
  try {tourPlace=JSON.parse(localStorage.getItem('working-museum-tour'));}catch{}
  function rememberTour(tour,key){
    tourPlace=tour?{id:tour.id,key}:null;
    try {
      if(tourPlace)localStorage.setItem('working-museum-tour',JSON.stringify(tourPlace));
      else localStorage.removeItem('working-museum-tour');
    }catch{}
  }
  const closeMenu=()=>menu.setAttribute('aria-expanded','false');
  menu.onclick=()=>menu.setAttribute('aria-expanded',menu.getAttribute('aria-expanded')!=='true');

  // The museum mark always leads home. Each history keeps its own overview,
  // local search, and existing deep links.
  for(const anchor of document.querySelectorAll('.mast .identity,.ds-head .ds-brand')){
    const wrap=document.createElement('div');
    wrap.className='wm-context';
    anchor.before(wrap);
    wrap.innerHTML=`<a class="wm-return" href="#museum" aria-label="${brand} home" title="${brand}">${mark}</a>`;
    wrap.append(anchor);
  }

  function paintSave(button) {
    const key=button.dataset.bookmark,on=visit.saved.has(key),title=byKey(key).title;
    button.setAttribute('aria-pressed',on);
    button.title=on?'Remove from saved':'Save to My visit';
    button.setAttribute('aria-label',`${on?'Remove':'Save'} ${title} ${on?'from':'to'} My visit`);
    button.innerHTML=icon('save',19)+(button.classList.contains('wm-room-save')?`<span>${on?'Saved':'Save'}</span>`:'');
  }
  function saveButton(key) {
    return `<button class="wm-save" data-bookmark="${key}"></button>`;
  }
  function toggleSave(button){
    visit.toggle(button.dataset.bookmark);
    paintSave(button);
    $('visit').classList.toggle('has-saved',visit.saved.size>0);
    if(!root.hidden&&route==='museum/visit')$('saved-tab').textContent='Saved ('+visit.saved.size+')';
    if(!root.hidden&&route==='museum/visit'&&tab==='saved'){
      const n=[...browser.querySelectorAll('.wm-save')].indexOf(button);
      myVisit();
      const actions=browser.querySelectorAll('.wm-save');
      (actions[Math.min(actions.length-1,n)]||$('saved-tab')).focus({preventScroll:true});
    }
  }
  function openInfo(content){
    $('sheet').innerHTML=content;
    dialog.showModal();
    dialog.scrollTop=0;
  }
  function about(){
    openInfo(`<div class="wm-detail-mark">${mark}</div><h2 id="wm-dialog-title">The Working Museum</h2>
      <p>Most museums ask you to keep your hands off. Here, a good visit starts with a small change. Flip a switch, widen a handle or redraw a pixel. Watch what changes with it.</p>
      <p>Each history follows a subject over time. Turn the dial in the <a href="#museum/time">Time Machine</a> to see both histories together. In <a href="#museum/workshops">Workshops</a>, you can write a program, print a textile or play a record. Short tours cross between histories, and <a href="#design/connections">Connections</a> pairs a design decision with the machine behind it.</p>
      <h3>About the exhibits</h3>
      <p>Our models and experiments simplify historical objects to show how they work. The entrance and collection covers are AI-generated illustrations. Each exhibit includes the historical sources behind it.</p>
      <h3>Your visit</h3>
      <p>Use the bookmark to save exhibits. When browser storage is available, your list, recent visits and experiments stay on this device. Press <kbd>/</kbd> here to search both histories.</p>`);
  }
  function tourInfo(tour){
    const steps=tour.stops.map(([key],i)=>{
      const item=byKey(key);
      return `<a data-tour-start="${tour.id}" href="${item.href}"><img src="${item.image}" alt=""><span><small>${names.get(item.collection)} · ${item.date}</small><strong>${item.title}</strong></span>${visit.recent.includes(key)?icon('done',18):''}</a>`;
    }).join('');
    openInfo(`<span class="wm-tag">${icon('route')} Guided tour</span><h2 id="wm-dialog-title">${tour.title}</h2><p>${tour.text}</p>
      <div class="wm-stops">${steps}</div><a class="wm-btn wm-dark" data-tour-start="${tour.id}" href="${byKey(tour.stops[0][0]).href}">${icon('play',16)}Start tour</a>`);
  }
  function buildHome(){
    entrance.innerHTML=`
      <section class="wm-intro" aria-labelledby="wm-title">
        <div class="wm-copy">
          <h1 id="wm-title" tabindex="-1">Please <em>touch</em><br>the exhibits<span>.</span></h1>
          <p>Draw on a Macintosh. Take apart a chair. Explore the history of everyday things, one experiment at a time.</p>
          <div class="wm-actions">
            <a class="wm-btn wm-dark" href="#museum/histories">${icon('books')}Explore histories</a>
            <button class="wm-btn wm-light" id="wm-surprise">${icon('dice')}Surprise me</button>
          </div>
          <div id="wm-resume" hidden></div>
        </div>
        <div class="wm-figure">
          <img alt="Visitors climb a winding orange staircase between a giant Macintosh and a bentwood chair." fetchpriority="high" src="${atrium}" width="1536" height="1024">
          <canvas id="wm-face" hidden width="8" height="8"></canvas>
          <button class="wm-spot" id="wm-mac" aria-label="Draw on the Macintosh">${icon('plus')}<span>Draw on the Macintosh</span></button>
          <a class="wm-spot" id="wm-chair" aria-label="Take apart the Thonet chair" href="#design/thonet">${icon('plus')}<span>Take apart the chair</span></a>
        </div>
      </section>
      <section class="wm-section" id="wm-histories" aria-labelledby="wm-histories-title">
        <div class="wm-heading"><h2 id="wm-histories-title" tabindex="-1">Histories</h2>
          <a href="#museum/exhibits">${icon('grid',17)}All ${items.length} exhibits</a></div>
        <div class="wm-jackets">${collections.map(c=>`<a class="wm-jacket" data-collection="${c.id}" href="${c.href}">
            <img src="${c.jacket||c.items[0].image}" alt="" width="1881" height="836">
            <div><h3><em>A history of</em>${c.name}</h3>
            <p>${amount(c.items.length,'exhibit')}<i></i>${amount(c.eraCount,'era')}</p>
            <span>${icon('play',14)}Enter history</span></div>
         </a>`).join('')}</div>
        ${machine.homeStrip()}
      </section>
      ${labs.strip()}
      <section class="wm-section" id="wm-tours" aria-labelledby="wm-tours-title">
        <div class="wm-heading"><h2 id="wm-tours-title" tabindex="-1">Short tours</h2>
          <a href="#design/connections">${icon('link')}Connections</a></div>
        <div class="wm-tours">${tours.map(t=>`<button data-tour="${t.id}">
           <span class="wm-touring"><img loading="lazy" alt="" src="${byKey(t.cover).image}"></span>
           <span class="wm-tag">${icon('route',17)}${amount(t.stops.length,'stop')}</span>
           <strong>${t.title}</strong><span>${t.text}</span>
         </button>`).join('')}</div>
      </section>`;
    setupScreen($('mac'),$('face'));
    $('surprise').onclick=()=>{
      const fresh=items.filter(i=>!visit.recent.includes(i.key));
      const pool=fresh.length?fresh:items.filter(i=>i.key!==visit.recent[0]);
      location.hash=pool[Math.floor(Math.random()*pool.length)].href;
    };
  }
  function home(){
    if(!entrance.childElementCount)buildHome();
    const last=byKey(visit.recent[0]);
    $('resume').hidden=!last;
    const paused=tours.find(t=>t.id===tourPlace?.id&&last&&tourPlace.key===last.key&&t.stops.some(([k])=>k===last.key));
    if(last)$('resume').innerHTML=`<a href="${visit.link(last.key)}" data-tour-start="${paused?.id||''}">${icon('clock',17)}Resume${paused?' tour':''} <strong>${paused?.title||last.title}</strong></a>`;
    if(labs.latest){
      $('resume').hidden=false;
      $('resume').innerHTML=`<a href="${labs.latest.href}">${icon('clock',17)}Resume workshop <strong>${labs.latest.title}</strong></a>`;
    }
    const target=route==='museum/tours'?$('tours'):route==='museum/histories'?$('histories'):null;
    if(target){
      target.querySelector('h2').focus({preventScroll:true});
      target.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    }else{
      window.scrollTo(0,0);
      $('title').focus({preventScroll:true});
    }
  }
  function gallery(results,container,empty){
    container.className=list?'wm-results wm-list':'wm-results';
    container.innerHTML=results.length?results.map(item=>`
      <article><a href="${route==='museum/visit'?visit.link(item.key):item.href}">
        <span class="wm-preview${item.modelPreview?' wm-rendered':''}"><img src="${item.image}" alt="" loading="lazy"></span>
        <span class="wm-caption"><small>${names.get(item.collection)} <i></i> ${item.date}</small>
        <strong>${item.title}</strong></span>
      </a>${saveButton(item.key)}${labs.find(item.key)?`<a class="wk-catalogue" href="${labs.find(item.key).href}" aria-label="Workshop · ${labs.find(item.key).title}">Workshop ↗</a>`:''}</article>`).join(''):empty;
    container.querySelectorAll('.wm-save').forEach(paintSave);
  }
  function exhibits(){
    browser.innerHTML=`<div class="wm-page-head"><h1 tabindex="-1">All exhibits<span>.</span></h1>
      <div class="wm-views">${['grid','lines'].map((name,i)=>`<button data-view="${i}" aria-label="${i?'List':'Grid'} view">${icon(name,20)}</button>`).join('')}</div>
      </div>
      <div class="wm-filter">
        <label>${icon('search')}<input type="search" aria-label="Search exhibits" id="wm-query" autocomplete="off" placeholder="Search objects, people or ideas"></label>
        <div class="wm-pills" role="group" aria-label="Filter by history"><button data-category="">All</button>${collections.map(c=>`<button data-category="${c.id}">${c.name}</button>`).join('')}</div>
        <select id="wm-sort" aria-label="Sort exhibits"><option value="early">Oldest first</option><option value="late">Newest first</option><option value="title">A – Z</option><option value="score">Relevance</option></select>
      </div>
      <div class="wm-count"><span role="status"></span><button id="wm-clear">Clear filters</button></div>
      <div id="wm-results"></div>`;
    const input=$('query'),order=$('sort');
    function refresh(){
      const onlyWorkshops=/^workshops?$/i.test(query.trim());
      const results=searchCatalog(items.filter(i=>(!category||i.collection===category)&&(!onlyWorkshops||labs.find(i.key))),query);
      if(sort==='title')results.sort((a,b)=>a.title.localeCompare(b.title));
      if(sort==='early'||sort==='late')results.sort((a,b)=>(sort==='early'?1:-1)*(a.year-b.year));
      browser.querySelectorAll('[data-category]').forEach(b=>b.setAttribute('aria-pressed',category===b.dataset.category));
      browser.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',list===!!+b.dataset.view));
      $('clear').hidden=!(query||category);
      order.value=sort;
      browser.querySelector('.wm-count span').textContent=amount(results.length,'exhibit');
      gallery(results,$('results'),`<div class="wm-empty"><h2>No matches</h2><p>Try a shorter search or clear the filters to see every exhibit.</p></div>`);
    }
    order.onchange=()=>{sort=order.value;refresh();};
    browser.querySelectorAll('[data-category]').forEach(b=>b.onclick=()=>{category=b.dataset.category;refresh();});
    browser.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{list=!!+b.dataset.view;refresh();});
    input.value=query;
    input.oninput=()=>{
      if(!query&&input.value)sort='score';
      if(!input.value&&sort==='score')sort='early';
      query=input.value;refresh();
    };
    input.onkeydown=e=>{if(e.key==='Enter')$('results').querySelector('a')?.click();};
    $('clear').onclick=()=>{input.value=query=category='';sort='early';refresh();input.focus();};
    refresh();
  }
  function myVisit(){
    const n=visit.recent.length;
    browser.innerHTML=`<div class="wm-page-head"><h1 tabindex="-1">My visit<span>.</span></h1></div>
      <div class="wm-progress">${collections.map(c=>{
        const count=c.items.filter(item=>visit.recent.includes(item.key)).length;
        return `<a href="${c.href}"><span>${c.name}</span><small>${count} of ${c.items.length} visited</small><progress aria-label="${c.name} visited" max="${c.items.length}" value="${count}"></progress></a>`;
      }).join('')}</div>
      <div class="wm-switch wm-pills" role="group" aria-label="My visit"><button data-tab="recent">Recent<span>ly visited</span> (${n})</button><button id="wm-saved-tab" data-tab="saved">Saved (${visit.saved.size})</button><button data-tab="workshops">Workshops (${labs.size})</button></div>
      <div id="wm-results"></div>
      <p class="wm-storage">Your visit is saved in this browser when local storage is available.</p>`;
    const empty=`<div class="wm-empty">${icon(tab==='saved'?'save':'clock',31)}<h2>${tab==='saved'?'Your collection starts here':'Your first visit'}</h2>
      <p>${tab==='saved'?'Use the bookmark on an exhibit to keep it here.':'Each exhibit you open will appear here so you can pick up where you left off.'}</p>
      <a class="wm-btn wm-dark" href="#museum/exhibits">Browse exhibits</a></div>`;
    const update=()=>{
      browser.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',tab===b.dataset.tab));
      if(tab==='workshops'){$('results').innerHTML=labs.myWork();return;}
      gallery((tab==='recent'?visit.recent:[...visit.saved].reverse()).map(byKey),$('results'),empty);
    };
    browser.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{
      tab=b.dataset.tab;myVisit();browser.querySelector(`[data-tab="${tab}"]`).focus({preventScroll:true});
    });
    update();
  }
  root.addEventListener('click',e=>{
    if(!e.target.closest('#wm-menu'))closeMenu();
    const b=e.target.closest('button');
    if(b?.hasAttribute('data-about'))about();
    if(b?.dataset.bookmark)toggleSave(b);
    if(b?.dataset.tour)tourInfo(tours.find(t=>t.id===b.dataset.tour));
    const a=e.target.closest('a');
    if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    if(a.dataset.tourStart)activeTour=tours.find(t=>t.id===a.dataset.tourStart);
    if(a.hash==='#museum/exhibits'){
      focusSearch=a===$('find');category=query='';sort='early';
    }
    if(a.hash===location.hash){e.preventDefault();show(a.hash.slice(1));}
  });
  window.addEventListener('keydown',e=>{
    if(root.hidden||document.querySelector('dialog[open]'))return;
    if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){closeMenu();menu.focus();}
    if(e.key==='/'&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.target.matches?.('input,textarea,select,[contenteditable]')){
      e.preventDefault();$('find').click();
    }
  });
  document.addEventListener('click',e=>{if(!e.target.closest('.wm-head'))closeMenu();});
  const bar=document.createElement('aside');
  bar.id='wm-guide';
  bar.setAttribute('aria-label','Tour guide');
  const bookmark=document.createElement('button');
  bookmark.className='wm-room-save wm-save';
  bookmark.onclick=()=>toggleSave(bookmark);
  function clearRoom(){
    machine.removeReturn();labs.clearRoom();bookmark.remove();bar.remove();activeTour=null;
  }
  function room(key,hash,controls){
    const item=byKey(key);
    if(!item){clearRoom();labs.room(key,hash);return;}
    visit.open(key,hash);
    if(!controls){clearRoom();return;}
    const host=controls.parentElement;
    controls.before(bookmark);
    bookmark.dataset.bookmark=key;
    paintSave(bookmark);
    labs.room(key,hash,bookmark);
    machine.backAt(hash,host);
    if(!activeTour&&tourPlace?.key===key)activeTour=tours.find(t=>t.id===tourPlace.id);
    const index=activeTour?.stops.findIndex(([k])=>k===key)??-1;
    if(index<0){activeTour=null;bar.remove();return;}
    rememberTour(activeTour,key);
    const {stops,title}=activeTour;
    const next=byKey(stops[index+1]?.[0]);
    bar.innerHTML=`<div><strong>${icon('route',17)}${title} · ${index+1} / ${stops.length}</strong><p>${stops[index][1]}</p></div>
      <a href="${next?next.href:'#museum/tours'}">${next?'Next stop':'Finish tour'}</a>
      <button aria-label="Leave tour" title="Leave tour">${icon('close',18)}</button>`;
    if(!next)bar.querySelector('a').onclick=()=>rememberTour(null);
    bar.querySelector('button').onclick=()=>{bar.remove();activeTour=null;rememberTour(null);};
    host.before(bar);
  }
  function show(id){
    machine.leave();labs.leave();clearRoom();
    closeMenu();if(dialog.open)dialog.close();
    document.body.classList.remove('history-home','expanded-room','design-mode');
    document.body.classList.add('museum-mode');
    root.hidden=false;route=id;
    siteIcon.href=homeIcon;
    const isTime=id==='museum/time'||id.startsWith('museum/time/');
    browser.classList.toggle('tm-active',isTime);
    const isGallery=id==='museum/exhibits',isVisit=id==='museum/visit';
    const isWorkshop=id==='museum/workshops'||id.startsWith('museum/workshops/');
    browser.classList.toggle('wk-detail',isWorkshop&&id.split('/').length>2);
    document.title=(isGallery?'All exhibits · ':isVisit?'My visit · ':'')+brand;
    root.querySelectorAll('.wm-head a:not(.wm-logo):not(#wm-find)').forEach(a=>{
      if(a.hash==='#'+id||(isTime&&a.hash==='#museum/time')||(isWorkshop&&a.hash==='#museum/workshops'))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
    });
    $('visit').classList.toggle('has-saved',visit.saved.size>0);
    entrance.hidden=isGallery||isVisit||isWorkshop||isTime;browser.hidden=!entrance.hidden;
    if(browser.hidden){
      browser.replaceChildren();home();
    }else{
      window.scrollTo(0,0);
      if(isTime)machine.render(browser,id);
      else if(isWorkshop){
        document.title=labs.render(browser,id.split('/')[2])+' · '+brand;
        machine.backAt('#'+id,browser.firstElementChild);
      }
      else if(isGallery)exhibits();else myVisit();
      (isGallery&&focusSearch?$('query'):browser.querySelector('h1')).focus({preventScroll:true});
    }
    focusSearch=false;
  }
  function leave(){
    if(root.hidden)return;
    machine.leave();labs.leave();
    browser.replaceChildren();
    if(dialog.open)dialog.close();
    root.hidden=true;document.body.classList.remove('museum-mode');
    siteIcon.href=defaultIcon;
  }
  return {show,leave,room,clearRoom};
}
