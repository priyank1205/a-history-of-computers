const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),dist=path.join(root,'dist');
const esbuild = require('esbuild');
const assets=Object.fromEntries(fs.readdirSync(path.join(dist,'assets')).map(name=>[name,'data:image/jpeg;base64,'+fs.readFileSync(path.join(dist,'assets',name)).toString('base64')]));
(async()=>{
 const bundle=await esbuild.build({entryPoints:[path.join(dist,'app.js')],bundle:true,write:false,format:'iife',target:'es2022',minify:true,plugins:[{name:'offline-textures',setup(build){build.onLoad({filter:/scene\.js$/},args=>{let source=fs.readFileSync(args.path,'utf8');source=source.replace("loader.load('assets/'+name+'.jpg',redraw)","loader.load(("+JSON.stringify(assets)+")[name+'.jpg'],redraw)");return {contents:source,loader:'js',resolveDir:path.dirname(args.path)};});}}]});
 let html=fs.readFileSync(path.join(dist,'index.html'),'utf8');
 html=html.replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,name)=>'<style>'+fs.readFileSync(path.join(dist,name),'utf8')+'</style>');
 const code=bundle.outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
 html=html.replace('<script type="module" src="app.js"></script>',()=>'<script>'+code+'</script>');
 const output=process.argv[2]?path.resolve(process.argv[2]):path.resolve(root,'../Counting-Table.html');fs.writeFileSync(output,html);console.log(JSON.stringify({file:output,bytes:Buffer.byteLength(html),textures:Object.keys(assets).length}));
})().catch(e=>{console.error(e);process.exitCode=1;});
