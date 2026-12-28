import {eras, paths, studios, lookup} from './guide.js';
import {plates, previews} from '../artwork.js';
import {images, studies} from './artwork.js';
import {createBench} from './bench.js';

const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const number=x=>String(x).padStart(2,'0');
const mark=`<svg aria-hidden="true" class="ds-mark" viewBox="0 0 64 28"><circle fill="#e5331c" cx="13" cy="14" r="13"/><path fill="#2356be" d="M25 3h22v22H25z"/><path d="M38 26h26L51 2Z" fill="currentColor"/></svg>`;
const icon=(d,size=20)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const arrow=icon('M3.5 12h17m-7-7 7 7-7 7'),back=icon('M20.5 12h-17m7 7-7-7 7-7'),up=icon('M5 19 19 5M6 5h13v13',17);
const grid=icon('M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',17);
const art=[
 ['valentine','Olivetti Valentine','1969','Red portable typewriter with a geometric print in the carriage'],
 ['amphora','Attic amphora','c. 530 BCE','Black-figure jar with two handles'],
 ['thonet','Thonet Chair No. 14','1859','Bent beech chair with a cane seat'],
 ['braun','Braun SK 4','1956','Record player with a transparent lid'],
 ['walkman','Sony Walkman','1979','Blue portable cassette player with headphones'],
 ['ipod','The first iPod','2001','White music player with a mechanical scroll wheel'],
 ['responsive','Responsive web design','2010','A layout adapting to screens of different widths']
];
const studioLink=(id,path)=>'#design/'+id+(path?'/path-'+path.n:'');
const jump=(dest,text,cls='')=>`<a class="${cls}" href="${dest}">${text}</a>`;

