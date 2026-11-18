import {annotate} from './annotations.js';
import {movement,counterPosition,rows} from './model.js';
export function illustrated(c,s,events){
 const ctx=c.getContext('2d'),wood=new Image(),coin=new Image(),cloth=new Image();cloth.src='assets/reckoning-cloth.jpg';wood.src='assets/walnut.jpg';coin.src='assets/jeton.jpg';
 let start,delta=null,hit=[],width,height,scale,angle=0;
 function camera(){return s.cameras[s.place==='table'?'table':s.cut?'inside':'machine']}
 function local(e){const r=c.getBoundingClientRect(),x=(e.clientX-r.left-width/2)/scale,y=(e.clientY-r.top-height/2)/scale;
 return {x:x*Math.cos(angle)+y*Math.sin(angle),y:y*Math.cos(angle)-x*Math.sin(angle)}}
 function screen(x,y){return {x:width/2+scale*(x*Math.cos(angle)-y*Math.sin(angle)),y:height/2+scale*(x*Math.sin(angle)+y*Math.cos(angle))}}

 function text(value,x,y,color,size){ctx.fillStyle=color;ctx.font=size+'px Georgia';ctx.textAlign='center';ctx.fillText(value,x,y)}
 function update(){const rect=c.getBoundingClientRect();width=rect.width;height=rect.height;if(!width||!height)return;const dpr=Math.min(2,devicePixelRatio);c.width=width*dpr;c.height=height*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height);ctx.translate(width/2,height/2);scale=Math.min(width/585,height/360)*camera().zoom;angle=-.08+camera().angle;ctx.scale(scale,scale);ctx.rotate(angle);const table=s.place==='table',h=table?286:218;ctx.shadowBlur=18;ctx.shadowColor='#14160e';ctx.shadowOffsetY=15;ctx.fillStyle=table?'#54321f':'#a97e43';ctx.fillRect(-255,-h/2,510,h);ctx.shadowBlur=0;ctx.shadowOffsetY=0;if(table&&wood.complete&&wood.naturalWidth)ctx.drawImage(wood,-255,-h/2,510,h);
 ctx.strokeStyle='#bb9862';ctx.strokeRect(-247,-h/2+8,494,h-16);ctx.strokeRect(-242,-h/2+13,484,h-26);hit=[];
 const pins=[];
 if(table){
   ctx.fillStyle='#354e43';ctx.fillRect(-240,-131,480,262);
   if(cloth.complete&&cloth.naturalWidth)ctx.drawImage(cloth,-240,-131,480,262);
   const xx=480/6.05,yy=262/3.82,after=s.group===2;
   function place(id,x,z){
     let u=x*xx,v=z*yy;
     if(start&&delta&&(after?id===12:(id<6)===(start.id<6))){u+=delta.x;v+=delta.y}
     ctx.save();ctx.shadowColor='#1b1c15';ctx.shadowBlur=4;ctx.shadowOffsetY=3;
     ctx.beginPath();ctx.arc(u,v,18,0,Math.PI*2);ctx.fillStyle='#b6924e';ctx.fill();ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.clip();
     if(coin.complete&&coin.naturalWidth)ctx.drawImage(coin,u-18,v-18,36,36);ctx.restore();hit.push({id,x:u,y:v});
   }
   if(after){place(12,.12,rows[s.markerRow]??rows.ten);for(let i=10;i<s.quantity;i++)place(i,.85+(i-10)*.55,rows.one)}
   else for(let i=0;i<s.quantity;i++)place(i,...counterPosition(i,s.quantity,s.group));
   if(!start){const tag=(key,label,x,z,side)=>pins.push({key,label,...screen(x*xx,z*yy),side});
    if(s.group===0){tag('six','6 ones',-1.16,rows.one-.35,'above');tag('other',(s.quantity-6)+' ones',1.23,rows.one+.4,'below')}
    else if(s.group===1)tag('bundle',s.quantity+' ones',.23,rows.one-.3,'above');
    else tag('marker',s.markerRow==='one'?'1 one':'1 ten',.12,rows[s.markerRow]??rows.ten,'above')}
 }
 else{const m=movement(s.t,s.chain);const first=s.cut?(s.chain?3:4):0,spacing=s.cut?135:74;
 for(let i=first;i<6;i++){const x=(i-(first+5)/2)*spacing;ctx.fillStyle='#332b20';ctx.fillRect(x-20,-75,40,25);text(m.digits[i],x,-55,'#f1dcaf',25);let ph=[0,0,0,m.hundreds,m.tens,m.input][i]*Math.PI/5;ctx.beginPath();ctx.arc(x,21,31,0,Math.PI*2);ctx.fillStyle=s.cut?'#674f2d':'#322c22';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#d8b06e';ctx.stroke();for(let k=0;k<10;k++){let a=k*Math.PI/5+ph;ctx.beginPath();ctx.moveTo(x+Math.sin(a)*8,21+Math.cos(a)*8);ctx.lineTo(x+Math.sin(a)*27,21+Math.cos(a)*27);ctx.stroke()}if(s.cut&&i>=3&&i<=4){const lift=i===4?m.lever:m.secondLever;ctx.beginPath();ctx.moveTo(x,21);ctx.lineTo(x+spacing*.73,22-lift*37);ctx.strokeStyle='#fc9965';ctx.lineWidth=8;ctx.stroke()}}text(s.cut?'S A U T O I R':'P A S C A L',0,86,'#34281b',12)}annotate(pins,c)}
 c.onpointerdown=e=>{if(e.button!==0)return;const pt=local(e),token=hit.find(v=>Math.hypot(pt.x-v.x,pt.y-v.y)<21);
   start={...pt,id:token?.id,token};c.setPointerCapture(e.pointerId)};
 c.onpointermove=e=>{if(!start||!start.token||s.place!=='table')return;
   const pt=local(e);delta={x:pt.x-start.x,y:pt.y-start.y};update()};
 c.onpointerup=e=>{if(!start)return;const p=start,pt=local(e),dx=pt.x-p.x,dy=pt.y-p.y;start=null;delta=null;
  if(s.place==='table'&&p.token){if(s.group===0&&Math.abs(dx+(p.id<6?-190:190))<85&&Math.abs(dy)<90)events.gather();
    else if(s.group===1&&Math.hypot(dx,dy)<15)events.exchange();
    else if(s.group===2&&p.id===12)events.moveMarker(p.token.y+dy<(rows.one+rows.ten)*.5*262/3.82?'ten':'one');}
  else if(s.place==='machine'){if(s.cut)events.inspect();else events.play()}update()};
 c.onpointercancel=()=>{start=null;delta=null;update()};
 wood.onload=coin.onload=cloth.onload=update;new ResizeObserver(update).observe(c);
 return {update,camera(k){const cfg=camera();if(k==='orbit')cfg.angle=cfg.angle>.18?-.18:cfg.angle+.15;
 else if(k==='zoom')cfg.zoom=Math.min(2.5,cfg.zoom*1.25);else if(k==='zoomout')cfg.zoom=Math.max(.7,cfg.zoom*.8);else Object.assign(cfg,{angle:0,zoom:1,pitch:0});update();events.save()}}
}
