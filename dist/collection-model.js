import * as T from './vendor/three.module.min.js';
import {buildExhibit} from './models/build.js';
import {lightStudio,createFloor,cameraDistance} from './models/studio.js';

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const views={
 'slide-rule':[.08,1.04],'place-value':[.12,1.06],'human-computers':[.2,.77],
 binary:[.2,.89],tape:[.25,.72],planar:[.26,.89],chip4004:[.24,.81],
 accelerator:[.32,.79],param:[.3,.65],arpanet:[.18,.69],internet:[.18,.69],
 core:[.18,.14],antikythera:[.25,.19],web:[.27,.25],alto:[.23,.24],
 altair:[.33,.26],mobile:[.2,.15],exascale:[.45,.42]
};
function homeCamera(id,initial){
 const [angle,pitch]=initial||views[id]||[.34,.34];
 return {angle,pitch,zoom:1};
}

// Keep the selected part legible through discreet corner marks instead of a solid cage.
function brackets(){
 const points=[];
 for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1]){
  points.push(x,y,z,x*.74,y,z,x,y,z,x,y*.74,z,x,y,z,x,y,z*.74);
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));
 const lines=new T.LineSegments(geometry,new T.LineBasicMaterial({
  color:0xab622a,transparent:true,opacity:.9,toneMapped:false
 }));
 lines.visible=false;
 return lines;
}

