import * as T from './vendor/three.module.min.js';
import {annotate} from './annotations.js';
import {movement,clamp,counterPosition,rows} from './model.js';
const PI=Math.PI,TAU=2*PI;
export function createScene(canvas,state,events){
 const r=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});r.setPixelRatio(Math.min(devicePixelRatio,1.8));r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.setClearColor(0,0);r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.06;
 const scene=new T.Scene(),camera=new T.OrthographicCamera(),ray=new T.Raycaster(),pointer=new T.Vector2(),target=new T.Vector3();
 let dirty=true,raf=0,disposed=false;const redraw=()=>{dirty=true;if(!raf&&!disposed)raf=requestAnimationFrame(frame)};
 const loader=new T.TextureLoader(),texture=(name,color=true)=>{let t=loader.load('assets/'+name+'.jpg',redraw);if(color)t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(8,r.capabilities.getMaxAnisotropy());return t};
 const woodMap=texture('walnut'),metalMap=texture('brass'),coinMap=texture('jeton'),tenMap=texture('ten'),relief=texture('relief',false);
 const mat=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.62,...extra});
 const wood=mat(0xffffff,{map:woodMap,roughness:.44}),darkWood=mat(0x9c826e,{map:woodMap,roughness:.5}), brass=mat(0xffe3ac,{map:metalMap,metalness:.74,roughness:.3}),edge=mat(0xdbac68,{metalness:.8,roughness:.25}),dark=mat(0x382c20,{metalness:.32}),iron=mat(0x6d6b60,{metalness:.6}),mark=mat(0xae8654),black=mat(0x211e18),accent=mat(0xd56c3b,{metalness:.28}),aged=mat(0x76522d,{metalness:.45});
 const sceneEnv=new T.Scene();sceneEnv.background=new T.Color(0x534e40);
 for(const [x,y,z,w,h,col] of [[-3,4,1,5,4,0xffefcf],[3,2,-3,3,4,0xd5dbe0],[1,4,4,1,4,0xffcc83]]){let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:col,side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);sceneEnv.add(m)}
 const pm=new T.PMREMGenerator(r);scene.environment=pm.fromScene(sceneEnv,.08).texture;pm.dispose();
 scene.add(new T.HemisphereLight(0xfff0d8,0x49463a,1.26));
 let sun=new T.DirectionalLight(0xffe7c5,2.85);sun.position.set(-4,9,5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:1,far:24});sun.shadow.normalBias=.014;sun.shadow.bias=-.00015;scene.add(sun);
 const rim=new T.DirectionalLight(0xdbe8f3,1.65);rim.position.set(4,4,-4);scene.add(rim);
 const ground=new T.Mesh(new T.PlaneGeometry(100,100),new T.ShadowMaterial({opacity:.32}));ground.rotation.x=-PI/2;ground.position.y=-.05;ground.receiveShadow=true;scene.add(ground);
 function group(parent){const obj=new T.Group();parent.add(obj);return obj}
 function mesh(parent,g,m,x=0,y=0,z=0){const obj=new T.Mesh(g,m);obj.position.set(x,y,z);obj.castShadow=obj.receiveShadow=true;parent.add(obj);return obj}
 function box(p,w,h,d,m,x,y,z){return mesh(p,new T.BoxGeometry(w,h,d),m,x,y,z)}
 function cyl(p,rad,h,m,x,y,z,n=48){return mesh(p,new T.CylinderGeometry(rad,rad,h,n),m,x,y,z)}
 function plate(p,w,d,h,bevel,m,y){const s=new T.Shape(),a=w/2-bevel,b=d/2-bevel;s.moveTo(-a,-b);s.lineTo(a,-b);s.lineTo(a,b);s.lineTo(-a,b);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:bevel,bevelThickness:bevel});g.rotateX(-PI/2);let uv=g.attributes.uv,pos=g.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,pos.getX(i)/w+.5,Math.abs(g.attributes.normal.getY(i))>.5?pos.getZ(i)/d+.5:pos.getY(i)/d+.2);return mesh(p,g,m,0,y,0)}
 function ink(p,str,x,y,z,width,color='#d4af70',font='Georgia'){const c=document.createElement('canvas');c.width=768;c.height=96;const ctx=c.getContext('2d');ctx.font='54px '+font;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(str,384,49);const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;const o=mesh(p,new T.PlaneGeometry(width,width/8),new T.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),x,y,z);o.rotation.x=-PI/2;o.castShadow=false;return o}
 function outline(p,w,d,y,thick,m){for(let side of [-1,1]){box(p,w,.008,thick,m,0,y,side*d/2);box(p,thick,.008,d,m,side*w/2,y,0)}}
 function screw(p,x,y,z){cyl(p,.045,.018,aged,x,y,z,16);const slot=box(p,.054,.008,.009,black,x,y+.011,z);slot.rotation.y=.7+x}
 const board=group(scene),machine=group(scene);
 // Raised mouldings around a figured walnut writing surface.
 plate(board,6.65,4.5,.12,.07,darkWood,.04);plate(board,6.53,4.40,.16,.06,wood,.18);plate(board,6.64,4.51,.07,.045,darkWood,.34);plate(board,6.51,4.38,.045,.048,wood,.42);
 const top=.532;
 outline(board,6.37,4.24,.510,.018,aged);
 const cloth=texture('reckoning-cloth');
 const pad=mesh(board,new T.PlaneGeometry(6.05,3.82),mat(0xffffff,{map:cloth,roughness:.96}),0,top,0);
 pad.rotation.x=-PI/2;
 for(let x of [-3.10,3.10])for(let z of [-1.999,1.999])screw(board,x,.511,z);
 // Small brass corner bindings sit on the wood, outside the textile.
 for(const x of [-1,1])for(const z of [-1,1]){
   box(board,.44,.018,.055,aged,x*2.98,.512,z*2.08);
   box(board,.055,.018,.32,aged,x*3.17,.513,z*1.94);
 }
 const sideMat=mat(0xbb833e,{map:metalMap,roughness:.45,metalness:.4}),coinFace=mat(0xffffff,{map:coinMap,bumpMap:relief,bumpScale:.024,metalness:.36,roughness:.41}),tenFace=coinFace.clone();tenFace.map=tenMap;
 const coins=[],cg=new T.CylinderGeometry(.254,.25,.070,64);
 for(let i=0;i<13;i++){const c=mesh(board,cg,[sideMat,i===12?tenFace:coinFace,sideMat]);c.rotation.y=i*1.49;c.userData.coin=i;coins.push(c)}
 let dragPosition=null,joining=state.group>=1?1:0,exchange=state.group===2?1:0,markerTravel=state.markerRow==="one"?1:0,lid=state.cut?1:0,last=0;
 function coinXYZ(i){
  const [startX,startZ]=counterPosition(i,state.quantity,joining);
  const delay=(i%5)*.032,travel=clamp((exchange-delay)/(1-delay),0,1);
  let x=startX,z=startZ,y=top+.044;
  if(i<10){
    x=T.MathUtils.lerp(startX,.12,travel); z=T.MathUtils.lerp(startZ,rows.ten,travel);
    y+=Math.sin(travel*PI)*(.21+.025*(i%3));
  }else{
    x=T.MathUtils.lerp(x,.85+(i-10)*.55,exchange);z=T.MathUtils.lerp(z,rows.one,exchange);
  }
  if(dragPosition&&state.group===0&&(i<6)===dragPosition.left){x+=dragPosition.x;z+=dragPosition.z;y+=.075}
  return [x,y,z];
 }
 // Six decimal selectors and windows. The internal view enlarges the active three places.
 const shell=group(machine),inside=group(machine);plate(machine,6.7,3.08,.16,.07,darkWood,.06);plate(machine,6.55,2.95,.08,.045,brass,.22);
 for(let z of [-1.39,1.39])box(shell,6.46,.48,.12,brass,0,.50,z);
 for(let x of [-3.18,3.18])box(shell,.12,.48,2.7,brass,x,.50,0);
 plate(shell,6.60,3.01,.055,.035,brass,.76);outline(shell,6.35,2.77,.852,.015,aged);
 const dials=[],digitLabels=[],wheels=[],levers=[];const xs=Array.from({length:6},(_,i)=>(i-2.5)*1.01);
 function ring(p,rad,tube,m,x,y,z){const o=mesh(p,new T.TorusGeometry(rad,tube,8,64),m,x,y,z);o.rotation.x=PI/2;return o}
 function digit(p,x,z){const c=document.createElement('canvas');c.width=128;c.height=96;const ctx=c.getContext('2d');const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;let o=mesh(p,new T.PlaneGeometry(.42,.31),new T.MeshBasicMaterial({map:tx}),x,.885,z);o.rotation.x=-PI/2;let prev;return v=>{if(prev===v)return;prev=v;ctx.fillStyle='#26271f';ctx.fillRect(0,0,128,96);ctx.font='72px Georgia';ctx.fillStyle='#f5e7c4';ctx.textAlign='center';ctx.fillText(String(v),64,73);tx.needsUpdate=true}}
 for(const [i,x] of xs.entries()){let z=.38;cyl(shell,.477,.027,aged,x,.858,z);cyl(shell,.443,.025,dark,x,.88,z);ring(shell,.45,.015,edge,x,.905,z);const d=group(shell);d.position.set(x,.90,z);dials.push(d);
 for(let k=0;k<10;k++){let a=TAU*k/10;let arm=box(d,.043,.026,.30,edge,Math.sin(a)*.21,.012,Math.cos(a)*.21);arm.rotation.y=a;
 const num=ink(shell,String(k),x+Math.sin(a)*.393,.919,z+Math.cos(a)*.393,1.18,'#f7deb0');num.rotation.z=0}
 ring(d,.31,.018,edge,0,.025,0);cyl(d,.108,.058,brass,0,.027,0);cyl(d,.045,.064,edge,0,.036,0);
 box(shell,.08,.08,.17,iron,x+.26,.94,z+.25);box(shell,.54,.04,.40,aged,x,.849,-.76);digitLabels.push(digit(shell,x,-.76));
 const g=group(inside);g.position.set(x,.84,0);wheels.push(g);
 for(const dz of [-.34,.34]){let disk=cyl(g,.5,.06,brass,0,0,dz);disk.rotation.x=PI/2;for(let k=0;k<10;k++){let a=k*TAU/10;const tooth=box(g,.11,.12,.08,edge,Math.sin(a)*.49,Math.cos(a)*.49,dz);tooth.rotation.z=-a}}
 for(let k=0;k<10;k++){let a=k*TAU/10;let pin=cyl(g,.032,.76,edge,Math.sin(a)*.41,Math.cos(a)*.41,0,12);pin.rotation.x=PI/2}
 let shaft=cyl(inside,.085,1.35,iron,x,.84,0);shaft.rotation.x=PI/2;
 for(let dz of [-.63,.63])box(inside,.14,.54,.1,aged,x,.52,dz);
 if(i<5){let arm=group(inside);arm.position.set(x,.84,.50);box(arm,.84,.11,.15,i>=3?accent:aged,.36,.02,0);box(arm,.18,.28,.19,i>=3?accent:aged,.68,-.07,0);box(arm,.12,.20,.11,iron,.17,-.10,0);const pivot=cyl(arm,.091,.19,edge,0,0,0);pivot.rotation.x=PI/2;levers.push(arm)}
 }
 for(let x of [-3.06,3.06])for(let z of [-1.25,1.25])screw(shell,x,.86,z);
 ink(shell,'P A S C A L',0,.852,1.20,2.50,'#614628');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let press=null,rect,renderWidth=0,renderHeight=0,pinchDistance=0;const touches=new Map();const visualCameras=Object.fromEntries(Object.entries(state.cameras).map(([key,value])=>[key,{...value}]));
 function ckey(){return state.place==='table'?'table':state.cut?'inside':'machine'}
 // Measure the resting assemblies once so moving a counter or lifting the lid
 // doesn't make the camera chase it. The base stays visible in both machine views.
 const base=new T.Box3(),viewBounds=new T.Box3(),projected=new T.Box3();
 for(const obj of machine.children)if(obj!==shell&&obj!==inside)base.expandByObject(obj);
 const frames={
  table:[new T.Box3().setFromObject(board)],
  machine:[base,new T.Box3().setFromObject(shell)],
  inside:[base,new T.Box3().setFromObject(inside)]
 };
 function layout(){
  rect=canvas.getBoundingClientRect();
  if(!rect.width||!rect.height)return;
  const aspect=rect.width/rect.height;
  if(renderWidth!==rect.width||renderHeight!==rect.height){
   r.setSize(rect.width,rect.height,false);renderWidth=rect.width;renderHeight=rect.height;
  }
  const key=ckey(),cfg=visualCameras[key],insideView=key==='inside';
  const yaw=(insideView?.27:-.38)+cfg.angle,pitch=clamp((insideView?.57:.78)+cfg.pitch,.26,1.34),dist=14;
  target.set(insideView?1.48:0,insideView?.79:.24,0);
  camera.position.set(target.x+dist*Math.sin(yaw)*Math.cos(pitch),target.y+dist*Math.sin(pitch),dist*Math.cos(yaw)*Math.cos(pitch));
  camera.lookAt(target);
  camera.updateMatrixWorld();
  // Project into camera space at the current angle, then fit both axes with
  // breathing room. Zoom still closes in on the active wheels in the cutaway.
  viewBounds.makeEmpty();
  for(const box of frames[key])viewBounds.union(projected.copy(box).applyMatrix4(camera.matrixWorldInverse));
  const {min,max}=viewBounds;
  const halfHeight=Math.max((max.y-min.y)/.86,(max.x-min.x)/(.9*aspect))/2;
  const cx=(min.x+max.x)/2,cy=(min.y+max.y)/2;
  camera.left=(cx-halfHeight*aspect)/cfg.zoom;
  camera.right=(cx+halfHeight*aspect)/cfg.zoom;
  camera.top=(cy+halfHeight)/cfg.zoom;
  camera.bottom=(cy-halfHeight)/cfg.zoom;
  camera.near=.1;camera.far=100;
  camera.updateProjectionMatrix();
 }
 function refresh(){layout();redraw()}
 function frame(now){raf=0;const dt=Math.min(.06,(now-last)/1000||.016);last=now;let cameraMoving=false;const visual=visualCameras[ckey()],desired=state.cameras[ckey()];for(const key of ['angle','pitch','zoom']){visual[key]=reduced.matches?desired[key]:T.MathUtils.damp(visual[key],desired[key],12,dt);if(Math.abs(visual[key]-desired[key])<.0005)visual[key]=desired[key];else cameraMoving=true;}layout();let a=state.group>=1?1:0,b=state.group===2?1:0;const advance=(x,to)=>reduced.matches?to:T.MathUtils.damp(x,to,9,dt);joining=advance(joining,a);exchange=advance(exchange,b);
 if(Math.abs(joining-a)<.002)joining=a;if(Math.abs(exchange-b)<.002)exchange=b;
 const rowTarget=state.markerRow==='one'?1:0;
 markerTravel=advance(markerTravel,rowTarget);
 if(Math.abs(markerTravel-rowTarget)<.002)markerTravel=rowTarget;
 const open=state.cut?1:0;lid=advance(lid,open);if(Math.abs(lid-open)<.002)lid=open;
 board.visible=state.place==='table';machine.visible=!board.visible;shell.visible=lid<.998;inside.visible=lid>.005;
 // A lid halfway off the stage should not leave a detached rectangle on the floor.
 if(shell.userData.lifted!==(lid>0)){
   shell.userData.lifted=lid>0;
   shell.traverse(m=>{
     if(!m.isMesh)return;
     m.userData.restShadow??=m.castShadow;
     m.castShadow=!lid&&m.userData.restShadow;
   });
 }
 shell.position.y=lid*2.8;shell.position.z=-lid*2.5;shell.rotation.x=-lid*.33;
 for(let i=0;i<12;i++){coins[i].visible=i<state.quantity&&(i>=10||exchange<.96);coins[i].position.set(...coinXYZ(i));coins[i].scale.setScalar(i<10?Math.max(.05,1-exchange*.85):1)}
 let ten=coins[12];ten.visible=exchange>.42;
 ten.material[1]=coinFace;
 ten.position.set(.12,top+.052,rows.ten+(rows.one-rows.ten)*markerTravel);ten.scale.setScalar(clamp((exchange-.42)/.53,0,1));
 if(dragPosition&&state.group===2){ten.position.x+=dragPosition.x;ten.position.z+=dragPosition.z;ten.position.y+=.09}
 const m=movement(state.t,state.chain);const phases=[0,0,0,m.hundreds,m.tens,m.input];for(let i=0;i<6;i++){dials[i].rotation.y=-phases[i]*TAU/10;wheels[i].rotation.z=-phases[i]*TAU/10;digitLabels[i](m.digits[i])}
 for(let i=0;i<5;i++)levers[i].rotation.z=i===4?.18+.62*m.lever:i===3?.18+.62*m.secondLever:.18;
 r.render(scene,camera);
 const tags=[];
 function pin(key,label,x,y,z,side){let v=new T.Vector3(x,y,z).project(camera);tags.push({key,label,x:(v.x+1)*rect.width/2,y:(1-v.y)*rect.height/2,side})}
 if(!dragPosition&&board.visible){
  if(state.group===0){pin('six','6 ones',-1.16,top+.10,rows.one-.35,'above');pin('other',(state.quantity-6)+' ones',1.23,top+.10,rows.one+.4,'below')}
  else if(state.group===1){pin('bundle',state.quantity+' ones',.23,top+.11,rows.one-.30,'above')}
  else if(exchange>.85){pin('marker',state.markerRow==='one'?'1 one':'1 ten',ten.position.x,top+.12,ten.position.z,'above')}
 }else if(!board.visible&&state.cut&&lid>.86){
  const next=state.chain&&state.t>.76,idx=next?3:4,lever=levers[idx];
  let v=lever.localToWorld(new T.Vector3(.60,.06,0));pin('lever','Carry lever',v.x,v.y,v.z,'above');
  pin('wheel',next?'Hundreds wheel':'Tens wheel',xs[idx],.65,.43,'below');
 }else if(!board.visible&&!state.cut&&lid<.1){pin('input','Units dial',xs[5],.94,.49,'above')}
 annotate(tags,canvas);dirty=false;if((board.visible&&(joining!==a||exchange!==b))||lid!==open||markerTravel!==rowTarget||cameraMoving)redraw()}
 const ro=new ResizeObserver(refresh);ro.observe(canvas);
 function locate(e){rect=canvas.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);ray.setFromCamera(pointer,camera)}
 function floor(e){locate(e);const p=new T.Vector3();ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-top),p);return p}
 canvas.onpointerdown=e=>{if(e.button!==0)return;touches.set(e.pointerId,[e.clientX,e.clientY]);if(touches.size>=2){const [a,b]=touches.values();pinchDistance=Math.hypot(a[0]-b[0],a[1]-b[1]);press=dragPosition=null;canvas.setPointerCapture(e.pointerId);redraw();return;}locate(e);const hits=ray.intersectObjects(board.visible?coins.filter(c=>c.visible):[state.cut?inside:shell],true);const coin=board.visible?hits[0]?.object.userData.coin:undefined;
 press={x:e.clientX,y:e.clientY,coord:floor(e),coin,orbit:state.cameras[ckey()].angle,pitch:state.cameras[ckey()].pitch,artifact:!!hits.length};canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(touches.has(e.pointerId))touches.set(e.pointerId,[e.clientX,e.clientY]);if(touches.size===2){const p=[...touches.values()],distance=Math.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1]);if(pinchDistance)state.cameras[ckey()].zoom=clamp(state.cameras[ckey()].zoom*distance/pinchDistance,.7,2.5);pinchDistance=distance;refresh();return;}if(!press){locate(e);const hit=ray.intersectObjects(board.visible?coins.filter(c=>c.visible):[state.cut?inside:shell],true);canvas.style.cursor=hit.length?'pointer':'grab';return;}const dx=e.clientX-press.x,dy=e.clientY-press.y;if(board.visible&&press.coin!=null&&state.group===0){const p=floor(e);dragPosition={x:p.x-press.coord.x,z:p.z-press.coord.z,left:press.coin<6}}
 else if(board.visible&&press.coin===12&&state.group===2){const p=floor(e);dragPosition={x:p.x-press.coord.x,z:p.z-press.coord.z}}
 else if(!board.visible&&press.artifact&&!state.cut&&Math.abs(dx)>5){events.turn(clamp((dx+Math.abs(dy)*.2)/110+(press.t0??=state.t),0,1))}
 else{const cfg=state.cameras[ckey()];cfg.angle=press.orbit+dx*.007;cfg.pitch=clamp(press.pitch+dy*.004,-.38,.4);layout()}redraw()};
 canvas.onpointerup=e=>{if(!touches.delete(e.pointerId))return;pinchDistance=0;if(!press){events.save();return;}const p=press,dist=Math.hypot(e.clientX-p.x,e.clientY-p.y);let merged=false;
 if(dragPosition&&state.group===0){const groupX=dragPosition.left?-1.35:1.35;merged=Math.abs(groupX+dragPosition.x+(groupX))<1.5&&Math.abs(dragPosition.z)<1.4}
 const dropRow=dragPosition&&p.coin===12&&state.group===2?((state.markerRow==='one'?rows.one:rows.ten)+dragPosition.z<(rows.one+rows.ten)/2?'ten':'one'):null;
 dragPosition=null;press=null;if(dropRow)events.moveMarker(dropRow);else if(merged)events.gather();else if(dist<7&&p.coin!=null&&state.group===1)events.exchange();else if(!board.visible&&dist<7&&p.artifact){if(state.cut)events.inspect();else events.play()}events.save();redraw()};
 canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(!touches.delete(e.pointerId))return;pinchDistance=0;press=dragPosition=null;events.save();redraw()};
 canvas.addEventListener('wheel',e=>{e.preventDefault();const cfg=state.cameras[ckey()];cfg.zoom=clamp(cfg.zoom*Math.exp(-e.deltaY*.0015),.7,2.5);refresh();events.save()},{passive:false});
 refresh();return {update:refresh,camera(kind){const cfg=state.cameras[ckey()];if(kind==='orbit')cfg.angle+=PI/8;else if(kind==='zoom')cfg.zoom=clamp(cfg.zoom*1.25,.7,2.5);else if(kind==='zoomout')cfg.zoom=clamp(cfg.zoom*.8,.7,2.5);else Object.assign(cfg,{angle:0,pitch:0,zoom:1});refresh();events.save()}};
}
