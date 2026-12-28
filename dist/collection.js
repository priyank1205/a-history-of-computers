import {createMuseum} from './museum/home.js';
import {createDesign} from './design/museum.js';
import early from './early.js';
import mid from './mid.js';
import modern from './modern.js';
import frontier from './frontier.js';
import {storyFor} from './stories.js';
import {eras as galleries,history as histories,eraFor} from './history-data.js';
import {historyMarkup, wireOverview} from './history-views.js';

import {plates, previews} from './artwork.js';

const opening={id:'table',title:'The Counting Table',date:'Hand reckoning',year:-Infinity,topic:'Represent a number'};
const pascal={id:'pascaline',title:'Pascal’s Calculator',date:'1652',year:1652,topic:'Represent a number'};
export const rooms=[opening,...early,pascal,...mid,...modern,...frontier].sort((a,b)=>a.year-b.year);
for(const r of rooms)r.title=histories[r.id].title;
const chapter=r=>eraFor(r.id);
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const key='history-rooms-v2';
const objectFirst=new Set(['antikythera','slide-rule','human-computers','jacquard','analytical-engine','hollerith','relay','eniac','baby','ctss','system360','chip4004','alto','altair','web','mobile','param','exascale']);

export function collection(legacy,stopLegacy,legacyId,legacyState={}){
 const main=document.querySelector('main'),study=document.createElement('section');
 const homeSection=document.createElement('section');homeSection.id='history-home';homeSection.hidden=true;homeSection.innerHTML=historyMarkup(rooms);main.prepend(homeSection);
 const backHistory=document.createElement('button');backHistory.id='back-history';backHistory.textContent='Overview';document.querySelector('.chapter-strip').prepend(backHistory);
 const legacyPeople=document.createElement('p');legacyPeople.id='legacy-people';legacyPeople.className='people-line';document.querySelector('.legacy-heading .heading-description').insertBefore(legacyPeople,$('inspect-notes'));
 study.id='study';study.hidden=true;study.setAttribute('aria-labelledby','study-title');main.insertBefore(study,main.querySelector('.journey'));
 study.innerHTML=`
 <div class="exhibit-heading study-heading"><div class="heading-title"><div class="heading-meta"><span id="study-number"></span><small id="study-date"></small></div><h1 id="study-title" tabindex="-1"></h1></div><div class="heading-description"><p id="study-intro"></p><p id="study-people" class="people-line"></p><button id="study-notes">Object record</button></div></div>
 <div class="workbench">
 <div class="model-column"><div class="study-stage">
   <div class="study-view"><div class="study-switch" role="group" aria-label="Exhibit view"><button id="solid-view" aria-pressed="false">3D model</button><button id="trace-view" aria-pressed="true">How it works</button></div><div class="object-space"><canvas id="diagram" role="img"></canvas><canvas id="solid" role="img" hidden></canvas><div id="web-lab" hidden></div><p id="model-message" hidden role="status">Preparing the object…</p></div><div class="figure-foot"><span id="figure-name"></span><div><button hidden id="reset-model" aria-label="Reset object camera">Reset view</button><button hidden id="rotate-model" aria-label="Rotate object camera">Rotate</button></div></div></div>
 </div>
 <div class="model-tools" id="model-tools" hidden><div class="model-tool-buttons" role="group" aria-label="3D model controls"><button id="explode-model" aria-pressed="false">Exploded view</button><button id="zoom-model-in" aria-label="Zoom in on the model" title="Zoom in">+</button><button id="zoom-model-out" aria-label="Zoom out from the model" title="Zoom out">−</button><button id="auto-model" aria-pressed="false">Turntable</button></div><label class="component-selector"><span>Inspect</span><select id="model-components" aria-label="Select a 3D component"><option value="">Choose a component</option></select></label></div>
 <aside class="component-inspector" id="component-inspector" hidden><div><h3 id="component-title">Explore the object</h3><p id="component-description">Drag to rotate, scroll or pinch to zoom. Select a component to inspect it; double-click to move closer.</p></div><button id="focus-component" hidden>Focus this component</button></aside>
 </div>
 <div class="control-column">
 <div class="study-console"><div class="live-step"><small id="study-phase"></small><h2 id="study-action"></h2><p id="study-caption" role="status" aria-live="polite"></p></div><div class="readout"><span>LIVE READING</span><output id="study-value"></output></div></div>
 <div class="study-controls"><div class="input-control"><span id="input-name"></span><select id="study-input"></select><div id="input-options" role="group"></div></div><div class="transport"><button id="study-back" class="minor" aria-label="Step backward">←</button><button id="study-play" class="primary"></button><button id="study-step" class="minor" aria-label="Step forward">→</button><label class="tempo"><span>Speed</span><select id="study-speed" aria-label="Demonstration speed"><option value="1">1×</option><option value="0.5">½×</option><option value="0.25">¼×</option></select></label></div></div>
 <details class="inspection" id="inspection"><summary><span>Inspect the sequence</span><span class="inspection-plus" aria-hidden="true">+</span></summary><div class="sequence"><div id="study-stops" role="group" aria-label="Demonstration phases"></div><label class="scrubber"><span>Rewind</span><input id="study-scrub" type="range" min="0" max="1000" value="0" aria-label="Rewind or advance demonstration"><span id="scrub-percent">0%</span></label></div></details></div></div>`;

 // Keep the controls close to the object. The full text and attribution follow it.
 for(const heading of main.querySelectorAll('.exhibit-heading')){
   const info=heading.querySelector('.heading-description');
   const source=info.querySelector('button');
   source.classList.add('open-record');
   if(!source.querySelector('i'))source.prepend($('inspect-notes').querySelector('i').cloneNode(true));
   heading.append(source);
   heading.nextElementSibling.after(info);
 }
 const quick=document.createElement('div');
 quick.className='room-links';
 quick.innerHTML='<button id="earlier" aria-label="Previous exhibit"><svg viewBox="0 0 24 24" class="symbol" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></button><button id="later" aria-label="Next exhibit"><svg viewBox="0 0 24 24" class="symbol" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button>';
 document.querySelector('.chapter-strip').append(quick);
 $('earlier').onclick=()=>$('previous-room').click();
 $('later').onclick=()=>$('next-room').click();
 const map=document.createElement('nav');map.id='time-map';map.setAttribute('aria-label','Exhibition timeline');
 map.innerHTML=`<div class="time-map-head"><span class="eyebrow">Your progress</span><span id="visit-count"></span></div><div class="era-tabs">${galleries.map((g,i)=>`<button data-era="${i}"><span class="era-number">0${i+1}</span><span>${esc(plates[i].short)}<small>${esc(g.range)}</small></span></button>`).join('')}</div><div class="time-track">${rooms.map((r,i)=>`<button data-stop="${r.id}" aria-label="${esc(r.title+', '+r.date)}" title="${esc(r.title+' · '+r.date)}"><span></span><i>${String(i+1).padStart(2,'0')}</i></button>`).join('')}</div>`;
 main.insertBefore(map,study);
 const essay=document.createElement('section');essay.id='story';essay.setAttribute('aria-labelledby','story-question');
 essay.innerHTML='<div class="story-question"><span class="eyebrow">A turning point</span><h2 id="story-question"></h2></div><div class="story-change"><div><small>Before</small><p id="story-before"></p></div><span class="change-arrow" aria-hidden="true">→</span><div><small>After</small><p id="story-after"></p></div></div><div class="story-insight"><span class="insight-mark" aria-hidden="true">↳</span><p id="story-insight"></p><button id="story-inside">See it happen ↗</button></div>';
 main.insertBefore(essay,main.querySelector('.journey'));main.insertBefore(map,essay);
 const journey=main.querySelector('.journey');journey.innerHTML='<section class="history-transition"><div><span class="history-eyebrow" id="transition-date"></span><h2 id="transition-title"></h2><p id="transition-context"></p></div><div class="transition-controls"><button class="primary" id="next-room"></button><button id="previous-room"></button><button id="all-rooms">View collection</button></div></section><div class="thread-nav"><div><span class="eyebrow">Follow an idea</span><button id="thread-link"></button></div><button id="thread-back" hidden>↶ Return to departure point</button></div>';
 const footer=document.createElement('footer');footer.className='museum-footer';footer.innerHTML='<span>A history of computers</span><p>Original working studies. Illustrative models based on historical sources.</p><button id="footer-index">Explore all 32 exhibits ↗</button>';main.append(footer);

 const drawer=$('drawer'),body=$('drawer-body');let room=opening,record={},states={},trail=[],visited=new Set(),timer=0,solid=null,loading=null,serial=0,lastId=null,indexEra=-1,lastPhase=-1,selectedComponent=null;
 try{const saved=JSON.parse(localStorage.getItem(key)||sessionStorage.getItem('history-rooms-v1')||'null');if(saved&&typeof saved.states==='object'&&saved.states&&!Array.isArray(saved.states))states=saved.states;if(Array.isArray(saved?.trail))trail=saved.trail.filter(v=>v&&rooms.some(r=>r.id===v.id)).slice(-24);if(Array.isArray(saved?.visited))visited=new Set(saved.visited.filter(id=>rooms.some(r=>r.id===id)));lastId=saved?.lastId;}catch{}
 function persist(){try{const value=JSON.stringify({states,trail,visited:[...visited],lastId:lastId});localStorage.setItem(key,value);}catch{}}
 const threads=[
  ['Follow the carry',['table','place-value','pascaline','binary','eniac','chip4004']],
  ['Follow an instruction',['jacquard','analytical-engine','tape','baby','fortran','altair']],
  ['Follow a bit',['relay','transistor','core','planar']],
  ['Follow a request',['ctss','arpanet','internet','web','mobile']],
  ['Follow a unit of work',['human-computers','param','mapreduce','exascale','accelerator']]
 ];
 function related(){for(const [name,list] of threads)if(list.includes(room.id))return [name,list[(list.indexOf(room.id)+1)%list.length]];const others=rooms.filter(r=>r.topic===room.topic&&r!==room);return others.length?['Follow '+room.topic.toLowerCase(),others[0].id]:['Continue the chronology',rooms[(rooms.indexOf(room)+1)%rooms.length].id];}
 function setText(id,value){if($(id).textContent!==String(value))$(id).textContent=value;}
 function rail(){museum.room('computers/'+room.id,'#'+room.id,quick);design.related(room.id);const i=rooms.indexOf(room),prev=rooms[i-1],next=rooms[i+1],g=chapter(room);const link=related(),destination=rooms.find(r=>r.id===link[1]);
  $('earlier').disabled=!prev;
  $('earlier').title=prev?'Previous · '+prev.title:'First exhibit';
  $('later').title=next?'Next · '+next.title:'Back to overview';
  $('later').setAttribute('aria-label',next?'Next exhibit':'Back to overview');
  $('previous-room').textContent=prev?'← '+prev.title:'The beginning';$('previous-room').disabled=!prev;
  $('next-room').textContent=next?'Continue to '+next.title:'Return to overview';
  setText('transition-date',next?(chapter(next)!==g?'Next era · ':'Next selected moment · ')+next.date:'The frontier · November 2026');setText('transition-title',next?next.title:'The story continues.');setText('transition-context',next?histories[next.id].connection:'This edition ends with selected deployed systems and experiments, not a prediction of a single successor. Return to the full chronology to explore another path.');
  $('all-rooms').textContent=String(i+1).padStart(2,'0')+' / '+rooms.length+' · All exhibits';$('thread-link').innerHTML='<span>'+esc(link[0])+'</span><strong>'+esc(destination.title)+' ↗</strong>';$('thread-back').hidden=!trail.length;
  document.querySelector('.chapter-strip>span').innerHTML='<b class="copper">ERA '+String(g+1).padStart(2,'0')+'</b><span class="rule"></span>'+esc(galleries[g].title);
  const h=histories[room.id];if(room.run){setText('study-intro',h.summary);setText('study-people',h.people);}else{setText('description',h.summary);setText('legacy-people',h.people);$('title').textContent=h.title;}
  document.body.dataset.era=galleries[g].id;
  $('notes').textContent='About';
  setText('visit-count',visited.size+' of '+rooms.length+' visited');
  map.querySelectorAll('[data-era]').forEach(b=>{b.setAttribute('aria-current',Number(b.dataset.era)===g?'true':'false');});
  map.querySelectorAll('[data-stop]').forEach(b=>{const active=b.dataset.stop===room.id;b.setAttribute('aria-current',active?'step':'false');b.classList.toggle('visited',visited.has(b.dataset.stop));});
  for(const row of map.querySelectorAll('.era-tabs,.time-track')){
    const active=row.querySelector('[aria-current]:not([aria-current="false"])');
    if(active&&row.clientWidth<row.scrollWidth){
      row.scrollLeft+=active.getBoundingClientRect().left-row.getBoundingClientRect().left-(row.clientWidth-active.offsetWidth)/2;
    }
  }
  if(!room.run)$('folio').textContent='Exhibit '+String(i+1).padStart(2,'0')+' / '+rooms.length+' · '+(room.id==='table'?'Hand reckoning':'France, 1652');
  const story=storyFor(room.id);for(const field of ['question','before','after','insight'])setText('story-'+field,story[field]);
  $('story-inside').hidden=!room.run;
 }
 function openPanel(type){
   drawer.dataset.panel=type;
   if(!drawer.open)drawer.showModal();
   drawer.scrollTop=0;
 }
 drawer.addEventListener('click', event => {
   if(event.target!==drawer)return;
   const {left,right,top,bottom}=drawer.getBoundingClientRect();
   if(event.clientX<left||event.clientX>right||event.clientY<top||event.clientY>bottom)drawer.close();
 });
 function index(){stop();stopLegacy();indexEra=-1;body.innerHTML=`<div class="collection-heading"><div><h2 id="drawer-title">Exhibits</h2></div><p id="result-total" role="status"></p>
  <div class="preview-choice" role="group" aria-label="Catalogue previews">
    <button aria-pressed="true" id="preview-models">Models</button>
    <button aria-pressed="false" id="preview-diagrams">Diagrams</button>
  </div></div><div class="collection-filter"><label class="search-label"><span aria-hidden="true"><svg class="symbol" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg></span><input id="find-room" type="search" placeholder="Search by machine, person, date or idea…" aria-label="Find an exhibit"></label><div id="index-filters" role="group" aria-label="Filter by gallery"><button data-filter="-1">All exhibits</button>${galleries.map((g,i)=>`<button data-filter="${i}">${esc(plates[i].short)}</button>`).join('')}</div></div><div id="index-rooms"></div>`;
  const normalize = text => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’']/g,'').trim();
  let diagrams=false;
  for(const id of ['preview-models','preview-diagrams'])$(id).onclick=()=>{
    diagrams=id==='preview-diagrams';
    $('preview-diagrams').setAttribute('aria-pressed',diagrams);
    $('preview-models').setAttribute('aria-pressed',!diagrams);
    filter();
  };
  function filter(){const q=normalize($('find-room').value).split(/\s+/);let count=0;let result='';galleries.forEach((g,i)=>{if(indexEra!==-1&&indexEra!==i)return;const items=rooms.filter(r=>chapter(r)===i&&q.every(term=>normalize([g.title,plates[i].short,r.title,r.date,r.topic,r.region,r.intro,histories[r.id].people,histories[r.id].summary].join(' ')).includes(term)));count+=items.length;if(items.length)result+=`<section class="index-gallery"><div class="index-gallery-head"><div><small>ERA 0${i+1} · ${esc(g.range)}</small><h3>${esc(g.title)}</h3></div><p>${esc(g.summary)}</p></div><div class="exhibit-grid">${items.map(r=>`<button data-room="${r.id}" class="exhibit-card"><div class="exhibit-preview">${diagrams?`<canvas data-preview="${r.id}" width="600" height="340" aria-hidden="true"></canvas>`:`<img src="${previews[r.id]}" loading="lazy" width="540" height="328" alt="">`}<span class="preview-number">${String(rooms.indexOf(r)+1).padStart(2,'0')}</span>${visited.has(r.id)?'<span class="preview-seen">Visited</span>':''}</div><div class="exhibit-card-copy"><small>${esc(r.date)}</small><h4>${esc(r.title)}</h4><p>${esc(storyFor(r.id).question)}</p></div></button>`).join('')}</div></section>`;});
   $('index-rooms').innerHTML=result||'<div class="no-results"><h3>No exhibits found.</h3><p>Try “memory”, “1948”, “switch”, or a different gallery.</p></div>';body.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.filter)===indexEra));
   for(const b of $('index-rooms').querySelectorAll('[data-room]'))b.onclick=()=>go(b.dataset.room,true,true);
   for(const c of $('index-rooms').querySelectorAll('[data-preview]')){const r=rooms.find(r=>r.id===c.dataset.preview),ctx=c.getContext('2d');if(!ctx)continue;ctx.save();try{if(r.draw)r.draw(ctx,0,r.steps.length-1,r.steps.length-1);else drawLegacyPreview(ctx,r.id);}finally{ctx.restore();}}
   setText('result-total',count+' of '+rooms.length+' exhibits');$('index-rooms').setAttribute('aria-label',count+' exhibits');
  }
  filter();$('find-room').oninput=filter;for(const b of body.querySelectorAll('[data-filter]'))b.onclick=()=>{indexEra=Number(b.dataset.filter);filter();};openPanel('collection');
 }
 function notes(){stop();body.innerHTML='<span class="eyebrow">OBJECT RECORD / '+String(rooms.indexOf(room)+1).padStart(2,'0')+'</span><h2 id="drawer-title">'+esc(room.title)+'</h2><p class="record-date">'+esc(room.date)+' · '+esc(room.region)+'</p><h3>Inside the mechanism</h3><p>'+esc(room.note)+'</p><h3>Reading this model</h3><p>Original schematic geometry and a bounded, step-by-step demonstration. Use the mechanism view to trace the selected input; the object view shows the physical form. The geometry simplifies historical layouts and scale.</p><h3>Evidence & further reading</h3><a class="source-card" href="'+esc(room.url)+'" target="_blank" rel="noopener">'+esc(room.source)+' <span>↗</span></a><p class="source-footnote">The source documents the history or operating principle. It is separate from this original teaching model.</p>';const h=histories[room.id];body.insertAdjacentHTML('beforeend','<h3>People, place & purpose</h3><p>'+esc(h.people)+'</p><p>'+esc(h.purpose)+'. '+esc(h.summary)+'</p>'+(h.extra?'<p><a href="'+esc(h.extra.url)+'" target="_blank" rel="noopener">'+esc(h.extra.name)+' ↗</a></p>':''));openPanel('notes');}
 function stop(){if(timer)cancelAnimationFrame(timer);timer=0;if(room.run){$('study-play').textContent=record.t>=room.steps.length-1?'Replay':'Run demonstration';$('study-play').setAttribute('aria-label',$('study-play').textContent);}}
 function paint(){if(!room.run)return;if(room.id==='web'&&!record.solid){paintWeb();return;}if(record.solid&&solid){solid.show(room,record.option,Math.floor(record.t),record.t);return;}
  const c=$('diagram'),bounds=c.getBoundingClientRect();if(!bounds.width||!bounds.height)return;const dpr=Math.min(devicePixelRatio,2),w=Math.round(bounds.width*dpr),h=Math.round(bounds.height*dpr);if(c.width!==w||c.height!==h){c.width=w;c.height=h;}const ctx=c.getContext('2d'),scale=Math.min(w/600,h/340);ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w,h);ctx.setTransform(scale,0,0,scale,(w-600*scale)/2,(h-340*scale)/2);ctx.save();try{room.draw(ctx,record.option,Math.floor(record.t),record.t);}finally{ctx.restore();}
 }
 function syncScrub(){const ratio=record.t/(room.steps.length-1);$('study-scrub').value=Math.round(ratio*1000);$('study-scrub').style.setProperty('--progress',ratio*100+'%');setText('scrub-percent',Math.round(ratio*100)+'%');$('study-scrub').setAttribute('aria-valuetext',room.steps[Math.floor(record.t)]+', '+Math.round(ratio*100)+' percent');}
 function status(){const step=Math.floor(record.t),data=room.run(record.option,step);setText('study-phase','STEP '+String(step+1).padStart(2,'0')+' / '+String(room.steps.length).padStart(2,'0'));setText('study-action',room.steps[step]);setText('study-caption',data.caption);setText('study-value',data.value);$('study-step').disabled=step>=room.steps.length-1;$('study-back').disabled=record.t<=0;setText('study-play',timer?'Pause':step===room.steps.length-1?'Replay':reduced.matches?'Next phase':record.t>0?'Resume':'Run demonstration');$('study-play').setAttribute('aria-label',$('study-play').textContent);[...$('study-stops').children].forEach((b,i)=>{b.setAttribute('aria-pressed',i===step);b.classList.toggle('complete',i<step);});syncScrub();lastPhase=step;}
 async function view(mode){if(!mode){solid?.setAuto(false);$('auto-model').setAttribute('aria-pressed',false);}const nonce=++serial;record.solid=mode;let failed=false;
  $('model-message').hidden=!mode||!!solid;$('solid-view').setAttribute('aria-busy',mode&&!solid?'true':'false');
  if(mode&&!solid){try{loading??=import('./collection-model.js').then(m=>m.createModelViewer($('solid'),{onPart:componentSelected,onModel:componentsAvailable,onAction:modelAction}));solid=await loading;if(!solid)throw Error();}catch{mode=false;failed=true;$('solid-view').disabled=true;$('solid-view').title='This browser could not start WebGL';}}
  if(nonce!==serial||!room.run)return;record.solid=mode;study.classList.toggle('mechanism-view',!mode);$('model-message').hidden=true;$('solid-view').setAttribute('aria-busy','false');$('diagram').hidden=mode||room.id==='web';$('solid').hidden=!mode;$('web-lab').hidden=mode||room.id!=='web';$('model-tools').hidden=!mode;$('component-inspector').hidden=!mode||!selectedComponent;for(const id of ['rotate-model','reset-model'])$(id).hidden=!mode;$('solid-view').setAttribute('aria-pressed',mode);$('trace-view').setAttribute('aria-pressed',!mode);setText('figure-name',mode?'Drag to rotate · Pinch or scroll to zoom':failed?'3D unavailable · Interactive diagram':room.id==='alto'?'Choose a pixel to trace its memory address':room.id==='web'?'Interactive document · Illustrative content':'Working diagram · Change the input to experiment');paint();if(mode&&solid){solid.setExploded(!!record.exploded);$('explode-model').setAttribute('aria-pressed',!!record.exploded);}persist();
 }
 function inputControls(){const custom=['binary','jacquard','tape'].includes(room.id);$('study-input').hidden=custom;const box=$('input-options');box.hidden=!custom;box.setAttribute('aria-label',room.input);box.innerHTML='';
  if(custom){let bits=room.id==='binary'?room.options[record.option].split(' + '):room.id==='jacquard'?room.options[record.option].split(' · ').pop().split(''):room.options[record.option].split('');
   box.className='bit-controls '+(room.id==='jacquard'?'card-controls':'');bits.forEach((value,i)=>{const b=document.createElement('button');b.innerHTML='<small>'+esc(room.id==='binary'?'AB'[i]:room.id==='jacquard'?'WARP '+(i+1):'CELL '+(i+1))+'</small><span>'+value+'</span>';b.setAttribute('aria-label',(room.id==='binary'?'Input '+'AB'[i]:room.id==='jacquard'?'Card hole '+(i+1):'Tape cell '+(i+1))+': '+value);b.setAttribute('aria-pressed',value==='1');b.onclick=()=>{bits[i]=value==='1'?'0':'1';const pattern=bits.join(room.id==='binary'?' + ':'');const option=room.options.findIndex(s=>s===pattern||s.endsWith(' · '+pattern));if(option>=0){
     choose(option);
     box.children[i]?.focus({preventScroll:true});
    }};box.append(b);});
  }
 }
 function choose(option){record.option=option;$('study-input').value=option;inputControls();seek(0);}
 function paintWeb(){const step=Math.floor(record.t),target=record.option?'People':'Project notes',slug=record.option?'people':'project-notes';const token=record.option+':'+step;if($('web-lab').dataset.state===token)return;$('web-lab').dataset.state=token;
  $('web-lab').innerHTML=`<div class="next-browser"><div class="next-title"><span aria-hidden="true">▣</span><strong>WorldWideWeb</strong><span class="next-year">CERN · 1990</span></div><div class="next-toolbar"><button id="web-home" ${step===0?'disabled':''}>← Index</button><span>Document</span><span>Links</span></div><div class="next-address"><small>ADDRESS</small><code>http://info.cern.ch/${step===3?slug:'index'}</code></div><article class="next-document"><h3>${step===3?target:'The Web project'}</h3>${step===3?`<p>${record.option?'A directory of people working on connected documents.':'Notes about connecting documents so a reader can follow a reference to another page.'}</p><p class="document-note">A new document has arrived. Its address is now in the browser.</p><button data-web-target="${1-record.option}">Read ${record.option?'Project notes':'People'} →</button>`:'<p>A collection of documents, connected by references. Choose a link to see how one page leads to another.</p><button data-web-target="0">Project notes</button><button data-web-target="1">People</button>'}<small class="teaching-page">Original teaching page · not an archival screenshot</small></article></div><div class="web-transfer"><span class="transfer-node ${step===1?'active':''}">BROWSER</span><div><span class="transfer-label">${['Choose a link','GET /'+slug,'HTML response','Document displayed'][step]}</span><span class="transfer-line ${step===1?'outbound':step===2?'inbound':''}" aria-hidden="true"></span></div><span class="transfer-node ${step===2?'active':''}">SERVER</span></div>`;
  for(const b of $('web-lab').querySelectorAll('[data-web-target]'))b.onclick=()=>{choose(Number(b.dataset.webTarget));play();};$('web-home').onclick=()=>seek(0);
 }
 function go(id,push=true,focus=false){museum.leave();design.leave();solid?.setAuto(false);$('auto-model').setAttribute('aria-pressed',false);$('auto-model').hidden=reduced.matches;let next=rooms.find(r=>r.id===id);if(!next)return;stop();stopLegacy();serial++;if(drawer.open)drawer.close();drawer.dataset.panel='notes';room=next;lastId=id;visited.add(id);$('gallery').removeAttribute('aria-current');
  $('timeline-link').removeAttribute('aria-current');
  $('catalogue').setAttribute('aria-current','page');
  const newRoom=!!room.run;document.body.classList.remove('history-home');homeSection.hidden=true;document.body.classList.toggle('expanded-room',newRoom);study.hidden=!newRoom;$('inspection').open=false;
  if(push&&location.hash!=='#'+id)history.pushState(null,'','#'+id);
  if(!newRoom){legacy(id==='table'?'table':'machine');rail();persist();if(push)window.scrollTo({top:0,behavior:'instant'});if(focus)$('title').focus({preventScroll:true});return;}
  const saved=states[id];record=saved&&typeof saved==='object'&&!Array.isArray(saved)?saved:{option:0,t:0,solid:objectFirst.has(id),speed:1};states[id]=record;
  record.option=Math.max(0,Math.min(room.options.length-1,record.option|0));record.t=Math.max(0,Math.min(room.steps.length-1,Number(record.t)||0));if(record.modelEdition!==3){record.modelEdition=3;record.solid=true;record.exploded=false;}record.solid=!!record.solid;record.speed=[1,.5,.25].includes(Number(record.speed))?Number(record.speed):1;
  document.title=room.title+' · A history of computers · The Working Museum';setText('study-number','Exhibit '+String(rooms.indexOf(room)+1).padStart(2,'0')+' / '+rooms.length);setText('study-date',room.date+'  /  '+room.region);setText('study-title',room.title);setText('study-intro',room.intro);setText('input-name',room.input);$('study-input').setAttribute('aria-label',room.input);$('study-input').innerHTML=room.options.map((s,i)=>'<option value="'+i+'">'+esc(s)+'</option>').join('');$('study-input').value=record.option;$('study-speed').value=record.speed;
  $('study-stops').innerHTML=room.steps.map((s,i)=>'<button aria-label="'+esc(s)+'"><span>'+String(i+1).padStart(2,'0')+'</span><strong>'+esc(s)+'</strong></button>').join('');[...$('study-stops').children].forEach((b,i)=>b.onclick=()=>seek(i));$('diagram').setAttribute('aria-label',room.title+' working diagram');$('solid').setAttribute('aria-label',room.title+' schematic 3D model');inputControls();status();view(record.solid);rail();persist();if(push)window.scrollTo({top:0,behavior:'instant'});if(focus)$('study-title').focus({preventScroll:true});
 }
 function seek(v){stop();record.t=v;status();paint();persist();}
 function play(){if(timer){stop();status();persist();return;}const end=room.steps.length-1;if(record.t>=end)record.t=0;if(reduced.matches){seek(Math.min(end,Math.floor(record.t)+1));return;}let previous=performance.now();const frame=now=>{record.t=Math.min(end,record.t+Math.min(now-previous,120)*record.speed/1700);previous=now;paint();if(lastPhase!==Math.floor(record.t))status();else syncScrub();if(record.t>=end){stop();status();persist();}else timer=requestAnimationFrame(frame);};timer=requestAnimationFrame(frame);status();}
 $('study-play').onclick=play;$('study-step').onclick=()=>seek(Math.min(room.steps.length-1,Math.floor(record.t)+1));$('study-back').onclick=()=>seek(Math.max(0,Math.ceil(record.t)-1));$('study-input').onchange=e=>choose(Number(e.target.value));$('study-speed').onchange=e=>{record.speed=Number(e.target.value);persist();};$('study-scrub').oninput=e=>seek(Number(e.target.value)*(room.steps.length-1)/1000);
 $('trace-view').onclick=()=>view(false);$('solid-view').onclick=()=>view(true);$('rotate-model').onclick=()=>solid?.orbit();$('reset-model').onclick=()=>solid?.reset();$('study-notes').onclick=notes;
 function componentsAvailable(parts){$('model-components').innerHTML='<option value="">Choose a component</option>'+parts.map(p=>'<option value="'+esc(p.id)+'">'+esc(p.name)+'</option>').join('');if(selectedComponent)$('model-components').value=selectedComponent.id;}
 function componentSelected(part){selectedComponent=part;$('component-inspector').hidden=!part||!record.solid;setText('component-title',part?.name||'Explore the object');setText('component-description',part?.description||'Drag to rotate, scroll or pinch to zoom. Select a component to inspect it; double-click to move closer.');$('focus-component').hidden=!part;$('model-components').value=part?.id||'';}
 function modelAction(action){if(!room.run)return;if(action.type==='cycle')choose((record.option+1)%room.options.length);else if(action.type==='option')choose(action.index);else if(action.type==='pixel'){const target='Column '+action.x+', row '+action.y;const i=room.options.indexOf(target);if(i>=0){choose(i);seek(1);}}else if(action.type==='bit'){let bits=room.id==='binary'?room.options[record.option].split(' + '):room.id==='jacquard'?room.options[record.option].split(' · ').pop().split(''):room.options[record.option].split('');bits[action.index]=bits[action.index]==='1'?'0':'1';const value=bits.join(room.id==='binary'?' + ':'');const i=room.options.findIndex(s=>s===value||s.endsWith(' · '+value));if(i>=0)choose(i);}}
 $('explode-model').onclick=()=>{record.exploded=!record.exploded;solid?.setExploded(record.exploded);$('explode-model').setAttribute('aria-pressed',record.exploded);persist();};$('zoom-model-in').onclick=()=>solid?.zoom(1);$('zoom-model-out').onclick=()=>solid?.zoom(-1);$('auto-model').onclick=()=>{const active=$('auto-model').getAttribute('aria-pressed')!=='true';$('auto-model').setAttribute('aria-pressed',solid?.setAuto(active)||false);};$('model-components').onchange=e=>solid?.select(e.target.value);$('focus-component').onclick=()=>{if(selectedComponent)solid?.focus(selectedComponent.id);};
 $('solid').addEventListener('webglcontextlost',e=>{e.preventDefault();stop();if(room.run){view(false);setText('figure-name','3D INTERRUPTED · WORKING MECHANISM AVAILABLE');}});
 $('diagram').addEventListener('click',e=>{if(room.id!=='alto'||record.solid)return;const rect=$('diagram').getBoundingClientRect(),scale=Math.min(rect.width/600,rect.height/340),x=(e.clientX-rect.left-(rect.width-600*scale)/2)/scale,y=(e.clientY-rect.top-(rect.height-340*scale)/2)/scale;if(x<170||x>=282||y<60||y>=172)return;const target='Column '+Math.floor((x-170)/14)+', row '+Math.floor((y-60)/14);const option=room.options.indexOf(target);if(option>=0){choose(option);seek(1);}});
 $('story-inside').onclick=()=>{view(false);$('inspection').open=true;study.querySelector('.workbench').scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'});};
 $('previous-room').onclick=()=>go(rooms[rooms.indexOf(room)-1]?.id,true,true);$('next-room').onclick=()=>{let r=rooms[rooms.indexOf(room)+1];r?go(r.id,true,true):showHistory();};
 $('thread-link').onclick=()=>{trail.push({id:room.id,record:room.run?{...record}:null,legacy:!room.run?legacyState.capture?.():null});trail=trail.slice(-24);persist();go(related()[1],true,true);};
 $('thread-back').onclick=()=>{const from=trail.pop();if(!from)return;if(rooms.find(r=>r.id===from.id)?.run)states[from.id]=from.record;else if(from.legacy)legacyState.restore?.(from.legacy);go(from.id,true,true);};
 $('all-rooms').onclick=$('index').onclick=$('catalogue').onclick=$('footer-index').onclick=index;$('gallery').onclick=$('back-history').onclick=()=>showHistory();
 for(const b of map.querySelectorAll('[data-era]'))b.onclick=()=>showHistory(true,galleries[Number(b.dataset.era)].id);
 for(const b of map.querySelectorAll('[data-stop]'))b.onclick=()=>go(b.dataset.stop,true,true);
 $('notes').onclick=()=>{drawer.dataset.panel='notes';if(document.body.classList.contains('history-home')){body.innerHTML=`
   <h2 id="drawer-title">About this history</h2>
   <p>Seven eras connect 32 interactive exhibits, from a counting table to a modern supercomputer. Choose an era, follow the chronology or trace one idea across machines.</p>
   <h3>How to explore</h3>
   <p>Drag an object to turn it. Choose a component for a closer look, or switch to “How it works” to step through the demonstration. Your browser remembers where you stopped.</p>
   <h3>Dates and interpretation</h3>
   <p>Dates refer to the selected examples. Developments overlap, so the timeline uses editorial groupings without a uniform time scale. The counting table is an illustrative reconstruction.</p>
   <h3>Sources &amp; credits</h3>
   <p>Each object record links to evidence for that exhibit. The models and diagrams simplify scale, geometry and behavior to show one working principle. The cover and timeline use AI-generated illustrations. Sound effects are synthesized.</p>
   <p>Built with Three.js. Geist and Geist Mono are distributed under the SIL Open Font License.</p>
   <p><a href="https://www.computerhistory.org/timeline/" target="_blank" rel="noopener">Computer History Museum timeline</a></p>`;openPanel('notes');}else room.run?notes():$('inspect-notes').click();};
 document.querySelector('.identity').href='#history';document.querySelector('.identity').setAttribute('aria-label','A history of computers, full history');document.querySelector('.identity').onclick=e=>{e.preventDefault();showHistory();};
 window.addEventListener('hashchange',()=>navigate(location.hash.slice(1),false));
 window.addEventListener('keydown',e=>{if(document.body.matches('.museum-mode,.design-mode,.history-home')||drawer.open||/^(INPUT|SELECT|TEXTAREA|BUTTON|A)$/.test(document.activeElement?.tagName)||e.altKey||e.ctrlKey||e.metaKey||!room.run)return;if(e.code==='Space'){e.preventDefault();play();}else if(e.key==='ArrowRight'){e.preventDefault();seek(Math.min(room.steps.length-1,Math.floor(record.t)+1));}else if(e.key==='ArrowLeft'){e.preventDefault();seek(Math.max(0,Math.ceil(record.t)-1));}});
 const observer=new ResizeObserver(()=>{if(room.run)paint();});observer.observe($('diagram'));
 window.addEventListener('pagehide',()=>{stop();persist();});document.addEventListener('visibilitychange',()=>{if(document.hidden){solid?.setAuto(false);$('auto-model').setAttribute('aria-pressed',false);stop();if(room.run)status();persist();}});
 function showHistory(push=true,eraId=null){
   museum.leave();museum.clearRoom();design.leave();design.overview();
   solid?.setAuto(false);
   $('auto-model').setAttribute('aria-pressed',false);
   stop();
   stopLegacy();
   serial++;
   if(drawer.open)drawer.close();
   document.body.classList.add('history-home');
   homeSection.hidden=false;
   document.title='A history of computers · The Working Museum';
   $('notes').textContent='About';
   for(const id of ['gallery','catalogue','timeline-link'])$(id).removeAttribute('aria-current');
   $(eraId?'timeline-link':'gallery').setAttribute('aria-current','page');
   const last=rooms.find(r=>r.id===lastId);
   const resume=!!(last&&visited.size);
   $('resume-history').hidden=!resume;
   $('browse-history').hidden=resume;
   if(resume){
     $('resume-history').textContent='Resume '+last.title;
     $('resume-history').title='Resume '+last.title;
     $('resume-history').onclick=()=>go(last.id,true,true);
   }
   homeSection.querySelectorAll('.era-room-list button').forEach(b=>{
     b.classList.toggle('seen',visited.has(b.dataset.historyRoom));
   });
   const hash=eraId&&eraId!=='timeline'?'era-'+eraId:eraId||'history';
   if(push&&location.hash!=='#'+hash)history.pushState(null,'','#'+hash);
   if(eraId){
     const section=$(hash);
     if(push)section?.focus({preventScroll:true});
     section?.scrollIntoView({block:'start',behavior:'instant'});
   }else if(push){
     window.scrollTo({top:0,behavior:'instant'});
     document.querySelector('.identity').focus({preventScroll:true});
   }
 }
 const design=createDesign(rooms);
 const museum=createMuseum(rooms);
 function navigate(id,push){
   if(!id)id=document.documentElement.dataset.entry||'museum';
   if(id==='museum'||id.startsWith('museum/')){
     stop();stopLegacy();serial++;solid?.setAuto(false);
     if(drawer.open)drawer.close();
     design.leave();museum.show(id);
     return;
   }
   const switching=document.body.matches('.museum-mode,.design-mode');
   museum.leave();
   if(id==='design'||id.startsWith('design/')){
     stop();stopLegacy();serial++;solid?.setAuto(false);
     if(drawer.open)drawer.close();
     design.show(id);
     museum.room(id.split('/').slice(0,2).join('/'),'#'+id,document.querySelector('.ds-breadcrumb>div'));
     return;
   }
   if(rooms.some(r=>r.id===id))go(id,push);
   else if(id==='timeline')showHistory(push,'timeline');
   else if(id.startsWith('era-')&&galleries.some(e=>'era-'+e.id===id))showHistory(push,id.slice(4));
   else showHistory(push);
   if(switching && id!=='timeline' && !id.startsWith('era-'))window.scrollTo(0,0);
 }
 wireOverview({go,index,showHistory,openPanel});
 $('begin-history').onclick=()=>go('table',true,true);$('history-all-exhibits').onclick=index;
 for(const b of homeSection.querySelectorAll('[data-history-room]'))b.onclick=()=>go(b.dataset.historyRoom,true,true);
 for(const b of homeSection.querySelectorAll('[data-open-era]'))b.onclick=()=>showHistory(true,b.dataset.openEra);
 const requested=location.hash.slice(1);navigate(requested,false);
 document.body.classList.remove('wm-loading');

 return {legacyChanged(id){if(!study.hidden||document.body.matches('.museum-mode,.design-mode,.history-home'))return;room=id==='machine'?pascal:opening;lastId=room.id;visited.add(room.id);rail();persist();}};
}

