import * as T from '../vendor/three.module.min.js';
const PALETTE={
 walnut:[0x744329,.53,.02],oak:[0xb38254,.52,.02],brass:[0xc69d52,.34,.78],
 gold:[0xe2b35e,.27,.84],copper:[0xc5754f,.33,.8],steel:[0xb0b3b6,.29,.8],
 iron:[0x44484d,.46,.48],black:[0x1b1c1f,.44,.1],rubber:[0x242427,.89,.01],
 paper:[0xf1e8d6,.94,0],ivory:[0xd9d3c0,.52,.03],blue:[0x416c90,.43,.28],
 teal:[0x275659,.49,.18],pcb:[0x205245,.61,.2],red:[0xae4230,.45,.15],
 cream:[0xebe6d8,.5,.04],ink:[0x2c2c28,.8,0],ceramic:[0xd9cbb1,.34,.05]
};

// Round edges in physical units before normalizing to the kit's unit box. This
// keeps highlights the same width on a thin keyboard and the sides of a cabinet.
function roundedBox(w,h,d){
 const shortest=Math.min(w,h,d);
 if(shortest<.015)return new T.BoxGeometry();
 const radius=Math.min(.04,shortest*.18);
 const segments=shortest<.1?3:5;
 const box=new T.BoxGeometry(1,1,1,segments,segments,segments);
 const {position,normal,uv}=box.attributes;
 const bevel=v=>Math.sign(v)*Math.max(0,Math.abs(v)*2-1/segments);
 const n=new T.Vector3();
 for(let i=0;i<position.count;i++){
  const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
  n.set(bevel(x),bevel(y),bevel(z)).normalize();
  const bx=.5*Math.sign(x)+(n.x-Math.sign(x))*radius/w;
  const by=.5*Math.sign(y)+(n.y-Math.sign(y))*radius/h;
  const bz=.5*Math.sign(z)+(n.z-Math.sign(z))*radius/d;
  // Put the long axis of each face along the wood grain.
  const alongX=normal.getX(i)!==0,alongY=normal.getY(i)!==0;
  const a=alongX?bz*d:bx*w,b=alongY?bz*d:by*h;
  const turn=(alongX?d:w)<(alongY?d:h);
  uv.setXY(i,(turn?b:a)/2.8,turn?a:b);
  position.setXYZ(i,bx,by,bz);
  n.set(n.x*w,n.y*h,n.z*d).normalize();
  normal.setXYZ(i,n.x,n.y,n.z);
 }
 return box;
}

function grainMap(wood){
 const n=128,data=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=x/n*Math.PI*2,v=y/n*Math.PI*2;
  const ring=v*11+1.1*Math.sin(u+Math.sin(v))+.37*Math.sin(2*u+3*v);
  const grain=wood?13*Math.sin(ring)+8*Math.sin(3*ring)+6*Math.cos(2*u+v*43)
                  :4*Math.sin(42*v)+3*Math.sin(x*13+y*7);
  const i=(y*n+x)*4;
  data[i]=data[i+1]=data[i+2]=Math.round(223+grain);
  data[i+3]=255;
 }
 const texture=new T.DataTexture(data,n,n,T.RGBAFormat);
 texture.wrapS=texture.wrapT=T.RepeatWrapping;
 texture.generateMipmaps=true;
 texture.minFilter=T.LinearMipmapLinearFilter;
 texture.magFilter=T.LinearFilter;
 texture.anisotropy=4;
 texture.needsUpdate=true;
 return texture;
}

