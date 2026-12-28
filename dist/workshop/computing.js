
import { coverRows, hasDrawing } from '../bitmap.js';

const times = (n, render) => Array.from({length:n},(_,i)=>render(i)).join('');
const num = (n,lo,hi,fallback=lo) => Number.isInteger(n)&&n>=lo&&n<=hi?n:fallback;
const pad = n => String(n).padStart(2,'0');
const binary = (n,size=4) => n.toString(2).padStart(size,'0');
const btn = (id,text) => `<button type="button" data-action="${id}">${text}</button>`;
const title = (a,b) => `<div class="wc-tag"><span>${a}</span><span>${b}</span></div>`;
const presets = (...names) => `<div class="wc-examples">${names.map((name,i)=>btn('example'+i,name)).join('')}</div>`;
const resultBox = () => `<div class="wc-result" role="status" aria-live="polite" aria-atomic="true"><strong data-readout></strong><p data-notes></p></div><p class="wc-aim" data-aim></p>`;

function instrument(host, name, stage, sidebar, action) {
  host.innerHTML=`<div class="wc-lab"><div class="wc-inner">
    <section class="wc-art wc-${name}">${stage}</section>
    <div class="wc-panel">${sidebar}</div>
  </div></div>`;
  const $=selector=>host.querySelector(selector);
  const button=id=>$(`[data-action="${id}"]`);
  $('.wc-lab').addEventListener('click',e=>{
    const target=e.target.closest('button[data-action]');
    if(target&&!target.disabled)action(target.dataset.action);
  });
  function report(metric,notes,goal,done=false){
    $('[data-readout]').textContent=metric;
    $('[data-notes]').textContent=notes;
    const aim=$('[data-aim]');
    aim.textContent=(done?'Solved · ':'Try this · ')+goal;
    aim.classList.toggle('wc-success',done);
  }
  return {$,button,report};
}

