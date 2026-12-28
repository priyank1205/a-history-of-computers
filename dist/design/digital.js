// Original, operable studies of interface decisions. All positions are diagram
// units. Display scales, sample documents and alternative outcomes are illustrative.
const ink = '#20221f', paper = '#f9f8f4', mono = "'Geist Mono', Menlo, monospace";
const sans = "Geist, 'Helvetica Neue', Arial, sans-serif", serif = "Georgia, 'Times New Roman', serif";
const seq = (n, f) => Array.from({length:n}, (_, i) => f(i)).join('');
const control = (label, ...choices) => ({label, choices});
const text = (x,y,label,size=20,color=ink,weight=500,anchor='start',family=sans) =>
  `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" font-family="${family}">${label}</text>`;
const mid = (x,y,t,s,c,w,font=sans) => text(x,y,t,s,c,w,'middle',font);
const code = (x,y,t,c=ink,s=16,align='start') => text(x,y,t,s,c,500,align,mono);
const box = (x,y,w,h,fill,r=0,stroke='none',sw=1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" rx="${r}" stroke="${stroke}" stroke-width="${sw}"/>`;
const dot = (x,y,r,fill,stroke='none',sw=1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const path = (d,stroke=ink,sw=2,fill='none',attrs='') => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${attrs}/>`;
const move = (x,y,content,scale=1) => `<g transform="translate(${x} ${y}) scale(${scale})">${content}</g>`;
const hit = (binding,label,content) => `<g data-${String(binding).includes(':')?'set':'cycle'}="${binding}" role="button" tabindex="0" aria-label="${label}" style="cursor:pointer">${content}</g>`;
const gradient = (id,colors,horizontal=false) => `<linearGradient id="${id}" x2="${horizontal?1:0}" y2="${horizontal?0:1}">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
let serial = 0;
function art(label, draw) {
  // The index, the current study and the comparison can coexist in one document.
  const id = 'ds'+(++serial)+'-';
  return `<svg xmlns="http://www.w3.org/2000/svg" class="design-illustration" viewBox="0 0 720 460" role="group" aria-label="${label}" style="width:100%;height:100%;display:block;user-select:none">
    <style>
      .design-illustration [role="button"]:focus-visible{outline:3px solid #e56129;outline-offset:3px}
      .design-illustration [role="button"]:hover{filter:brightness(1.08)}
    </style>
    ${draw(id)}
  </svg>`;
}
function beam(x1,x2,y,label,color){
  return path(`M${x1} ${y-7}v14m0-7H${x2}m0-7v14`,color,1.6) +
    code((x1+x2)/2,y-14,label,color,20,'middle');
}

const sketchpad = {
  task:'Change the span of a roof truss. Make all four roofs wider in one edit while keeping the two sides equal.',
  controls:[
    control('Span','120','160','200'),
    control('Apex','Centered','Free'),
    control('Instances','Linked','Independent')
  ],
  read([span,free,independent]){
    const x = 60+span*20;
    const length = dx => Math.hypot(dx,68).toFixed(1);
    const shift = free ? 28 : 0;
    return {
      metric:`${length(x+shift)} / ${length(x-shift)} units`,
      feedback:`${free?'The displaced apex makes the left beam longer.':'A center constraint keeps both beams equal.'} ${independent?'The three independent copies keep their original shape.':span||free?'All three linked instances inherit the change.':'Widen the source and watch its three instances.'}`
    };
  },
  render([span,free,independent]){
    return art('A vector display with one editable truss and three copies', id=>{
      const mint='#adf8ce', dim='#a4d5c4', active='#ffe8a5';
      function truss(x,y,s,copy){
        const detached=copy&&independent;
        const r=detached?60:60+span*20, apex=free&&!detached?28:0;
        const color=detached?dim:mint;
        const shape = `M${-r} 0L${apex} -68L${r} 0ZM${apex} -68V0M${apex} 0L${(apex-r)/2} -34M${apex} 0L${(apex+r)/2} -34`;
        return move(x,y,
          path(shape,color,7,'none','opacity=".13"') + path(shape,color,2) +
          (copy?'':beam(-r,r,33,String(r*2),active)) +
          path('M0 -100V12',dim,1.3,'none','stroke-dasharray="5 6"')+
          dot(-r,0,4,color) + dot(apex,-68,5,active) + dot(r,0,5,active),s);
      }
      return `<defs>
        <radialGradient id="${id}glass"><stop stop-color="#20453e"/><stop offset="1" stop-color="#0d201f"/></radialGradient>
        <pattern id="${id}raster" width="24" height="24" patternUnits="userSpaceOnUse">${dot(12,12,1,'#456d5b')}</pattern>
      </defs>`+
        box(27,15,666,430,'#242928',25)+box(35,23,650,411,'#31443d',22)+
        box(43,30,634,395,`url(#${id}glass)`,19)+box(43,30,634,395,`url(#${id}raster)`,19)+
        code(67,67,'SOURCE',mint,20)+code(654,67,free?'APEX FREE':'CENTERED',active,20,'end')+
        hit(0,'Change the source span',box(190,59,340,172,'transparent')+truss(360,177,1.36,false))+
        hit(1,'Change the apex constraint',box(505,35,155,47,'transparent')+
          path(`M${360+(free?38:0)} 84L475 62H500`,active,1.5))+
        path('M65 247H655','#578373',1)+
        hit(2,'Link or detach the copies',box(64,250,592,165,'transparent')+
          code(67,280,independent?'INDEPENDENT COPIES':'LINKED INSTANCES',mint,19)+
          [158,360,562].map(x=>truss(x,382,.87,true)).join('')+
          seq(3,i=>code(158+202*i,410,String(i+1).padStart(2,'0'),dim,17,'middle')));
    });
  }
};

// The Shannon formulation is a later analytical lens on pointing.
// I. S. MacKenzie, 1989, https://www.yorku.ca/mack/JMB89.html
const widths=[48,24,96], distances=[224,112,448];
const mouse = {
  task:'Select the orange target. Double its width, then double the distance. Does the second change cancel out the first?',
  controls:[
    control('Target width','48','24','96'),
    control('Distance','224','112','448'),
    control('Pointer','At start','On target')
  ],
  read([w,d,selected]){
    const W=widths[w], D=distances[d];
    return {metric:`${Math.log2(1+D/W).toFixed(2)} bits`,
      feedback:`${w===d&&w?'Changing both by the same factor restores the original difficulty.':selected?'The pointer lands on the target.':'The pointer starts at the cross.'} A later version of Fitts’s law estimates difficulty as log₂(1 + ${D}/${W}). Lower is easier.`};
  },
  render([w,d,selected]){
    const W=widths[w], D=distances[d], x=116+D;
    return art('A pointing experiment with a wooden mouse and a measured target', id=>
      `<defs>${gradient(id+'wood',['#865335','#ce9666','#9e5f35'],true)}
       <pattern id="${id}grain" width="13" height="22" patternUnits="userSpaceOnUse">
       ${path('M2 0Q6 10 2 22M9 0Q7 9 9 22','#553316',1,'none','opacity=".25"')}</pattern>
      </defs>`+
      box(26,26,668,262,'#242a29',12)+box(37,37,646,240,'#17201f',6)+
      seq(27,i=>path(`M${48+i*24} 256v${i%4===0?-13:-6}`,'#80958e',1))+
      hit(1,'Change travel distance',box(78,48,560,61,'transparent')+beam(116,x,92,`${D}`,'#dfeae4'))+
      path(`M116 165H${x}`,selected?'#f6d6af':'#869a91',2,'none','stroke-dasharray="5 7"')+
      hit('2:0','Return pointer to start',box(80,120,72,86,'transparent')+
        path('M99 165h34m-17-17v34','#ceefe3',3)+code(116,225,'START','#bbcec9',18,'middle'))+
      hit(2,selected?'Reset pointer':'Select target',
        box(x-W/2,120,W,90,selected?'#99dbbb':'#fe8038',2)+
        code(x,235,`W ${W}`,'#f7dfbf',19,'middle'))+
      `<g pointer-events="none">${move(selected?x:116,165,path('M0 0V40l11-10 8 19 9-4-9-19h15z','#101311',2,'white'))}</g>`+
      path('M600 289C600 331 674 301 674 355S533 426 508 360','#363533',6)+
      move(80,306,
        box(7,8,182,121,'#34291b22',17)+path('M174 65C291 65 318 68 428 54','#34312d',6)+
        box(0,0,180,119,'#543523',14)+box(0,0,180,103,`url(#${id}wood)`,14)+
        box(0,0,180,103,`url(#${id}grain)`,14)+
        seq(3,i=>box(18+38*i,11,29,48,'#432d1e',6)+box(19+38*i,11,27,selected&&i===0?42:36,i?'#c09461':'#ae5535',5))+
        dot(159,85,4,'#643921')+path('M156 85h6','#dfbc8a',1))+
      code(286,348,selected?'ON TARGET':'READY',ink,19)+
      hit(0,'Change target width',box(286,386,188,42,'#dad6cc',6)+mid(380,414,'Resize target',22,ink,570)));
  }
};

const pageNames = ['Report','Memo'];
function pageIcon(x,y,i,selected){
  const stroke=selected?'#fff':'#111',body=selected?'#111':'#fff';
  return move(x,y, path('M0 0h40l15 15v54H0zM40 0v15h15',stroke,2,body)+
    seq(4,k=>path(`M9 ${23+k*9}h${k===3?18:36}`,stroke,2))+
    (i?path('M10 59h10l4 3 6-4',stroke):box(9,7,22,6,stroke)));
}
const star = {
  task:'Print a memo by choosing the document, pressing Move and choosing the printer. Try the same sequence with the folder.',
  controls:[
    control('Document','Report','Memo'),
    control('Command','Select','Move','To printer','To folder')
  ],
  read([doc,step]){
    return {
      metric:step>=2?(step===3?'Filed':'Printed'):step?'Choose a destination':pageNames[doc]+' selected',
      feedback:step>=2?(step===3?'The page now belongs to the folder. A filing operation changed where to find it.':'The printer made a paper copy. The document remains on the desktop.') :
      step?'Choose a destination to complete the Move command. The receiving object determines what happens next.':'The inverted icon marks the subject of the next command. Press Move, then choose the printer or folder.'
    };
  },
  render([doc,step]){
    const filed=step===3, printed=step===2, phase=Math.min(2,step), target=step-2;
    return art('A monochrome office desktop with a move key and two destinations', id=>{
      const invert=i=>i===target&&phase===2;
      return `<defs><pattern id="${id}dither" width="4" height="4" patternUnits="userSpaceOnUse">
         ${box(0,0,2,2,'#b1b0a8')+box(2,2,2,2,'#b1b0a8')}</pattern></defs>`+
        box(34,20,652,343,'#fff',3,ink,3)+box(36,68,648,292,`url(#${id}dither)`)+
        path('M34 68H686')+text(55,53,'Office',24,ink,650)+
        text(660,52,['Select document','Select destination',target?'Filed in Drafts':'Printing complete'][phase],22,ink,500,'end')+
        seq(2,i=>hit(`0:${i}`,`Select ${pageNames[i]}`,move(68+i*138,117,
          box(0,0,121,150,i===doc&&!filed?'#111':'white',1,ink,2)+
          (i===doc&&filed?path('M34 22h54v69H34z','#888',1,'none','stroke-dasharray="4 6"'):pageIcon(33,22,i,i===doc))+
          mid(60,129,i===doc&&filed?'Filed':pageNames[i],21,i===doc&&!filed?'white':'#111',560))))+
        seq(2,i=>hit(`1:${i+2}`,`Deliver to ${i?'folder':'printer'}`,move(387+i*138,117,
          box(0,0,121,150,invert(i)?'#111':'#fff',1,phase?'#111':'#797975',phase===1?4:2)+
          (i?(filed?move(40,13,pageIcon(0,0,doc,false),.72):'')+
            path('M18 43V33h31l10 10h43v46H18z','#111',3,'white')+
            path('M18 48h84','#111',2)+
            (filed?mid(60,77,pageNames[doc],16,'#111',600):''):
            box(32,printed?5:19,57,45,'white',0,'#111',2)+
            seq(3,k=>path(`M41 ${printed?15+k*7:29+k*7}h37`,'#111',2))+
            box(16,52,89,34,'white',0,'#111',3)+box(27,61,68,4,'#111')+dot(93,75,3,'#111'))+
          mid(60,129,i?'Drafts':'Printer',21,invert(i)?'white':'#111',560))))+
        box(69,286,578,51,'white',0,ink,2)+
        mid(359,319,`${pageNames[doc]}    ·    ${phase===2?(filed?'Moved to Drafts':'Sent to printer'):phase?'Move to which destination?':'Press MOVE to begin'}`,22,ink,550)+
        hit(`1:${phase?0:1}`,['Move','Cancel','Return'][phase],box(242,382,236,61,'#908e86',8,ink,2)+
         box(244,381,232,52,'#fbfaf5',7,ink,2)+mid(360,415,['MOVE','CANCEL','RETURN'][phase],22,ink,650,mono));
    });
  }
};


function cameraPixels(stroke,detail){
  const cells=[];
  for(let y=0;y<16;y++) for(let x=0;x<16;x++){
    const inBody = y>=4&&y<=13&&x>=1&&x<=14;
    const inCap = y>=2&&y<=4&&x>=6&&x<=11;
    const r = Math.hypot(x-7.5,y-8.5);
    const lens = r<3.7;
    const on = inCap || (x>=2&&x<=4&&y===3) || inBody&&(
      stroke===2 || x<=1+stroke || x>=14-stroke || y<=4+stroke || y>=13-stroke ||
      (detail===1&&y===6) || lens&&(r>2.6-stroke || detail===1&&r<=1.6));
    if(on && !(stroke===2&&lens&&(detail===0||detail===1&&r>1.6)) &&
       !(detail===2&&lens&&stroke!==2)) cells.push([x,y]);
  }
  return cells;
}
const icons = {
  task:'Make a camera recognizable in 16 × 16 pixels. Change the stroke on the grid and check the tiny proof beside it.',
  controls:[
    control('Stroke','1 pixel','2 pixels','Solid'),
    control('Lens','Ring','Glass','Omit')
  ],
  read([stroke,detail]){
    const count=cameraPixels(stroke,detail).length;
    return {metric:`${count} / 256 pixels`,
      feedback:detail===2?'The shutter and raised top remain, but a missing lens makes the silhouette read like a suitcase.':
        stroke===2?'The lens reads through a cutout in a dark body. The solid shape survives reduction but loses the housing detail.':
        stroke?'The lens touches the frame. One extra pixel closes the gap that separated two parts.':
        detail?'The glass and seam compete for a small patch of white. Check the miniature to see which line survives.':
        'A single row of empty pixels separates the ring from the housing. Empty space carries part of the drawing.'};
  },
  render([stroke,detail]){
    const pixels=cameraPixels(stroke,detail);
    const shape=`<path fill="black" d="${pixels.map(([x,y])=>`M${x} ${y}h1v1h-1Z`).join('')}"/>`;
    return art('A one-bit camera glyph with a pixel grid and two small proofs',()=>
      box(39,24,652,417,'#201f1c',8)+box(33,18,652,417,'white',8,'black',3)+
      seq(6,i=>path(`M44 ${30+i*5}h630`,'black',2))+
      box(54,27,27,31,'white',0,'white',9)+box(54,29,27,26,'white',0,'black',3)+
      box(248,24,222,37,'white')+mid(359,51,'Bitmap editor',24,'black',700,mono)+path('M33 66H685','black',3)+
      hit(0,'Change camera outline',box(58,91,320,320,'white',0,'black',2)+move(58,91,shape,20)+
        seq(15,i=>path(`M${78+i*20} 91v320M58 ${111+i*20}h320`,'#a0a09d',.8)))+
      hit(1,'Change the lens',box(402,91,259,320,'white',0,'black',2)+
        box(402,91,259,44,'black')+mid(532,121,'Preview',22,'white',700,mono)+
        move(468,163,shape,8)+mid(532,308,'8×',20,'black',500,mono)+
        path('M402 331h259','black')+move(476,364,shape)+code(513,380,'1×',ink,22)));
  }
};

const pages=[
  ['World Wide Web','A web of documents can connect','people, projects and ideas.'],
  ['Hypertext','A link is a reference you can','follow to another document.'],
  ['The browser','A browser retrieves a document','and makes its links usable.']
];
const hypertext = {
  task:'Find the page that explains a link. Try again with generic link text. Which words tell you where a click will take you?',
  controls:[
    control('Document','Index','Hypertext','Browser'),
    control('Link text','Descriptive','Generic'),
    control('Visual cue','Underline','Plain')
  ],
  read([page,generic,plain]){
    return {metric:page===1?'Definition found':generic?'Two identical links':'Two named links',
      feedback:`${generic?'“Here” makes both destinations sound alike when a reader scans the links.':'The destination names make sense even when read on their own.'} ${plain?'With no underline, links look just like prose.':'An underline separates an action from ordinary text on a monochrome display.'}`};
  },
  render([page,generic,plain]){
    return art('An early Web document with two working hyperlinks',()=>{
      const links=[0,1,2].filter(i=>i!==page);
      return box(49,36,639,401,'#262628',2)+box(37,24,639,401,'#aaa',1,'#141414',3)+
        box(40,27,633,45,'#242424')+mid(356,58,'WorldWideWeb',23,'white',700)+
        box(633,33,33,32,'#aaa',0,'white',1)+path('M640 40l19 18m0-18-19 18','#181818',3)+
        box(47,80,599,334,'white',0,'black',2)+box(651,80,17,334,'#666')+box(652,82,15,136,'#ddd')+
        text(82,147,pages[page][0],43,ink,700,'start',serif)+
        seq(2,i=>text(83,196+i*31,pages[page][i+1],27,ink,400,'start',serif))+
        links.map((dest,i)=>{
          const y=296+i*56;
          return hit(`0:${dest}`,`Open ${pages[dest][0]}`,box(79,y-34,520,52,'transparent')+
            text(83,y,'Read',27,ink,400,'start',serif)+
            text(153,y,generic?'here':pages[dest][0],27,ink,400,'start',serif)+
            (plain?'':path(`M153 ${y+4}h${generic?48:[211,119,149][dest]}`,ink,1.8)));
        }).join('')+
        hit(1,'Toggle destination names',box(469,346,152,48,'#eee',0,'#bbb')+mid(546,376,generic?'Show names':'Hide names',21));
    });
  }
};

const winBlue='#000080';
function bevel(x,y,w,h,pressed=false){
  return box(x,y,w,h,'#c2c2c2',0,'#404040',2)+
    path(`M${x} ${y+h}v-${h}h${w}`,pressed?'#555':'#fff',3)+
    path(`M${x+w} ${y}v${h}h-${w}`,pressed?'white':'#555',3);
}
function calcIcon(){
  return box(0,0,40,53,'#bbb',1,'black',2)+box(6,6,28,10,'#c1e597',0,'black',2)+
    seq(9,i=>box(5+11*(i%3),22+10*Math.floor(i/3),7,6,i===8?'#b00':'#444'));
}
const start = {
  task:'Launch Calculator from Start. Then pin a shortcut and compare how much of the path you need to remember.',
  controls:[
    control('Menu','Closed','Start','Programs','Open app'),
    control('Access','Menu only','Shortcut')
  ],
  read([stage,shortcut]){
    return {metric:shortcut?'1 click via shortcut':'3 clicks via menu',
      feedback:stage===3?'The taskbar now gives the open program a place to return to. The launch path disappears.':
        shortcut?'A visible shortcut saves two choices in this example. A shortcut for every app would soon fill the desktop.':
        ['One persistent button gives a new user somewhere to begin.','The Programs label asks the user to know what category a calculator belongs to.','This simplified cascade makes the final choice visible and keeps the parent menu in view.'][stage]};
  },
  render([stage,shortcut]){
    const row=(x,y,label,on=false,submenu=false)=>box(x,y,202,55,on?winBlue:'#c2c2c2')+
      text(x+55,y+35,label,21,on?'white':'black',500)+
      (submenu?path(`M${x+184} ${y+22}l8 6-8 6z`,'none',0,on?'white':'black'):'');
    const folder=path('M0 2h14l5 6h18v22H0Z','black',1.5,'#ffda6c')+path('M1 13h36','#fff',2.5);
    return art('A desktop launcher and cascading Programs menu',()=>
      box(22,18,676,424,'#007775',0,'#555',2)+
      move(74,30,bevel(0,0,62,46)+box(6,5,49,33,'#222',0,'#666',2)+
        box(10,9,41,25,'#4897b4')+path('M14 30L27 15H47L33 30Z','none',0,'#296887')+
        bevel(6,48,50,13)+box(35,53,15,3,'black')+mid(31,90,'My Computer',21,'white',550))+
      move(79,151,path('M0 2H52L46 59H7Z','black',1.5,'#ccc')+
        box(-3,1,58,9,'#eee',0,'black',2)+
        seq(4,i=>box(10+i*9,17,4,36,'#888'))+
        mid(26,90,'Recycle Bin',21,'white',550))+
      (stage===0&&!shortcut?hit('0:1','Begin with Start',
        path('M68 304h234v58H124l-27 18 6-18H68Z','#222',1.8,'#ffffd6')+
        mid(185,342,'Click here to begin',22,'black',500)):'')+
      (shortcut?hit('0:3','Launch Calculator shortcut',box(522,45,133,110,'transparent')+move(565,53,calcIcon(),1.14)+
        box(561,97,19,19,'white',0,'black')+path('M565 112l10-10m-9 0h9v9','black',2.5)+mid(590,144,'Calculator',22,'white')):'')+
      (stage===1||stage===2?bevel(32,129,249,254)+box(36,133,39,244,'#777')+
        `<g transform="translate(65 364) rotate(-90)">${text(0,0,'Windows 95',27,'white',700)}</g>`+
        hit('0:2','Open Programs',row(75,134,'Programs',stage===2,true)+move(84,145,folder))+
        row(75,192,'Documents',false,true)+move(84,204,folder)+
        row(75,250,'Settings',false,true)+dot(103,278,14,'#888','black',2)+dot(103,278,6,'#eee')+
        path('M80 307H266','#868686')+
        row(75,317,'Shut Down…')+move(87,325,box(0,0,31,26,'#bbb',0,'#000',2)+box(4,4,23,17,'#222')+box(8,29,17,4,'#555')):'')+
      (stage===2?bevel(275,131,210,122)+
        hit('0:3','Launch Calculator',row(279,135,'Calculator',true)+move(290,141,calcIcon(),.8))+
        row(279,193,'Accessories',false,true)+move(286,202,folder):'')+
      (stage===3?bevel(165,50,369,294)+box(170,55,358,39,winBlue)+text(181,82,'Calculator',22,'white',700)+
        hit('0:0','Close Calculator',bevel(490,61,30,27)+path('M496 67l17 15m0-15-17 15','black',3))+
        box(184,108,329,42,'white',0,'#666',2)+code(502,137,'0.',ink,23,'end')+
        [...'789÷456×123−0.=+'].map((n,i)=>move(186+(i%4)*84,167+Math.floor(i/4)*42,
          bevel(0,0,72,33)+mid(36,24,n,21,i%4===3?'#b00':winBlue,600))).join(''):'')+
      bevel(23,383,674,58)+hit(`0:${stage===1||stage===2?0:1}`,'Toggle Start menu',
        bevel(32,391,117,42,stage===1||stage===2)+seq(4,i=>box(43+14*(i%2),400+14*Math.floor(i/2),12,12,['#d9491a','#339431','#0864d1','#ffca03'][i]))+
        text(80,420,'Start',24,'black',750))+
      (stage===3?bevel(162,391,195,42,true)+text(182,419,'Calculator',22,ink,600):'')+
      bevel(585,391,101,42,true)+mid(635,418,'4:15 PM',20));
  }
};


const tracks=['First Light','Blue Hour','Intervals','Night Shift'];
const ipod = {
  task:'Drag or tap the wheel to reach Night Shift. Press the center to play it. Can you get there if each step skips a row?',
  controls:[
    control('Track',...tracks),
    control('Wheel step','One row','Two rows'),
    control('Screen','Browse','Playing')
  ],
  read([track,step,playing]){
    const possible=!step||track%2;
    return {metric:playing?`Playing ${tracks[track]}`:track===3?'Ready to play':possible?`${(3-track)/(step+1)} forward ${(3-track)/(step+1)===1?'step':'steps'}`:'Target skipped',
      feedback:playing?'The center button commits the highlighted choice. The same small screen now shows the track and its progress.':
        step?'This four-track loop skips every other song at a fixed two-row step. A coarse jump needs a fine adjustment for the last few rows.':
        'A turn changes the highlighted row. The wheel has no physical end, so the list can wrap without a new grip.'};
  },
  render([track,step,playing]){
    const navy='#203642', glass='#b9d4c8';
    const lcd=box(0,0,334,255,glass,7,navy,2)+
      mid(167,37,playing?'Now Playing':'Songs',23,navy,750,mono)+path('M0 54H334',navy,2)+
      (playing?code(24,89,`${track+1} of 4`,navy,19)+mid(167,139,tracks[track],29,navy,700,mono)+
        box(23,177,288,14,'none',1,navy,2)+box(23,177,85,14,navy)+code(24,225,'1:02',navy,19)+code(309,225,'−2:28',navy,19,'end'):
        tracks.map((song,i)=>box(1,55+i*49,332,48,i===track?navy:'transparent')+
          code(20,87+i*49,song,i===track?glass:navy,25)+
          (i===track?path(`M302 ${69+i*49}l10 10-10 10`,'none',0,glass):'')).join(''));
    const wheelButton=(delta,x)=>hit(`0:${(track+4+delta*(step+1))%4}`,delta===1?'Scroll forward':'Scroll back',
      box(x-37,249,74,87,'transparent')+
      move(x,289,`<g transform="scale(${delta} 1)">${path('M-12 -8L0 0-12 8ZM0 -8L12 0 0 8Z M13 -8v16','#737776',2,'#737776')}</g>`));
    return art('Music player, rotary navigation and an enlarged view of the LCD',id=>
      `<defs>${gradient(id+'case',['#f5f5f3','#fff','#f7f7f7','#d8d9d5'],true)}
      ${gradient(id+'wheel',['#f9faf9','#dfdfdc','#f7f7f7'])}</defs>`+
      path('M361 130L428 62M361 385L428 152','#838881',1.3,'none','stroke-dasharray="5 5"')+
      box(395,23,295,424,'#b4b6b5',29,'#aaa9a5',2)+
      box(391,16,295,424,`url(#${id}case)`,29,'#b9b7b0',2)+
      box(419,42,238,139,'#858889',9)+box(422,45,232,133,glass,7)+
      move(455,47,lcd,.50)+
      '<g data-gesture="wheel" style="touch-action:none;cursor:grab"><g data-wheel-face="">'+
      dot(538,298,116,'#d2d2d0','#fff')+'</g>'+dot(538,298,112,'#fafafa','#c6c7c4',2)+
      hit('2:0','Return to songs',box(484,190,108,43,'transparent')+mid(538,218,'MENU',17,'#4e5250',700))+
      hit(`0:${(track+1+step)%4}`,'Rotate through songs',dot(538,298,76,`url(#${id}wheel)`,'#999',1)+
        seq(12,i=>dot(538,298,40+i*2.8,'none',i%2?'#fff':'#d5d7d5',.8))+
        move(538,298,`<g data-wheel-marker="" transform="rotate(${track*90/(1+step)})">`+
          dot(0,-67,5,navy)+(step?dot(0,67,5,navy):'')+'</g>'))+
      hit(2,playing?'Back to menu':'Play highlighted song',dot(538,298,37,'#fafafa','#abaead',2))+
      wheelButton(-1,446)+wheelButton(1,630)+
      hit(2,'Toggle playback',box(490,366,96,51,'transparent')+path('M519 383l13 8-13 8ZM540 383v16m9-16v16','#717371',3,'#717371'))+'</g>'+
      code(31,78,'LCD   /   02×',navy,19)+move(30,97,lcd)+
      (playing?hit('2:0','Return to songs',box(30,97,334,255,'transparent')):
       seq(4,i=>hit(`0:${i}`,`Highlight ${tracks[i]}`,box(30,151+49*i,334,49,'transparent'))))+
      hit(1,'Change wheel sensitivity',box(30,369,334,54,'#dce0da',9)+mid(197,404,step?'2 rows per step':'1 row per step',23,navy,600)));
  }
};

// Shared landscape gives the touch and layout studies a consistent visual reference.
function scenery(){
  return box(0,0,480,300,'#e8b999')+box(0,0,480,73,'#e5a487')+
    dot(245,97,64,'#fee8b5')+
    path('M0 163L49 105L82 124L142 60L209 143L267 113L320 160L415 67L480 121V248H0Z','none',0,'#ae625a')+
    path('M0 202L106 100L199 181L256 104L294 143L338 89L480 195V242H0Z','none',0,'#743f54')+
    path('M229 138L256 104L279 128L253 119L244 132L245 122Z M311 122L338 89L365 109L340 102L324 116L331 103Z','none',0,'#ffe6cc')+
    box(0,200,480,100,'#628d90')+
    seq(11,i=>path(`M${216+i%4*9} ${205+i*8}h${71-i*3}`,'#ffd599',3))+
    path('M0 150L162 220L0 244ZM480 126L296 217L480 248Z','none',0,'#214755')+
    seq(11,i=>move(i*13,160+i*5,path('M0 -44L-12 -11H-6L-15 6H14L5 -11H11Z','none',0,'#214755'),1-i*.027))+
    path('M0 292L144 264L293 295L480 240V300H0Z','none',0,'#182f3b');
}
const touch = {
  task:'Pinch or tap the photograph to inspect the snowy peak. Switch to buttons and compare what a new visitor can discover.',
  controls:[
    control('Scale','1×','2×','3×'),
    control('Zoom input','Pinch','Buttons'),
    control('Gesture guide','Visible','Hidden')
  ],
  read([z,buttons,hidden]){
    return {metric:`${(100/(z+1)**2).toFixed(0)}% of image visible`,
      feedback:`${buttons?'The buttons reveal how to zoom and offer a single tap. They also cover part of the scene.':
        hidden?'The image fills the display. A newcomer must discover the gesture without any visible hint.':
        'Two fingers spreading apart suggest the photograph itself will grow. This diagram steps through that motion.'} ${z?'Doubling each dimension leaves a quarter of the original area in view at 2×.':'Try a closer crop and notice which landmarks disappear.'}`};
  },
  render([z,buttons,hidden]){
    const fingers=seq(2,i=>{
      const d=i?1:-1;
      return `<g transform="translate(365 213) rotate(-32) scale(${d} 1)">`+
        dot(37+z*26,0,22,'#ffffff66','white',3)+
        path(`M${69+z*26} 0h38m-13-13 13 13-13 13`,'white',4)+'</g>';
    });
    return art('Landscape phone display with a zoomable mountain photograph',id=>
      `<defs>${gradient(id+'rim',['#767978','#ecefec','#8b8f89','#dadad5','#757774'])}
        <clipPath id="${id}screen">${box(120,72,480,300,'#fff')}</clipPath></defs>`+
      box(23,42,674,366,`url(#${id}rim)`,54,'#474843',2)+
      box(32,51,656,348,'#131514',45,'#090909',2)+
      box(67,190,11,66,'#383a37',6,'#4a4b4b')+
      hit('0:0','Restore full photograph',dot(645,222,32,'#252725','#343434',2)+box(634,211,22,22,'none',5,'#cacaca',2))+
      `<g clip-path="url(#${id}screen)">`+
      move(376,181,`<g data-photo="" transform="scale(${1+z})">${move(-256,-109,scenery())}</g>`)+
      (buttons?
        seq(2,i=>hit(`0:${Math.min(2,Math.max(0,z+(i?1:-1)))}`,i?'Zoom in':'Zoom out',
          box(287+77*i,299,70,59,'#121817db',13,'#d4d4d4',1.5)+mid(322+77*i,340,i?'+':'−',32,'white',600)+
          (!hidden&&i===(z===2?0:1)?dot(322+77*i,328,24,'#fff2','white',2.2):''))):
        '<g data-gesture="pinch" style="touch-action:none">'+
        hit(0,'Step through pinch zoom levels',box(120,72,480,300,'transparent')+(hidden?'':fingers))+'</g>')+
      '</g>'+
      hit(2,'Toggle gesture guide',box(136,87,75,48,'#000a',10)+mid(173,119,`${z+1}×`,24,'white',650)));
  }
};

const widthsWeb=[600,410,260];
const responsive = {
  task:'Narrow the travel journal until it fits a phone. Keep all three stories reachable without sideways scrolling.',
  controls:[
    control('Viewport','Wide','Tablet','Phone'),
    control('Layout','Reflow','Fixed'),
    control('Find story','The passes','Valley light','By the lake')
  ],
  read([v,fixed,story]){
    const w=widthsWeb[v], cols=fixed?3:3-v;
    const overflow=Math.max(0,(fixed?600:w)-w);
    const shifts=story>=cols;
    return {metric:overflow?`${overflow} px overflow`:`${cols} column${cols>1?'s':''}`,
      feedback:overflow?'The page keeps its desktop width. Following the third story pans the whole page sideways, cropping the masthead.':
        shifts?'The next story appears lower on the page. A vertical scroll brings the selected story into view at the same reading size.':
        v?'A media query changes the column count. Later articles move down the page in the same reading order.':
        'All three stories fit on one row. Shrink the viewport to reveal the difference between a fixed grid and flexible columns.'};
  },
  render([v,fixed,story]){
    const w=widthsWeb[v], x=(720-w)/2, full=fixed?600:w, cols=fixed?3:3-v;
    const col=(full-18*(cols+1))/cols;
    const pan=fixed?Math.min(full-w,Math.max(0,18+(story+1)*(col+18)-w)):0;
    const scroll=Math.floor(story/cols)*211;
    return art('A travel journal rearranging articles at three viewport sizes',id=>
      `<defs><clipPath id="${id}view">${box(0,0,w,306,'#fff')}</clipPath>
        <clipPath id="${id}stories">${box(0,65,w,241,'#fff')}</clipPath>
        <clipPath id="${id}photo">${box(0,0,col,108,'#fff')}</clipPath></defs>`+
      hit(0,'Change viewport width',box(x,5,w,58,'transparent')+beam(x,x+w,45,w+' px','#52524b'))+
      move(x,65,box(-3,1,w+6,344,'#a6a7a1',10)+box(0,0,w,340,'#c8c9c5',8)+
        seq(3,i=>dot(16+i*16,17,5,['#bd5b44','#e6a855','#5c9460'][i]))+
        box(71,8,w-83,18,'#efefec',5)+
        move(0,34,`<g clip-path="url(#${id}view)">`+box(0,0,full,306,'#fffcf0')+
          text(17-pan,46,'Field Notes',36,'#1a4243',700,'start',serif)+path(`M${18-pan} 61H${full-18-pan}`,'#1a4243',2)+
          `<g clip-path="url(#${id}stories)">`+
          ['The passes','Valley light','By the lake'].map((title,i)=>{
            const scale=col/480;
            return move(18+(i%cols)*(col+18)-pan,78+211*Math.floor(i/cols)-scroll,
              `<g clip-path="url(#${id}photo)">`+
              `<g style="filter:hue-rotate(${i*45-20}deg)">`+move(0,0,scenery(),scale)+'</g></g>'+
              (story===i?box(-1,109,col+2,37,'#1a4243'):'')+
              text(6,136,title,24,story===i?'white':'#1a4243',700,'start',serif)+
              seq(3,j=>box(0,151+j*13,col*(j===2?.62:1),5,'#a8b7af',2)));
          }).join('')+'</g></g>'))+
      hit(0,'Resize browser window',box(x+w-8,181,65,91,'transparent')+box(x+w-5,183,11,88,ink,5)+
        path(`M${x+w+12} 227h28m-11-11 11 11-11 11`,ink,3))+
      hit(2,'Find next story',box(x,163,w-9,241,'transparent'))+
      hit(1,'Switch layout behavior',box(x,99,w,60,'transparent')+
        box(259,406,202,52,'transparent')+code(360,437,fixed?'FIXED GRID':'FLUID GRID',ink,20,'middle')));
  }
};


const material = {
  task:'Use the plus button to open a note. Remove the shadows and the expanding transition one at a time. Can you still see where the note came from?',
  controls:[
    control('View','List','New note'),
    control('Elevation','Raised','Flat'),
    control('Transition','Expand','Cut')
  ],
  read([open,flat,cut]){
    return {metric:open?'Editor open':'3 notes',
      feedback:`${flat?'The cards and action share a plane. Color and spacing now do the work of separating them.':'The strongest shadow puts the floating action above the cards.'} ${cut?'A cut changes screens instantly but loses the visual connection between button and editor.':'Expansion connects the editor to the button. Reduced-motion preferences skip this movement.'}`};
  },
  render([open,flat,cut]){
    const blue='#3949ab',pink='#d81b60';
    const shadow=(x,y,w,h,r,depth=1)=>flat?'':seq(5,i=>box(x-i,y+depth*3-i,w+i*2,h+i*2,'#10264610',r+i));
    return art('A stack of Material Design cards and a floating action button',id=>
      `<style>@media (prefers-reduced-motion:no-preference){
        @keyframes ${id}expand{from{transform:scale(.11);opacity:.45} to{transform:scale(1);opacity:1}}
        .${id}note{transform-origin:543px 363px;animation:${id}expand .32s cubic-bezier(.2,0,.2,1) both}
       }</style>`+
      box(89,18,542,421,'#dddfdf',7,'#bbb')+
      seq(3,i=>move(111,120+i*93,shadow(0,0,496,79,4)+box(0,0,496,79,'white',4)+
        dot(41,39,22,['#ffca28','#009688','#90caf9'][i])+
        text(82,38,['Saturday brunch','Plant cuttings','Sketches'][i],24,'#303134',550)+
        box(82,52,205-23*i,6,'#c6c9ca',3)+seq(3,k=>dot(461,30+k*9,2.5,'#929494'))))+
      shadow(89,18,542,82,3,1.5)+box(89,18,542,82,blue,3)+box(89,18,542,16,'#283593',3)+
      path('M118 57h28m-28 9h28m-28 9h28','white',3)+text(174,76,'Notes',29,'white',550)+
      dot(582,62,10,'none','white',3)+path('M589 69l12 12','white',3)+
      (open?box(89,18,542,421,'#0f173999',4)+
        `<g class="${cut?'':id+'note'}">`+shadow(147,103,425,294,6,3)+box(147,103,425,294,'white',6)+
        text(179,160,'New note',30,ink,600)+text(180,220,'Write something…',24,'#767676')+
        path('M178 236h359',blue,2)+
        hit('0:0','Close editor',box(410,317,140,62,'transparent')+mid(480,356,'CANCEL',21,blue,650))+
        '</g>':
        hit('0:1','Create a new note',shadow(502,322,82,82,41,2)+dot(543,363,41,pink)+
          path('M526 363h34m-17-17v34','white',4))));
  }
};

// WCAG 2.1, normal text level AA. The colors below are also the actual SVG fills.
// https://www.w3.org/TR/WCAG21/#dfn-relative-luminance
const foregrounds=['#1E3646','#747576','#9D9E98'];
const backgrounds=['#FFFFFF','#F4DBAC','#213845'];
function luminance(hex){
  return [.2126,.7152,.0722].reduce((sum,k,i)=>{
    const srgb=parseInt(hex.slice(2*i+1,2*i+3),16)/255;
    return sum+k*(srgb<=.04045?srgb/12.92:((srgb+.055)/1.055)**2.4);
  },0);
}
function contrast(f,b){
  const a=luminance(foregrounds[f]), c=luminance(backgrounds[b]);
  return (Math.max(a,c)+.05)/(Math.min(a,c)+.05);
}
const access = {
  task:'Keep the admission time readable on a tinted ticket. Aim for WCAG 2.1 AA contrast of at least 4.5 to 1 for normal text.',
  controls:[
    control('Type','Ink','Slate','Mist'),
    control('Stock','White','Sand','Navy')
  ],
  read([f,b]){
    const ratio=contrast(f,b);
    return {metric:`${ratio.toFixed(2)}:1 · ${ratio>=4.5?'Pass':'Fail'}`,
      feedback:`${foregrounds[f]} on ${backgrounds[b]} ${ratio>=4.5?'clears':'falls below'} the 4.5 to 1 threshold for normal text. ${ratio>=4.5?'That check covers this color pair. Text size and zoom still matter.':b===2?'Switch to Mist for lighter lettering or change the stock.':'Try darker lettering. The pass decision uses the unrounded ratio.'}`};
  },
  render([f,b]){
    const fg=foregrounds[f],bg=backgrounds[b],ratio=contrast(f,b);
    const gauge=92+(ratio-1)/20*536,threshold=92+3.5/20*536;
    return art('A museum ticket showing the selected text color and stock, with an independent contrast scale',()=>
      box(63,44,606,266,'#0001',16)+
      hit(1,'Cycle ticket stock',box(55,36,606,266,bg,16,'#2222',1.5))+
      hit(0,'Cycle ticket text color',box(85,61,370,216,'transparent')+
        code(91,90,'DESIGN MUSEUM',fg,21)+
        text(88,158,'Admit one',53,fg,700)+
        text(92,217,'Saturday, 7 October',24,fg,500)+text(92,257,'Entry at 10:30 am',24,fg,550))+
      path('M479 40V298',fg,1.2,'none','stroke-dasharray="6 7"')+
      dot(479,36,13,'#eeede7')+dot(479,302,13,'#eeede7')+
      hit(1,'Cycle background color',box(492,48,160,242,'transparent')+
        seq(27,i=>box(504+i*4.9,77,i%3===0?3.8:i%4?1:2.6,123,fg))+
        code(569,237,'028614',fg,18,'middle'))+
      box(92,370,536,11,'#d5d3ca',5)+box(threshold,370,628-threshold,11,'#4e806a',5)+
      path(`M${threshold} 353v45`,ink,2)+code(threshold,342,'4.5 AA',ink,20,'middle')+
      dot(gauge,375,12,'#fff',ink,4)+
      code(92,422,'1:1',ink,20,'middle')+code(628,422,'21:1',ink,20,'middle')+
      code(360,422,`${fg} / ${bg}`,ink,19,'middle'));
  }
};

const copilot = {
  task:'Shorten a museum invitation without changing the start time or price. Check the suggested wording against the original before accepting it.',
  controls:[
    control('Revision','Preview','Accept','Discard'),
    control('Instruction','Shorten','Keep facts'),
    control('Comparison','Side by side','Draft only')
  ],
  read([action,keep,single]){
    return {metric:action===2?'Original restored':keep?'2 facts retained':'1 of 2 facts changed',
      feedback:action===2?'Discard returns the original invitation. Reversibility matters when a fluent sentence can conceal a wrong fact.':
        `${keep?'The second sample preserves both the 6 pm start and free entry. A more specific prompt still needs review.':'This sample invents a £5 ticket. The original says admission is free.'} ${action===1?'The local draft changed. Discard undoes the edit.':single?'Show both versions to check the change in context.':'The original stays beside the proposed edit for verification.'}`};
  },
  render([action,keep,single]){
    const violet='#574391';
    const original=['Join us at 6 pm','for a guided tour.','Admission is free.'];
    const proposed=keep?['Free guided tour','at 6 pm.']:['Guided tour at 6 pm.','Tickets cost £5.'];
    function draft(x,w,label,copy,edited){
      const color=edited?violet:'#43504e';
      return move(x,111,box(0,0,w,209,edited?'#f6f2ff':'#fff',12,edited?'#c3b5ec':'#d0d2cf',1.5)+
        code(21,41,label,color,17)+path(`M21 58h${w-42}`,edited?'#d5c9ee':'#dee0de',1.5)+
        copy.map((line,i)=>text(21,100+39*i,line,24,ink,450)).join(''));
    }
    return art('Local writing simulation with a source invitation and a suggested revision',()=>
      box(22,20,676,420,'#fcfbf8',20,'#cecec6',1.5)+
      hit(1,'Change the instruction',box(42,40,633,53,'#ebe8f2',26)+
        path('M73 48Q75 64 89 66Q75 68 73 84Q71 68 57 66Q71 64 73 48Z','none',0,violet)+
        text(104,74,keep?'Shorten. Keep the time and price.':'Make this shorter.',22,violet,550))+
      (single?'':draft(43,304,'ORIGINAL',original,false))+
      draft(single?43:361,single?633:315,['SUGGESTED','ACCEPTED','RESTORED'][action],action===2?original:proposed,action!==2)+
      hit(2,'Toggle comparison',box(43,335,247,56,'transparent')+box(45,351,23,23,single?'white':violet,5,violet,2)+
        (single?'':path('M50 362l5 6 9-12','white',3))+text(81,370,'Show original',23,violet,550))+
      hit(action===2?'0:0':'0:2',action===2?'Preview revision':'Discard revision',box(369,337,140,52,'#eae8e1',25)+mid(439,371,action===2?'Preview':'Discard',22,ink,600))+
      hit(action===1?'0:0':'0:1',action===1?'Undo acceptance':'Accept revision',box(519,337,156,52,violet,25)+mid(597,371,action===1?'Undo':'Accept',22,'white',600))+
      code(359,420,'LOCAL EXAMPLE   ·   NOTHING SENT','#555554',18,'middle'));
  }
};

export const digitalLabs = {
  sketchpad, mouse, star, icons, hypertext, start,
  ipod, touch, responsive, material, access, copilot
};
