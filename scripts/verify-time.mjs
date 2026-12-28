import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {createCatalog} from '../dist/museum/catalog.js';
import {createTimeline,hashFor} from '../dist/time/timeline.js';
import {stories,threads} from '../dist/time/stories.js';
import {camera} from '../dist/time/artwork.js';
import {createTimeMachine} from '../dist/time/machine.js';

const dom=new JSDOM('<main></main>',{url:'https://museum.test/#museum/time',pretendToBeVisual:true});
const {window}=dom;
window.HTMLDialogElement.prototype.showModal=function(){this.open=true;};
window.HTMLDialogElement.prototype.close=function(){this.open=false;};
Object.assign(globalThis,{window,document:window.document,history:window.history,location:window.location,
  localStorage:window.localStorage,matchMedia:()=>({matches:false})});
const {rooms}=await import('../dist/collection.js');
const collections=createCatalog(rooms);
const exhibits=collections.flatMap(c=>c.items);
const {stops,resolve,search,trails,objects}=createTimeline(collections,rooms);
const all=new Set(exhibits.map(o=>o.href));
assert.equal(stops.length,new Set(exhibits.map(o=>o.year).filter(Number.isFinite)).size);
assert.equal(stops.length,50);
assert.equal(stories.length,stops.length);
assert.equal(threads.length,trails.length);
assert.deepEqual(new Set(stories.map(([a])=>objects.get(a).year)),new Set(stops.map(s=>s.year)));
assert.equal(resolve('museum/time').stop.year,1984);
assert.equal(resolve('museum/time/xyz').stop.year,1984);
assert.equal(resolve('museum/time/2007/pattern').thread,undefined);
assert.equal(search('Kare')[0].year,1984);
assert.equal(search('mac')[0].year,1984);
assert.equal(search('Braun')[0].year,1956);
assert.equal(search('530 BCE')[0].year,-530);
assert.deepEqual(search('1985').map(s=>s.year),[1984,1990]);
assert.deepEqual(search('1980s').map(s=>s.year),[1981,1983,1984]);
assert.equal(search('xyzzy').length,0);
assert.equal(search('Good Grips')[0].year,1990);
assert(!stops.some(s=>s.date.includes('Infinity')));
assert.equal(stops.at(-1).year,2026);
for(const [i,s] of stops.entries()){
  assert(!i||s.year>stops[i-1].year);
  assert.equal(resolve(hashFor(s.year).slice(1)).index,i);
  assert.equal(s.pair.length,2);
  assert.equal(new Set(s.pair.map(o=>o.collection)).size,2);
  assert(s.pair.some(o=>o.year===s.year));
  assert(s.prompt&&s.title&&s.text);
  for(const o of [...s.pair,...s.extras]){
    assert(o.title&&o.image&&o.date&&o.summary);
    assert(o.sources.length);
    for(const source of o.sources){
      assert(source.name);
      assert.equal(new URL(source.url).protocol,'https:');
    }
  }
}
for(const trail of trails){
  assert.deepEqual(trail.stops.map(s=>s.year),trail.years);
  for(const [index,year] of trail.years.entries()){
    assert(index===0||year>trail.years[index-1]);
    const at=resolve(hashFor(year,trail).slice(1));
    assert.equal(at.index,index);
    assert.equal(at.thread,trail);
  }
}
// New dates and additional exhibits at a shared date should appear without
// rewriting the navigation or editing previously published URLs.
const future={...exhibits[0],collection:'extra',key:'extra/a',year:2032,href:'#extra/a',date:'2032'};
const added=createTimeline([...collections,{id:'extra',name:'Extra',items:[future,{...future,key:'extra/b',year:1984,date:'1984'}]}],rooms);
assert.equal(added.stops.length,stops.length+1);
assert.equal(added.stops.at(-1).pair[0].key,'extra/a');
assert(added.resolve('museum/time/1984').stop.extras.some(o=>o.key==='extra/b'));

const page=document.querySelector('main');
const find=sel=>{const el=page.querySelector(sel);assert(el,sel);return el;};
const click=sel=>find(sel).click();
const step=key=>find('.tm-rail').dispatchEvent(new window.KeyboardEvent('keydown',{key,bubbles:true}));
const machine=createTimeMachine(collections,rooms,{find:()=>undefined});
const visit=route=>{machine.leave();machine.render(page,route);};
visit('museum/time');
assert.equal(location.hash,'#museum/time/1984');
click('.tm-more');
const paths=new Set();
for(const size of [8,16,32]){
  click('[data-grid="'+size+'"]');
  assert.equal(find('.tm-pixel output').textContent,`${size**2} bits · ${size**2/8} bytes`);
  const path=find('.tm-pixel svg path').getAttribute('d');
  assert.equal(path,camera(size));
  paths.add(path);
}
assert.equal(paths.size,3);
find('dialog').close();
const seen=new Set();
step('Home');
for(const [index,s] of stops.entries()){
  assert.equal(find('.tm-year').getAttribute('aria-label'),s.date);
  assert.equal(find('.tm-rail').getAttribute('aria-valuenow'),String(index+1));
  assert.equal(find('.tm-tick.on').textContent,s.date);
  assert.equal(location.hash,hashFor(s.year));
  for(const link of page.querySelectorAll('.tm-moment a'))seen.add(link.hash);
  click('.tm-more');
  assert(find('dialog').open);
  assert(page.querySelectorAll('.tm-detail details a').length>=2);
  assert.doesNotMatch(find('.tm-detail').textContent,/\b(undefined|NaN|Infinity|null)\b/);
  find('dialog').close();
  step('ArrowRight');
}
assert.deepEqual(seen,all);
assert(find('[data-tm-step="1"]').disabled);
click('.tm-jump');
const input=find('input[type=search]');
input.value='1984';input.dispatchEvent(new window.Event('input'));
assert.equal(page.querySelectorAll('.tm-dates button').length,1);
input.dispatchEvent(new window.KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}));
assert.equal(location.hash,'#museum/time/1984');
assert(!find('dialog').open);
visit('museum/time/1953/pattern');
assert.equal(page.querySelectorAll('.tm-tick').length,6);
step('End');
assert.equal(location.hash,'#museum/time/1984/pattern');
click('.tm-play');
assert.equal(find('.tm-play').getAttribute('aria-pressed'),'true');
step('ArrowRight');
assert.equal(find('.tm-play').getAttribute('aria-pressed'),'false');
const hash=location.hash;
machine.leave();
step('ArrowRight');
assert.equal(location.hash,hash);
visit('museum/time');
assert.equal(location.hash,hash);
machine.leave();
dom.window.close();
console.log('Verified 50 Time Machine dates, all 56 exhibit links, historical references, search, four routes, pixel exercise, controls and cleanup.');
