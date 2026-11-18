// Offline geometry export for visual review in Blender. Uses the same model builders as the app.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
globalThis.matchMedia=()=>({matches:false});
const {rooms}=await import('../dist/collection.js');const {buildExhibit}=await import('../dist/models/build.js');
const out=process.argv[2]||'/tmp/computing-model-review';fs.mkdirSync(out,{recursive:true});const ids=process.argv.slice(3);const manifest=[];
for(const room of rooms.filter(r=>r.run&&(!ids.length||ids.includes(r.id)))){
 const model=buildExhibit(room);model.update(0,room.steps.length-1,room.steps.length-1);model.root.updateMatrixWorld(true);
 const geometries={},materials={},objects=[];
 model.root.traverse(o=>{if(!o.isMesh||!o.visible)return;for(let p=o.parent;p;p=p.parent)if(!p.visible)return;const g=o.geometry,m=o.material;if(!geometries[g.uuid])geometries[g.uuid]={p:Array.from(g.attributes.position.array),n:g.attributes.normal?Array.from(g.attributes.normal.array):null,i:g.index?Array.from(g.index.array):null};if(!materials[m.uuid])materials[m.uuid]={color:[m.color.r,m.color.g,m.color.b],metalness:m.metalness||0,roughness:m.roughness??.5,opacity:m.opacity??1,emissive:m.emissive?[m.emissive.r,m.emissive.g,m.emissive.b]:[0,0,0],emissiveIntensity:m.emissiveIntensity||0};objects.push({geometry:g.uuid,material:m.uuid,matrix:Array.from(o.matrixWorld.elements),text:o.userData.printedText||null,printColor:o.userData.printColor||null});});
 const file=path.join(out,room.id+'.json');fs.writeFileSync(file,JSON.stringify({id:room.id,title:room.title,geometries,materials,objects}));manifest.push(file);model.dispose();
}
fs.writeFileSync(path.join(out,'manifest.json'),JSON.stringify(manifest));console.log(JSON.stringify({directory:out,models:manifest.length}));
