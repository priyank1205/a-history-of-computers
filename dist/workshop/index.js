import { computerWorkshops } from './computing.js';
import { designWorkshops } from './design.js';
import { recordWorkshop } from './record.js';
import { printFor } from './covers.js';
import { workshopRecords } from './records.js';

const directory='#museum/workshops';
const storageKey='working-museum-workshops-v1';
const arrow=`<svg class="wk-arrow" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>`;
const pairs=[
  ['jacquard','morris','A loom repeats a sequence of holes. A printer repeats a carved block. How do you hide the join?'],
  ['binary','icons','A row of switches can hold a number or draw a line. See what happens when each bit controls one pixel.'],
  ['baby','braun','A computer reads a row of bits. A needle follows a groove. What makes one recording a set of instructions and the other a sound?'],
  ['arpanet','responsive','Packets can carry the same article to a phone or a desktop. Once it arrives, who decides where the lines break?']
];
const ids=['jacquard','braun','binary','icons','morris','baby','responsive','arpanet'];
const designs={...designWorkshops,braun:recordWorkshop};
export const workshops=new Map(ids.map(id=>{
  const collection=Object.hasOwn(designs,id)?'design':'computers';
  const [left,right,connection]=pairs.find(([a,b])=>id===a||id===b);
  return [id,{id,collection,key:collection+'/'+id,href:directory+'/'+id,
    ...computerWorkshops[id],...designs[id],...workshopRecords[id],connection,partner:id===left?right:left}];
}));

// Rebuild a small proof from the same checked inputs as the full instrument.
// Only the drawing is carried over. No raw SVG or HTML is read from storage.
const proofs={
  jacquard:['.wc-fabric svg','[data-readout]'],
  icons:['.wd-proofs svg','.wd-report strong'],
  morris:['.wd-textile-art svg','.wd-report strong'],
  responsive:['.wd-paper svg','.wd-view-bar span'],
  arpanet:['.wc-map svg','[data-readout]'],
  baby:['.wc-tube svg','[data-readout]'],
  binary:[null,'[data-readout]']
};
function savedProof(w,state){
  if(w.id==='braun')return {caption:`${state.tone===true?'Test tone':'Electric piano'} · ${state.rpm===45?'45':'33⅓'} RPM`};
  if(!proofs[w.id])return {};
  const [art,reading]=proofs[w.id];
  const frame=document.createElement('div');
  const cleanup=w.mount(frame,state,()=>{});
  const svg=art&&frame.querySelector(art);
  const caption=frame.querySelector(reading)?.textContent;
  if(svg){
    svg.removeAttribute('width');svg.removeAttribute('height');
    svg.setAttribute('aria-hidden','true');
    svg.setAttribute('preserveAspectRatio',w.id==='responsive'?'xMidYMin slice':w.id==='morris'?'xMidYMid slice':'xMidYMid meet');
    if(w.id==='jacquard')svg.setAttribute('viewBox','0 0 240 155');
  }
  cleanup?.();
  return {art:svg?.outerHTML,caption};
}

