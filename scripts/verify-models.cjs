// Construct the real Three.js scene graphs. A renderer stub avoids requiring a GPU.
// This validates geometry and state updates; it does not substitute for visual browser QA.
const path=require('node:path'),fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const esbuild = require('esbuild');
(async()=>{
 const three=path.join(root,'dist/vendor/three.module.min.js');
 const renderStub=`import * as Real from ${JSON.stringify(three)};export * from ${JSON.stringify(three)};
 export class WebGLRenderer{constructor(){this.shadowMap={};}setPixelRatio(){}setClearColor(){}setSize(){}dispose(){}render(scene,camera){scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);scene.traverse(o=>{for(const n of [...o.matrixWorld.elements])if(!Number.isFinite(n))throw Error('Non-finite transform '+o.name);if(o.isMesh&&o.geometry.attributes.position){const b=new Real.Box3().setFromObject(o);if(![...b.min,...b.max].every(Number.isFinite))throw Error('Non-finite bounds');}});}}
 export class PMREMGenerator{fromScene(){return {texture:new Real.Texture(),dispose(){}};}dispose(){}}
 `;
 const result=await esbuild.build({entryPoints:[path.join(root,'dist/collection-model.js')],bundle:true,write:false,format:'iife',globalName:'Models',plugins:[{name:'renderer-stub',setup(b){b.onResolve({filter:/^\.\/vendor\/three\.module\.min\.js$/},()=>({path:'three-stub',namespace:'test'}));b.onLoad({filter:/.*/,namespace:'test'},()=>({contents:renderStub,loader:'js',resolveDir:root}));}}]});
 const collections=esbuild.buildSync({entryPoints:[path.join(root,'dist/collection.js')],bundle:true,write:false,format:'iife',globalName:'History'}).outputFiles[0].text;
 const context={console,devicePixelRatio:1,requestAnimationFrame:fn=>{fn();return 1;},cancelAnimationFrame(){},ResizeObserver:class{observe(){}disconnect(){}},matchMedia:()=>({matches:false})};vm.createContext(context);vm.runInContext(result.outputFiles[0].text,context);vm.runInContext(collections,context);
 const canvas={clientWidth:700,clientHeight:400,style:{},addEventListener(){},removeEventListener(){}};
 const viewer=context.Models.createModelViewer(canvas);let checks=0;
 for(const room of context.History.rooms.filter(r=>r.run)){for(let option=0;option<room.options.length;option++)for(let step=0;step<room.steps.length;step++){viewer.show(room,option,step,step);checks++;}viewer.orbit();viewer.reset();}
 viewer.dispose();assert.ok(checks>600);console.log(`${checks} model option/phase scene graphs validated; all transforms and bounds finite.`);
})().catch(e=>{console.error(e);process.exitCode=1;});
