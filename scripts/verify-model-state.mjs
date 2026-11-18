import assert from 'node:assert/strict';
globalThis.matchMedia=()=>({matches:false});
const {rooms}=await import('../dist/collection.js');const {buildExhibit}=await import('../dist/models/build.js');const T=await import('../dist/vendor/three.module.min.js');
const get=id=>rooms.find(r=>r.id===id);const indicators=node=>{let states=[];node.traverse(o=>{if(o.userData.indicator)states.push(o.userData.on);});return states;};let samples=0;
for(const room of rooms.filter(r=>r.run)){
 const model=buildExhibit(room);assert.ok(model.parts.length>=2);assert.equal(new Set(model.parts.map(p=>p.id)).size,model.parts.length);
 for(let option=0;option<room.options.length;option++)for(let step=0;step<room.steps.length;step++)for(const amount of [0,.5,1]){const time=Math.min(step+.35,room.steps.length-1);model.update(option,step,time);model.explode(amount);model.root.updateMatrixWorld(true);const bounds=new T.Box3().setFromObject(model.root);assert.ok([...bounds.min,...bounds.max].every(Number.isFinite),room.id);samples++;}
 model.update(0,0,0);model.explode(1);const moved=model.parts.filter(p=>p.node.position.distanceTo(p.base)>.01).length;assert.equal(moved,model.parts.length,room.id+' explode groups');model.dispose();
}
let m=buildExhibit(get('binary'));for(let o=0;o<4;o++){m.update(o,2,2);const [a,b]=get('binary').options[o].split(' + ').map(Number);assert.deepEqual(indicators(m.parts.find(p=>p.id==='outputs').node),[!!(a^b),!!(a&b)]);}m.dispose();
m=buildExhibit(get('human-computers'));for(let o=0;o<3;o++){m.update(o,2,2);const values=[];m.root.traverse(n=>{if(n.userData.printedText&&/^\d+$/.test(n.userData.printedText))values.push(n.userData.printedText)});assert.equal(values[0],values[1]);}m.dispose();
m=buildExhibit(get('jacquard'));m.update(0,1,1);const left=m.root.getObjectByName('weft-shuttle').position.x;m.update(0,2,2);assert.ok(m.root.getObjectByName('weft-shuttle').position.x-left>2);m.dispose();
for(const id of ['arpanet','internet']){m=buildExhibit(get(id));for(let o=0;o<2;o++){m.update(o,1,1);const packet=m.root.getObjectByName('packet');assert.ok(Math.abs(packet.position.x-(o?.75:-.75))<1e-6);m.update(o,3,3);assert.equal(packet.position.x,2.1);}m.dispose();}
m=buildExhibit(get('chip4004'));for(let o=0;o<2;o++){m.update(o,3,3);const lights=indicators(m.parts.find(p=>p.id==='register').node);assert.deepEqual(lights,o?[false,false,false,false,true]:[false,true,true,false,false]);}m.dispose();
console.log(`${samples} fractional/exploded model states verified; binary outputs, overlapping tables, shuttle, packet paths and processor carry match the demonstrations.`);
