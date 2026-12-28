import {paths as trails} from '../design/guide.js';
const validTrail=(key,id)=>trails.some(t=>t.n===id&&t.ids.some(s=>'design/'+s===key));
const storageKey='working-museum-visit-v1';

function read(key) {
  try { return JSON.parse(localStorage.getItem(key)) || {}; }
  catch { return {}; }
}

// Only stable exhibit identifiers and verified paths are stored here. The
// histories remain responsible for their own models, experiments and controls.
export function createVisit(items) {
  const index=new Map(items.map(item=>[item.key,item]));
  const stored=read(storageKey);
  const valid=list=>Array.isArray(list)?[...new Set(list.filter(k=>index.has(k)))]:[];
  const saved=new Set(valid(stored.saved));
  const recent=valid(stored.recent);
  const paths=new Map();
  const order=key=>recent.unshift(...recent.splice(recent.indexOf(key),1));

  // Older editions recorded each history separately without timestamps.
  function include(key) {if(index.has(key)&&!recent.includes(key))recent.push(key);}
  const computers=read('history-rooms-v2'),design=read('a-history-design-v1');
  for(const id of Array.isArray(computers.visited)?computers.visited:[])include('computers/'+id);
  for(const id of Object.keys(design.records||{}))include('design/'+id);
  if(!stored.recent){
    for(const key of ['design/'+design.last,'computers/'+computers.lastId])if(recent.includes(key))order(key);
  }
  if(validTrail('design/'+design.last,design.path)&&index.has('design/'+design.last))
    paths.set('design/'+design.last,'#design/'+design.last+'/path-'+design.path);
  const persist=()=>{
    try {localStorage.setItem(storageKey,JSON.stringify({saved:[...saved],recent}));}catch{}
  };
  return {
    index,saved,recent,
    link(key){return paths.get(key)||index.get(key)?.href;},
    open(key,hash){
      const item=index.get(key);
      if(!item)return;
      if(recent.includes(key))order(key);else recent.unshift(key);
      if(hash?.startsWith(item.href+'/path-')&&/\/path-\d+$/.test(hash)&&validTrail(key,Number(hash.split('/path-')[1])))paths.set(key,hash);
      else paths.delete(key);
      persist();
    },
    toggle(key){
      if(!index.has(key))return;
      if(saved.has(key))saved.delete(key);else saved.add(key);
      persist();
    }
  };
}

// A tour links the original rooms. There is a single live version of each
// object, so edits and camera positions survive switching histories.
export const tours=[
  {
    id:'pattern',cover:'computers/jacquard',title:'A pattern in pieces',
    text:'What does a loom have in common with a computer screen?',
    stops:[
      ['design/morris','Shift a layer of ink. Look for the gap that gives away a misaligned print.'],
      ['computers/jacquard','Change a punched card. Which threads move when the loom reads it?'],
      ['computers/alto','Trace a bit from memory to a dot on the screen.'],
      ['design/icons','Thicken the camera outline. How few marks does recognition take?']
    ]
  },
  {
    id:'pocket',cover:'design/walkman',title:'Music in your pocket',
    text:'Follow the play button from a cassette deck to a screen.',
    stops:[
      ['design/walkman','Close the window on the cassette door. What can you still tell by looking?'],
      ['design/ipod','Turn the wheel twice. Now change how far each turn takes you.'],
      ['computers/mobile','Look beneath the glass to see how a phone responds to touch.'],
      ['design/touch','Hide the gesture guide and try zooming. What took the place of a physical button?']
    ]
  },
  {
    id:'page',cover:'computers/web',title:'One page, many readers',
    text:'How did a page learn to fit its reader?',
    stops:[
      ['design/type','Open up the spacing between letters and watch what happens to the line.'],
      ['computers/web','Follow a request to the server and see what comes back.'],
      ['design/responsive','Shrink the page to phone width. Can you reach every story?'],
      ['design/access','Try a different ink and paper. Is the ticket still easy to read?']
    ]
  }
];
