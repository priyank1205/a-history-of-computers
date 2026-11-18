import * as T from './vendor/three.module.min.js';
import {buildExhibit} from './models/build.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function createModelViewer(canvas,callbacks={}){
 const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));renderer.setClearColor(0,0);renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(33,1,.05,120),ray=new T.Raycaster(),pointer=new T.Vector2();
 scene.add(new T.HemisphereLight(0xfff2de,0x40564b,.95));
 for(const [x,y,z,power,color] of [[-4,7,6,3.1,0xffe4c1],[5,4,-4,2.3,0xdcebf1],[-3,2,-5,.8,0xf5ddae]]){const light=new T.DirectionalLight(color,power);light.position.set(x,y,z);if(x===-4){light.castShadow=true;light.shadow.mapSize.set(2048,2048);Object.assign(light.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.5,far:25});light.shadow.normalBias=.018;light.shadow.bias=-.00012;light.shadow.radius=3;}scene.add(light);}
 const envScene=new T.Scene();envScene.background=new T.Color(0x59655a);
 for(const [x,y,z,w,h,color] of [[-5,6,3,5,5,0xfff0d9],[4,4,-3,3,5,0xd7e8ef],[0,7,-1,2,5,0xffffff]]){const light=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color,side:T.DoubleSide}));light.position.set(x,y,z);light.lookAt(0,0,0);envScene.add(light);}
 const pmrem=new T.PMREMGenerator(renderer),environment=pmrem.fromScene(envScene,.09);scene.environment=environment.texture;pmrem.dispose();envScene.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});
 const ground=new T.Mesh(new T.PlaneGeometry(100,100),new T.ShadowMaterial({opacity:.25}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
 const highlight=new T.Box3Helper(new T.Box3(),0xa98748);highlight.material.transparent=true;highlight.material.opacity=.65;highlight.visible=false;scene.add(highlight);
 let model=null,room=null,last=[0,0,0],raf=0,lastFrame=0,renderW=0,renderH=0,explodeTarget=0,exploded=0,auto=false,selected=null,hovered=null,focusId=null,disposed=false;
 const saved=new Map(),bounds=new T.Box3(),center=new T.Vector3(),size=new T.Vector3();
 const wanted={angle:.34,pitch:.34,zoom:1},current={...wanted,target:new T.Vector3()};
 const touches=new Map();let press=null,pinch=0;
 function resolvePart(object){for(let p=object;p;p=p.parent)if(p.userData.partId)return model.parts.find(part=>part.id===p.userData.partId);return null;}
 function hit(e){if(!model)return null;const rect=canvas.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);ray.setFromCamera(pointer,camera);return ray.intersectObjects(model.root.children,true).find(h=>h.object.visible&&h.object.material?.opacity!==0);}
 function describe(part){callbacks.onPart?.(part?{id:part.id,name:part.name,description:part.description}:null);}
 function select(id,focus=false){const wasFocused=!!focusId;selected=model?.parts.find(p=>p.id===id)||null;focusId=focus?selected?.id:null;if(focus&&selected)wanted.zoom=2.2;else if(!selected||wasFocused)wanted.zoom=1;describe(selected);schedule();}
 function render(now=0){raf=0;if(disposed||!model)return;const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  const dt=lastFrame?Math.min(now-lastFrame,50):16;lastFrame=now;const ease=reduced?1:1-Math.exp(-dt/105);if(auto&&!reduced&&!press)wanted.angle+=dt*.00011;
  current.angle+=(wanted.angle-current.angle)*ease;current.pitch+=(wanted.pitch-current.pitch)*ease;current.zoom+=(wanted.zoom-current.zoom)*ease;exploded+=(explodeTarget-exploded)*ease;
  model.update(...last);model.explode(exploded);model.root.updateMatrixWorld(true);bounds.setFromObject(model.root);bounds.getCenter(center);bounds.getSize(size);ground.position.y=bounds.min.y-.015;
  const focus=focusId&&model.parts.find(p=>p.id===focusId);if(focus)new T.Box3().setFromObject(focus.node).getCenter(center);current.target.lerp(center,ease);
  const a=w/h,angle=current.angle,pitch=current.pitch;const halfX=(Math.abs(Math.cos(angle))*size.x+Math.abs(Math.sin(angle))*size.z)/2,halfY=(Math.abs(Math.sin(angle)*Math.sin(pitch))*size.x+Math.abs(Math.cos(pitch))*size.y+Math.abs(Math.cos(angle)*Math.sin(pitch))*size.z)/2,depth=(Math.abs(Math.sin(angle)*Math.cos(pitch))*size.x+Math.abs(Math.sin(pitch))*size.y+Math.abs(Math.cos(angle)*Math.cos(pitch))*size.z)/2;
  const distance=(Math.max(halfY,halfX/a,.4)*1.16/Math.tan(camera.fov*Math.PI/360)+depth)/current.zoom;
  camera.aspect=a;camera.position.copy(current.target).add(new T.Vector3(Math.sin(angle)*Math.cos(pitch),Math.sin(pitch),Math.cos(angle)*Math.cos(pitch)).multiplyScalar(distance));camera.lookAt(current.target);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
  if(w!==renderW||h!==renderH){renderer.setSize(w,h,false);renderW=w;renderH=h;}
  const marked=selected||hovered;highlight.visible=!!marked;if(marked)highlight.box.setFromObject(marked.node).expandByScalar(.035);
  renderer.render(scene,camera);
  const moving=Math.abs(wanted.angle-current.angle)+Math.abs(wanted.pitch-current.pitch)+Math.abs(wanted.zoom-current.zoom)+Math.abs(explodeTarget-exploded)+current.target.distanceTo(center)>.001;
  if(moving||auto)schedule();else lastFrame=0;
 }
 function schedule(){if(!raf&&!disposed)raf=requestAnimationFrame(render);}
 function down(e){if(e.button!==undefined&&e.button!==0)return;touches.set(e.pointerId,[e.clientX,e.clientY]);canvas.setPointerCapture?.(e.pointerId);press={id:e.pointerId,x:e.clientX,y:e.clientY,angle:wanted.angle,pitch:wanted.pitch,moved:false};if(touches.size===2){const ps=[...touches.values()];pinch=Math.hypot(ps[1][0]-ps[0][0],ps[1][1]-ps[0][1]);}}
 function move(e){if(touches.has(e.pointerId))touches.set(e.pointerId,[e.clientX,e.clientY]);if(touches.size===2){const ps=[...touches.values()],distance=Math.hypot(ps[1][0]-ps[0][0],ps[1][1]-ps[0][1]);if(pinch)wanted.zoom=clamp(wanted.zoom*distance/pinch,.65,4);pinch=distance;if(press)press.moved=true;schedule();return;}if(press){const dx=e.clientX-press.x,dy=e.clientY-press.y;press.moved||=Math.hypot(dx,dy)>5;wanted.angle=press.angle-dx*.008;wanted.pitch=clamp(press.pitch+dy*.006,.05,1.5);focusId=null;schedule();return;}const h=hit(e),p=h&&resolvePart(h.object);if(p!==hovered){hovered=p;canvas.style.cursor=h?'pointer':'grab';schedule();}}
 function up(e){touches.delete(e.pointerId);pinch=0;if(press&&!press.moved&&model){const h=hit(e);if(h){const part=resolvePart(h.object);if(part)select(part.id);let n=h.object;while(n&&!n.userData.action)n=n.parent;if(n?.userData.action)callbacks.onAction?.(n.userData.action);}}press=null;schedule();}
 function leave(){if(!press){hovered=null;canvas.style.cursor='grab';schedule();}}
 function wheel(e){e.preventDefault();wanted.zoom=clamp(wanted.zoom*Math.exp(-e.deltaY*.0015),.65,4);schedule();}
 function double(e){const h=hit(e),p=h&&resolvePart(h.object);if(p)select(p.id,true);else reset();}
 function reset(){Object.assign(wanted,{angle:.34,pitch:room&&['slide-rule','binary','place-value','planar','chip4004','accelerator','param'].includes(room.id)?.75:.34,zoom:1});focusId=null;selected=null;describe(null);schedule();}
 canvas.style.touchAction='none';canvas.style.cursor='grab';const handlers={pointerdown:down,pointermove:move,pointerup:up,pointercancel:up,pointerleave:leave,wheel,dblclick:double};for(const [name,fn]of Object.entries(handlers))canvas.addEventListener(name,fn,name==='wheel'?{passive:false}:undefined);
 const observer=new ResizeObserver(schedule);observer.observe(canvas);
 return {
  show(next,option=0,step=0,time=step){if(next.id!==room?.id){if(room)saved.set(room.id,{...wanted,explode:explodeTarget,selected:selected?.id,focusId});if(model){scene.remove(model.root);model.dispose();}room=next;model=buildExhibit(next);scene.add(model.root);Object.assign(wanted,{angle:.34,pitch:['slide-rule','binary','place-value','planar','chip4004','accelerator','param'].includes(next.id)?.75:.34,zoom:1},saved.get(next.id)||{});Object.assign(current,wanted);explodeTarget=saved.get(next.id)?.explode||0;exploded=explodeTarget;selected=model.parts.find(p=>p.id===saved.get(next.id)?.selected)||null;focusId=saved.get(next.id)?.focusId||null;hovered=null;last=[option,step,time];model.update(...last);model.root.updateMatrixWorld(true);new T.Box3().setFromObject(model.root).getCenter(current.target);describe(selected);callbacks.onModel?.(model.parts.map(p=>({id:p.id,name:p.name,description:p.description})));}last=[option,step,Number.isFinite(time)?time:step];schedule();},
  orbit(){wanted.angle+=Math.PI/6;schedule();},reset,
  zoom(direction){wanted.zoom=clamp(wanted.zoom*(direction>0?1.25:.8),.65,4);schedule();},
  setExploded(value){explodeTarget=value?1:0;schedule();return !!value;},
  setAuto(value){auto=!!value&&!reduced;schedule();return auto;},
  select,focus(id){select(id,true);},getParts(){return model?.parts.map(p=>({id:p.id,name:p.name,description:p.description}))||[];},
  snapshot(){return {room:room?.id,option:last[0],step:last[1],time:last[2],exploded:explodeTarget,parts:model?.parts.map(p=>p.id)||[],camera:{...wanted}};},
  dispose(){disposed=true;cancelAnimationFrame(raf);observer.disconnect();for(const [name,fn]of Object.entries(handlers))canvas.removeEventListener(name,fn);model?.dispose();environment.dispose();ground.geometry.dispose();ground.material.dispose();highlight.geometry.dispose();highlight.material.dispose();renderer.dispose();}
 };
}