let serial=0;
function loom(host, initial, save) {
  const examples=[
    [24,60,102,195,195,102,60,24],
    [204,102,51,153,204,102,51,153],
    [204,204,51,51,204,204,51,51],
    coverRows(),
  ];
  const palettes=[
    ['Indigo','#253f61','#506e98','#f6d69d','#bc863d'],
    ['Madder','#8b2920','#cf5d45','#ffefd4','#d8b47a'],
    ['Jade','#095246','#369980','#f7ba79','#c27436']
  ];
  const id='wc-cloth-'+(++serial);
  let rows=examples[hasDrawing()?3:0].map((n,i)=>num(initial?.rows?.[i],0,255,n));
  let active=num(initial?.active,0,7), palette=num(initial?.palette,0,2);
  const stage=`${title('Eight linked cards','8 warp ends')}
    <div class="wc-weaving">
      <div class="wc-cards" role="group" aria-label="Punch card grid. Use arrow keys to move and Space to punch.">
        ${times(8,r=>`<div class="wc-slip"><span>${pad(r+1)}</span>${times(8,c=>`<button type="button" data-hole="${8*r+c}" tabindex="${8*r+c===active*8?0:-1}" aria-pressed="false" aria-label="Card ${r+1}, warp ${c+1}"></button>`)}</div>`)}
      </div>
      <div class="wc-fabric">
        <svg viewBox="0 0 240 320" preserveAspectRatio="xMidYMin slice" role="img" aria-label="Woven swatch with the eight-card pattern repeated across the cloth"></svg>
      </div>
    </div>
    <div class="wc-loom-key"><span>Hole lifts warp</span><span>Solid shows weft</span></div>`;
  const panel=`<div><h3>Punch the cards</h3><p>Tap or drag across the card strips. Each strip controls one pass of the horizontal thread.</p></div>
    ${presets('Diamond','Twill','Basket','Mac')}
    <div class="wc-dyes" role="group" aria-label="Yarn colors">${palettes.map(([label,a,,b],n)=>`<button type="button" data-action="dye${n}" style="--warp:${a};--weft:${b}">${label}</button>`).join('')}</div>
    <div class="wc-actions">${btn('flip','Invert')}${btn('clear','Clear')}${btn('reset','Reset')}</div>
    ${resultBox()}`;
  const {$,button,report}=instrument(host,'loom',stage,panel,action);
  button('example3').title='Use the drawing from the museum’s Macintosh';
  const deck=$('.wc-cards');
  const holes=[...deck.querySelectorAll('button')];
  function weave(){
    const [,dark,light,cream,gold]=palettes[palette];
    const stops=(a,b)=>`<stop stop-color="${a}"/><stop offset=".32" stop-color="${b}"/><stop offset=".65" stop-color="${b}"/><stop offset="1" stop-color="${a}"/>`;
    // One tile changes all repeats of a crossing together.
    $('.wc-fabric svg').innerHTML=`<defs>
      <linearGradient id="${id}-up">${stops(dark,light)}</linearGradient>
      <linearGradient id="${id}-over" x2="0" y2="1">${stops(gold,cream)}</linearGradient>
      <pattern id="${id}-tile" patternUnits="userSpaceOnUse" width="80" height="80">
        <rect width="80" height="80" fill="#352515"/>
        ${times(64,i=>{
          const x=i%8*10,y=(i>>3)*10,up=rows[i>>3]&(128>>(i%8));
          const strand=v=>`<rect ${v?'x="0.55" width="8.9" height="10"':'y="0.55" width="10" height="8.9"'} fill="url(#${id}-${v?'up':'over'})"/>`;
          return `<g transform="translate(${x} ${y})">${strand(!up)}${strand(up)}<path d="${up?'M3 2l4 4M3 6l3 3':'M2 3l4 4M6 3l3 3'}" opacity=".15" stroke="#fff" fill="none" stroke-width=".6"/></g>`;
        })}
      </pattern></defs><rect width="240" height="320" fill="url(#${id}-tile)"/>`;
    const art=$('.wc-loom');
    art.style.setProperty('--warp',dark);
    art.style.setProperty('--weft',cream);
  }
  function paint(){
    holes.forEach((b,i)=>b.setAttribute('aria-pressed',!!(rows[i>>3]&(128>>(i%8)))));
    [...deck.children].forEach((el,i)=>el.classList.toggle('wc-selected',i===active));
    palettes.forEach((_,i)=>button('dye'+i).setAttribute('aria-pressed',i===palette));
    examples.forEach((a,i)=>button('example'+i).setAttribute('aria-pressed',a.every((n,j)=>n===rows[j])));
    weave();
    const counts=rows.map(n=>binary(n,8).split('1').length-1);
    const balanced=counts.every(n=>n===4);
    const note=examples[3].every((n,i)=>n===rows[i])?'Each lit pixel on the museum’s Macintosh becomes a hole. Eight bytes make a repeating pattern.':
      counts[active]===8?'The weft disappears below all eight warp threads.':
      counts[active]===0?'The weft floats over the entire row.':
      `${counts[active]} lifted, ${8-counts[active]} below. Every copy of this row changes together.`;
    report(`Card ${pad(active+1)} · ${binary(rows[active],8)}`,note,balanced?'Every card lifts four threads. Different patterns can use the same number of holes.':`Give each card four holes. ${counts.filter(n=>n===4).length} of 8 cards match.`,balanced);
  }
  function commit(){paint();save({rows:[...rows],palette,active});}
  function action(a){
    if(a.startsWith('example'))rows=[...examples[+a.slice(-1)]];
    if(a.startsWith('dye'))palette=+a.slice(-1);
    if(a==='clear')rows.fill(0);
    if(a==='flip')rows=rows.map(n=>255-n);
    if(a==='reset'){rows=[...examples[0]];active=palette=0;}
    commit();
  }
  function move(i){
    for(const b of holes)b.tabIndex=-1;
    holes[i].tabIndex=0;
    holes[i].focus({preventScroll:true});
  }
  function punch(i,fill){
    const row=i>>3, mask=128>>(i%8);
    active=row;
    rows[row]=fill?rows[row]|mask:rows[row]&~mask;
    commit();
  }
  let drag=null;
  deck.addEventListener('pointerdown',e=>{
    const b=e.target.closest('[data-hole]');
    if(!b||e.button!==0||e.isPrimary===false)return;
    const n=+b.dataset.hole;
    const fill=b.getAttribute('aria-pressed')!=='true';
    drag={id:e.pointerId,fill,n};
    deck.setPointerCapture(e.pointerId);
    move(n);punch(n,fill);
  });
  deck.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const b=host.ownerDocument.elementFromPoint(e.clientX,e.clientY)?.closest('[data-hole]');
    if(!b||!deck.contains(b))return;
    const n=+b.dataset.hole;
    if(n===drag.n)return;
    drag.n=n;
    punch(n,drag.fill);
  });
  deck.addEventListener('lostpointercapture',()=>{drag=null;});
  deck.addEventListener('click',e=>{
    const b=e.target.closest('[data-hole]');
    if(b&&!e.detail)punch(+b.dataset.hole,b.getAttribute('aria-pressed')!=='true');
  });
  deck.addEventListener('keydown',e=>{
    const delta={ArrowUp:-8,ArrowDown:8,ArrowLeft:-1,ArrowRight:1}[e.key];
    if(!delta)return;
    e.preventDefault();
    move((64+ +e.target.dataset.hole+delta)%64);
  });
  paint();
}