function drawLegacyPreview(c,id){c.fillStyle='#26382f';c.fillRect(0,0,600,340);c.fillStyle='#76573b';c.fillRect(80,76,440,198);c.strokeStyle='#c9b887';c.lineWidth=2;
 if(id==='table'){for(const y of [144,219]){c.beginPath();c.moveTo(105,y);c.lineTo(495,y);c.stroke();}for(let i=0;i<10;i++){c.fillStyle='#d2a466';c.beginPath();c.arc(161+(i%5)*68,199+Math.floor(i/5)*33,14,0,Math.PI*2);c.fill();}c.fillStyle='#e5d6b4';c.font='20px Georgia';c.fillText('X',115,133);c.fillText('I',115,208);}
 else{c.fillStyle='#b99759';c.fillRect(98,106,404,145);for(let i=0;i<6;i++){const x=133+i*66;c.fillStyle='#26332a';c.fillRect(x-13,121,26,29);c.fillStyle='#efe3bd';c.font='22px Georgia';c.fillText(i===4?'1':'0',x-6,143);c.beginPath();c.arc(x,195,24,0,Math.PI*2);c.strokeStyle='#4c4531';c.stroke();for(let j=0;j<8;j++){let a=j*Math.PI/4;c.beginPath();c.moveTo(x+Math.cos(a)*9,195+Math.sin(a)*9);c.lineTo(x+Math.cos(a)*21,195+Math.sin(a)*21);c.stroke();}}}
}
