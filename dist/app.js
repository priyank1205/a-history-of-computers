import {collection} from './collection.js';
let tour;
import {restore,stored,clamp,movement,countValue} from './model.js';
const $=id=>document.getElementById(id),state=restore(),reduced=matchMedia('(prefers-reduced-motion: reduce)');
if(location.hash==='#pascaline')state.place='machine';else if(location.hash==='#table')state.place='table';
let view,sceneLoading=null,playing=false,lastTime=0,animation=0,audio=null,sounding=false,modalKind='';
const glyphs={right:'<path d="M4 12h15m-6-6 6 6-6 6"/>',sound:'<path d="M3 10h4l5-4v12l-5-4H3zM16 9q3 3 0 6m3-9q6 6 0 12"/>',mute:'<path d="M3 10h4l5-4v12l-5-4H3zM16 9l5 6m0-6-5 6"/>',grid:'<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>',book:'<path d="M3 5q4-2 9 1 5-3 9-1v13q-5-2-9 1-5-3-9-1zm9 1v13"/>',zoom:'<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6M7 10h6m-3-3v6"/>',orbit:'<ellipse cx="12" cy="12" rx="10" ry="5" transform="rotate(-30 12 12)"/><circle cx="12" cy="12" r="3"/>',home:'<path d="M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5"/><circle cx="12" cy="12" r="2"/>',reset:'<path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/>'};
const icon=n=>'<i><svg viewBox="0 0 24 24" aria-hidden="true">'+glyphs[n]+'</svg></i>';
document.querySelectorAll('i[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
function sound(pitch=530){if(!sounding||!audio)return;const osc=audio.createOscillator(),gain=audio.createGain();osc.type='sine';osc.frequency.setValueAtTime(pitch,audio.currentTime);osc.frequency.exponentialRampToValueAtTime(pitch*.42,audio.currentTime+.08);gain.gain.setValueAtTime(.07,audio.currentTime);gain.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.18);osc.connect(gain).connect(audio.destination);osc.start();osc.stop(audio.currentTime+.19)}
$('sound').onclick=async()=>{sounding=!sounding;if(sounding){try{audio??=new AudioContext();await audio.resume();sound()}catch{sounding=false}}$('sound').innerHTML=icon(sounding?'sound':'mute')+'<span>Sound '+(sounding?'on':'off')+'</span>';$('sound').setAttribute('aria-pressed',sounding);$('sound').setAttribute('aria-label','Sound '+(sounding?'on':'off'))};
$('sound').innerHTML=icon('mute')+'<span>Sound off</span>';$('sound').setAttribute('aria-label','Sound off');
function save(){stored(state)}
function update(){view?.update();save()}
function stop(){playing=false;cancelAnimationFrame(animation);lastTime=0}
function go(place,thread=false){stop();if(thread){state.origin={group:state.group,quantity:state.quantity,markerRow:state.markerRow,camera:{...state.cameras.table}};state.cut=true;state.chain=false;state.t=0;}state.place=place;try{history.replaceState(null,'',place==='table'?'#table':'#pascaline')}catch{}if($('drawer').open)$('drawer').close();render();if(!view)ensureScene()}
function back(){if(state.origin){state.group=state.origin.group;state.quantity=state.origin.quantity;state.markerRow=state.origin.markerRow||'ten';state.cameras.table={...state.origin.camera};state.origin=null}go('table')}
function gather(){if(state.place!=='table'||state.group!==0)return;state.group=1;sound();render()}
function exchange(){if(state.place!=='table'||state.group!==1)return;state.group=2;state.markerRow='ten';sound(780);render()}
function moveMarker(row){
 if(state.group!==2||state.place!=='table')return;
 state.markerRow=row;sound(row==='one'?410:700);render();
}
function turn(t){stop();state.t=t;mechanism();update()}
function play(){if(playing){stop();mechanism();return}if(state.t>=.999)state.t=0;if(reduced.matches){turn([.46,.73,1].find(n=>n>state.t+.001)??1);return}playing=true;lastTime=0;
 const tick=time=>{if(!playing)return;const prev=state.t;state.t=clamp(state.t+(lastTime?Math.min(64,time-lastTime):0)*state.speed/2600,0,1);lastTime=time;if(prev<.55&&state.t>=.55)sound(680);if(state.t>=1)stop();mechanism();view?.update();if(playing)animation=requestAnimationFrame(tick);else save()};animation=requestAnimationFrame(tick);mechanism()}