export function createDesign(rooms){
 const root=document.createElement('div');
 root.id='design-museum';
 root.hidden=true;
 const bridges=document.createElement('aside');
 bridges.className='ds-bridges';
 document.getElementById('time-map').before(bridges);
 const key='a-history-design-v1';
 let state={};
 try{state=JSON.parse(localStorage.getItem(key))||{};}catch{}
 const visits=new Set(studios.filter(s=>state?.records?.[s.id]).map(s=>s.id));
 const records=Object.fromEntries(studios.map(({lab,id})=>[id,lab.controls.map(({choices},i)=>{
   const value=state?.records?.[id]?.[i];
   return Number.isInteger(value)&&value>=0&&value<choices.length?value:0;
 })]));
 let last=lookup.get(state?.last),lastPath=paths.find(p=>p.n===state?.path&&p.ids.includes(last?.id)),plate=0,current=null,category='All',term='',eraFilter=0;
 function save(){
   try{localStorage.setItem(key,JSON.stringify({records:Object.fromEntries([...visits].map(id=>[id,records[id]])),last:last?.id,path:lastPath?.n}));}catch{}
 }
 const get=id=>root.querySelector('#ds-'+id);
 const iconPC=document.querySelector('.identity svg').outerHTML;
 root.innerHTML=`<header class="ds-head">
   <a class="ds-brand" href="#design">${mark}A history of design</a>
   <nav id="ds-navigation" aria-label="Design collection">
    <a href="#design">Overview</a><a href="#design/timeline">Timeline</a><a href="#design/studios">Studios</a><a href="#design/connections">Connections</a><button data-about>About</button>
   </nav>
   <div class="ds-utility"><a href="#history" aria-label="A history of computers">${iconPC}<span>Computers</span></a>
   <a href="#design/studios" id="ds-search" aria-label="Search studios" aria-keyshortcuts="/">${icon('M17.6 10.3a7.3 7.3 0 1 1-14.6 0 7.3 7.3 0 0 1 14.6 0ZM16 16l5 5',23)}</a>
   <button id="ds-menu" aria-controls="ds-navigation" aria-label="Menu" aria-expanded="false">${icon('M3 6h18M3 12h18M3 18h18',22)}</button></div>
 </header>
 <div id="ds-page" role="main"></div>
 <footer class="ds-footer"><a class="ds-brand" href="#design">${mark}A history of design</a><a href="#design/connections">Connections</a><a href="#history">A history of computers ${up}</a><button data-about>About the collection</button><button id="ds-top">Back to top ↑</button></footer>
 <dialog id="ds-about" aria-labelledby="ds-about-title"><form method="dialog"><button aria-label="Close">${icon('M5 5 19 19M5 19 19 5',26)}</button></form>
 <p class="ds-micro">${mark} Curator’s note</p><h2 id="ds-about-title">Look twice.</h2>
 <p>A chair and an icon have something in common. Someone chose what to leave out. The studios let you put it back and see why that choice mattered.</p>
 <h3>How to explore</h3><p>Travel through six eras, follow a question across centuries, or jump straight into a studio. Change one decision at a time. Compare your result with the starting setup, then read the story and open the sources.</p>
 <h3>Scope and evidence</h3><p>These 24 case studies are a selection with a strong focus on Europe and the United States. Dates refer to a particular object, demonstration, publication or launch. They don’t claim an invention happened in one place or at one moment.</p>
 <p>The seven cover illustrations are AI-generated interpretations. The 3D studies and interactive screens are simplified reconstructions. Alternative designs, sample data and readings illustrate a principle. They are not historical measurements or usability tests. The AI exercise runs on written examples.</p>
 <h3>On this device</h3><p>The museum saves your place and experiments in this browser when local storage is available. Press / to search. External sources need an internet connection.</p></dialog>`;
 document.body.append(root);
 const page=get('page'),dialog=get('about'),menu=get('menu'),bench=createBench(page,save);
 const originalIcon=document.querySelector('link[rel=icon]');
 const originalHref=originalIcon.getAttribute('href');
 const switcher=document.querySelector('.design-switch');
 const switchText=switcher.innerHTML;
 const designIcon='data:image/svg+xml,'+encodeURIComponent(mark.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '));
 const closeMenu=()=>menu.setAttribute('aria-expanded','false');
 menu.onclick=()=>menu.setAttribute('aria-expanded',menu.getAttribute('aria-expanded')==='false');
 get('top').onclick=()=>{window.scrollTo(0,0);page.querySelector('h1')?.focus({preventScroll:true});};
 root.querySelectorAll('[data-about]').forEach(btn=>btn.onclick=()=>{closeMenu();dialog.showModal();});
 root.addEventListener('click',e=>{
   if(!e.target.closest('#ds-menu'))closeMenu();
   const a=e.target.closest('a[href]');
   if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
   if(a===get('search')||a.matches('.ds-actions a,.ds-title a')){category='All';term='';eraFilter=0;searchFocus=a===get('search');}
   if(a.hash===location.hash){e.preventDefault();show(a.hash.slice(1));}
 });
 let searchFocus=false;
 window.addEventListener('keydown',e=>{
   if(root.hidden||dialog.open)return;
   if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){closeMenu();menu.focus();}
   if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)){
     e.preventDefault();get('search').click();
   }
 });
 function cover(){
   const [id,title,date,alt]=art[plate];
   get('plate').innerHTML=`<a href="#design/${id}" aria-label="Open ${title}"><img src="${images[id]}" alt="${alt}" fetchpriority="high"></a>`;
   get('caption').innerHTML=jump('#design/'+id,`<span class="ds-micro">Fig. ${number(plate+1)}</span><strong>${title}</strong><span>${date}</span>${up}`);
   get('plate-dots').innerHTML=art.map((a,i)=>`<i class="${i===plate?'on':''}"></i>`).join('');
 }
 function home(){
   page.innerHTML=`<section class="ds-hero">
    <div class="ds-intro">
     <p class="ds-micro"><i class="ds-dot"></i> An interactive exhibition</p>
     <h1 tabindex="-1">A history of<br><em>design<span>.</span></em></h1>
     <p class="ds-deck">From clay vessels to touchscreens. Explore the decisions behind 24 physical and digital products.</p>
     <div class="ds-actions">${jump('#design/amphora',`Begin the journey ${arrow}`,'ds-primary')}${jump('#design/studios',grid+'All 24 studios','ds-outline')}</div>
     ${last?jump(studioLink(last.id,lastPath),'Resume '+last.title+' '+up,'ds-resume'):''}
    </div>
    <figure class="ds-object" aria-label="Featured designs">
     <div id="ds-plate"></div>
     <figcaption><div id="ds-caption" aria-live="polite"></div><div class="ds-turn"><button aria-label="Previous object">${back}</button><span id="ds-plate-dots" aria-hidden="true"></span><button aria-label="Next object">${arrow}</button></div></figcaption>
    </figure>
   </section>
   <section class="ds-eras"><div class="ds-section-line"><h2>Explore by era</h2><a href="#design/timeline">Full timeline ${arrow}</a></div>
   <div class="ds-era-row">${eras.map(e=>`<a href="#design/era-${e.n}"><div class="ds-plate-small"><img src="${images[e.image]}" alt=""></div><span class="ds-micro">${e.dates}</span><strong>${e.title}</strong></a>`).join('')}</div></section>
   <section class="ds-paths"><div class="ds-section-line"><h2>Follow an idea</h2><a href="#design/connections">Design × Computing ${arrow}</a></div><div>${paths.map(p=>`<a href="${studioLink(p.ids[0],p)}"><i aria-hidden="true"></i><h3>${p.name} ${arrow}</h3><p>${p.desc}</p></a>`).join('')}</div></section>`;
   cover();
   function turn(n){plate=(plate+n+art.length)%art.length;cover();}
   page.querySelectorAll('.ds-turn button').forEach((b,i)=>b.onclick=()=>turn(i?1:-1));
   page.querySelector('figure').onkeydown=e=>{
     if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turn(e.key==='ArrowLeft'?-1:1);}
   };
   let start,swipe=false;
   get('plate').onpointerdown=e=>{start=[e.clientX,e.clientY];swipe=false;};
   get('plate').onpointerup=e=>{
     if(!start)return;
     const dx=e.clientX-start[0],dy=e.clientY-start[1];
     swipe=Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy);
     if(swipe)turn(dx<0?1:-1);
     start=null;
   };
   get('plate').onclick=e=>{if(swipe){e.preventDefault();swipe=false;}};
 }
 function timeline(active){
   page.innerHTML=`<div class="ds-section-line ds-title"><h1 tabindex="-1">The timeline<span>.</span></h1><a href="#design/studios">${grid} All studios</a></div>
    <a class="tm-side" href="#museum/time">Time Machine <span>Explore Computers and Design together</span></a>
    <nav class="ds-era-nav" aria-label="Jump to era">${eras.map(e=>jump('#design/era-'+e.n,number(e.n)+' '+e.title)).join('')}</nav>
    ${eras.map(e=>`<section class="ds-era" id="ds-era-${e.n}" tabindex="-1">
    <div><div class="ds-micro"><span>Era ${number(e.n)}</span> ${e.dates}</div><h2>${e.title}</h2><p>${e.text}</p>
    <a href="#design/${e.image}" aria-label="${lookup.get(e.image).title}"><img loading="lazy" src="${images[e.image]}" alt=""></a></div>
    <div>${e.ids.map(id=>{
     const s=lookup.get(id);
     return jump(studioLink(id),`<span class="ds-micro">${s.date}</span><div><strong>${s.title}${visits.has(id)?' <small aria-label="Visited">✓</small>':''}</strong><p>${s.hook}</p></div>${arrow}`,'ds-entry');
    }).join('')}</div></section>`).join('')}`;
   if(active){const el=get('era-'+active.n);el.focus({preventScroll:true});el.scrollIntoView({block:'start'});}
 }
 function preview(s){
   const src=images[s.id]||studies[s.id+'-00'];
   return src?`<img src="${src}" alt="" loading="lazy">`:s.lab.render(s.lab.controls.map(()=>0)).replaceAll('tabindex="0"','tabindex="-1"');
 }
 function connections(){
   const questions={
     jacquard:'Where do you store a pattern?',
     ctss:'Whose turn is it to use the machine?',
     alto:'What makes a picture feel like a tool?',
     altair:'What should a control panel reveal?',
     web:'Who decides what a page looks like?',
     mobile:'How much can one hand do?',
     accelerator:'Who checks a machine’s work?'
   };
   const machines=rooms.filter(r=>questions[r.id]);
   page.innerHTML=`<div class="ds-title ds-cross-head"><h1 tabindex="-1">Connections<span>.</span></h1>
    <p>Seven machines, sixteen design decisions. Open a computing exhibit to explore the mechanism, or a design studio to try the experience it makes possible.</p></div>
    <div class="ds-cross">
     ${machines.map(r=>{
       const links=studios.filter(s=>s.bridge?.[0]===r.id);
       const src=plates.find(p=>p.room===r.id)?.src||previews[r.id];
       return `<section><div class="ds-machine"><div class="ds-micro">${iconPC} Computing · ${r.date}</div>
         <h2>${questions[r.id]}</h2>
         <a href="#${r.id}"><img src="${src}" alt="" loading="lazy"><strong>${r.title} ${up}</strong></a></div>
         <div class="ds-matches">${links.map(s=>jump(studioLink(s.id),`<div class="ds-match-preview" inert aria-hidden="true">${preview(s)}</div><div><div class="ds-micro">${s.kind} design · ${s.date}</div><h3>${s.title} ${up}</h3><p>${s.bridge[1]}</p></div>`)).join('')}</div></section>`;
     }).join('')}
    </div>`;
 }
 function directory(){
   page.innerHTML=`<div class="ds-section-line ds-title"><h1 tabindex="-1">The studios<span>.</span></h1><span class="ds-micro">${visits.size} / 24 visited</span></div>
    <div class="ds-find"><label>${icon('M17.6 10.3a7.3 7.3 0 1 1-14.6 0 7.3 7.3 0 0 1 14.6 0ZM16 16l5 5')}<input type="search" id="ds-query" aria-label="Search studios" placeholder="Search by product, designer or idea"></label>
    <select id="ds-filter" aria-label="Era"><option value="0">All eras</option>${eras.map(e=>`<option value="${e.n}">${e.title}</option>`).join('')}</select>
    <div class="ds-pills">${['All','Physical','Digital'].map(c=>`<button>${c}</button>`).join('')}</div></div>
    <div class="ds-results"><span role="status" id="ds-count"></span><button id="ds-clear">Clear filters ×</button></div><div class="ds-catalog" id="ds-cards"></div>`;
   const query=get('query'),filter=get('filter'),pills=page.querySelectorAll('.ds-pills button');
   const normal=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’']/g,'');
   function refresh(){
     const terms=normal(term.trim()).split(/\s+/);
     const hits=studios.filter(s=>{
       const index=normal([s.title,s.by,s.date,s.era.title,s.kind,s.theme,s.hook,s.summary,s.constraint,s.decision,s.legacy,s.lab.task].join(' '));
       return (!eraFilter||s.era.n===eraFilter)&&(category==='All'||category===s.kind)&&terms.every(t=>index.includes(t));
     });
     pills.forEach(b=>b.setAttribute('aria-pressed',b.textContent===category));
     get('count').textContent=hits.length?hits.length+' '+(hits.length===1?'studio':'studios'):'No matches. Try a different search or clear the filters.';
     get('clear').hidden=!term&&!eraFilter&&category==='All';
     get('cards').innerHTML=hits.map(s=>{
       const picture=preview(s);
       return jump(studioLink(s.id),`<div class="ds-preview" inert aria-hidden="true">${picture}</div><div class="ds-micro"><span>${number(s.n)} / ${s.kind}</span>${s.date}</div><h2>${s.title} ${up}</h2><p>${s.hook}</p>${visits.has(s.id)?'<span class="ds-seen">✓ Visited</span>':''}`,'ds-card');
     }).join('');
   }
   query.value=term;filter.value=eraFilter;
   query.oninput=()=>{term=query.value;refresh();};
   filter.onchange=()=>{eraFilter=+filter.value;refresh();};
   pills.forEach(b=>b.onclick=()=>{category=b.textContent;refresh();});
   get('clear').onclick=()=>{term=query.value='';eraFilter=0;filter.value=0;category='All';refresh();query.focus();};
   refresh();
   if(searchFocus)query.focus({preventScroll:true});
   searchFocus=false;
 }
 function studio(s,path){
   last=s;lastPath=path;visits.add(s.id);save();
   const sequence=path?path.ids.map(id=>lookup.get(id)):studios;
   const i=sequence.indexOf(s),prev=sequence[i-1],next=sequence[i+1],other=lookup.get(s.pair);
   const jumpNext=next?studioLink(next.id,path):'#design';
   const computer=s.bridge&&rooms.find(r=>r.id===s.bridge[0]);
   page.innerHTML=`<nav class="ds-breadcrumb" aria-label="Studio navigation">
    <a href="#design/studios">${grid} <span>Studios</span></a>
    ${path?`<strong>${path.name}</strong>`:jump('#design/era-'+s.era.n,s.era.title)}
    <div>${jump(prev?studioLink(prev.id,path):'#design',back,'ds-round')}<span>${number(i+1)} / ${sequence.length}</span>${jump(jumpNext,arrow,'ds-round')}</div></nav>
    ${path?`<div class="ds-trail"><strong>${path.name}</strong>${path.ids.map(id=>jump(studioLink(id,path),lookup.get(id).title,s.id===id?'active':'')).join('')}<a href="#design/${s.id}">Exit trail ×</a></div>`:''}
    <section class="ds-studio-title"><div><div class="ds-micro"><span>${s.kind} design</span>${s.date}</div><h1 tabindex="-1">${s.title}</h1></div><div><p>${s.summary}</p><p>${s.by}</p></div></section>
    <div id="ds-bench"></div>
    <article class="ds-essay"><div class="ds-micro"><i class="ds-dot"></i> Behind the design</div><h2>${s.hook}</h2>
     <div class="ds-columns">${[['The constraint',s.constraint],['The decision',s.decision],['The afterlife',s.legacy]].map(([label,text],i)=>`<div><h3><span class="ds-micro">0${i+1}</span>${label}</h3><p>${text}</p></div>`).join('')}</div>
     <details><summary>Sources & further reading (${s.sources.length})</summary>${s.sources.map(l=>`<a href="${esc(l.url)}" rel="noopener noreferrer" target="_blank">${esc(l.name)} ${up}</a>`).join('')}</details>
    </article>
    <section class="ds-related">
     <a href="#design/${s.pair}"><span class="ds-micro">In conversation · ${s.theme}</span><h3>${other.title} ${up}</h3><p>${s.question}</p></a>
     ${computer?`<a href="#${computer.id}"><span class="ds-micro">${iconPC} A history of computers</span><h3>${computer.title} ${up}</h3><p>${s.bridge[1]}</p></a>`:`<a href="#design/era-${s.era.n}"><span class="ds-micro">On the timeline · ${s.era.dates}</span><h3>${s.era.title} ${up}</h3><p>${s.era.text}</p></a>`}
    </section>
    <a class="ds-next" href="${jumpNext}"><div><div class="ds-micro">${next?'Next '+(path?'on this trail':'studio')+' · '+next.date:'End of '+(path?'the trail':'the journey')}</div><h2>${next?next.title:'Back to the collection'}</h2></div>${arrow}</a>`;
   const arrows=page.querySelectorAll('.ds-round');
   arrows[0].setAttribute('aria-label',prev?'Previous studio':'Design overview');arrows[1].setAttribute('aria-label',next?'Next studio':'Design overview');
   bench.start(s,records[s.id]);
 }
 function show(route){
   bench.stop();
   closeMenu();if(dialog.open)dialog.close();
   document.body.classList.remove('history-home','expanded-room');
   document.body.classList.add('design-mode');
   root.hidden=false;
   originalIcon.setAttribute('href',designIcon);
   const [,slug,trail]=route.split('/');
   const active=eras.find(e=>'era-'+e.n===slug);
   current=lookup.get(slug);
   const path=paths.find(p=>'path-'+p.n===trail&&p.ids.includes(slug));
   const section=slug==='connections'?'connections':active||slug==='timeline'?'timeline':current||slug==='studios'?'studios':'';
   const title=current?.title||({timeline:'Timeline',studios:'Studios',connections:'Connections'})[section];
   document.title=(title?title+' · ':'')+'A history of design · The Working Museum';
   get('navigation').querySelectorAll('a').forEach(a=>{
    if(a.hash==='#design'+(section?'/'+section:''))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
   });
   window.scrollTo(0,0);
   if(current)studio(current,path);
   else if(section==='timeline')timeline(active);
   else if(section==='studios')directory();
   else if(section==='connections')connections();
   else home();
   if(!active&&document.activeElement!==get('query'))page.querySelector('h1').focus({preventScroll:true});
 }
 function leave(){
   if(root.hidden)return;
   root.hidden=true;
   bench.stop();
   if(dialog.open)dialog.close();
   page.replaceChildren();
   document.body.classList.remove('design-mode');
   originalIcon.setAttribute('href',originalHref);
 }
 function related(id){
   const links=studios.filter(s=>s.bridge?.[0]===id).sort((a,b)=>Number(b===last)-Number(a===last));
   bridges.hidden=!links.length;
   const resume=links.includes(last);
   switcher.href=resume?studioLink(last.id,lastPath):'#design';
   switcher.innerHTML=resume?'← Design':switchText;
   switcher.title=resume?'Return to '+last.title:'A history of design';
   bridges.innerHTML=links.length?`<a class="ds-brand" href="#design">${mark}A history of design</a><div>${links.map(s=>jump(studioLink(s.id,s===last?lastPath:null),`${s===last?'Resume · ':''}${s.title} ${up}`)).join('')}</div>`:'';
 }
 return {show,leave,related,overview(){switcher.href='#design';switcher.innerHTML=switchText;switcher.title='A history of design';}};
}
