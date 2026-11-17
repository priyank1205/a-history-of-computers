// Original schematic models. Every highlighted stage is driven by the same inputs as its readout.
const ivory='#ede6ce', ink='#202e2b', teal='#72baa7', gold='#e1b675', copper='#d58d69';
function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function label(c,s,x,y,size=15,color=ivory,align='center'){c.fillStyle=color;c.font=size+'px ui-monospace, monospace';c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y)}
function line(c,x,y,a,b,color,width=2){c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=color;c.lineWidth=width;c.stroke()}
function circle(c,x,y,r,color){c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=color;c.fill()}
function face(c,points,color){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=color;c.fill()}
function slab(c,x,y,w,h,depth,front,top,side){
 face(c,[[x,y],[x+depth,y-depth*.55],[x+w+depth,y-depth*.55],[x+w,y]],top);
 face(c,[[x+w,y],[x+w+depth,y-depth*.55],[x+w+depth,y+h-depth*.55],[x+w,y+h]],side);
 rect(c,x,y,w,h,front);
}
function base(c,title){
 const bg=c.createRadialGradient(300,130,20,300,160,320);bg.addColorStop(0,'#31453e');bg.addColorStop(1,'#162823');rect(c,0,0,600,340,bg);
 for(let i=-360;i<650;i+=36)line(c,i,289,i+330,110,'#52716429',1);
 line(c,44,53,556,53,'#8b958044',1);label(c,title,44,32,12,'#bbc9b8','left');
}
function footer(c,s){label(c,s,300,307,14,'#c8d6bd')}
function pinChip(c,x,y,w,h,name,active){
 for(let i=5;i<w-2;i+=9){rect(c,x+i,y-5,4,6,gold);rect(c,x+i,y+h-1,4,6,gold)}
 slab(c,x,y,w,h,5,active?'#566c58':'#303a37','#9eaa8d','#17231f');
 rect(c,x+4,y+4,w-8,h-8,active?'#335748':'#27342f');circle(c,x+9,y+9,2,gold);label(c,name,x+w/2,y+h/2,14,active?ivory:'#a6afa6');
}
function read(value,caption){return {value:String(value),caption}}
const param={
 id:'param',title:'PARAM 8000',date:'1991',year:1991,region:'Pune, India',topic:'Parallel processing',
 intro:'A long addition can be split among processors. But the answer still has to cross a connection.',
 note:'C-DAC’s PARAM 8000 opened its PARAM series in 1991. This original four-node teaching model reduces twelve integers. Its links, worker count and timing are illustrative.',
 source:'C-DAC · National PARAM Supercomputing Facility',url:'https://www.cdac.in/index.aspx?id=pdf_npsf_annual_report_2020',
 input:'Active processors',options:['1 processor','2 processors','4 processors'],steps:['Partition','Local sums','Exchange','Combine'],
 run(i,s){const n=2**i,vals=partial(n);return [read(12/n+' terms each','Divide the integers 1 through 12 into equal contiguous blocks.'),read(vals.join(' + '),'Each processor adds only the integers in its own block.'),read(n-1+' messages',n===1?'All twelve terms live on one processor. No transfer is needed.':'Send each remote subtotal to the processor holding the result.'),read(78,'The sum stays 78. More workers shorten the local blocks and add communication.')][s]},
 draw(c,i,s,t){const n=2**i,vals=partial(n);base(c,'PARAM 8000   /   PARALLEL REDUCTION');
 slab(c,58,104,470,122,24,'#345347','#63816e','#1d3c30');
 for(let j=0;j<4;j++){const x=82+j*112;pinChip(c,x,133,78,48,'P'+j,j<n);
 if(j<n){label(c,s?String(vals[j]):(j*12/n+1)+'–'+((j+1)*12/n),x+38,205,14,gold);
 if(j&&s>=2){line(c,x+38,121,120,121,teal,2);let f=Math.min(1,Math.max(0,t-1));circle(c,x+38+(120-x-38)*f,121,3,gold)}}}
 footer(c,s===3?'TOTAL   78':s===0?'LOCAL INPUT BLOCKS':'CONTIGUOUS BLOCK SUMS')}
};
function partial(n){return Array.from({length:n},(_,k)=>Array.from({length:12/n},(_,j)=>k*12/n+j+1).reduce((a,b)=>a+b,0))}
const words=['rain','sun','wind'];
const cloud={
 id:'mapreduce',title:'A cluster counts words',date:'2004',year:2004,region:'Google, United States',topic:'Distributed computing',
 intro:'Three machines read different pages. To count one word across all three, their intermediate results must meet.',
 note:'Jeffrey Dean and Sanjay Ghemawat described MapReduce in 2004. Their runtime scheduled map tasks, transferred intermediate keys and assigned reduce work. This example uses local combining before the shuffle.',
 source:'Dean and Ghemawat · OSDI 2004',url:'https://research.google/pubs/mapreduce-simplified-data-processing-on-large-clusters/',
 input:'Word to trace',options:words,steps:['Split pages','Map words','Shuffle by key','Reduce counts'],
 run(i,s){const word=words[i],v=docs.map(d=>d.filter(x=>x===word).length),sum=v.reduce((a,b)=>a+b);return [read('3 pages','Each input page goes to a separate map worker.'),read(v.join(' · '),'Each map worker counts its local occurrences of “'+word+'”.'),read(v.filter(Boolean).length+' senders','The shuffle sends nonzero counts with the same word to one reducer.'),read(sum+' × '+word,'The reducer sums the local counts for this key across all three pages.')][s]},
 draw(c,i,s,t){base(c,'MAPREDUCE   /   WORD INDEX');const key=words[i],v=docs.map(d=>d.filter(x=>x===key).length);
 docs.forEach((d,j)=>{const y=83+j*67;slab(c,55,y,200,49,7,'#d8cbaa','#eee4ca','#8e826b');label(c,d.join(' '),155,y+23,15,ink);
 const x=313;line(c,263,y+24,x-2,y+24,s>=1?teal:'#496057');slab(c,x,y+5,56,36,5,'#343d37','#758471','#202a23');label(c,s?v[j]:'—',x+28,y+23,18,gold);
 line(c,x+63,y+24,465,174,s>=2&&v[j]?teal:'#496057');if(s>=2&&v[j]){let f=Math.max(0,Math.min(1,t-1));circle(c,x+63+89*f,(y+24)*(1-f)+174*f,4,gold)}});
 pinChip(c,465,146,72,54,s===3?String(v.reduce((a,b)=>a+b)):'Σ',s===3);footer(c,'TRACE KEY   “'+key+'”')}
};
const docs=[['rain','sun','rain'],['wind','rain','sun'],['sun','rain','rain']];
const accel={
 id:'accelerator',title:'Keeping a GPU fed',date:'2022',year:2022,region:'NVIDIA · H100 SXM',topic:'AI acceleration',
 intro:'Multiplication can finish before another matrix tile arrives. Reuse the tile on chip and count how many memory reads disappear.',
 note:'Edition 14 Nov 2026 · production accelerator. NVIDIA specifies 80 GB HBM3 and 3.35 TB/s bandwidth for H100 SXM. This scaled example counts reads of one 16-byte tile only. Other operands, result writes and cache traffic are excluded.',
 source:'NVIDIA · H100 GPU datasheet',url:'https://resources.nvidia.com/en-us-gpu/h100-datasheet-24306',
 input:'Tile handling',options:['Reload each use','Reuse on chip'],steps:['Locate tile','Load tile','Multiply four times','Count reads'],
 run(i,s){return [read('16 B','Select one tile containing eight 16-bit values.'),read('1 read','Move the tile from high-bandwidth memory into local storage.'),read('4 uses',i?'The local copy supplies all four multiplications.':'This schedule reloads the same tile for each multiplication.'),read(i?'16 B':'64 B',i?'One HBM read supplies four uses. The arithmetic work stays constant.':'Four 16-byte reads move 64 bytes across the HBM interface.')][s]},
 draw(c,i,s){base(c,'H100 SXM   /   TILE MOVEMENT');slab(c,67,102,455,143,16,'#37544a','#66816d','#1c352a');
 for(let j=0;j<4;j++)slab(c,91,129-j*5,94,48,9,'#424d44','#7d8977','#24352a');
 label(c,'HBM',139,155,18);pinChip(c,235,135,85,57,'LOCAL',s>=1);pinChip(c,380,126,109,73,'TENSOR',s>=2);
 for(let j=0;j<4;j++){let y=144+j*10;line(c,190,y,231,y,s>=1&&(!j||(!i&&s>=2))?gold:'#476153');line(c,325,y,377,y,s>=2?teal:'#476153')}
 footer(c,s===3?(i?'1 READ   ×   16 B':'4 READS   ×   16 B'):'HBM   →   LOCAL TILE   →   COMPUTE')}
};
const quantum={
 id:'quantum',title:'A qubit protected by checks',date:'2024 experiment',year:2024,region:'Google Quantum AI',topic:'Quantum error correction',
 intro:'A check can reveal that neighbours disagree without asking what logical value was stored. Inject one flip and inspect the two checks.',
 note:'Edition 14 Nov 2026 · published memory experiment. Willow’s 101-qubit distance-7 surface code measured 0.143% logical error per cycle (±0.003%). The diagram is a three-data-bit repetition-code analogy for one type of error. The full surface code also detects phase errors.',
 source:'Google Quantum AI · Nature, below-threshold memory',url:'https://www.nature.com/articles/s41586-024-08449-y',
 input:'Inject one flip',options:['Left qubit','Centre qubit','Right qubit'],steps:['Encode','Inject fault','Measure checks','Decode'],
 run(i,s){const syn=['10','11','01'][i];return [read('000','Use the logical-zero basis state of a three-site repetition code.'),read(['100','010','001'][i],'A bit flip changes one physical site.'),read(syn,'Each check is 1 when its neighbouring pair disagrees. Read left then right.'),read('000','Assuming one flip, syndrome '+syn+' identifies the '+['left','centre','right'][i]+' site. Apply the matching correction.')][s]},
 draw(c,i,s){base(c,'WILLOW   /   PARITY-CHECK ANALOGY');const xs=[134,300,466];for(let j=0;j<2;j++){let u=(xs[j]+xs[j+1])/2,v=+(i===j||i===j+1);line(c,xs[j],175,u,114,'#89a995');line(c,u,114,xs[j+1],175,'#89a995');face(c,[[u,86],[u+23,110],[u,134],[u-23,110]],s>=2&&v?copper:'#49645a');label(c,s>=2?String(v):'?',u,111,18)}
 xs.forEach((x,j)=>{const bad=s>=1&&s<=2&&i===j;circle(c,x,179,40,'#34483e');circle(c,x,179,32,bad?copper:teal);circle(c,x,179,28,'#243a31');label(c,bad?'1':'0',x,180,25);label(c,['LEFT','CENTRE','RIGHT'][j],x,242,13,gold)});footer(c,'Two parity checks locate one bit flip.')}
};
const exascale={
 id:'exascale',title:'The exascale machine room',date:'November 2026 edition',year:2026,region:'Shenzhen & Oak Ridge',topic:'Scientific computing',
 intro:'What does an exaflop measure? Follow a dense system of equations from its matrix blocks through local work and network exchange.',
 note:'Reviewed 18 Nov 2026 · installed systems · TOP500, November 2026. LineShine at the National Supercomputing Centre in Shenzhen achieved 2.1984 EFLOP/s on HPL using LX2 CPUs. Oak Ridge National Laboratory’s Frontier achieved 1.353 EFLOP/s with AMD CPUs and MI250X accelerators. HPL measures dense linear solves. The rack and tile counts shown here are schematic.',
 source:'TOP500 · November 2026 measurements and architecture',url:'https://top500.org/lists/top500/list/2026/11/?page=1',
 input:'Installed system',options:['LineShine · Shenzhen','Frontier · Oak Ridge'],steps:['Distribute','Factor panel','Share panel','Measure HPL'],
 run(i,s){return [read('4 tiles','Partition this small matrix among four schematic worker groups.'),read('1 panel','Factor the current panel. Its pivots and factors are needed by the remaining groups.'),read('3 peers','Broadcast the panel so peers can update their remaining blocks.'),read(i?'1.353 EF/s':'2.1984 EF/s','November 2026 recorded HPL performance on '+(i?'Frontier’s CPU–GPU system.':'LineShine’s CPU-only system.')+' One EF/s is one quintillion floating-point operations per second.')][s]},
 draw(c,i,s,t){base(c,(i?'FRONTIER   /   OAK RIDGE':'LINESHINE   /   SHENZHEN')+'    ·    HPL');for(let j=3;j>=0;j--){const x=95+j*98,y=119-j*8;
 slab(c,x,y,69,121,19,'#25332f','#738177','#16261f');rect(c,x+5,y+8,59,13,i?'#83543d':'#395f72');label(c,'0'+(j+1),x+34,y+14,10);
 for(let k=0;k<8;k++){rect(c,x+8,y+29+9*k,53,5,'#426052');circle(c,x+54,y+31+9*k,1.65,s===0||j===0||s>=2?teal:'#626e60')}
 if(j){const y2=y+129;line(c,129,y2,x+34,y2,s>=2?gold:'#526354');if(s>=2)circle(c,129+j*98*Math.min(1,Math.max(0,t-1)),y2,3,gold)}}
 footer(c,s===3?(i?'1.353':'2.1984')+' × 10¹⁸ FLOP/S   ·   HPL':'MATRIX BLOCKS   /   FOUR ILLUSTRATIVE GROUPS')}
};
export default [param,cloud,accel,quantum,exascale];
