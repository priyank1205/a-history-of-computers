// Eight small, locally drawn exhibition prints. No external images or fonts.
const times=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
const dot=(x,y,r,fill)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const box=(x,y,w,h,color,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}" rx="${r}"/>`;
const jacket={
  jacquard:()=>`<g transform="rotate(-18 225 145)">
   ${times(4,j=>{
     const y=5+j*105;
     return `<g transform="translate(${j%2?46:29} ${y-45})">
       ${box(2,8,395,89,'#203476',5)}${box(0,0,395,89,j%2?'#f4ba59':'#ffe1a2',5)}
       ${times(3,r=>times(19,c=>((r+1)*5+c*3+j*2)%7<3?dot(33+18*c,22+23*r,6,'#23377a'):''))}
       ${[14,381].map(x=>dot(x,11,5,'#252322')+dot(x,78,5,'#252322')+box(x-2,78,4,38,'#f7f6e6',2)).join('')}
     </g>`;
   })}
   </g>`,
  morris:()=>`<g transform="rotate(-22 225 144)">${times(6,j=>times(5,i=>{
    const x=i*132-50+(j%2)*66,y=j*105-120;
    return `<g transform="translate(${x} ${y})">
      <path stroke="#81aca3" d="M0 0q70 44 66 105M0 0q-70 44-66 105" fill="none" stroke-width="3"/>
      ${[-1,1].map(sign=>`<g transform="scale(${sign} 1)"><path d="M8 36C50 23 44 84 45 87C24 73 16 58 8 36" fill="#6aa097"/><path d="M18 47Q33 60 45 87" stroke="#193e37" fill="none" stroke-width="2"/>${dot(58,40,7,'#e7a83f')}${dot(46,24,4,'#ffbc69')}</g>`).join('')}
      ${times(7,p=>`<g transform="rotate(${p*360/7})"><path d="M0 -34Q20 -25 0 0Q-20 -25 0 -34Z" fill="${i%2?'#e06740':'#fff1c6'}"/></g>`)}
      ${dot(0,0,12,'#e4a443')}${dot(0,0,6,'#612f1c')}
    </g>`;
  }))}</g>`,
  binary:()=>`<g transform="rotate(-9 225 145)">
    ${times(6,i=>{
      const x=-112+119*i,down=(i===1||i===4);
      return `<g transform="translate(${x} 29)">
        ${box(4,15,107,190,'#b1341c',11)}${box(0,10,107,190,'#271f1d',11)}
        ${box(6,17,95,174,down?'#7e6c5e':'#d7c5ab',8)}
        ${box(6,down?51:17,95,141,down?'#e7d9bf':'#fff5dc',8)}
        <g stroke="#241f1c" stroke-width="6" fill="none"><path d="M53 50v29"/><circle cx="53" cy="146" r="14"/></g>
        ${dot(53,-9,11,down?'#962f12':'#fff698')}
      </g>`;
    })}</g>`,
  icons:()=>`${times(20,i=>box(i*24-3,0,1,300,'#95a5d2'))}${times(13,i=>box(0,i*24-3,460,1,'#95a5d2'))}
     <g transform="translate(140 30) scale(15)">
     ${['100000000000','110000000000','121000000000','122100000000','122210000000','122221000000','122222100000','122222210000','122222221000','122222222100','122222111110','122122100000','121012210000','110012210000','100001221000','000000110000'].map((line,r)=>[...line].map((v,c)=>v==='0'?'':box(c,r,1.018,1.018,v==='1'?'#1c2042':'#fffef0')).join('')).join('')}</g>
     <path d="M84 30H42m51 63-30 30m75-36V57M230 24h45m-66 44 34 27" transform="translate(0 6)" stroke-width="8" stroke="#ea4a23"/>`,
  baby:()=>`${box(35,-14,380,324,'#252c26',48)}${box(42,-7,366,309,'#465049',45)}
    ${dot(226,145,169,'#1c1d1c')}${dot(226,145,156,'#657069')}${dot(226,145,149,'#0b2724')}
    ${times(12,r=>times(16,c=>{
      const x=113+15*c,y=43+18*r;
      return Math.hypot(x-225,y-145)<133?
       ((r*37+c*13+c*c+r*c)%7<3?box(x-6,y-2,12,4,'#acfb89',2):dot(x,y,2.2,'#58a85c')):'';
    }))}
    ${times(4,i=>dot(i%2?67:382,i<2?26:264,8,'#adb1a3'))}`,
  braun:()=>`<g transform="translate(165 160)">
    ${dot(0,0,203,'#fff8e5')}${dot(0,0,196,'#2b2a2d')}
    ${times(37,i=>`<circle r="${75+3.2*i}" fill="none" stroke="#555054" stroke-width=".8"/>`)}
    <path d="M0 0 -170 87A191 191 0 0 1 -191 -8Z M0 0 170 -87A191 191 0 0 1 191 8Z" fill="#fff" opacity=".11"/>
    ${dot(0,0,71,'#ec4317')}${dot(0,0,46,'#f55c2e')}${dot(0,0,10,'#312c29')}${dot(0,0,6,'#f7e1ac')}
    <g transform="translate(250 -135) rotate(26)">
      ${dot(0,0,38,'#373630')}${dot(0,0,31,'#f6f2dc')}${box(-9,0,18,226,'#89887d')}${box(-5,0,10,226,'#f2f0e8')}${dot(0,0,13,'#303230')}
      ${box(-17,195,34,58,'#655641',4)}${box(-17,190,34,58,'#fffbe8',4)}${box(-11,232,22,6,'#ed4821',1)}
    </g></g>`,
  arpanet:()=>{
    const points=[[15,142],[94,49],[170,132],[135,239],[261,54],[324,157],[408,77],[381,242],[243,249]];
    return `<g stroke-linecap="round" fill="none">
    <path d="M-10 270 15 142 94 49 170 132 135 239 15 142 170 132 261 54 94 49 135 -22 M261 54 408 77 324 157 261 54 M170 132 243 249 135 239 75 314 M243 249 324 157 381 242 408 77 488 141 M381 242 243 249 263 320" stroke="#1a434b" stroke-width="4"/>
    <path d="M-11 166 15 142 170 132 324 157 408 77 473 62" stroke="#fff7e3" stroke-width="14"/>
    ${points.map(([x,y],i)=>dot(x,y,24,'#123f46')+dot(x,y,12,[0,2,5,6].includes(i)?'#ff632f':'#61bbbd')).join('')}
    </g>`;
  },
  responsive:()=>`<g transform="rotate(8 222 140)">
    ${times(2,i=>`<g transform="translate(${i?285:33} ${i?28:17})">
      ${box(5,6,i?121:222,250,'#b94428')}${box(0,0,i?121:222,250,'#fff9e9')}
      ${box(13,15,i?95:196,14,'#202934')}
      <svg x="13" y="42" viewBox="0 0 196 110" width="${i?95:196}" height="110" preserveAspectRatio="xMidYMid slice">
        ${box(0,0,196,110,'#ffc372')}${dot(113,43,25,'#f24a2b')}
        <path d="M-5 100 34 44 59 61 94 33 145 72 200 55v63H-5" fill="#408b80"/>
        <path d="M-1 70q60 36 121 5T200 76v40H-1" fill="#183d42"/></svg>
      ${times(i?1:2,c=>times(8,j=>box(13+101*c,168+j*9,j===7?49:94,3,'#43565b')))}
     </g>`)}
   </g>`
};
const stock={jacquard:'#415bb9',morris:'#123839',binary:'#ed5b38',icons:'#bdcdf5',baby:'#bfb69c',braun:'#eadcc1',arpanet:'#62baba',responsive:'#e8673d'};
export function printFor(id){
  return `<svg class="wk-print" viewBox="0 0 450 290" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid slice">${box(0,0,450,290,stock[id])}${jacket[id]()}</svg>`;
}
