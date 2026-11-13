import early from './early.js';
import mid from './mid.js';
import modern from './modern.js';
import frontier from './frontier.js';

const opening={id:'table',title:'The Counting Table',date:'Hand reckoning',year:-Infinity,topic:'Represent a number'};
const pascal={id:'pascaline',title:'Pascal’s Calculator',date:'1652',year:1652,topic:'Represent a number'};
export const rooms=[opening,...early,pascal,...mid,...modern,...frontier].sort((a,b)=>a.year-b.year);
const groups=['Keeping count','Patterns and instructions','Electronic machines','Computing for everyone','Many machines, one task'];
const chapter=r=>r.year<1800?0:r.year<1940?1:r.year<1960?2:r.year<1990?3:4;
const $=id=>document.getElementById(id);
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
export function collection(legacy,stopLegacy,legacyId){
 const main=document.querySelector('main'),study=document.createElement('section');
 study.id='study';study.hidden=true;main.insertBefore(study,main.querySelector('.journey'));
 study.innerHTML='<div class="study-stage"><div class="study-plaque"><small id="study-date"></small><h1 id="study-title"></h1><p id="study-intro"></p><button id="study-notes">Object notes ↗</button></div><div class="study-view"><div class="study-switch"><button id="trace-view">Working diagram</button><button id="solid-view">3D object</button></div><canvas id="diagram" role="img"></canvas><canvas id="solid" hidden></canvas><div class="figure-foot"><span id="figure-name"></span><button hidden id="rotate-model">Rotate ↻</button></div></div></div><div class="study-console"><div><small id="study-phase"></small><h2 id="study-action"></h2><p id="study-caption" role="status"></p></div><output id="study-value"></output></div><div class="study-controls"><label><span id="input-name"></span><select id="study-input"></select></label><button id="study-play" class="primary"></button><button id="study-step" class="minor">Step forward →</button><div id="study-stops"></div></div>';
 const journey=main.querySelector('.journey');journey.innerHTML='<div class="collection-nav"><button id="previous-room"></button><button id="all-rooms">Exhibit index</button><button id="next-room"></button></div><div class="thread-nav"><button id="thread-link"></button><button id="thread-back" hidden>↶ Return to departure point</button></div>';
 const drawer=$('drawer'),body=$('drawer-body');let room=opening,record={},states={},trail=[],timer=0,solid=null,loading=null,serial=0;
 try{const saved=JSON.parse(sessionStorage.getItem('history-rooms-v1'));states=saved?.states||{};trail=saved?.trail||[]}catch{}
 function persist(){try{sessionStorage.setItem('history-rooms-v1',JSON.stringify({states,trail}))}catch{}}
 const threads=[
 ['Follow the carry',['table','pascaline','binary','place-value','eniac']],
 ['Follow an instruction',['jacquard','analytical-engine','tape','baby','fortran','chip4004']],
 ['Follow a bit',['relay','transistor','core','planar','altair']],
 ['Follow a request',['ctss','arpanet','internet','web','mobile']],
 ['Follow a unit of work',['human-computers','param','mapreduce','exascale','accelerator']]
 ];
 function related(){for(const [name,list] of threads){const items=list.filter(id=>rooms.some(r=>r.id===id));if(items.includes(room.id)&&items.length>1)return [name,items[(items.indexOf(room.id)+1)%items.length]]}
 const others=rooms.filter(r=>r.topic===room.topic&&r!==room);return others.length?['Follow '+room.topic.toLowerCase(),others[0].id]:['Continue the chronology',rooms[(rooms.indexOf(room)+1)%rooms.length].id]}
 function rail(){const i=rooms.indexOf(room),n=rooms.length;const prev=rooms[i-1],next=rooms[i+1];$('previous-room').textContent=prev?'← '+prev.title:'Start of the exhibition';$('previous-room').disabled=!prev;$('next-room').textContent=next?next.title+' →':'Explore the collection ↗';$('all-rooms').textContent='Exhibit '+(i+1)+' of '+n+' · Index';$('thread-link').textContent=related()[0]+' · '+rooms.find(r=>r.id===related()[1]).title+' ↗';$('thread-back').hidden=!trail.length;
 document.querySelector('.chapter-strip>span').innerHTML='<b class="copper">GALLERY '+(chapter(room)+1)+'</b><span class="rule"></span>'+groups[chapter(room)].toUpperCase();
 if(!room.run)$('folio').textContent='OBJECT '+String(i+1).padStart(2,'0')+' / '+n;}
 function index(){
 stop();stopLegacy();body.innerHTML='<h2 id="drawer-title">Exhibit index</h2><p>Explore '+rooms.length+' working exhibits. Dates mark the examples on display. Several traditions developed alongside one another.</p><input id="find-room" type="search" placeholder="Find a machine, year or idea" aria-label="Find an exhibit"><div id="index-rooms"></div>';
 function filter(){let q=$('find-room').value.toLowerCase().trim();let result='';groups.forEach((name,i)=>{let items=rooms.filter(r=>chapter(r)===i&&[r.title,r.date,r.topic,r.region,r.intro].join(' ').toLowerCase().includes(q));if(items.length)result+='<h3>'+name+'</h3>'+items.map(r=>'<button data-room="'+esc(r.id)+'"><span>'+esc(r.title)+'</span><small>'+esc(r.date)+'</small></button>').join('')});$('index-rooms').innerHTML=result||'<p>No matching exhibits.</p>';for(let b of $('index-rooms').querySelectorAll('button'))b.onclick=()=>go(b.dataset.room)}
 filter();$('find-room').oninput=filter;if(!drawer.open)drawer.showModal()}
 function notes(){stop();body.innerHTML='<h2 id="drawer-title">'+esc(room.title)+'</h2><p>'+esc(room.date)+' · '+esc(room.region)+'</p><h3>Inside the mechanism</h3><p>'+esc(room.note)+'</p><h3>About this study</h3><p>Original schematic geometry and a simplified, step-by-step demonstration. Colours identify the parts involved in the operation.</p><h3>Evidence and further reading</h3><p><a href="'+esc(room.url)+'" target="_blank" rel="noopener">'+esc(room.source)+' ↗</a></p>';drawer.showModal()}
 function stop(){if(timer)cancelAnimationFrame(timer);timer=0;if(room.run)$('study-play').textContent=record.t>=room.steps.length-1?'Replay':'Run demonstration'}
 function paint(){if(!room.run)return;const c=$('diagram');if(record.solid&&solid){solid.show(room,record.option,Math.floor(record.t),record.t);return}
 const bounds=c.getBoundingClientRect();if(!bounds.width)return;const w=Math.round(bounds.width*Math.min(devicePixelRatio,2)),h=Math.round(w*340/600);if(c.width!==w||c.height!==h){c.width=w;c.height=h}const ctx=c.getContext('2d');ctx.setTransform(w/600,0,0,h/340,0,0);ctx.clearRect(0,0,600,340);ctx.save();try{room.draw(ctx,record.option,Math.floor(record.t),record.t)}finally{ctx.restore()}}
 function status(){const step=Math.floor(record.t),data=room.run(record.option,step);$('study-phase').textContent='STEP '+(step+1)+' / '+room.steps.length;$('study-action').textContent=room.steps[step];$('study-caption').textContent=data.caption;$('study-value').textContent=data.value;$('study-step').disabled=step>=room.steps.length-1;$('study-play').textContent=timer?'Pause':step===room.steps.length-1?'Replay':reduced.matches?'Advance':'Run demonstration';[...$('study-stops').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===step))}
 async function view(mode){const nonce=++serial;record.solid=mode;if(mode&&!solid){try{loading??=import('./collection-model.js').then(m=>m.createModelViewer($('solid')));solid=await loading;if(!solid)throw Error()}catch{mode=false;if(nonce===serial){record.solid=false;$('solid-view').disabled=true;$('solid-view').textContent='3D unavailable'}}}
 if(nonce!==serial)return;$('diagram').hidden=mode;$('solid').hidden=!mode;$('rotate-model').hidden=!mode;$('solid-view').setAttribute('aria-pressed',mode);$('trace-view').setAttribute('aria-pressed',!mode);$('figure-name').textContent=mode?'SCHEMATIC OBJECT · DRAG TO ORBIT':'WORKING DIAGRAM';paint();persist()}
 function go(id,push=true){if(push)window.scrollTo(0,0);let next=rooms.find(r=>r.id===id);if(!next)return;stop();stopLegacy();serial++;if(drawer.open)drawer.close();room=next;const newRoom=!!room.run;document.body.classList.toggle('expanded-room',newRoom);study.hidden=!newRoom;
 if(!newRoom){legacy(id==='table'?'table':'machine');rail();return}
 if(push&&location.hash!=='#'+id)history.pushState(null,'','#'+id);
 record=states[id]??={option:0,t:0,solid:false};record.option=Math.max(0,Math.min(room.options.length-1,record.option|0));record.t=Math.max(0,Math.min(room.steps.length-1,Number(record.t)||0));
 document.title=room.title+' · A history of computers';$('study-date').textContent=room.date+'  /  '+room.region;$('study-title').textContent=room.title;$('study-intro').textContent=room.intro;$('input-name').textContent=room.input;$('study-input').innerHTML=room.options.map((s,i)=>'<option value="'+i+'">'+esc(s)+'</option>').join('');$('study-input').value=record.option;$('study-stops').innerHTML=room.steps.map((s,i)=>'<button aria-label="'+esc(s)+'" title="'+esc(s)+'">'+(i+1)+'</button>').join('');[...$('study-stops').children].forEach((b,i)=>b.onclick=()=>seek(i));$('diagram').setAttribute('aria-label',room.title+' working diagram');$('solid').setAttribute('aria-label',room.title+' schematic 3D model');status();view(record.solid);rail();persist()}
 function seek(v){stop();record.t=v;status();paint();persist()}
 $('study-play').onclick=()=>{if(timer){stop();status();persist();return}const end=room.steps.length-1;if(record.t>=end)record.t=0;if(reduced.matches){seek(Math.min(end,Math.floor(record.t)+1));return}let previous=performance.now();const frame=now=>{const old=Math.floor(record.t);record.t=Math.min(end,record.t+Math.min(now-previous,120)/1150);previous=now;paint();if(old!==Math.floor(record.t))status();if(record.t>=end){stop();status();persist()}else timer=requestAnimationFrame(frame)};timer=requestAnimationFrame(frame);status()};
 $('study-step').onclick=()=>seek(Math.min(room.steps.length-1,Math.floor(record.t)+1));$('study-input').onchange=e=>{record.option=Number(e.target.value);seek(0)};
 $('trace-view').onclick=()=>view(false);$('solid-view').onclick=()=>view(true);$('rotate-model').onclick=()=>solid?.orbit();$('study-notes').onclick=notes;
 $('previous-room').onclick=()=>go(rooms[rooms.indexOf(room)-1]?.id);$('next-room').onclick=()=>{let r=rooms[rooms.indexOf(room)+1];r?go(r.id):index()};
 $('thread-link').onclick=()=>{trail.push({id:room.id,record:{...record}});persist();go(related()[1])};
 $('thread-back').onclick=()=>{const from=trail.pop();if(!from)return;if(rooms.find(r=>r.id===from.id)?.run)states[from.id]=from.record;persist();go(from.id)};
 $('all-rooms').onclick=$('index').onclick=$('gallery').onclick=index;
 const oldNotes=$('notes').onclick;$('notes').onclick=()=>room.run?notes():oldNotes();
 document.querySelector('.identity').onclick=e=>{e.preventDefault();go('table')};
 window.addEventListener('hashchange',()=>go(location.hash.slice(1)||'table',false));
 new ResizeObserver(()=>{if(room.run)paint()}).observe($('diagram'));
 window.addEventListener('pagehide',persist);
 go(rooms.some(r=>r.id===location.hash.slice(1))?location.hash.slice(1):legacyId(),false);
 return {legacyChanged(id){if(!study.hidden)return;room=id==='machine'?pascal:opening;rail()}}
}