function reset(){stop();if(state.place==='table'){state.group=0;state.quantity=10;state.markerRow='ten';state.origin=null}else{state.t=0;state.chain=false;state.cut=false;state.speed=1}render()}
function phase(){let t=state.t;return t<.42?0:t<.64?1:t<.9?2:3}
const stops=[0,.46,.73,1];
const phaseNames=['Armed','Release','Transfer','Settled'];
function setText(el,value){if(el.textContent!==String(value))el.textContent=String(value)}
function mechanism(){
 const chain=state.chain,p=phase(),t=state.t,m=movement(t,chain);
 const titles=['Turn the units wheel.','The pin clears the lever.','The lever advances the next wheel.',chain?'One turn, two carries.':'The register now reads ten.'];
 const caps=[state.cut?'The units wheel is at 9. Its pin is holding the weighted lever up.':'Turn the rightmost dial one division. Watch the two rightmost digits.',
 'The units wheel rolls to zero. The lever is free to fall.',
 chain?'The tens wheel turns from 9 to 0 and releases a second lever.':'As the lever falls, its pawl pushes the tens wheel one tooth.',
 chain?'Units and tens both crossed zero. The hundreds wheel settled at 1.':'The tens wheel settled at 1 and the units wheel at 0. Rewind to see which moved first.'];
 setText($('action-title'),titles[p]);setText($('caption'),caps[p]);setText($('stepno'),'0'+(p+1)+' / 04');
 const primary=playing?'Pause':t>=.999?'Replay carry':reduced.matches?'Next phase':t>0?'Resume carry':'Turn the wheel';
 if($('primary').dataset.label!==primary){$('primary').innerHTML=primary+icon('right');$('primary').dataset.label=primary}
 setText($('aux'),state.cut?'Close housing':'Open housing');
 const digits=m.digits.slice(chain?-3:-2);
 setText($('read-label'),'REGISTER');setText($('read-value'),digits.join(''));
 setText($('read-expression'),chain?'99 + 1':'9 + 1');
 $('phases').querySelectorAll('button').forEach((item,i)=>{item.classList.toggle('active',i===p);item.setAttribute('aria-pressed',String(i===p))});
 if($('scrub')){$('scrub').value=Math.round(t*1000);$('scrub').style.setProperty('--progress',t*100+'%');$('scrub').setAttribute('aria-valuetext',phaseNames[p]+', '+Math.round(t*100)+' percent');setText($('digits'),m.digits.join(''));setText($('case-label'),'Inspect carry lever')}
}
function render(){const table=state.place==='table',g=state.group,n=state.quantity;
 document.body.dataset.room=table?'table':state.cut?'cutaway':'machine';
 $('mechanism-strip').hidden=table;
 if(!table){$('phases').innerHTML=phaseNames.map((name,i)=>'<button type="button" data-phase="'+i+'"><span class="phase-dot"></span>'+name+'</button>').join('');$('phases').querySelectorAll('button').forEach((button,i)=>button.onclick=()=>turn(stops[i]))}
 delete $('primary').dataset.label;
 document.title=(table?'The Counting Table':'Pascal’s Calculator')+' · A history of computers';
 $('folio').textContent='OBJECT 0'+(table?1:2)+' / 02';$('title').innerHTML=table?'The Counting Table.':'Pascal’s Calculator.';$('description').textContent=table?'A merchant has two piles of counters. Each stands for one. How can the board hold the same total with fewer pieces?':state.cut?'Look inside Pascal’s calculator. At the instant nine becomes ten, a pin lets go and gravity takes over.':'On this six-digit calculator, entering one more unit can move two wheels. Try it at nine.';
 $('credit').innerHTML=table?'FIG. 01 &nbsp;/&nbsp; RECKONING BOARD':'FIG. 02 &nbsp;/&nbsp; '+(state.cut?'CARRY MECHANISM':'SIX-DIGIT PASCALINE');$('mode').textContent=table?'AT THE TABLE':state.cut?'INSIDE THE MACHINE':'AT THE MACHINE';
 $('advanced').hidden=table&&g!==2;$('aux').hidden=table&&g!==2;
 if(table){
  const moved=state.markerRow==='one',val=countValue(state);
  const captions=['Drag the '+(n-6)+' counters across to the six, or gather them below.', 'Trade ten counters for one on the upper row.'+(n>10?' Leave '+(n-10)+' behind.':''), moved?'The same marker counts as one on this row. Move it back to restore the original total.':'The upper row gives one counter the value of ten. Try moving it to the ones row.'];
  setText($('read-label'),'VALUE ON THE TABLE');setText($('read-value'),val);
  setText($('read-expression'),g===0?'6 + '+(n-6):g===1?n+' ones':moved?(n-9)+' × 1':'1 × 10'+(n>10?' + '+(n-10):''));
  setText($('stepno'),'0'+(g+1)+' / 03');setText($('action-title'),['Bring the counters together.','Exchange ten ones.',moved?'Same counter, different value.':'Fewer pieces. Still '+n+'.'][g]);
  setText($('caption'),captions[g]);$('primary').innerHTML=['Gather counters','Make the exchange','Follow the carry'][g]+icon('right');
  $('aux').textContent=moved?'Restore the ten':'Try the ones row';
  $('advanced').innerHTML=g===2?'<label>Starting quantity <select id="quantity" aria-label="Starting quantity">'+[10,11,12].map(v=>'<option '+(v===n?'selected':'')+'>'+v+'</option>').join('')+'</select></label><button id="again">Undo exchange</button>':'';
  if(g===2){$('quantity').onchange=e=>{state.quantity=Number(e.target.value);state.group=0;state.markerRow='ten';render()};$('again').onclick=()=>{state.group=1;state.markerRow='ten';render()}}
 }
 else{$('advanced').innerHTML='<output id="digits" aria-label="Register"></output><label>Carry <input id="scrub" type="range" min="0" max="1000" aria-label="Rewind or advance the carry"></label><button id="step" title="Advance one phase">Next phase</button><label>Speed <select id="speed"><option value="1">1×</option><option value=".5">½×</option><option value=".25">¼×</option></select></label><label>Example <select id="example"><option value="9">9 + 1</option><option value="99">99 + 1</option></select></label><button id="case-label"></button>'+(state.origin?'<button id="return">↶ Return to your counters</button>':'');$('speed').value=state.speed;$('example').value=state.chain?'99':'9';$('scrub').oninput=e=>turn(Number(e.target.value)/1000);$('step').onclick=()=>turn(stops.find(n=>n>state.t+.001)??0);$('speed').onchange=e=>{state.speed=Number(e.target.value);save()};$('example').onchange=e=>{stop();state.chain=e.target.value==='99';state.t=0;render()};$('case-label').onclick=()=>{if(!state.cut){stop();state.cut=true;render()}show('lever')};if($('return'))$('return').onclick=back;mechanism()}
 update();tour?.legacyChanged(state.place)}
