import * as T from '../vendor/three.module.min.js';

// A broad key, a cooler rim and softbox reflections keep brass, paint and glass distinct.
export function lightStudio(scene,pmrem,pixelRatio){
 const sky=new T.HemisphereLight(0xfff7eb,0x827568,1.04);
 const key=new T.DirectionalLight(0xffecd3,2.85);
 const rim=new T.DirectionalLight(0xe0edff,2.35);
 const fill=new T.DirectionalLight(0xffedde,.62);
 key.position.set(-4,8,5);
 rim.position.set(4,4,-5);
 fill.position.set(5,1,3);
 key.castShadow=true;
 const resolution=pixelRatio>1.25?2048:1024;
 key.shadow.mapSize.set(resolution,resolution);
 Object.assign(key.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:2,far:19});
 key.shadow.camera.updateProjectionMatrix();
 key.shadow.normalBias=.009;
 key.shadow.bias=-.000095;
 scene.add(sky,key,rim,fill);

 const studio=new T.Scene();
 studio.background=new T.Color(0x786e63);
 for(const [x,y,z,w,h,color,intensity] of [
  [-5,6,3,6,5,0xfff0d9,3.8],[5,4,-4,4,5,0xd6e6ff,3],
  [0,7,-1,2,7,0xfff9ef,2.6],[6,1,4,1.5,5,0xfff5eb,1.5],
  [0,1,-5,7,2,0x29282a,1]
 ]){
  const panel=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({
   color:new T.Color(color).multiplyScalar(intensity),side:T.DoubleSide
  }));
  panel.position.set(x,y,z);panel.lookAt(0,0,0);studio.add(panel);
 }
 const environment=pmrem.fromScene(studio,.055);
 scene.environment=environment.texture;
 scene.environmentIntensity=.72;
 pmrem.dispose();
 studio.children.forEach(o=>{o.geometry.dispose();o.material.dispose();});
 return ()=>{environment.dispose();key.shadow.dispose();};
}

// The soft shadow follows the feet and base of each object, including in exploded view.
// Build it from near-floor mesh footprints only when the object moves. Orbiting costs
// no additional shadow passes and the floor remains transparent over the page.
export function createFloor(scene){
 const n=192, data=new Uint8Array(n*n*4);
 const map=new T.DataTexture(data,n,n,T.RGBAFormat);
 map.minFilter=map.magFilter=T.LinearFilter;
 const contact=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
  map,transparent:true,depthWrite:false,toneMapped:false
 }));
 const shadow=new T.Mesh(new T.PlaneGeometry(36,36),new T.ShadowMaterial({
  color:0x342619,opacity:.115,depthWrite:false
 }));
 shadow.receiveShadow=true;
 contact.rotation.x=shadow.rotation.x=-Math.PI/2;
 scene.add(contact,shadow);
 const mx=new Float32Array(n),mz=new Float32Array(n);
 function mask(out,lo,hi,r){
  for(let i=Math.max(0,Math.floor(lo-r));i<=Math.min(n-1,hi+r);i++){
   const d=Math.min(1,Math.max(0,lo-i,i-hi)/r);
   out[i]=(1-d)*(1-d)*(1+2*d);
  }
 }
 function update(bounds,boxes,design=''){
  const rounded=design && !['type','morris','braun','valentine'].includes(design);
  shadow.material.opacity=design ? .067 : .115;
  const {min,max}=bounds,scale=n/(Math.max(max.x-min.x,max.z-min.z)+2.4);
  const cx=(min.x+max.x)/2,cz=(min.z+max.z)/2;
  contact.position.set(cx,min.y-.004,cz);
  contact.scale.set(n/scale,n/scale,1);
  shadow.position.y=min.y-.008;
  data.fill(0);
  for(const box of boxes){
   const height=box.min.y-min.y;
   if(height>.94||box.max.y-box.min.y<.01)continue;
   const width=box.max.x-box.min.x,depth=box.max.z-box.min.z;
   const weight=Math.min(1,Math.min(width,depth)/(.08+height*.6));
   if(weight<.17)continue;
   const x0=n/2+(box.min.x-cx)*scale,x1=x0+width*scale;
   const z0=n/2+(cz-box.max.z)*scale,z1=z0+depth*scale;
   // Soft, elliptical contact for vessels, lamps and chair feet. A box
   // around a lathed vessel also includes its widest point above the floor.
   const radius=(.39+height*.8)*scale;
   const sx=(x1-x0)*.5,sz=(z1-z0)*.5;
   const rx=sx*.74+radius*.65,rz=sz*.74+radius*.65;
   const strength=104*weight/(1+height*5);
   mask(mx,x0,x1,radius);mask(mz,z0,z1,radius);
   const startX=Math.max(0,Math.floor(x0-radius)),endX=Math.min(n-1,x1+radius);
   for(let y=Math.max(0,Math.floor(z0-radius));y<=Math.min(n-1,z1+radius);y++){
    for(let x=startX;x<=endX;x++){
     const alpha=mx[x]*mz[y],a2=alpha*alpha,idx=(y*n+x)*4+3;
     const footprint=rounded
       ? Math.exp(-1.42*(((x-x0-sx)/rx)**2+((y-z0-sz)/rz)**2))
       : alpha*(.38+.62*a2*a2*alpha);
     data[idx]=Math.max(data[idx],strength*footprint);
    }
   }
  }
  map.needsUpdate=true;
 }
 return {update,dispose(){
  map.dispose();
  for(const o of [contact,shadow]){o.geometry.dispose();o.material.dispose();}
 }};
}

// Each frustum plane must clear every mesh. Fitting their individual boxes avoids
// framing the empty corners above low, wide desks and projecting displays.
export function cameraDistance(boxes,center,direction,right,up,tanX,tanY){
 let distance=0;
 function fit(axis,k){
  const x=direction.x+axis.x*k,y=direction.y+axis.y*k,z=direction.z+axis.z*k;
  for(const b of boxes){
   const v=x*((x>0?b.max.x:b.min.x)-center.x)
          +y*((y>0?b.max.y:b.min.y)-center.y)
          +z*((z>0?b.max.z:b.min.z)-center.z);
   distance=Math.max(distance,v);
  }
 }
 fit(right,1.13/tanX);fit(right,-1.13/tanX);
 fit(up,1.15/tanY);fit(up,-1.15/tanY);
 return distance;
}
