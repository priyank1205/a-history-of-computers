import { coverRows, hasDrawing, doublePixels } from '../bitmap.js';

// These three editors deliberately export only the visitor's artwork.
// All artwork is original SVG, with no remote fonts, images or scripts.
const svgNS='http://www.w3.org/2000/svg';
const sheet=(width,height,label,art)=>`<svg xmlns="${svgNS}" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${label}">${art}</svg>`;
const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
const index=(value,last,fallback=0)=>Number.isInteger(value)&&value>=0&&value<=last?value:fallback;
const lines={
  reset:'M3 4v6h6M3 10a9 9 0 1 1 2 8',
  save:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
  undo:'M9 5 3 11l6 6M3 11h11q7 0 7 8',
  redo:'M15 5l6 6-6 6m6-6H10q-7 0-7 8',
};
const glyph=name=>`<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${lines[name]}"/></svg>`;
const tabs=(key,label,choices)=>`<div class="wd-control" role="group" aria-label="${label}"><strong>${label}</strong><div class="wd-choices">${choices.map((word,i)=>`<button type="button" data-wd-option="${key}" data-value="${i}">${word}</button>`).join('')}</div></div>`;
const slider=(key,label,min,max)=>`<label class="wd-control wd-slide"><strong>${label} <span data-wd-value="${key}"></span></strong><input aria-label="${label}" type="range" data-wd-range="${key}" min="${min}" max="${max}"></label>`;
const response=`<div class="wd-report" role="status" aria-live="polite"><strong></strong><p></p></div>`;
function report(host,title,body) {
  const heading=host.querySelector('.wd-report strong'),copy=host.querySelector('.wd-report p');
  if(heading.textContent!==title)heading.textContent=title;
  if(copy.textContent!==body)copy.textContent=body;
}
function download(name,svg) {
  const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml;charset=utf-8'}));
  const link=document.createElement('a');
  link.href=url;
  link.download=`${name}.svg`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function instrument(host,type,image,controls,onReset,getArt) {
  host.innerHTML=`<div class="wd-editor wd-${type}">
    <div class="wd-stage">${image}</div>
    <div class="wd-panel">${controls}${response}
      <div class="wd-actions"><button type="button" data-wd-reset>${glyph('reset')} Reset</button>
      <button type="button" data-wd-save>${glyph('save')} Download SVG</button></div>
    </div></div>`;
  host.querySelector('[data-wd-reset]').onclick=onReset;
  host.querySelector('[data-wd-save]').onclick=()=>download('museum-'+type,getArt());
}
function wire(host,change) {
  for(const b of host.querySelectorAll('[data-wd-option]')) b.onclick=()=>change(b.dataset.wdOption,+b.dataset.value);
  for(const b of host.querySelectorAll('[data-wd-range]')) b.oninput=()=>change(b.dataset.wdRange,+b.value);
}
function sync(host,state) {
  for(const b of host.querySelectorAll('[data-wd-option]')) b.setAttribute('aria-pressed',state[b.dataset.wdOption]===+b.dataset.value);
  for(const b of host.querySelectorAll('[data-wd-range]')){
    const value=state[b.dataset.wdRange];
    b.value=value;
    b.setAttribute('aria-valuetext',value+' pixels');
    host.querySelector(`[data-wd-value="${b.dataset.wdRange}"]`).textContent=value+' px';
  }
}

// The repeat is two blocks high and wide. Every stem meeting the edge has a
// matching exit on the opposite side. Only the last ink layer moves.
const inks=[
  ['Indigo','#16364c','#396272','#79a4a2','#f5deab','#e45a3f','#efac49'],
  ['Grove','#173c33','#44715a','#99b170','#f3e3ac','#e9a335','#e76e45'],
  ['Madder','#6d2631','#984943','#c18c6a','#fff0c9','#68a5a1','#f1b953'],
  ['Linen','#f4e6c7','#b7bc97','#578278','#244941','#bd4736','#d79539'],
];
function block({palette,motif,shift}){
  const [,base,dark,leaf,pale,ink,gold]=inks[palette];
  const at=(x,y,a,art,s=1)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${art}</g>`;
  const pair=art=>art+`<g transform="scale(-1 1)">${art}</g>`;
  const p=(d,fill,stroke='none',w=1)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
  const pen=(d,c,w)=>p(d,'none',c,w);
  const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const sprig=color=>p('M0 0Q-27-20-8-54Q10-67 8-77Q24-58 10-40Q17-37 12-26Q4-9 0 0',color,base,1.2)+
    pen('M0-1Q-6-32 7-68M-1-16Q-9-24-11-31M-1-25L11-38M0-34Q-8-39-7-48M3-45L13-56',base,1.4)+
    pen('M-8-27Q-18-41-6-53M4-30L9-36',pale,1.1);
  const daisy=repeat(8,i=>at(0,0,i*45,p('M0 0C-11-10 1-19 4-10Q6-6 0 0',pale,base,1)))+dot(0,0,5,gold)+dot(0,0,2,base);
  const vine='M0 120C0 65 73 82 77 16C82-37 41-61 0-77M0-77Q0-97 0-120';
  const trellis='M0 120C0 96 39 114 66 98S99 60 113 49Q116 46 120 46M0-120Q0-103 37-103Q83-102 91-73Q97-46 120-46';
  const frame=pair(
    pen(trellis,leaf,3.6)+pen(trellis,base,1)+
    at(33,109,61,sprig(dark),.81)+at(86,80,76,sprig(leaf),.38)+
    at(32,-103,114,sprig(dark),.73)+at(86,-81,18,sprig(leaf),.49)+
    at(87,-58,-38,sprig(leaf),.66)+at(97,-52,29,sprig(dark),.57)+
    pen(vine,pale,5.6)+pen(vine,dark,2)+
    at(72,37,29,sprig(leaf),.86)+at(76,16,-34,sprig(dark),.86)+
    at(32,76,33,sprig(leaf),.68)+at(18,87,-4,sprig(dark),.53)+
    at(52,66,70,sprig(dark),.72)+
    at(54,-45,155,sprig(leaf),.67)+at(31,-62,28,sprig(leaf),.54)+
    pen('M75-7Q107-7 106-39M74 36Q76 57 100 49M10-75Q19-94 35-86',leaf,2.5)+
    at(104,-38,22,daisy,.8)+at(101,49,15,daisy,.94)+at(37,-86,0,daisy,.86)+
    at(111,15,-13,sprig(dark),.58)+
    pen('M5 119Q27 108 37 117M9-114Q39-109 73-116M60 112Q77 95 102 103',gold,1.45)+
    repeat(5,i=>dot(55+8*i,111-6*Math.sin(i*.8),1.7,gold))+
    repeat(4,i=>dot(51+9*i,-111-i,1.55,pale))+
    at(101,96,0,daisy,.84)+at(62,-15,0,daisy,.74)+
    at(8,104,34,sprig(leaf),.32)
  )+at(0,-82,0,daisy,1.18)+at(0,80,0,daisy,1.16);
  const print=(d,details)=>p(d,pale,base,2.2)+`<g transform="translate(${shift} 0)">${p(d,ink)}${details}</g>`+pen(d,pale,1.4);
  const seed=at(0,0,0,p('M0 0C-9-7 0-13 0-16C2-13 8-5 0 0',gold,base,1.1));
  let centerpiece;
  if(motif===0){
    const body='M-13-31Q-39-35-43-4C-49 47 2 58 31 35C58 7 45-39 12-31L17-51L4-42L-3-55L-9-42L-23-48Z';
    centerpiece=print(body,
      p('M-4-30C-32-28-42 11-15 36C-2 48 30 14 15-10Q10-23-4-30',base,pale,1.6)+
      repeat(4,i=>repeat(i===0||i===3?2:3,j=>at(-21+(i===0||i===3?6:0)+j*11, -6+i*13, (j-1)*15,seed,.82)))+
      pen('M-33-8Q-42 22-18 35M22-24Q42-15 35 11M21-13Q35 2 24 16',gold,2.3)+
      repeat(6,i=>dot(25-i*2,24+i*2.6,1.6,pale)));
  }else if(motif===1){
    const petal='M0-13C-21-34-11-43 0-53C15-40 16-27 0-13Z';
    const petals=art=>repeat(12,i=>at(0,0,i*30,art));
    centerpiece=petals(p(petal,pale,base,2.2))+
      at(shift,0,0,petals(p(petal,ink)+pen('M0-20Q-5-31 0-42Q6-32 0-20',gold,1.2)))+
      petals(pen(petal,pale,1.4))+
      dot(0,0,22,base)+dot(0,0,18,gold)+at(0,0,0,daisy,1.05);
  }else{
    centerpiece=pen('M-40 28Q0 44 36 28M-12 17L-14 31L-21 32M4 20L3 33L-2 35',gold,2.7)+
      print('M-38-18C-37-44-10-43-2-25Q5-10 21-6L52-14L43-7L55-8Q39 7 16 15Q-8 37-29 10Q-39 0-38-18Z',
        p('M-23-12Q-12-21 4-6Q12-2 35-2Q17 16-4 12Q-20 9-23-12',base,pale,1.5)+
        repeat(4,i=>pen(`M${-18+i*7} ${-10+i*2}q6 12 17 17`,leaf,1.9))+
        dot(-24,-24,5.2,pale)+dot(-24,-24,3,base)+dot(-25,-25,1,'white')+
        pen('M-31-29Q-20-40-10-27M-32-6Q-25 17-3 20',gold,1.8))+
      p('M-38-22L-53-17L-38-14Z',gold);
  }
  return `<g stroke-linejoin="round" stroke-linecap="round">${frame}${centerpiece}${at(-32,49,-19,daisy,.74)}${at(27,48,26,sprig(leaf),.43)}</g>`;
}
function textile(state,exporting=false) {
  const [,base]=inks[state.palette];
  const {arrangement,detail,marks}=state;
  const [w,h]=exporting?[960,960]:detail?[340,246]:[752,540];
  const nx=w/2,ny=h/2;
  const origin=exporting?0:nx-120;
  const firstRow=exporting?0:ny-120;
  // The ink slips in the same direction across reversed blocks.
  const reverse=arrangement===2&&state.shift!==0;
  const units=repeat(2,j=>repeat(2,i=>{
    const mirror=arrangement===2&&i===1, x=120+i*240+(arrangement===1&&j?120:0);
    return `<use href="#${mirror&&reverse?'wd-reverse':'wd-block'}" transform="translate(${x} ${120+j*240}) scale(${mirror?-1:1} 1)"/>`;
  }))+(arrangement===1?'<use href="#wd-block" transform="translate(0 360)"/>':'');
  const overlay=!exporting&&marks?`<rect width="${w}" height="${h}" fill="url(#wd-guides)"/>`:'';
  const guides=!exporting&&marks?`<pattern id="wd-guides" patternUnits="userSpaceOnUse" width="480" height="480" x="${origin}" y="${firstRow}"><path d="M0 0H480M0 240H480M0 0V240M240 0V240M${arrangement===1?120:0} 240v240m240 0v-240" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="7 4"/></pattern>`:'';
  const art=sheet(w,h,'Botanical textile in '+inks[state.palette][0].toLowerCase(),`
    <defs><g id="wd-block">${block(state)}</g>
      ${reverse?`<g id="wd-reverse">${block({...state,shift:-state.shift})}</g>`:''}
      <pattern id="wd-print" width="480" height="480" x="${origin}" y="${firstRow}" patternUnits="userSpaceOnUse">${units}</pattern>
      <pattern id="wd-weave" width="4" height="4" patternUnits="userSpaceOnUse">
        <path d="M0 0h4M0 2h4" stroke="#fff" opacity=".105"/><path d="M1 0v4M3 0v4" stroke="#080808" opacity=".12"/>
      </pattern>${guides}
    </defs>
    <rect width="${w}" height="${h}" fill="${base}"/>
    <rect width="${w}" height="${h}" fill="url(#wd-print)"/>
    <rect width="${w}" height="${h}" fill="url(#wd-weave)"/>${overlay}`);
  return exporting?art:art.replace('<svg ','<svg preserveAspectRatio="xMidYMid slice" ');
}
function mountTextile(host,initial,save){
  const defaults={motif:2,palette:0,arrangement:2,shift:0,marks:false,detail:false};
  const state={
    motif:index(initial?.motif,2,2),palette:index(initial?.palette,3),arrangement:index(initial?.arrangement,2,2),
    shift:Number.isInteger(initial?.shift)&&Math.abs(initial.shift)<=24?initial.shift:0,marks:initial?.marks===true,detail:initial?.detail===true
  };
  const palettes=`<div class="wd-control" role="group" aria-label="Inks"><strong>Inks</strong><div class="wd-pigments">${inks.map(([name,ground,dark,leaf,pale,ink,gold],i)=>
    `<button type="button" data-wd-option="palette" data-value="${i}">
      <span style="background:linear-gradient(112deg,${ground} 34%,${leaf} 34% 54%,${pale} 54% 68%,${ink} 68% 84%,${gold} 84%)"></span>${name}</button>`).join('')}</div></div>`;
  instrument(host,'textile',`<div class="wd-textile-art"></div>
    <div class="wd-toolbar"><button type="button" data-wd-marks>Show seams</button><button data-wd-detail type="button">Zoom in</button></div>`,
    tabs('motif','Central motif',['Pomegranate','Dahlia','Finch'])+
    tabs('arrangement','Repeat',['Straight','Half brick','Mirror'])+palettes+
    slider('shift','Final ink offset',-24,24),()=>{Object.assign(state,defaults);render();},()=>textile(state,true));
  const art=host.querySelector('.wd-textile-art'),marks=host.querySelector('[data-wd-marks]'),detail=host.querySelector('[data-wd-detail]');
  function render(changed=true){
    sync(host,state);
    art.innerHTML=textile(state);
    marks.setAttribute('aria-pressed',state.marks);detail.setAttribute('aria-pressed',state.detail);
    marks.textContent=state.marks?'Hide seams':'Show seams';detail.textContent=state.detail?'Zoom out':'Zoom in';
    const error=state.shift!==0;
    const note=['The blocks line up in rows. Look for the straight paths between the central motifs.',
      'Alternate rows start half a block later. Look at the top of a stem where one block meets the next.',
      'Every other column reverses the block. Look for matching pairs across the vertical seams.'][state.arrangement];
    report(host,error?'Out of register':'In register',error?
      `The last ink sits ${Math.abs(state.shift)} pixels off its outline. The exposed edge repeats on every block. Slide the offset to zero to line up the colors.`:note);
    if(changed)save({...state});
  }
  marks.onclick=()=>{state.marks=!state.marks;render();};
  detail.onclick=()=>{state.detail=!state.detail;render();};
  wire(host,(key,value)=>{state[key]=value;render();});
  render(false);
}
const originals=[
  ['Disk',[
    '................',
    '..############..',
    '.##..#....#..##.',
    '.##..#....#..##.',
    '.##..#....#..##.',
    '.##..######..##.',
    '.##..........##.',
    '.##############.',
    '.##..........##.',
    '.##..######..##.',
    '.##..........##.',
    '.##..#####...##.',
    '.##..........##.',
    '.##..........##.',
    '.##############.',
    '................'
  ]],
  ['Sailboat',[
    '................',
    '.......#........',
    '......##.#......',
    '......##.##.....',
    '.....###.#.#....',
    '....####.#..#...',
    '...#####.#...#..',
    '..######.######.',
    '.......#........',
    '################',
    '.##############.',
    '..############..',
    '................',
    '##...###...###..',
    '..###...###...##',
    '................'
  ]],
  ['Letter',[
    '................',
    '................',
    '................',
    '################',
    '##............##',
    '#.##........##.#',
    '#...##....##...#',
    '#.....####.....#',
    '#....#....#....#',
    '#..##......##..#',
    '#.#..........#.#',
    '##............##',
    '################',
    '................',
    '................',
    '................'
  ]],
].map(([label,picture])=>[label,picture.map(line=>parseInt(line.replaceAll('.','0').replaceAll('#','1'),2))]);
const binary=n=>n.toString(2).padStart(16,'0');
const mask=i=>1<<(15-(i%16));
const active=(rows,i)=>!!(rows[i>>4]&mask(i));
function iconArt(rows,size,dark=false) {
  const ink=dark?'#fff':'#111',paper=dark?'#111':'#fff';
  const squares=repeat(256,i=>active(rows,i)?`M${i%16} ${i>>4}h1v1h-1z`:'');
  return `<svg xmlns="${svgNS}" width="${size}" height="${size}" viewBox="0 0 16 16" role="img" aria-label="Pixel icon" shape-rendering="crispEdges">
    <rect width="16" height="16" fill="${paper}"/><path fill="${ink}" d="${squares}"/></svg>`;
}
function mountIcons(host,initial,save){
  const sketches=[...originals,['Mac',doublePixels(coverRows())]];
  let rows=Array.isArray(initial?.rows)&&initial.rows.length===16&&initial.rows.every(n=>Number.isInteger(n)&&n>=0&&n<=65535)?[...initial.rows]:[...sketches[hasDrawing()?3:0][1]];
  const undo=[],redo=[];
  let cursor=0,stroke=null;
  instrument(host,'icon',
    `<div class="wd-bitmap"><div class="wd-pixels" role="group" aria-label="Pixel drawing. Use the arrow keys to move and Space to switch a pixel."></div></div>
     <div class="wd-toolbar"><button type="button" data-undo>${glyph('undo')}Undo</button><button type="button" data-redo>${glyph('redo')}Redo</button>
      <button type="button" data-invert>Invert</button><button type="button" data-clear>Clear</button></div>`,
    `<div class="wd-control"><strong>Size check</strong><div class="wd-proofs"></div></div>
     <div class="wd-control"><strong>Starting drawings</strong><div class="wd-templates">${sketches.map(([label,rows],i)=>`<button data-template="${i}" type="button">${iconArt(rows,32)}${label}</button>`).join('')}</div></div>
     <div class="wd-control wd-memory"><strong>One row in memory</strong>
       <span class="wd-bits"></span><div class="wd-register"><span></span><span></span></div></div>`,
     ()=>replace(sketches[0][1]),()=>iconArt(rows,16));
  const get=selector=>host.querySelector(selector);
  const board=get('.wd-pixels'),proofs=get('.wd-proofs');
  const undoButton=get('[data-undo]'),redoButton=get('[data-redo]');
  const cells=Array.from({length:256},(_,i)=>{
    const cell=document.createElement('button');
    cell.type='button';cell.tabIndex=i?-1:0;
    cell.setAttribute('aria-label',`Row ${1+(i>>4)}, column ${1+i%16}`);
    cell.onclick=e=>{
      if(e.detail)return;
      const next=[...rows];
      next[i>>4]^=mask(i);setCursor(i);replace(next);
    };
    cell.onfocus=()=>{setCursor(i);memory();};
    board.append(cell);return cell;
  });
  function memory(){
    const row=cursor>>4;
    get('.wd-bits').innerHTML=[...binary(rows[row])].map((v,i)=>`<b class="${i===cursor%16?'wd-current':''}">${v}</b>`).join('');
    get('.wd-register span').textContent='Row '+(row+1);
    get('.wd-register span:last-child').textContent='Hex '+rows[row].toString(16).toUpperCase().padStart(4,'0');
  }
  function setCursor(i){
    cells[cursor].tabIndex=-1;
    cursor=i;
    cells[i].tabIndex=0;
  }
  function paint(){
    let total=0;
    rows.forEach(n=>{while(n){n&=n-1;total++;}});
    cells.forEach((cell,i)=>{
      const v=String(active(rows,i));
      if(cell.getAttribute('aria-pressed')!==v)cell.setAttribute('aria-pressed',v);
    });
    proofs.innerHTML=[16,32,64].map(n=>`<span><span>${iconArt(rows,n)}</span><small>${n===16?'1× · 16 px':n+' px'}</small></span>`).join('');
    undoButton.disabled=!undo.length;redoButton.disabled=!redo.length;
    get('[data-clear]').disabled=!total;
    for(const b of host.querySelectorAll('[data-template]')){
      b.setAttribute('aria-pressed',rows.every((n,i)=>n===sketches[b.dataset.template][1][i]));
    }
    memory();
    report(host,`${total} black pixels · 32 bytes`,
      rows.every((n,i)=>n===sketches[3][1][i])?'Each pixel on the museum’s Macintosh fills a 2 × 2 square here. Try smoothing a corner.':
      total===0?'Start anywhere on the grid. Each empty pixel also takes one bit.':
      total===256?'All 256 bits are set. Erase pixels to draw with white space.':
      'The 1× proof shows how little room you have. Try removing a line. Each row still takes two bytes, whatever you draw.');
  }
  function commit(){save({rows:[...rows]});}
  function remember(){
    undo.push([...rows]);if(undo.length>64)undo.shift();
    redo.length=0;
  }
  function replace(next){
    if(stroke||rows.every((n,i)=>n===next[i]))return;
    remember();rows=[...next];paint();commit();
  }
  function swap(src,dest){
    if(!src.length||stroke)return;
    dest.push(rows);rows=src.pop();paint();commit();
  }
  undoButton.onclick=()=>swap(undo,redo);redoButton.onclick=()=>swap(redo,undo);
  get('[data-clear]').onclick=()=>replace(rows.map(()=>0));
  get('[data-invert]').onclick=()=>replace(rows.map(n=>65535^n));
  for(const b of host.querySelectorAll('[data-template]'))b.onclick=()=>replace(sketches[b.dataset.template][1]);
  board.onkeydown=e=>{
    if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){
      e.preventDefault();e.shiftKey?redoButton.click():undoButton.click();return;
    }
    const offset={ArrowLeft:-1,ArrowRight:1,ArrowUp:-16,ArrowDown:16}[e.key];
    if(offset){
      e.preventDefault();
      const i=(cursor+offset+256)%256;
      if(e.shiftKey){
        const next=[...rows];
        if(active(rows,cursor))next[i>>4]|=mask(i);else next[i>>4]&=~mask(i);
        replace(next);
      }
      cells[i].focus({preventScroll:true});
    }
  };
  const hit=e=>{
    const rect=board.getBoundingClientRect();
    const x=Math.floor(16*(e.clientX-rect.left)/rect.width),y=Math.floor(16*(e.clientY-rect.top)/rect.height);
    return x>=0&&x<16&&y>=0&&y<16?16*y+x:-1;
  };
  // Fill every crossed cell even if a fast pointer only delivered two events.
  function mark(i){
    const from=stroke.from;
    const x=from%16,y=from>>4,dx=i%16-x,dy=(i>>4)-y;
    const steps=Math.max(1,Math.abs(dx),Math.abs(dy));
    for(let n=1;n<=steps;n++){
      const k=(y+Math.round(n*dy/steps))*16+x+Math.round(n*dx/steps);
      if(stroke.black)rows[k>>4]|=mask(k);else rows[k>>4]&=~mask(k);
    }
    stroke.from=i;setCursor(i);paint();
  }
  board.onpointerdown=e=>{
    if(stroke||e.button!==0)return;
    const i=hit(e);if(i<0)return;
    e.preventDefault();board.setPointerCapture(e.pointerId);
    stroke={id:e.pointerId,black:!active(rows,i),from:i};
    remember();mark(i);
  };
  board.onpointermove=e=>{
    if(!stroke||stroke.id!==e.pointerId)return;
    const i=hit(e);if(i>=0&&i!==stroke.from)mark(i);
  };
  board.onpointerup=board.onpointercancel=board.onlostpointercapture=e=>{
    if(stroke?.id===e.pointerId){stroke=null;commit();}
  };
  paint();
}
const stories=[
  ['Ridge','The last light',
   'We reached the pass with the sun still above the ridge. Down in the valley, the river had turned silver. A line of firs caught the last light. For a minute we could see every branch.'],
  ['Coast','A quiet signal',
   'The path curled around the headland. Each time we came out of the trees, the white tower was a little closer. At dusk its light swept across the water and found us on the rocks.'],
  ['Desert','A moving line',
   'By morning the wind had drawn a new edge on the dune. We climbed to the crest and looked back. Sand was already filling the prints of our shoes, starting with the heels.']
];
const graphic=(d,c)=>`<path d="${d}" fill="${c}"/>`;
const birds=(x,y)=>`<path d="M${x} ${y}q8-5 12 2q6-7 13-3m-1-14q4-3 9 1q3-5 9-2" fill="none" stroke="#30342f" stroke-width="2.5" stroke-linecap="round"/>`;
function landscape(i) {
  if(i===0) return `
    <rect width="360" height="270" fill="#ecc27a"/>
    <circle cx="222" cy="96" r="55" fill="#fdf1c8"/>
    ${graphic('M0 133 43 93 80 108 143 42 203 124 256 93 303 120 360 76V270H0Z','#b36a48')}
    ${graphic('M94 93 143 42 181 94 151 75 143 83 133 67Z','#ffedc9')}
    ${graphic('M0 103 73 149 120 122 190 164 260 113 291 130 360 98V270H0Z','#426665')}
    ${graphic('M0 174 155 182 360 152V270H0Z','#779c92')}
    ${graphic('M58 185H310L154 198 242 204 152 209 278 225H76L182 209 98 197 175 190Z','#f1cb83')}
    ${graphic('M0 157 78 180 132 225 264 227 360 192V270H0Z','#1d4543')}
    ${repeat(15,n=>`<g transform="translate(${n*29-12} ${225+30*Math.sin(n*.24)}) scale(${.65+.39*Math.sin(2+n*2.9)})">${graphic('M0-142-18-94-9-97-25-63-16-65-38-19-4-23-4 60H4V-23L34-20 15-61 25-60 10-92 18-89Z','#112f31')}</g>`)}
    ${birds(279,45)}`;
  if(i===1) return `
    <rect width="360" height="270" fill="#83afb6"/>
    <circle cx="114" cy="88" r="51" fill="#faebbc"/>
    ${graphic('M0 128Q73 132 172 122T360 136V270H0Z','#356679')}
    ${repeat(18,n=>`<path d="M${12+(n*39)%112} ${141+n*7}l${16+n*4} -2" stroke="#ecd5ac" stroke-width="3"/>`)}
    ${graphic('M195 144 233 124 294 127 360 91V270H0V242L68 223 115 178 166 165Z','#1e404d')}
    ${graphic('M94 206 116 175 174 153 207 130 252 115 299 123 360 91V153L288 156 243 180 172 181Z','#7f8c52')}
    ${graphic('M221 132 231 54H249L259 132Z','#fff2cc')}
    ${graphic('M227 85 229 68H251L253 85ZM223 117 225 100H255L257 117Z','#c34e2c')}
    ${graphic('M240 57H249L259 132H246Z','#192c3145')}
    ${graphic('M224 42 240 28 256 42Z M227 56H253V60H227ZM230 42H250V55H230Z','#1b3538')}
    <rect x="234" y="44" width="12" height="9" fill="#ffcd66"/>
    ${graphic('M0 266 53 243 108 246 226 198 272 201 360 180V270H0Z','#092d35')}
    ${birds(35,45)}`;
  return `
    <rect width="360" height="270" fill="#eda46f"/>
    <circle cx="119" cy="97" r="58" fill="#ffdf8c"/>
    ${graphic('M0 98 58 137 169 126 217 110 236 38H277L306 131 360 90V270H0Z','#bd5e42')}
    ${graphic('M230 114 248 38H277L291 131ZM51 136 135 130 169 92 185 92 192 132Z','#9b4536')}
    ${graphic('M0 136Q61 113 143 143T360 130V270H0Z','#ffcc7e')}
    ${graphic('M0 184Q173 131 241 157T360 149V270H0Z','#dc6c3e')}
    ${graphic('M0 164Q69 156 132 182T360 192V270H0Z','#fac071')}
    ${graphic('M0 216Q106 233 231 202T360 201V270H0Z','#a53c29')}
    ${graphic('M0 255Q110 257 163 225T360 204Q287 198 199 250L168 270H0Z','#612d2d')}
    ${repeat(8,n=>`<path d="M0 ${168+n*5}q44 -8 ${73+n*3} 5" stroke="#c37947" opacity=".63" fill="none"/>`)}
    ${birds(292,64)}`;
}
// Compose in actual CSS pixels. A separate scale fits the resulting page onto
// the workbench, leaving the measured line breaks and the exported size intact.
function typeset({width,columns,type},measure) {
  const ink='#202d28',paper='#fff9e9';
  const margin=Math.round(Math.min(31,width*.048)),gap=Math.round(Math.min(23,width*.037));
  const inside=width-2*margin;
  const minColumn=11.5*type;
  const count=columns||Math.max(1,Math.min(3,Math.floor((inside+gap)/(minColumn+gap))));
  const col=(inside-(count-1)*gap)/count;
  const headSize=Math.min(61,width*.132);
  const title=Math.min(32,Math.max(19,type*1.55));
  const top=Math.round(headSize*1.25+margin+19);
  const words=stories.map(([, ,copy])=>copy).join(' ');
  const capacity=Math.floor(col*words.length/measure(words,type));
  let overflow=0;
  function text(x,y,value,size,face='serif',style=''){
    return `<text x="${x}" y="${y}" fill="${ink}" font-family="${face==='serif'?'Georgia, Times New Roman, serif':'Arial, sans-serif'}" font-size="${size}" ${style}>${value}</text>`;
  }
  let art=text(margin,margin+headSize*.81,'Field Notes',headSize,'serif','font-style="italic" letter-spacing="-1.2"');
  if(width>=448)art+=text(width-margin,margin+headSize*.77,'WALKS   /   VOL. 03',12,'sans','text-anchor="end" letter-spacing="1.5"');
  art+=`<path d="M${margin} ${top-17}h${inside}" stroke="${ink}" stroke-width="1.5"/>`;
  let y=top,bottom=y;
  stories.forEach(([category,headline,copy],i)=>{
    if(i&&i%count===0){y=bottom+26;}
    const x=margin+(col+gap)*(i%count);
    const h=Math.min(275,Math.round(col*(count===1 ? .46 : .75))),left=x;
    let lineY=y+h+21;
    let story=`<svg x="${x}" y="${y}" width="${col}" height="${h}" viewBox="0 0 360 270" preserveAspectRatio="xMidYMid slice" overflow="hidden">${landscape(i)}</svg>`;
    story+=text(x,lineY,category.toUpperCase(),Math.min(11,col*.157),'sans','font-weight="700" letter-spacing=".7"');
    function wrap(value,size,leading){
      let line='';
      for(const word of value.split(' ')){
        const next=line?line+' '+word:word;
        if(line&&measure(next,size)>col){
          story+=text(left,lineY,line,size);lineY+=leading;line=word;
        }else line=next;
        overflow=Math.max(overflow,Math.ceil(measure(word,size)-col));
      }
      story+=text(left,lineY,line,size);
    }
    lineY+=title*1.14;
    wrap(headline,title,title*1.02);
    lineY+=type*1.71;
    wrap(copy,type,type*1.38);
    bottom=Math.max(bottom,lineY+type*.4);
    art+=`<svg x="${x}" y="${y}" width="${col}" height="${lineY-y+type}" overflow="hidden">
      <g transform="translate(${-x} ${-y})">${story}</g></svg>`;
  });
  const height=Math.ceil(bottom+margin);
  const svg=sheet(width,height,'Field Notes, a travel journal in '+count+' columns',`<rect width="${width}" height="${height}" fill="${paper}"/>${art}`);
  return {svg,capacity,overflow,count,col:Math.round(col)};
}
function mountResponsive(host,initial,save){
  const defaults={width:720,columns:0,type:16};
  const between=(v,min,max,fallback)=>Number.isInteger(v)&&v>=min&&v<=max?v:fallback;
  const state={width:between(initial?.width,280,1080,720),columns:index(initial?.columns,3),type:between(initial?.type,12,24,16)};
  let actual=false,svg='';
  instrument(host,'journal',
    `<div class="wd-view-bar"><span></span><button type="button" data-wd-scale>Actual size</button></div>
     <div class="wd-paper" tabindex="0" role="region" aria-label="Magazine preview. Scroll to read the rest."><div></div></div>
     <div class="wd-ruler">${slider('width','Viewport width',280,1080)}</div>`,
    tabs('columns','Columns',['Auto','One','Two','Three'])+
      slider('type','Body type',12,24)+
      `<div class="wd-control"><strong>Live measurements</strong>
         <div class="wd-readings"><div><strong></strong>Column width</div><div><strong></strong>Characters per line</div></div>
       </div>`,
    ()=>{actual=false;Object.assign(state,defaults);render();},()=>svg);
  const stage=host.querySelector('.wd-paper'),canvas=stage.firstElementChild;
  const button=host.querySelector('[data-wd-scale]');
  const ctx=document.createElement('canvas').getContext('2d');
  function measure(text,size){
    if(!ctx?.measureText)return text.length*size*.48;
    ctx.font=`${size}px Georgia, "Times New Roman", serif`;
    return ctx.measureText(text).width;
  }
  const metrics=host.querySelectorAll('.wd-readings strong');
  function render(changed=true){
    const page=typeset(state,measure);
    sync(host,state);
    svg=page.svg;
    canvas.innerHTML=svg;
    canvas.style.width=state.width+'px';
    stage.classList.toggle('wd-actual',actual);
    stage.scrollTop=stage.scrollLeft=0;
    button.textContent=actual?'Fit width':'Actual size';
    button.setAttribute('aria-pressed',actual);
    host.querySelector('.wd-view-bar span').textContent=page.count+(page.count===1?' column':' columns')+' · '+state.width+' px';
    metrics[0].textContent=page.col+' px';
    metrics[1].textContent='≈ '+page.capacity;
    let note=['A comfortable measure','Check the lines in the actual-size view. More space makes room for another column, but larger type needs more space too.'];
    if(page.overflow>0)note=['Words clipped',`The widest word extends ${page.overflow} pixels beyond the column. Try fewer columns or use Auto to adapt the layout.`];
    else if(page.capacity<23)note=['Short lines','Frequent line breaks interrupt the sentence. Reduce the number of columns or widen the page.'];
    else if(page.capacity>80)note=['Long lines','The eye travels a long way back to the next line. Add a column or enlarge the type.'];
    else if(state.type<14)note=['Small type','Check at actual size before trading legibility for more words on a line.'];
    else if(!state.columns)note=['Automatic reflow',`At this type size, Auto aims for at least ${Math.ceil(11.5*state.type)} px per column. Enlarge the text and watch when a column drops away.`];
    report(host,...note);
    if(changed)save({...state});
  }
  wire(host,(key,value)=>{state[key]=value;render();});
  button.onclick=()=>{actual=!actual;render(false);};
  render(false);
}

export const designWorkshops={
  morris:{
    title:'Print a textile',
    brief:'Choose a botanical block, follow the stems across the seams, then slide the last ink out of place.',
    mount:mountTextile
  },
  icons:{
    title:'Draw a desktop icon',
    brief:'Draw or erase on the 16 × 16 grid, then check whether the silhouette still reads at actual size.',
    mount:mountIcons
  },
  responsive:{
    title:'Make a page fit',
    brief:'Narrow the magazine to 320 pixels and find a layout where every word fits at a size you can read.',
    mount:mountResponsive
  }
};