$('primary').onclick=()=>state.place==='machine'?play():state.group===0?gather():state.group===1?exchange():go('machine',true);
$('aux').onclick=()=>{if(state.place==='table'){moveMarker(state.markerRow==='one'?'ten':'one');return}stop();state.cut=!state.cut;render()};$('reset').onclick=reset;
document.querySelector('.identity').onclick=e=>{e.preventDefault();go('table')};
const refs={counters:'https://tcm.computerhistory.org/reports/TCMReportWinter1987.pdf',museum:'https://www.arts-et-metiers.net/musee/machine-arithmetique-de-pascal-6-chiffres-sans-sous-ni-deniers',model:'https://www.mdpi.com/2075-1702/9/7/136',plates:'https://www.cs.cmu.edu/afs/cs/academic/class/15294-f20/lectures/pascaline/pascaline.pdf'};
const link=(url,name)=>'<a target="_blank" rel="noopener" href="'+url+'">'+name+' ↗</a>';
function show(kind){stop();if(state.place==='machine')mechanism();modalKind=kind;const table=state.place==='table';let html='';
 if(kind==='index')html='<h2 id="drawer-title">Exhibit index</h2><p>Chapter I follows one decimal exchange from the table into a machine.</p><button data-go="table">01 &nbsp; The Counting Table →</button><button data-go="machine">02 &nbsp; Pascal’s Calculator →</button>';
 else if(kind==='lever')html='<h2 id="drawer-title">The sautoir</h2><p>The copper-coloured arm between the two rightmost wheels is the <em>sautoir</em>, or carry lever. Follow its free end as you scrub the carry.</p><div class="diagram">Lift &nbsp; → &nbsp; Release &nbsp; → &nbsp; Advance</div><ol><li>As the units wheel approaches nine, pins lift the weighted lever. The next wheel stays still.</li><li>At rollover the pin clears the lever. Gravity supplies the energy for its fall.</li><li>A small pawl on the lever pushes the next wheel forward one division. A catch holds the new position.</li></ol><p>In the 99 + 1 example, the second lever falls only after the tens wheel rolls over.</p><h3>Mechanism drawings</h3><p>'+link(refs.model,'Reconstruction, figures 11–13')+' · '+link(refs.plates,'Annotated mechanism plates')+'</p><button id="watch">Return to the mechanism →</button>';
 else if(kind==='notes')html='<h2 id="drawer-title">Field notes</h2><p>Chapter I links two ways of making the same exchange. The first depends on the reckoner’s hand. The second stores enough energy to carry automatically.</p><h3>01 · Hand reckoning</h3><p>'+link(refs.counters,'The Computer Museum Report, winter 1987, p. 4')+' describes jettons and the values assigned to lines and spaces.</p><h3>02 · Mechanical arithmetic</h3><p>'+link(refs.museum,'Musée des Arts et Métiers, inventory 00823-0001-')+' documents the six-digit machine dated 20 May 1652.</p><p>'+link(refs.model,'Blaise Pascal’s Mechanical Calculator, Machines (2021)')+' reconstructs the gear train and carry assembly.</p><h3>Model and sound credits</h3><p>Original exhibit geometry, surface patterns, engraving and synthesized clicks. The reference links lead to historical evidence and technical drawings.</p>';
 else if(table)html='<h2 id="drawer-title">The counting table</h2><p>European reckoners moved metal counters called jettons on ruled boards or cloths. A counter’s position determined its value. On a common layout, lines represented ones, tens and hundreds, with the spaces between used for fives.</p><div class="diagram">10 × I &nbsp; = &nbsp; 1 × X</div><h3>Reading this model</h3><p>The lower line holds ones. The upper line holds tens. Once ten ones have accumulated, moving a single marker to the tens line records the same quantity.</p><h3>Illustrative reconstruction</h3><p>This original ruled cloth, walnut board and engraved counters teach a decimal exchange. The scene simplifies the historical five-valued spaces and depicts no particular surviving board. Counting traditions varied across regions and periods.</p><h3>Evidence</h3><p>'+link(refs.counters,'The Computer Museum Report, p. 4')+' · Historical illustration and account of reckoning with jettons.</p>';
 else html='<h2 id="drawer-title">Pascal’s calculator</h2><p>Blaise Pascal designed a calculating machine in 1642 to help his father with tax accounts. The six-digit example in Paris is dated 20 May 1652.</p><h3>Object record</h3><p>Musée des Arts et Métiers, inventory 00823-0001-. Brass, wood, card and paper. Width 28.8 cm, depth 13 cm, height 9 cm.</p><h3>Reading this model</h3><p>The six selectors and register are based on the museum object. The cutaway separates and enlarges the working wheels, colours the active levers and omits intermediate gearing. It demonstrates the timing of a carry. The rewind control replays the event backwards.</p><h3>Evidence</h3><p>'+link(refs.museum,'Museum object record and photographs')+'<br>'+link(refs.model,'Mechanical reconstruction and drawings')+'</p>';
 $('drawer-body').innerHTML=html;if(!$('drawer').open)$('drawer').showModal();$('drawer-body').querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));if($('watch'))$('watch').onclick=()=>$('drawer').close()}