export function createModelViewer(canvas,callbacks={}){
 const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));
 renderer.setClearColor(0,0);
 renderer.toneMapping=T.ACESFilmicToneMapping;
 renderer.toneMappingExposure=.98;
 Object.assign(renderer.shadowMap,{enabled:true,type:T.PCFSoftShadowMap,autoUpdate:false});
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(33,1,.05,120);
 const ray=new T.Raycaster(),pointer=new T.Vector2();
 const disposeStudio=lightStudio(scene,new T.PMREMGenerator(renderer),renderer.getPixelRatio?.()||1),floor=createFloor(scene);
 const highlight=brackets();
 scene.add(highlight);

 let model=null,room=null,last=[0,0,0],raf=0,lastFrame=0,renderW=0,renderH=0;
 let explodeTarget=0,exploded=0,auto=false,selected=null,hovered=null,focusId=null;
 let disposed=false,poseDirty=true;
 const saved=new Map(),bounds=new T.Box3(),center=new T.Vector3(),boxes=[];
 const direction=new T.Vector3(),right=new T.Vector3(),cameraUp=new T.Vector3(),partBox=new T.Box3();
 const wanted=homeCamera(),current={...wanted,target:new T.Vector3()};
 const touches=new Map();
 let press=null,pinch=0;

 function resolvePart(object){
  for(let p=object;p;p=p.parent)if(p.userData.partId)return model.parts.find(part=>part.id===p.userData.partId);
  return null;
 }
 function hit(e){
  if(!model)return null;
  const rect=canvas.getBoundingClientRect();
  pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);
  ray.setFromCamera(pointer,camera);
  return ray.intersectObjects(model.root.children,true).find(({object})=>{
   for(let p=object;p;p=p.parent)if(!p.visible)return false;
   return object.material?.opacity!==0;
  });
 }
 function describe(part){
  callbacks.onPart?.(part?{id:part.id,name:part.name,description:part.description}:null);
 }
 function select(id,focus=false){
  const wasFocused=!!focusId;
  selected=model?.parts.find(p=>p.id===id)||null;
  focusId=focus?selected?.id:null;
  if(focus&&selected)wanted.zoom=2.2;
  else if(!selected||wasFocused)wanted.zoom=1;
  describe(selected);
  schedule();
 }
 function updatePose(){
  model.update(...last);
  model.explode(exploded);
  model.root.updateMatrixWorld(true);
  bounds.makeEmpty();
  let i=0;
  model.root.traverse(o=>{
   if(!o.isMesh)return;
   if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
   const b=boxes[i++]??=new T.Box3();
   b.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
   bounds.union(b);
  });
  boxes.length=i;
  floor.update(bounds,boxes,room?.build ? room.id : '');
  renderer.shadowMap.needsUpdate=true;
  poseDirty=false;
 }
 function schedule(){
  if(!raf&&!disposed)raf=requestAnimationFrame(render);
 }
 function render(now=0){
  raf=0;
  if(disposed||!model)return;
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  const dt=lastFrame?Math.min(now-lastFrame,50):16;
  lastFrame=now;
  const ease=reduced?1:1-Math.exp(-dt/105);
  if(auto&&!press)wanted.angle+=dt*.00011;
  current.angle+=(wanted.angle-current.angle)*ease;
  current.pitch+=(wanted.pitch-current.pitch)*ease;
  current.zoom+=(wanted.zoom-current.zoom)*ease;
  if(exploded!==explodeTarget){
   exploded+=(explodeTarget-exploded)*ease;
   if(Math.abs(exploded-explodeTarget)<.001)exploded=explodeTarget;
   poseDirty=true;
  }
  if(poseDirty)updatePose();

  bounds.getCenter(center);
  const {angle,pitch}=current;
  direction.set(Math.sin(angle)*Math.cos(pitch),Math.sin(pitch),Math.cos(angle)*Math.cos(pitch));
  right.set(Math.cos(angle),0,-Math.sin(angle));
  cameraUp.crossVectors(direction,right);
  const tanY=Math.tan(camera.fov*Math.PI/360);
  camera.aspect=w/h;
  const distance=cameraDistance(boxes,center,direction,right,cameraUp,tanY*camera.aspect,tanY)/current.zoom;
  const marked=selected||hovered;
  highlight.visible=!!marked;
  if(marked){
   partBox.setFromObject(marked.node).expandByScalar(.035);
   partBox.getCenter(highlight.position);
   partBox.getSize(highlight.scale).multiplyScalar(.5);
   if(focusId)center.copy(highlight.position);
  }
  current.target.lerp(center,ease);
  camera.position.copy(current.target).addScaledVector(direction,distance);
  camera.lookAt(current.target);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld(true);
  if(w!==renderW||h!==renderH){
   renderer.setSize(w,h,false);renderW=w;renderH=h;
  }
  renderer.render(scene,camera);
  const moving=Math.abs(wanted.angle-current.angle)+Math.abs(wanted.pitch-current.pitch)+
   Math.abs(wanted.zoom-current.zoom)+Math.abs(explodeTarget-exploded)+current.target.distanceTo(center)>.001;
  if(moving||auto)schedule();else lastFrame=0;
 }

 function startDrag(x,y,moved=false){
  press={x,y,angle:wanted.angle,pitch:wanted.pitch,moved};
 }
 function down(e){
  if(e.button!==undefined&&e.button!==0)return;
  touches.set(e.pointerId,[e.clientX,e.clientY]);
  canvas.setPointerCapture?.(e.pointerId);
  hovered=null;
  startDrag(e.clientX,e.clientY,touches.size>1);
  if(touches.size===2){
   const [a,b]=touches.values();
   pinch=Math.hypot(b[0]-a[0],b[1]-a[1]);
  }
  canvas.style.cursor='grabbing';
  schedule();
 }
 function move(e){
  if(touches.has(e.pointerId))touches.set(e.pointerId,[e.clientX,e.clientY]);
  if(touches.size===2){
   const [a,b]=touches.values(),distance=Math.hypot(b[0]-a[0],b[1]-a[1]);
   if(pinch)wanted.zoom=clamp(wanted.zoom*distance/pinch,.65,4);
   pinch=distance;
   schedule();
   return;
  }
  if(press){
   const dx=e.clientX-press.x,dy=e.clientY-press.y;
   press.moved||=Math.hypot(dx,dy)>5;
   if(!press.moved)return;
   wanted.angle=press.angle-dx*.008;
   wanted.pitch=clamp(press.pitch+dy*.006,.05,1.5);
   schedule();
   return;
  }
  const h=hit(e),p=h&&resolvePart(h.object);
  if(p!==hovered){hovered=p;canvas.style.cursor=h?'pointer':'grab';schedule();}
 }
 function up(e){
  if(!touches.delete(e.pointerId))return;
  pinch=0;
  if(touches.size){
   if(touches.size===1)startDrag(...touches.values().next().value,true);
   return;
  }
  if(e.type==='pointerup'&&press&&!press.moved&&model){
   const h=hit(e);
   if(h){
    const part=resolvePart(h.object);
    if(part)select(part.id);
    let n=h.object;
    while(n&&!n.userData.action)n=n.parent;
    if(n?.userData.action)callbacks.onAction?.(n.userData.action);
   }else if(selected)select(null);
  }
  press=null;
  canvas.style.cursor='grab';
  schedule();
 }
 function leave(){if(!press){hovered=null;canvas.style.cursor='grab';schedule();}}
 function wheel(e){
  e.preventDefault();
  const pixels=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?canvas.clientHeight:1);
  wanted.zoom=clamp(wanted.zoom*Math.exp(-pixels*.0015),.65,4);
  schedule();
 }
 function double(e){
  const h=hit(e),p=h&&resolvePart(h.object);
  if(p)select(p.id,true);else reset();
 }
 function reset(){
  Object.assign(wanted,homeCamera(room?.id,room?.view));
  selected=hovered=focusId=null;
  describe(null);
  schedule();
 }
 canvas.style.touchAction='none';
 canvas.style.cursor='grab';
 const handlers={pointerdown:down,pointermove:move,pointerup:up,pointercancel:up,
  lostpointercapture:up,pointerleave:leave,wheel,dblclick:double,
  webglcontextrestored(){poseDirty=true;schedule();}
 };
 for(const [name,fn]of Object.entries(handlers))canvas.addEventListener(name,fn,name==='wheel'?{passive:false}:undefined);
 const observer=new ResizeObserver(schedule);
 observer.observe(canvas);
 return {
  show(next,option=0,step=0,time=step){
   time=Number.isFinite(time)?time:step;
   if(next.id!==room?.id||next.variant!==room?.variant){
    if(room)saved.set(room.id,{camera:{...wanted},explode:explodeTarget,selected:selected?.id,focusId});
    if(model){scene.remove(model.root);model.dispose();}
    room=next;
    model=next.build ? next.build() : buildExhibit(next);
    scene.add(model.root);
    const previous=saved.get(next.id);
    Object.assign(wanted,previous?.camera||homeCamera(next.id,next.view));
    Object.assign(current,wanted);
    exploded=explodeTarget=previous?.explode||0;
    selected=model.parts.find(p=>p.id===previous?.selected)||null;
    focusId=previous?.focusId||null;
    hovered=press=null;
    touches.clear();
    last=[option,step,time];
    updatePose();
    (focusId&&selected?partBox.setFromObject(selected.node):bounds).getCenter(current.target);
    callbacks.onModel?.(model.parts.map(p=>({id:p.id,name:p.name,description:p.description})));
    describe(selected);
   }else if(option!==last[0]||step!==last[1]||time!==last[2]){
    last=[option,step,time];poseDirty=true;
   }
   schedule();
  },
  orbit(){wanted.angle+=Math.PI/6;schedule();},reset,
  zoom(direction){wanted.zoom=clamp(wanted.zoom*(direction>0?1.25:.8),.65,4);schedule();},
  setExploded(value){explodeTarget=value?1:0;schedule();return !!value;},
  setAuto(value){auto=!!value&&!reduced;schedule();return auto;},
  select,focus(id){select(id,true);},getParts(){return model?.parts.map(p=>({id:p.id,name:p.name,description:p.description}))||[];},
  snapshot(){return {room:room?.id,option:last[0],step:last[1],time:last[2],exploded:explodeTarget,parts:model?.parts.map(p=>p.id)||[],camera:{...wanted}};},
  dispose(){
   disposed=true;cancelAnimationFrame(raf);observer.disconnect();
   for(const [name,fn]of Object.entries(handlers))canvas.removeEventListener(name,fn);
   model?.dispose();disposeStudio();floor.dispose();
   highlight.geometry.dispose();highlight.material.dispose();renderer.dispose();
  }
 };
}