// Keep the visitors' work separate from their exhibit bookmarks. A visit to
// an experiment alone doesn't count as a visit to the full object record.
export function createWorkshops(visit){
  const lookup=new Map([...workshops.values()].map(w=>[w.key,w]));
  const item=w=>visit.index.get(w.key);
  const entries=new Map();
  let current,dispose;
  try {
    const {work,resume}=JSON.parse(localStorage.getItem(storageKey)||'{}');
    if(Array.isArray(work))for(const entry of work){
      if(Array.isArray(entry)&&workshops.has(entry[0])&&entry[1]&&typeof entry[1]==='object')entries.set(...entry.slice(0,2));
    }
    if(entries.has(resume))current=resume;
  } catch {}
  function persist(){
    try{localStorage.setItem(storageKey,JSON.stringify({work:[...entries],resume:current}));}catch{}
  }
  function save(id,state){
    entries.delete(id);
    entries.set(id,state);
    current=id;
    persist();
  }
  function card(id,saved){
    const w=workshops.get(id),record=item(w);
    const proof=saved?savedProof(w,entries.get(id)):{};
    return `<a class="wk-card" href="${w.href}"><span class="wk-cover${proof.art?' wk-proof wk-'+id:''}">${proof.art||printFor(id)}</span>
      <small>${proof.caption||`${record.title}<span> · </span><span class="wk-date">${record.date}</span>`}</small>
      <strong>${w.title} ${arrow}</strong></a>`;
  }
  function grid(keys,saved=false){
    return `<div class="wk-grid">${keys.map(id=>card(id,saved)).join('')}</div>`;
  }
  function strip(collection){
    const keys=collection?ids.filter(id=>workshops.get(id).collection===collection):ids.slice(0,4);
    return `<section class="wk-strip" aria-label="Workshops"><div class="wk-line"><h2>Workshops</h2>
      <a href="${directory}">All ${ids.length} workshops ${arrow}</a></div>${grid(keys)}</section>`;
  }
  function clearRoom(){
    document.getElementById('wk-invite')?.remove();
    document.getElementById('wk-shortcut')?.remove();
  }
  function room(key,hash,bookmark){
    clearRoom();
    if(hash==='#design'&&!document.querySelector('#design-museum .wk-strip'))
      document.querySelector('.ds-eras')?.insertAdjacentHTML('afterend',strip('design'));
    if(!visit.index.has(key))return;
    if(current){current=null;persist();}
    const w=lookup.get(key);
    if(!w||!bookmark?.isConnected)return;
    bookmark.insertAdjacentHTML('beforebegin',`<a id="wk-shortcut" href="${w.href}">Workshop ${arrow}</a>`);
    const design=w.collection==='design';
    document.querySelector(design?'#ds-bench':'#study')?.insertAdjacentHTML(design?'afterend':'beforeend',
      `<a id="wk-invite" href="${w.href}">${printFor(w.id)}<span><small>Workshop</small><strong>${w.title}</strong><span>${w.brief}</span></span>${arrow}</a>`);
  }
  function render(container,id){
    const w=workshops.get(id);
    if(!w){
      container.innerHTML=`<div class="wk-directory"><div class="wm-page-head"><h1 tabindex="-1">Workshops<span>.</span></h1></div>
        <p>Eight experiments from both histories. Pick an object and make something with it.</p>${grid(ids)}</div>`;
      return 'Workshops';
    }
    const record=item(w),other=workshops.get(w.partner),label=w.collection==='design'?'Computers':'Design';
    container.innerHTML=`<div class="wk-page">
      <div class="wk-path"><a href="${directory}">${arrow}All workshops</a><a href="${visit.link(w.key)}">${record.title} ${arrow}</a></div>
      <div class="wk-intro"><h1 tabindex="-1">${w.title}<span>.</span></h1><p>${w.brief}</p></div>
      <section aria-label="${w.title}" class="workshop-host"></section>
      <article class="wk-essay">
        <div><small>${record.title} · ${record.date}</small><h2>${w.heading}</h2><p>${w.story}</p>
          <a class="wk-visit" href="${visit.link(w.key)}">Explore ${record.title.replace(/^The /,'the ')} ${arrow}</a>
        </div><aside><h3>Inside this experiment</h3><p>${w.distinction}</p>
          <details><summary>Sources (${w.sources.length})</summary>${w.sources.map(s=>`<a href="${s.url}" target="_blank" rel="noopener noreferrer">${s.name} ↗</a>`).join('')}</details>
        </aside>
      </article>
      <a class="wk-next" href="${other.href}">${printFor(other.id)}<div><small>Across the museum · ${label}</small><strong>${other.title} ${arrow}</strong><p>${w.connection}</p></div></a>
    </div>`;
    const host=container.querySelector('.workshop-host');
    dispose=w.mount(host,entries.get(id),state=>save(id,state));
    return w.title;
  }
  function leave(){dispose?.();dispose=undefined;}
  function myWork(){
    return entries.size?grid([...entries.keys()].reverse(),true):
      `<div class="wm-empty"><h2>Your workbench</h2><p>Change a setting or start a drawing in a workshop to keep it here.</p><a class="wm-btn wm-dark" href="${directory}">Explore workshops</a></div>`;
  }
  return {strip,room,clearRoom,render,leave,myWork,get size(){return entries.size;},get latest(){return workshops.get(current);},find:key=>lookup.get(key)};
}
