import {studios} from '../design/guide.js';
import {macintosh,stories,threads} from './stories.js';

const legacy={
  table:{name:'The Computer Museum · Counting boards',url:'https://tcm.computerhistory.org/reports/TCMReportWinter1987.pdf'},
  pascaline:{name:'Musée des Arts et Métiers · Pascal’s calculator',url:'https://www.arts-et-metiers.net/musee/machine-arithmetique-de-pascal-6-chiffres-sans-sous-ni-deniers'}
};

// Sort keys in the exhibit catalogue sometimes stand for a whole period.
const periods={
  '-530':['530','c.','BCE','530 BCE'],
  '-100':['2nd–1st','','century BCE','2nd–1st c. BCE'],
  876:['9th','','century CE','9th c. CE'],
  1455:['1455','c.','','c. 1455'],
  1630:['17th','','century','17th c.'],
  1793:['1790s'],1804:['1800s','Early','','Early 1800s'],
  1837:['1830s–40s'],1924:['1923–24']
};
const normalize=text=>text.toLowerCase().normalize('NFD').replace(/[\p{M}’']/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
export const hashFor=(year,thread)=>'#museum/time/'+year+(thread?'/'+thread.id:'');

export function createTimeline(collections,rooms){
  const references=new Map(rooms.map(r=>['computers/'+r.id,[legacy[r.id]||{name:r.source,url:r.url}]]));
  for(const s of studios)references.set('design/'+s.id,s.sources);
  const objects=new Map();
  for(const c of collections)for(const item of c.items){
    objects.set(item.key,{...item,history:c.name,sources:references.get(item.key)||item.sources||[]});
  }
  // The Mac is a timeline companion, not an extra entry in the numbered collections.
  objects.set(macintosh.key,{...macintosh,history:'Computers'});
  const dated=new Map();
  for(const item of objects.values()){
    if(!Number.isFinite(item.year))continue;
    if(!dated.has(item.year))dated.set(item.year,[]);
    dated.get(item.year).push(item);
  }
  const edits=new Map(stories.map(([key,other,title,text,prompt])=>[
    objects.get(key)?.year,{key,other,title,text,prompt}
  ]));
  const stops=[...dated.keys()].sort((a,b)=>a-b).map(year=>{
    const entries=dated.get(year),story=edits.get(year);
    const anchor=objects.get(story?.key)||entries[0];
    const other=objects.get(story?.other)||entries.find(e=>e.collection!==anchor.collection);
    const pair=collections.flatMap(c=>[anchor,other].filter(e=>e?.collection===c.id));
    const extras=entries.filter(e=>!pair.includes(e));
    const [digits,before='',after='',label]=periods[year]||[String(Math.abs(year)),'',year<0?'BCE':''];
    const date=label||[before,digits,after].filter(Boolean).join(' ');
    const title=story?.title||anchor.title,text=story?.text||anchor.summary;
    const terms=normalize([date,year,title,...[...pair,...extras].flatMap(o=>[o.title,o.key,o.keywords])].join(' '));
    const direct=normalize(entries.flatMap(o=>[o.title,o.key,o.keywords]).join(' '));
    return {year,entries,pair,extras,date,digits,before,after,title,text,prompt:story?.prompt,terms,direct};
  });
  const at=new Map(stops.map(stop=>[stop.year,stop]));
  const trails=threads.map(t=>({...t,stops:t.years.map(y=>at.get(y)).filter(Boolean)})).filter(t=>t.stops.length>1);
  function resolve(route){
    const [, ,token,slug]=route.split('/');
    const year=Number(token);
    const stop=at.get(year)||at.get(1984)||stops[0];
    const thread=trails.find(t=>t.id===slug&&t.stops.includes(stop));
    const list=thread?.stops||stops;
    return {stop,list,thread,index:list.indexOf(stop)};
  }
  function search(query){
    const words=normalize(query).replace(/\bmac\b/g,'macintosh').split(' ');
    if(!words[0])return stops;
    if(words.length===1&&/^\d{3}0s$/.test(words[0])){
      const decade=Number(words[0].slice(0,-1));
      return stops.filter(s=>s.year>=decade&&s.year<decade+10);
    }
    if(words.length===1&&/^\d+$/.test(words[0])){
      const year=Number(words[0]);
      const fromCatalogue=at.get(query.trim().startsWith('-')?-year:year);
      if(fromCatalogue)return [fromCatalogue];
      if(/^\d{4}$/.test(query.trim())){
        const before=stops.findLast(s=>s.year<year),after=stops.find(s=>s.year>year);
        return [before,after].filter(Boolean).sort((a,b)=>Math.abs(a.year-year)-Math.abs(b.year-year));
      }
    }
    const matches=text=>words.every(word=>text.includes(word));
    return stops.filter(s=>matches(s.terms)).sort((a,b)=>matches(b.direct)-matches(a.direct));
  }
  return {stops,trails,objects,resolve,search};
}
