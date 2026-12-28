// Run with Node and the locally available esbuild / jsdom packages.
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const esbuild=require('esbuild');
const {JSDOM}=require('jsdom');
const cssTree=require('css-tree');
function context(){const g={addColorStop(){}};return new Proxy({measureText:s=>({width:String(s).length*8}),createLinearGradient:()=>g,createRadialGradient:()=>g},{get:(o,k)=>k in o?o[k]:()=>{},set:(o,k,v)=>(o[k]=v,true)});}
function build(entry,globalName,plugins=[]){return esbuild.buildSync({entryPoints:[path.join(root,'dist',entry)],bundle:true,write:false,format:entry==='app.js'?'esm':'iife',globalName:entry==='app.js'?undefined:globalName,plugins}).outputFiles[0].text;}
const collectionCode=build('collection.js','History');
const storiesCode=build('stories.js','Stories');
const historyCode=build('history-data.js','HistoryData');
const appCode=esbuild.buildSync({entryPoints:[path.join(root,'dist/app.js')],bundle:true,write:false,format:'iife'}).outputFiles[0].text;
function setup({saved,hash='#table',motion=false,fullApp=false}={}){
 const html=fs.readFileSync(path.join(root,'dist/index.html'),'utf8');
 const dom=new JSDOM(html,{url:'https://exhibition.test/'+hash,runScripts:'outside-only',pretendToBeVisual:true});
 const w=dom.window;w.matchMedia=()=>({matches:motion,addEventListener(){}});w.ResizeObserver=class{observe(){}disconnect(){}};w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};w.HTMLDialogElement.prototype.showModal=function(){this.open=true;};w.HTMLDialogElement.prototype.close=function(){this.open=false;};w.HTMLCanvasElement.prototype.getContext=function(){return context();};w.HTMLCanvasElement.prototype.getBoundingClientRect=()=>({width:600,height:340,left:0,top:0});
 if(saved)w.localStorage.setItem('history-rooms-v2',JSON.stringify(saved));if(fullApp){w.eval(appCode);return {w,dom};}w.eval(collectionCode);w.eval(storiesCode);w.eval(historyCode);
 let old={group:2,quantity:12,t:.73,cameras:{table:{angle:1.2}}};
 const snapshot=()=>JSON.parse(JSON.stringify(old));
 const tour=fullApp?(w.eval(build('app.js','App')),null):w.History.collection((id)=>{old.place=id;w.history.replaceState(null,'',id==='machine'?'#pascaline':'#table');},()=>{},()=>'table',{capture:snapshot,restore:saved=>{old=saved;}});
 return {w,dom,tour,getLegacy:snapshot};
}
(async()=>{
 const {w,dom,getLegacy}=setup();const $=id=>w.document.getElementById(id);const rooms=w.History.rooms;
 assert.equal(rooms.length,32);assert.equal(new Set(rooms.map(r=>r.id)).size,32);
 for(const room of rooms){assert.ok(w.Stories.storyFor(room.id).insight);if(room.run){for(let o=0;o<room.options.length;o++)for(let s=0;s<room.steps.length;s++){const result=room.run(o,s);assert.ok(result.caption.length>8);assert.ok(result.value!==undefined);assert.ok(!/undefined|NaN/.test(result.value));room.draw(context(),o,s,s);}}}
 // The index is the navigation a visitor uses; exercise every room through it.
 let phaseChecks=0;
 for(const room of rooms){$('index').click();const b=w.document.querySelector('[data-room="'+room.id+'"]');assert.ok(b,room.id);b.click();if(room.run){assert.equal($('study-title').textContent,room.title);for(let o=0;o<room.options.length;o++){$('study-input').value=o;$('study-input').dispatchEvent(new w.Event('change'));for(let s=0;s<room.steps.length;s++){$('study-stops').children[s].click();assert.equal($('study-value').textContent,room.run(o,s).value);phaseChecks++;}}
  $('study-back').click();assert.equal($('study-stops').querySelector('[aria-pressed=true]').getAttribute('aria-label'),room.steps[room.steps.length-2]);
  $('study-scrub').value=500;$('study-scrub').dispatchEvent(new w.Event('input'));assert.equal($('scrub-percent').textContent,'50%');
  $('study-notes').click();assert.equal($('drawer').dataset.panel,'notes');assert.ok($('drawer-body').querySelector('a[href^="https://"]'));$('drawer').close();
 }}
 // Custom inputs must change the actual simulation, not just the appearance.
 function enter(id){$('index').click();w.document.querySelector('[data-room="'+id+'"]').click();if(rooms.find(r=>r.id===id).run){$('study-input').value=0;$('study-input').dispatchEvent(new w.Event('change'));}}
 enter('binary');const inputA=$('input-options').children[0];inputA.click();assert.equal($('study-input').selectedOptions[0].text,'0 + 1');$('study-stops').lastChild.click();assert.equal($('study-value').textContent,'01₂');
 enter('jacquard');for(let i=0;i<6;i++){if($('input-options').children[i].getAttribute('aria-pressed')==='true')$('input-options').children[i].click();}assert.ok($('study-input').selectedOptions[0].text.endsWith('000000'));$('study-stops').children[1].click();assert.equal($('study-value').textContent,'0 raised');
 enter('tape');$('input-options').children[0].click();assert.equal($('study-input').selectedOptions[0].text,'11');$('study-stops').lastChild.click();assert.equal($('study-value').textContent,'00');
 // Direct manipulation of display memory chooses the exact bit.
 enter('alto');$('trace-view').click();$('diagram').dispatchEvent(new w.MouseEvent('click',{clientX:170+7*14+4,clientY:60+7*14+4}));assert.equal($('study-input').selectedOptions[0].text,'Column 7, row 7');assert.equal($('study-value').textContent,'Bit 63');$('study-step').click();assert.equal($('study-value').textContent,'Pixel on');
 enter('web');$('trace-view').click();$('web-lab').querySelector('[data-web-target="1"]').click();assert.equal($('study-input').value,'1');$('study-stops').lastChild.click();assert.equal($('web-lab').querySelector('h3').textContent,'People');assert.ok($('web-lab').textContent.includes('http://info.cern.ch/people'));$('web-home').click();assert.equal($('web-lab').querySelector('h3').textContent,'The Web project');
 // Returning along an idea thread must restore the option AND exact scrub position.
 enter('baby');$('study-input').value=1;$('study-input').dispatchEvent(new w.Event('change'));$('study-scrub').value=620;$('study-scrub').dispatchEvent(new w.Event('input'));const before=$('study-value').textContent;$('thread-link').click();assert.notEqual($('study-title').textContent,'The Manchester Baby');$('thread-back').click();assert.equal($('study-title').textContent,'The Manchester Baby');assert.equal($('study-input').value,'1');assert.equal($('study-scrub').value,'620');assert.equal($('study-value').textContent,before);
 // Legacy snapshots use the same return mechanism.
 enter('table');const original=getLegacy();$('thread-link').click();$('thread-back').click();assert.deepEqual(getLegacy(),original);
 $('index').click();$('find-room').value='zz-no-match';$('find-room').dispatchEvent(new w.Event('input'));assert.ok($('index-rooms').textContent.includes('No exhibits found'));$('find-room').value='memory';$('find-room').dispatchEvent(new w.Event('input'));assert.ok(w.document.querySelectorAll('.exhibit-card').length>0);
 // Gallery filters remain usable with search and include all rooms when cleared.
 $('find-room').value='';$('find-room').dispatchEvent(new w.Event('input'));for(let i=0;i<7;i++){w.document.querySelector('[data-filter="'+i+'"]').click();assert.equal(w.document.querySelectorAll('.index-gallery').length,1);}w.document.querySelector('[data-filter="-1"]').click();assert.equal(w.document.querySelectorAll('.exhibit-card').length,32);
 enter('mapreduce');$('study-stops').children[2].click();w.dispatchEvent(new w.Event('pagehide'));const saved=JSON.parse(w.localStorage.getItem('history-rooms-v2'));const restored=setup({saved,hash:'#history'});assert.ok(restored.w.document.body.classList.contains('history-home'));assert.ok(restored.w.document.getElementById('resume-history').textContent.includes('MapReduce'));restored.w.document.getElementById('resume-history').click();assert.equal(restored.w.document.getElementById('study-title').textContent,'MapReduce');assert.equal(restored.w.document.getElementById('study-stops').children[2].getAttribute('aria-pressed'),'true');
 // The museum defaults to the shared entrance. Historical deep links and older visits still work.
 const shared=setup({saved,hash:''}),m=id=>shared.w.document.getElementById('wm-'+id);
 assert(shared.w.document.body.classList.contains('museum-mode'));
 assert.equal(m('histories').querySelectorAll('.wm-jacket').length,2);
 assert(m('resume').textContent.includes('MapReduce'));
 shared.dom.window.close();
 // The Computing overview contains every exhibit in exactly one era.
 const overview=setup({hash:'#history'}),o=id=>overview.w.document.getElementById(id);
 assert.ok(overview.w.document.body.classList.contains('history-home'));assert.equal(o('history-home').querySelectorAll('.era-story').length,7);assert.equal(o('history-home').querySelectorAll('.era-room-list [data-history-room]').length,32);
 // Cover controls, a byte of drawing data, timeline and searchable previews.
 const hero=overview.w.document;
 assert.equal(hero.querySelectorAll('[data-open-era]').length,7);
 for (const img of hero.querySelectorAll('img')) assert(fs.existsSync(path.join(root,'dist',img.getAttribute('src'))));
 o('plate-prev').click();assert(o('plate-label').textContent.includes('AI accelerator'));
 o('plate-next').click();assert(o('plate-label').textContent.includes('Macintosh'));
 o('plate-open').click();assert.equal(hero.querySelectorAll('.pixel-board button').length,64);
 const first=hero.querySelector('.pixel-board button');
 first.click();assert.equal(hero.querySelector('.bit-rows span').textContent,'10000000');
 assert.equal(o('drawing').hidden,false);
 hero.querySelector('.bitmap-options button:nth-child(2)').click();assert.equal(o('drawing').hidden,true);
 o('drawer').close();
 o('timeline-link').click();assert.equal(overview.w.location.hash,'#timeline');
 o('timeline-format').click();assert.equal(o('timeline-format').getAttribute('aria-pressed'),'true');
 o('timeline-format').click();assert.equal(o('timeline-format').getAttribute('aria-pressed'),'false');
 overview.w.dispatchEvent(new overview.w.KeyboardEvent('keydown',{key:'/'}));
 assert.equal(hero.activeElement,o('find-room'));
 assert.equal(hero.querySelectorAll('.exhibit-preview img').length,32);
 for(const img of hero.querySelectorAll('.exhibit-preview img'))assert(fs.existsSync(path.join(root,'dist',img.getAttribute('src'))));
 o('preview-diagrams').click();assert.equal(hero.querySelectorAll('[data-preview]').length,32);
 o('find-room').value='lovelace Babbage';o('find-room').dispatchEvent(new overview.w.Event('input'));
 assert(hero.querySelector('[data-room="analytical-engine"]'));
 o('preview-models').click();assert(hero.querySelector('[data-room="analytical-engine"] img'));
 o('drawer').close();
 const ids=overview.w.HistoryData.eras.flatMap(e=>e.rooms);assert.equal(new Set(ids).size,32);assert.deepEqual([...ids],[...rooms.map(r=>r.id)]);
 for(const era of overview.w.HistoryData.eras){o('history-home').querySelector('[data-open-era="'+era.id+'"]').click();assert.equal(overview.w.location.hash,'#era-'+era.id);assert.ok(overview.w.document.body.classList.contains('history-home'));}
 o('begin-history').click();assert.equal(overview.w.location.hash,'#table');assert.ok(!overview.w.document.body.classList.contains('history-home'));
 // Follow the complete selected chronology, including every era boundary.
 for(let i=0;i<rooms.length;i++){assert.equal(overview.w.location.hash,'#'+rooms[i].id);const next=rooms[i+1];if(next){assert.equal(o('transition-title').textContent,next.title);assert.equal(o('transition-context').textContent,overview.w.HistoryData.history[next.id].connection);}o('next-room').click();}
 assert.ok(overview.w.document.body.classList.contains('history-home'));assert.equal(overview.w.location.hash,'#history');assert.ok(o('resume-history').textContent.includes('Exascale'));
 // A selected historical name and its human context lead to the operable exhibit.
 o('history-home').querySelector('.era-room-list [data-history-room="eniac"]').click();assert.equal(o('study-title').textContent,'ENIAC');assert.ok(o('study-intro').textContent.includes('1946'));assert.ok(o('study-people').textContent.includes('Bartik'));o('study-notes').click();assert.ok(o('drawer-body').textContent.includes('People, place & purpose'));o('drawer').close();
 o('back-history').click();o('notes').click();assert.ok(o('drawer-body').textContent.includes('uniform time scale'));o('drawer').close();
 // Exercise the original table and carry through the complete application wiring.
 const integrated=setup({fullApp:true});const actual=id=>integrated.w.document.getElementById(id);actual('primary').click();actual('primary').click();assert.equal(actual('read-value').textContent,'10');actual('primary').click();assert.equal(integrated.w.location.hash,'#pascaline');actual('phases').lastChild.click();assert.equal(actual('read-value').textContent,'10');actual('index').click();integrated.w.document.querySelector('[data-room="binary"]').click();assert.equal(actual('study-title').textContent,'Shannon’s switching circuits');
 const reduce=setup({hash:'#tape',motion:true});reduce.w.document.getElementById('study-play').click();assert.equal(reduce.w.document.getElementById('study-phase').textContent,'STEP 02 / 04');
 for(const file of ['museum.css','experience.css','history.css','models.css','exhibition.css','museum/home.css','museum/screen.css','workshop/workshop.css','workshop/computing.css','workshop/design.css','time/time.css']){const errors=[];cssTree.parse(fs.readFileSync(path.join(root,'dist',file),'utf8'),{onParseError:e=>errors.push(e)});assert.equal(errors.length,0,file);}
 // Parse and bundle every module, including the independent WebGL viewer.
 for(const file of ['app.js','collection-model.js'])build(file,'Verify');
 console.log(JSON.stringify({rooms:32,optionPhaseChecks:phaseChecks,customInputs:['binary','jacquard','tape','alto','web'],verified:['featured objects and drawing','timeline layouts','search shortcut','index previews and filters','evidence records','step backward','continuous rewind','idea return with exact state','legacy return','saved session restoration','reduced motion','CSS parsing','complete module bundles','seven-era overview','all 32 chronological transitions','historical names and people','resume from overview']},null,2));
 await new Promise(resolve=>setImmediate(resolve));dom.window.close();restored.dom.window.close();reduce.dom.window.close();integrated.dom.window.close();overview.dom.window.close();
})().catch(e=>{console.error(e);process.exitCode=1;});