function adder(host,initial,save){
  const examples=[[7,1],[9,6],[15,1]];
  let a=num(initial?.a,0,15,examples[0][0]),b=num(initial?.b,0,15,examples[0][1]),place=num(initial?.place,0,3);
  const bit=(n,i)=>(n>>i)&1;
  const stage=`${title('Full adders','4-bit register')}
    <div class="wc-console">
      <div class="wc-scale"><span>Value</span>${times(4,k=>`<span>${8>>k}</span>`)}</div>
      ${['A','B'].map(row=>`<div class="wc-rockers"><span data-input="${row}"></span>${times(4,k=>`<button type="button" data-action="${row}${3-k}" aria-label="${row}, ${8>>k} place"></button>`)}</div>`).join('')}
      <div class="wc-bridges" aria-hidden="true"><span></span>${times(4,k=>`<i data-carry="${3-k}"></i>`)}</div>
      <div class="wc-bulbs" role="img"><span class="wc-bulb" data-sum="4"></span>${times(4,k=>`<span class="wc-bulb" data-sum="${3-k}"></span>`)}</div>
      <div class="wc-labels"><span>16</span><span>Sum</span></div>
    </div>
    <div class="wc-console-key"><span>Carry out</span><span>Register lamps</span></div>`;
  const panel=`<div><h3>Flip the input switches</h3><p>Each column adds two bits and any carry from its right. A lit arrow carries a 1 to the left.</p></div>
    ${presets(...examples.map(pair=>pair.join(' + ')))}
    <div class="wc-actions">${btn('next','Next column')}${btn('reset','Reset')}</div>
    <div class="wc-logic" data-logic role="status"></div>
    ${resultBox()}`;
  const {$,button,report}=instrument(host,'adder',stage,panel,action);
  function paint(){
    let carry=0, carries=0;
    $('[data-input="A"]').textContent='A='+a;
    $('[data-input="B"]').textContent='B='+b;
    for(let i=0;i<4;i++){
      const u=bit(a,i),v=bit(b,i),total=u+v+carry,out=total>=2?1:0;
      for(const row of ['A','B']){
        const key=button(row+i),on=row==='A'?u:v;
        key.textContent=on;
        key.setAttribute('aria-pressed',!!on);
        key.classList.toggle('wc-tracing',place===i);
      }
      const link=$(`[data-carry="${i}"]`);
      link.classList.toggle('wc-powered',!!out);
      if(i===place){
        $('[data-logic]').innerHTML=`<strong>${2**i} place</strong><code>${u} + ${v} + ${carry} in = ${total}</code><span>Write ${total%2}. ${out?'Send 1 to the '+(2**(i+1))+' place.':'No carry leaves this column.'}</span>`;
      }
      carry=out;carries+=out;
    }
    for(let i=0;i<=4;i++){
      const bulb=$(`[data-sum="${i}"]`);
      bulb.textContent=bit(a+b,i);
      bulb.classList.toggle('wc-powered',!!bit(a+b,i));
      bulb.classList.toggle('wc-tracing',i===place);
    }
    $('.wc-bulbs').setAttribute('aria-label',`Carry out ${carry}, register ${binary((a+b)%16)}`);
    examples.forEach(([x,y],i)=>button('example'+i).setAttribute('aria-pressed',a===x&&b===y));
    button('next').textContent=place===3?'Trace again':'Next column';
    report(`${a} + ${b} = ${a+b}`,carry?
      `Overflow. Only ${binary((a+b)%16)} (${(a+b)%16}) fits in the register. The extra lamp adds 16.`:
      `${binary(a+b)} fits in four bits. The carry lamp at the far left stays dark.`,
      carries===4?'Every column sends a carry. Even the 8s column needs another place.':'Make all four carry paths light up at once.',carries===4);
  }
  function action(s){
    if(s==='next')place=(place+1)%4;
    else if(s==='reset'){[a,b]=examples[0];place=0;}
    else if(s.startsWith('example')){[a,b]=examples[+s.slice(-1)];place=0;}
    else{
      place=+s[1];
      if(s[0]==='A')a^=1<<place;
      else b^=1<<place;
    }
    paint();save({a,b,place});
  }
  paint();
}

