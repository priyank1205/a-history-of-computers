import {wireGestures} from './gestures.js';
import {studies} from './artwork.js';

const resetIcon='<svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M4 11a8 8 0 1 1 2 7M4 4v7h7"/></svg>';
const expandIcon='<svg viewBox="0 0 24 24" width="17" height="17" stroke="currentColor" fill="none" stroke-width="1.8" aria-hidden="true"><path d="M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6"/></svg>';

export function createBench(page,save){
 const get=id=>page.querySelector('#ds-'+id);
 const canvas=document.createElement('canvas');
 canvas.setAttribute('role','img');
 let viewer=null,load,buildPhysical,revision=0,broken=false;
 let studio=null,values,undo,compare=false,part=null;
 function stop(){
   ++revision;
   studio=null;
   viewer?.setAuto(false);
   if(get('expand-dialog')?.open)get('expand-dialog').close();
 }
 function displayPart(p){
   part=p;
   if(!studio?.view)return;
   get('parts').value=p?.id||'';
   get('inspection').hidden=!p;
   get('component').textContent=p?.name||'';
   get('description').textContent=p?.description||'';
 }
 function partList(parts){
   get('parts').innerHTML='<option value="">Inspect a part</option>'+parts.map(p=>`<option value="${p.id}">${p.name}</option>`).join('');
 }
 function fallback(){
   if(!studio?.view)return;
   get('art').replaceChildren();
   get('still').hidden=false;
   get('tools').hidden=true;
   get('hint').textContent='Model preview · Try the controls';
   get('inspection').hidden=true;
 }
 canvas.addEventListener('webglcontextlost',event=>{
   event.preventDefault();broken=true;viewer?.setAuto(false);fallback();
 });
 canvas.addEventListener('webglcontextrestored',()=>{broken=false;if(studio?.view)paint();});
 async function model(v){
   const s=studio,rev=++revision;
   const still=get('still');
   still.src=studies[s.id+'-'+v.join('')];
   if(broken){fallback();return;}
   try{
     if(!viewer){
       load??=Promise.all([import('../collection-model.js'),import('./physical.js')]);
       const [core,physical]=await load;
       if(rev!==revision)return;
       if(!canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance'})){
         broken=true;fallback();return;
       }
       buildPhysical=physical.buildPhysical;
       viewer=core.createModelViewer(canvas,{onModel:partList,onPart:displayPart});
     }
     if(!canvas.isConnected)get('art').append(canvas);
     canvas.setAttribute('aria-label',s.title+', interactive 3D study');
     viewer.show({id:s.id,variant:v.join('-'),view:s.view,build:()=>buildPhysical(s.id,v)});
     if(!get('parts').options.length){
       const parts=viewer.getParts();
       partList(parts);
       displayPart(parts.find(p=>p.id===part?.id));
     }
     get('explode').setAttribute('aria-pressed',!!viewer.snapshot().exploded);
     get('tools').hidden=false;
     get('hint').textContent='Drag to rotate · Select a part to inspect';
     requestAnimationFrame(()=>{if(rev===revision&&!broken)still.hidden=true;});
   }catch(error){
     console.warn('Using rendered design studies.',error);
     broken=true;fallback();
   }
 }
 function paint(){
   const {lab,view}=studio;
   const v=compare?values.map(()=>0):[...values];
   const {metric,feedback}=lab.read(v);
   const changed=values.some(Boolean);
   get('result').textContent=metric;
   get('feedback').textContent=feedback;
   get('revert').disabled=!changed;
   get('undo').disabled=!undo.length;
   get('compare').disabled=!changed;
   get('compare').setAttribute('aria-pressed',compare);
   get('compare').textContent=compare?'Show my version':'Compare with start';
   get('state').textContent=compare?'Starting version':changed?'Your version':view?'3D study':'Interactive study';
   get('controls').querySelectorAll('button').forEach(btn=>{
     btn.setAttribute('aria-pressed',v[btn.dataset.control]===+btn.dataset.value);
   });
   if(view)model(v);
   else{
     const box=get('art'),hot=[...box.querySelectorAll('[role="button"]')].indexOf(document.activeElement);
     box.innerHTML=lab.render(v);
     if(hot>=0)box.querySelectorAll('[role="button"]')[hot]?.focus({preventScroll:true});
   }
 }
 function change(v){
   if(v.some((n,i)=>values[i]!==n)){
     undo.push([...values]);
     if(undo.length>50)undo.shift();
     values.splice(0,values.length,...v);
     save();
   }
   compare=false;paint();
 }
 function set(i,n){
   const v=compare?values.map(()=>0):[...values];
   v[i]=n??(v[i]+1)%studio.lab.controls[i].choices.length;
   change(v);
 }
 function start(s,saved){
   studio=s;values=saved;compare=false;undo=[];
   const {view,lab}=s;
   const surface=get('bench');
   surface.className='ds-workbench '+(view?'is-object':'is-screen');
   surface.innerHTML=`<div class="ds-bench-left">
     <div id="ds-frame"><div id="ds-stage">
      <div class="ds-stage-top"><span class="ds-micro" id="ds-state"></span><button id="ds-expand" aria-label="Enlarge study" title="Enlarge study">${expandIcon}</button></div>
      <div class="ds-window">${view?`<img id="ds-still" alt="${s.title} model">`:''}<div id="ds-art"></div></div>
      <div class="ds-stage-end"><span id="ds-hint">${view?'Preparing model…':'Try the controls in the illustration'}</span><button id="ds-compare" aria-pressed="false"></button></div>
      ${view?`<div id="ds-tools" hidden>
      <button id="ds-explode" aria-pressed="false">Exploded view</button><button id="ds-minus" aria-label="Zoom out">−</button><button id="ds-plus" aria-label="Zoom in">+</button>
      <button id="ds-spin" aria-label="Rotate 30 degrees">Rotate</button><button id="ds-reset-view" title="Reset view" aria-label="Reset view">${resetIcon}</button>
      <select id="ds-parts" aria-label="Inspect a part"></select></div>
      <div id="ds-inspection" hidden><div><h3 id="ds-component"></h3><p id="ds-description"></p></div><button id="ds-focus">Focus</button><button id="ds-deselect" aria-label="Deselect part">×</button></div>`:''}
     </div></div>
     <dialog id="ds-expand-dialog" aria-label="Enlarged study"></dialog>
    </div>
    <div class="ds-panel">
      <div class="ds-panel-top"><span class="ds-micro"><i class="ds-dot"></i> Try it</span><button id="ds-undo">Undo</button><button id="ds-revert">${resetIcon} Reset</button></div>
      <h2>${lab.task}</h2>
      <div id="ds-controls">${lab.controls.map(({label,choices},i)=>`<div role="group" aria-label="${label}"><h3>${label}</h3><div class="ds-choices">${choices.map((choice,j)=>`<button data-control="${i}" data-value="${j}">${choice}</button>`).join('')}</div></div>`).join('')}</div>
      <div class="ds-report" role="status" aria-live="polite" aria-atomic="true"><h3 id="ds-result"></h3><p id="ds-feedback"></p></div>
    </div>`;
   const modal=get('expand-dialog'),expand=get('expand'),frame=get('frame'),stage=get('stage');
   expand.onclick=()=>{
     if(modal.open){modal.close();return;}
     frame.style.minHeight=frame.offsetHeight+'px';
     modal.append(stage);
     expand.innerHTML='Close ×';expand.title='Close';expand.setAttribute('aria-label','Close enlarged study');
     modal.showModal();
     expand.focus({preventScroll:true});
   };
   modal.onclose=()=>{
     frame.append(stage);
     frame.style.minHeight='';
     expand.innerHTML=expandIcon;expand.title='Enlarge study';expand.setAttribute('aria-label','Enlarge study');
     if(frame.isConnected)expand.focus({preventScroll:true});
   };
   get('controls').onclick=e=>{
     const b=e.target.closest('button');
     if(b)set(+b.dataset.control,+b.dataset.value);
   };
   get('compare').onclick=()=>{compare=!compare;paint();};
   get('undo').onclick=()=>{
     if(!undo.length)return;
     compare=false;
     values.splice(0,values.length,...undo.pop());save();paint();
   };
   get('revert').onclick=()=>change(values.map(()=>0));
   if(view){
     get('reset-view').onclick=()=>viewer.reset();
     get('explode').onclick=e=>e.currentTarget.setAttribute('aria-pressed',viewer.setExploded(!viewer.snapshot().exploded));
     get('minus').onclick=()=>viewer.zoom(-1);
     get('plus').onclick=()=>viewer.zoom(1);
     get('spin').onclick=()=>viewer.orbit();
     get('parts').onchange=e=>viewer.select(e.target.value);
     get('focus').onclick=()=>viewer.focus(part?.id);
     get('deselect').onclick=()=>viewer.select('');
   }else{
     wireGestures(get('art'),s.id,()=>compare?values.map(()=>0):values,set);
     const activate=e=>{
       const target=e.target.closest('[data-cycle],[data-set]');
       if(!target)return;
       e.preventDefault();
       if(target.hasAttribute('data-cycle'))set(+target.dataset.cycle);
       else set(...target.dataset.set.split(':').map(Number));
     };
     get('art').onclick=activate;
     get('art').onkeydown=e=>{if(e.key==='Enter'||e.key===' ')activate(e);};
   }
   paint();
 }
 return {start,stop};
}