export function createKit(){
 const root=new T.Group(),materials={},geometries=new Map(),owned=[],parts=[],animations=[];let parent=root;
 for(const [name,[color,roughness,metalness]] of Object.entries(PALETTE))materials[name]=new T.MeshStandardMaterial({color,roughness,metalness});
 materials.glass=new T.MeshPhysicalMaterial({color:0xb8d4d7,roughness:.11,metalness:.03,transparent:true,opacity:.25,depthWrite:false});
 for(const [name,color] of [['green',0x5dee9d],['amber',0xffa52e],['redLight',0xff4a2e],['blueLight',0x80c3e0]]){
  materials[name]=new T.MeshStandardMaterial({color,roughness:.24,metalness:.12,emissive:color,emissiveIntensity:1.25});
  materials[name+'Off']=new T.MeshStandardMaterial({color:0x263437,roughness:.39,metalness:.16});
 }
 for(const wood of [true,false]){
  const texture=grainMap(wood);
  owned.push(texture);
  for(const name of wood?['walnut','oak']:['brass','gold','steel','copper']){
   Object.assign(materials[name],{map:texture,bumpMap:texture,bumpScale:wood?.011:.003});
  }
 }
 function geometry(key,make){if(!geometries.has(key))geometries.set(key,make());return geometries.get(key);}
 function mesh(geo,mat,x=0,y=0,z=0,sx=1,sy=1,sz=1,p=parent){const o=new T.Mesh(geo,typeof mat==='string'?materials[mat]:mat);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=mat!=='glass';o.receiveShadow=true;p.add(o);return o;}
 function group(x=0,y=0,z=0,p=parent){const g=new T.Group();g.position.set(x,y,z);p.add(g);return g;}
 function box(mat,x,y,z,w,h,d,p=parent){
  const g=geometry('box:'+w+','+h+','+d,()=>roundedBox(w,h,d));
  return mesh(g,mat,x,y,z,w,h,d,p);
 }
 function cyl(mat,x,y,z,r,h,p=parent){return mesh(geometry('cyl',()=>new T.CylinderGeometry(1,1,1,32)),mat,x,y,z,r,h,r,p);}
 function sphere(mat,x,y,z,r,p=parent){return mesh(geometry('sphere',()=>new T.SphereGeometry(1,20,14)),mat,x,y,z,r,r,r,p);}
 function ring(mat,x,y,z,r,t=.08,p=parent){return mesh(geometry('ring'+t,()=>new T.TorusGeometry(1,t,8,48)),mat,x,y,z,r,r,r,p);}
 function bar(mat,a,b,r=.025,p=parent){const start=new T.Vector3(...a),end=new T.Vector3(...b),mid=start.clone().lerp(end,.5),o=cyl(mat,...mid,r,start.distanceTo(end),p);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),end.sub(start).normalize());return o;}
 function connect(o,a,b){const start=new T.Vector3(...a),end=new T.Vector3(...b);o.position.copy(start).lerp(end,.5);o.scale.y=start.distanceTo(end);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),end.sub(start).normalize());}
 function wire(mat,points,r=.015,p=parent){const curve=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)));const g=new T.TubeGeometry(curve,Math.max(12,points.length*5),r,6,false);owned.push(g);return mesh(g,mat,0,0,0,1,1,1,p);}
 function screw(x,y,z,p=parent,front=false){const cap=cyl('steel',x,y,z,.027,.018,p);if(front)cap.rotation.x=Math.PI/2;const slot=box('iron',x,y+(front?0:.011),z+(front?.012:0),.032,.006,.006,p);return cap;}
 function screws(x,y,z,w,h,p=parent){for(const sx of [-1,1])for(const sy of [-1,1])screw(x+sx*(w/2-.06),y+sy*(h/2-.06),z,p,true);}
 function label(text,x,y,z,w=.8,color='#f0e8d6',p=parent){
  const h=Math.min(.3,w/Math.max(1.1,text.length*.53));
  let material=materials.ink,redraw=null;
  if(typeof document!=='undefined'){
   const c=document.createElement('canvas');
   c.width=Math.ceil(96*w/h);c.height=96;
   const ctx=c.getContext('2d');
   if(ctx){
    const tex=new T.CanvasTexture(c);
    tex.colorSpace=T.SRGBColorSpace;
    tex.anisotropy=4;
    redraw=value=>{
     ctx.clearRect(0,0,c.width,c.height);
     const size=Math.min(78,c.width/(.64*Math.max(1,value.length)));
     ctx.font='600 '+size+'px Menlo, monospace';
     ctx.fillStyle=color;
     ctx.textAlign='center';ctx.textBaseline='middle';
     ctx.fillText(value,c.width/2,49,c.width);
     tex.needsUpdate=true;
    };
    redraw(text);
    material=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,
     toneMapped:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1});
    owned.push(tex,material);
   }
  }
  const o=mesh(geometry('plane',()=>new T.PlaneGeometry(1,1)),material,x,y,z,w,h,1,p);
  o.castShadow=false;
  o.userData.printedText=text;o.userData.printColor=color;
  o.setText=value=>{
   value=String(value);
   if(o.userData.printedText!==value){o.userData.printedText=value;redraw?.(value);}
  };
  return o;
 }
 function lamp(x,y,z,color='amber',r=.04,p=parent){const bezel=cyl('steel',x,y,z,r*1.35,.035,p);bezel.rotation.x=Math.PI/2;const lens=sphere(color+'Off',x,y,z+.02,r,p);lens.userData.indicator=true;lens.userData.on=false;return {node:lens,set:on=>{lens.userData.on=!!on;lens.material=materials[on?color:color+'Off'];}};}
 function digit(x,y,z,size=.22,p=parent,color='green'){const g=group(x,y,z,p),segments=[];g.userData.registerDigit=true;const positions=[[0,1,0],[-.45,.5,1],[.45,.5,1],[0,0,0],[-.45,-.5,1],[.45,-.5,1],[0,-1,0]];for(const [xx,yy,vertical] of positions)segments.push(box(color+'Off',xx*size,yy*size,0,vertical?size*.14:size*.75,vertical?size*.72:size*.14,.025,g));const patterns=[119,36,93,109,46,107,123,37,127,111];return {node:g,set:n=>{g.userData.value=((n%10)+10)%10;let bits=patterns[g.userData.value];segments.forEach((o,i)=>o.material=materials[(bits&(1<<i))?color:color+'Off']);}};}
 function gear(x,y,z,r,teeth=24,p=parent){const key='gear'+teeth,g=geometry(key,()=>{const s=new T.Shape();for(let k=0;k<teeth*4;k++){const a=k*Math.PI*2/(teeth*4),rad=k%4===1||k%4===2?1:.88;s[k?'lineTo':'moveTo'](Math.cos(a)*rad,Math.sin(a)*rad);}s.closePath();const hole=new T.Path();hole.absarc(0,0,.19,0,Math.PI*2,true);s.holes.push(hole);return new T.ExtrudeGeometry(s,{depth:.12,bevelEnabled:true,bevelThickness:.008,bevelSize:.008,bevelSegments:1});});const o=mesh(g,'brass',x,y,z,r,r,r,p);cyl('iron',x,y,z,.065,.3,p).rotation.x=Math.PI/2;for(let j=0;j<6;j++){let a=j*Math.PI/3;const cut=box('iron',Math.sin(a)*r*.49,Math.cos(a)*r*.49,.055,r*.18,r*.28,.02,o);cut.rotation.z=-a;}return o;}
 function dial(x,y,z,r=.27,p=parent){const g=group(x,y,z,p);cyl('brass',0,0,0,r,.05,g).rotation.x=Math.PI/2;cyl('paper',0,0,.035,r*.86,.018,g).rotation.x=Math.PI/2;for(let i=0;i<10;i++){const a=i*Math.PI/5;box('ink',Math.sin(a)*r*.71,Math.cos(a)*r*.71,.052,.012,r*.1,.006,g).rotation.z=-a;}const needle=group(0,0,.07,g);box('iron',0,r*.32,0,.018,r*.66,.014,needle);sphere('copper',0,0,.08,.036,g);return {node:g,needle};}
 function part(id,name,description,explode,fn){const p=group();p.name=name;p.userData.partId=id;const old=parent;parent=p;fn(p);parent=old;parts.push({id,name,description,node:p,base:p.position.clone(),offset:new T.Vector3(...explode)});return p;}
 function animate(fn){animations.push(fn);}
 function action(node,value){node.userData.action=value;return node;}
 function update(option,step,time){for(const p of parts)p.node.position.copy(p.base);for(const fn of animations)fn(option,step,time);}
 function explode(amount){for(const p of parts)p.node.position.addScaledVector(p.offset,amount);}
 function dispose(){for(const g of geometries.values())g.dispose();for(const m of Object.values(materials))m.dispose();for(const resource of owned)resource.dispose?.();}
 return {root,materials,group,box,cyl,sphere,ring,bar,connect,wire,screw,screws,label,lamp,digit,gear,dial,part,animate,action,update,explode,parts,dispose};
}
export const smooth=(a,b,t)=>{const f=Math.max(0,Math.min(1,(t-a)/(b-a)));return f*f*(3-2*f);};