$('index').onclick=$('gallery').onclick=()=>show('index');$('notes').onclick=()=>show('notes');$('inspect-notes').onclick=()=>show('object');$('close').onclick=()=>$('drawer').close();$('drawer').onclick=e=>{if(e.target===$('drawer')&&e.clientX<$('drawer').getBoundingClientRect().left)$('drawer').close()};
for(const k of ['orbit','zoom','zoomout','home'])$(k).onclick=()=>view?.camera(k);
window.addEventListener('pagehide',save);
render();
tour=collection(go,stop,()=>state.place==='machine'?'pascaline':'table',{capture:()=>JSON.parse(JSON.stringify(state)),restore:saved=>Object.assign(state,saved)});
const events={gather,exchange,turn,play,save,moveMarker,inspect:()=>show('lever')};
function illustrate(){if($('fallback').hidden===false)return;$('scene').hidden=true;$('fallback').hidden=false;$('view-tag').textContent='ILLUSTRATED STUDY';import('./illustrated.js').then(({illustrated})=>{view=illustrated($('fallback'),state,events);view.update()})}
function ensureScene(){sceneLoading??=import('./scene.js').then(({createScene})=>{view=createScene($('scene'),state,events);$('scene').addEventListener('webglcontextlost',e=>{e.preventDefault();illustrate()});}).catch(err=>{console.warn('Using the illustrated exhibit.',err);illustrate();});return sceneLoading;}
if(!document.body.classList.contains('expanded-room')&&!document.body.classList.contains('history-home'))ensureScene();