function baby(host,initial,save){
  const names=['LDN','SUB','STO'];
  const opcodes=[2,4,3];
  // Index into the nine permitted instruction / address combinations.
  const examples=[[0,8,2,4,8],[1,8,2,3,8],[0,3,8,2,8]];
  let orders=examples[0].map((v,i)=>num(initial?.orders?.[i],0,8,v));
  let data=[5,2].map((v,i)=>num(initial?.data?.[i],-9,9,v)),step=num(initial?.step,0,5);
  const op=n=>Math.floor(n/3),slot=n=>n%3;
  const word=n=>(opcodes[op(n)]<<13)|(20+slot(n));
  const mnemonic=n=>`${names[op(n)]} ${slot(n)+20}`;
  const select=(name,list)=>`<select aria-label="${name}">${list.map((label,i)=>`<option value="${i}">${label}</option>`).join('')}</select>`;
  const stage=`${title('Store • 32 bits per line','5 orders + 3 numbers')}
    <div class="wc-tube"><svg viewBox="0 0 536 308" role="img" aria-label="Memory. A dot represents zero and a dash represents one. Least significant bit on the left."></svg></div>
    <div class="wc-register"><span>Accumulator <b data-acc></b></span><span>Word 22 <b data-word></b></span></div>
    <div class="wc-start"><span>Start values</span>${times(2,i=>`<label>${20+i}${select('Starting value at word '+(20+i),Array.from({length:19},(_,j)=>j-9))}</label>`)}</div>`;
  const panel=`<div><h3>Compose five orders</h3><p>LDN loads a negated number. SUB subtracts a number. STO copies the accumulator into a word.</p></div>
    ${presets('[20] − [21]','[21] − [20]','2 × [20]')}
    <div class="wc-program">${times(5,i=>`<div><b>${pad(i+1)}</b>${select('Line '+(i+1)+' operation',names)}${select('Line '+(i+1)+' address',[20,21,22])}<span></span></div>`)}</div>
    <div class="wc-actions">${btn('step','Step')}${btn('run','Run all')}${btn('rewind','Rewind')}${btn('reset','Reset')}</div>
    ${resultBox()}`;
  const {$,button,report}=instrument(host,'baby',stage,panel,action);
  const lines=[...$('.wc-program').children];
  const values=[...$('.wc-start').querySelectorAll('select')];
  // Replay the bounded machine from its three initial data words on every edit.
  // Inputs are small enough that every five-instruction result fits in 32 bits.
  function paint(){
    const mem=[...data,0];
    let acc=0,stored=false,last='[20] means the value in word 20. A dash on the screen is a 1, a dot is a 0. The lowest bit is on the left.';
    values.forEach((el,i)=>el.value=data[i]+9);
    lines.forEach((el,i)=>{
      const n=orders[i],o=op(n),s=slot(n),address=20+s;
      const [operation,operand]=el.querySelectorAll('select');
      operation.value=o;operand.value=s;
      el.classList.toggle('wc-executed',step===i+1);
      el.classList.toggle('wc-next',step===i);
      const before=acc,value=mem[s];
      if(i<step){
        if(o===0){acc=-value;last=`Negate ${value} from word ${address} and load ${acc}.`;}
        if(o===1){acc-=value;last=`Subtract ${value} from ${before} to leave ${acc}.`;}
        if(o===2){
          mem[s]=acc;
          if(s===2)stored=true;
          last=`Copy ${acc} into word ${address}. The accumulator keeps its value.`;
        }
      }
      el.querySelector('span').textContent=i>=step?(i===step?'Next':'·'):o===2?`[${address}] = ${acc}`:`A = ${acc}`;
    });
    const words=[...orders.map(word),...mem];
    $('.wc-tube svg').innerHTML=`<g fill="#91ffcb" font-family="monospace" font-size="17">
      <text x="12" y="26" font-size="14">LINE</text><text x="55" y="26" font-size="14">0</text>
      <text x="405" y="26" font-size="14">31</text><text x="445" y="26" font-size="14">DECODE</text>
      ${words.map((n,i)=>{
        const y=56+i*31+(i>4?15:0);
        return `${i===step-1?`<rect x="3" y="${y-20}" width="530" height="28" rx="4" fill="#49bb8780"/>`:''}
          <text x="15" y="${y}">${pad(i<5?i+1:i+15)}</text>
          <text x="444" y="${y}">${i<5?mnemonic(orders[i]):n}</text>
          ${times(32,k=>`<rect x="${55+k*11.45}" y="${y-8}" rx="1.7" height="4" width="${n>>>k&1?9:3.5}"/>`)}`;
      }).join('')}
      <path d="M9 199H525" stroke="#5aa686" stroke-dasharray="2 6"/>
    </g>`;
    $('[data-acc]').textContent=acc;
    $('[data-word]').textContent=mem[2];
    examples.forEach((sample,i)=>button('example'+i).setAttribute('aria-pressed',sample.every((n,j)=>orders[j]===n)));
    button('step').textContent=step===5?'Restart':'Step';
    button('rewind').disabled=step===0;
    const done=step===5&&stored&&mem[2]===data[0]+data[1];
    report(step?`Line ${pad(step)} · ${mnemonic(orders[step-1])}`:'Ready · 01',last,done?
      `Word 22 holds the sum, ${mem[2]}. You added using negation and subtraction.`:
      `Store the sum of the two start values (${data[0]+data[1]}) in word 22. Can you negate a difference?`,done);
  }
  function commit(){paint();save({orders:[...orders],data:[...data],step});}
  function action(s){
    if(s==='run')step=5;
    if(s==='step')step=(step+1)%6;
    if(s==='rewind')step=0;
    if(s==='reset'){orders=[...examples[0]];data=[5,2];step=0;}
    if(s.startsWith('example')){orders=[...examples[+s.slice(-1)]];step=0;}
    commit();
  }
  lines.forEach((row,i)=>row.onchange=()=>{
    const [a,b]=row.querySelectorAll('select');
    orders[i]=3*(+a.value)+(+b.value);
    step=0;commit();
  });
  values.forEach((el,i)=>el.onchange=()=>{data[i]=+el.value-9;step=0;commit();});
  paint();
}


function network(host,initial,save){
  const points=[[63,200],[212,68],[212,332],[360,200],[508,68],[508,332],[657,200]];
  const edges=[[1,2],[1,3],[2,4],[3,4],[2,5],[3,6],[4,5],[4,6],[5,7],[6,7]];
  const examples=[0,16,48];
  let cuts=num(initial?.cuts,0,(1<<edges.length)-1);
  const open=i=>!(cuts&(1<<i));
  // This small unweighted graph uses fewest hops and ascending node number
  // to break ties. It is an illustration, not a model of ARPANET routing costs.
  function route(){
    const queue=[[1]],seen=new Set([1]);
    for(const path of queue){
      const last=path[path.length-1];
      if(last===7)return path;
      const neighbors=[];
      edges.forEach(([a,b],i)=>{
        if(!open(i))return;
        if(a===last)neighbors.push(b);
        if(b===last)neighbors.push(a);
      });
      for(const n of neighbors.sort((a,b)=>a-b))if(!seen.has(n)){
        seen.add(n);queue.push([...path,n]);
      }
    }
    return [];
  }
  let current=route(),step=num(initial?.step,0,Math.max(0,current.length-1));
  const stage=`${title('Illustrative network','7 switching nodes')}
    <div class="wc-map">
      <svg viewBox="0 0 720 400" role="img" aria-label="Routes from node 1 to node 7"></svg>
      ${edges.map(([a,b],i)=>{
        const [x,y]=points[a-1],[u,v]=points[b-1];
        return `<button type="button" data-action="edge${i}" aria-label="Link between ${a} and ${b}" style="left:${(x+u)/14.4}%;top:${(y+v)/8}%"></button>`;
      }).join('')}
    </div>
    <div class="wc-map-key"><span>Route</span><span>Available</span><span>Closed</span></div>`;
  const panel=`<div><h3>Change the connections</h3><p>Tap a link to close or reopen it. Editing the map returns the packet to node 1.</p></div>
    ${presets('All links','One break','Two breaks')}
    <div class="wc-actions">${btn('next','Send one hop')}${btn('send','Deliver')}${btn('reset','Reset')}</div>
    <div data-path class="wc-path"></div>
    ${resultBox()}`;
  const {$,button,report}=instrument(host,'network',stage,panel,action);
  function paint(){
    current=route();
    const pos=current[step]||1, hops=current.length-1;
    const ready=hops>0,end=ready&&step===hops;
    const paths=edges.map(([a,b],i)=>{
      const [x,y]=points[a-1],[u,v]=points[b-1];
      const j=current.indexOf(a),k=current.indexOf(b);
      const chosen=j>=0&&k>=0&&Math.abs(j-k)===1;
      const toggle=button('edge'+i);
      toggle.setAttribute('aria-pressed',open(i));
      toggle.title=`${open(i)?'Close':'Reopen'} link ${a}–${b}`;
      toggle.classList.toggle('wc-in-route',chosen);
      toggle.textContent=open(i)?'−':'+';
      return `<path d="M${x} ${y}L${u} ${v}" fill="none" stroke="${chosen?'#1644b0':open(i)?'#979f9a':'#a95338'}" stroke-width="${chosen?9:5}" ${open(i)?'':'stroke-dasharray="8 9"'}/>`;
    }).join('');
    const nodes=points.map(([x,y],i)=>{
      const n=i+1,visited=current.indexOf(n)>=0&&current.indexOf(n)<=step;
      return `<g transform="translate(${x} ${y})">
        <circle r="37" fill="#d4cdbd" cy="4"/>
        <circle r="37" fill="${visited?'#1843a7':'#fffcf2'}" stroke="${visited?'#153b88':'#3f4e50'}" stroke-width="3"/>
        <text y="12" font-size="36" font-weight="600" fill="${visited?'white':'#283c47'}">${n}</text>
        ${n===1||n===7?`<text y="81" font-size="22" fill="#283c47">${n===1?'FROM':'TO'}</text>`:''}
        ${n===pos?`<g transform="translate(-26 -65)"><rect width="52" height="36" rx="4" fill="#e04519"/><path d="M3 4l23 17L49 4M3 32l15-15m16 0 15 15" fill="none" stroke="white" stroke-width="3"/></g>`:''}
      </g>`;
    }).join('');
    $('.wc-map svg').innerHTML=`${paths}<g text-anchor="middle" font-family="monospace">${nodes}</g>`;
    button('next').disabled=!ready;
    button('send').disabled=!ready||end;
    button('next').textContent=end?'Send again':'Send one hop';
    examples.forEach((n,i)=>button('example'+i).setAttribute('aria-pressed',n===cuts));
    $('[data-path]').textContent=ready?current.join(' → '):'1    ×    7';
    report(!ready?'No route':end?`Delivered · ${hops} hops`:`Node ${pos} · ${step} of ${hops} hops`,
      !ready?'The two ends are disconnected. Open a closed link to restore a route.':
      end?`Node 7 received the packet. ${hops-1} switches relayed it between the endpoints.`:
      `The next switch is ${current[step+1]}. This model chooses the fewest hops and breaks ties by lower node number.`,
      end&&current.includes(4)?`Node 4 linked the two sides. The trip took ${hops} hops instead of the original three.`:'Send the packet through node 4 by closing the shortcuts.',end&&current.includes(4));
  }
  function action(s){
    if(s==='next')step=(step+1)%current.length;
    else if(s==='send')step=current.length-1;
    else{
      if(s.startsWith('edge'))cuts^=1<<(+s.slice(-1));
      else cuts=s==='reset'?0:examples[+s.slice(-1)];
      step=0;
    }
    paint();save({cuts,step});
  }
  paint();
}

export const computerWorkshops={
  jacquard:{title:'Punch a pattern',brief:'Change a single hole and watch the woven motif repeat across the cloth.',mount:loom},
  binary:{title:'Follow the carry',brief:'Add two four-bit numbers and try to light the overflow lamp.',mount:adder},
  baby:{title:'Write a tiny program',brief:'Edit five instructions in a simplified Manchester Baby and watch its memory change.',mount:baby},
  arpanet:{title:'Find another route',brief:'Interrupt a connection and steer a packet across a fictional network.',mount:network}
};
