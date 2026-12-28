const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
const esbuild = require('esbuild');

const mime = {
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.avif': 'image/avif', '.gif': 'image/gif',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.otf': 'font/otf', '.ttf': 'font/ttf',
};

function localPath(url, base = dist) {
  const name = decodeURIComponent(url.split(/[?#]/)[0]);
  const file = path.resolve(base, name.startsWith('/') ? path.join(dist, name) : name);
  if (!file.startsWith(dist + path.sep)) throw new Error('Asset outside dist: ' + url);
  return file;
}

function dataUrl(file) {
  const type = mime[path.extname(file).toLowerCase()];
  if (!type) throw new Error('Unsupported offline asset: ' + file);
  return 'data:' + type + ';base64,' + fs.readFileSync(file).toString('base64');
}

// Resolve CSS paths relative to each stylesheet before it moves into the document.
function inlineStylesheet(href) {
  const file = localPath(href);
  const css = fs.readFileSync(file, 'utf8').replace(
    /url\(\s*(?:"([^"]*)"|'([^']*)'|([^)'"]+?))\s*\)/gi,
    (original, double, single, bare) => {
      const url = double ?? single ?? bare;
      if (!url || /^(?:[a-z]+:|\/\/|#)/i.test(url)) return original;
      const fragment = url.includes('#') ? url.slice(url.indexOf('#')) : '';
      return 'url("' + dataUrl(localPath(url, path.dirname(file))) + fragment + '")';
    }
  );
  return '<style>' + css + '</style>';
}

// The 3D scene and its illustrated fallback use the same texture data. Keep the
// lookup outside the minified bundle so repeated references never copy the bytes.
const assets = Object.create(null);
const textures = fs.readdirSync(path.join(dist, 'assets')).filter(name => name.endsWith('.jpg'));
for (const name of textures) assets['assets/' + name] = dataUrl(localPath('assets/' + name));

const offlineAssets = {
  name: 'offline-assets',
  setup(build) {
    build.onLoad({filter: /\/(scene|illustrated|artwork)\.js$/}, args => {
      let contents = fs.readFileSync(args.path, 'utf8');
      if (path.basename(args.path) === 'scene.js') {
        const texture = "'assets/'+name+'.jpg'";
        if (!contents.includes(texture)) throw new Error('Check the texture loader in scene.js');
        contents = contents.replace(texture, 'embeddedAssets[' + texture + ']');
      }
      contents = contents.replace(/(['"`])((?:\.\/)?(?:assets|plates)\/[^'"`\r\n]+?\.(?:webp|jpg))\1/g,
        (_, quote, url) => {
          const key = url.replace(/^\.\//, '');
          assets[key] ??= dataUrl(localPath(key));
          return 'embeddedAssets[' + JSON.stringify(key) + ']';
        });
      return {contents, loader: 'js', resolveDir: path.dirname(args.path)};
    });
  },
};

async function pack() {
  const bundle = await esbuild.build({
    entryPoints: [path.join(dist, 'app.js')], bundle: true, write: false,
    format: 'iife', target: 'es2022', minify: true, plugins: [offlineAssets],
  });
  let html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
  html = html.replace(/<link\b[^>]*>/gi, tag => {
    const rel = tag.match(/\brel\s*=\s*["']([^"']+)["']/i)?.[1];
    if (rel === 'preload' || rel === 'modulepreload') return '';
    if (rel !== 'stylesheet') return tag;
    const href = tag.match(/\bhref\s*=\s*["']([^"']+)["']/i)?.[1];
    return inlineStylesheet(href);
  });
  const code = bundle.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
  const entry = '<script type="module" src="app.js"></script>';
  if (!html.includes(entry)) throw new Error('Missing app.js entry point');
  html = html.replace(entry, () =>
    '<script>(()=>{const embeddedAssets=' + JSON.stringify(assets) + ';' + code + '})();</script>');
  const licenses = ['vendor/THREE-LICENSE.txt', 'fonts/geist-LICENSE.txt', 'fonts/geist-mono-LICENSE.txt', 'fonts/newsreader-LICENSE.txt']
    .map(name => fs.readFileSync(path.join(dist, name), 'utf8')).join('\n\n');
  html = html.replace('</body>', () => '<script type="text/plain" id="licenses">' + licenses + '</script></body>');
  // Each file travels independently, with a different default door into the same museum.
  const editions=process.argv[2] ? [[process.argv[2],process.argv.includes('--design')?'design':'museum']] :
    [['The-Working-Museum.html','museum'],['Counting-Table.html','history'],['A-History-of-Design.html','design']];
  for (const [name,entryPoint] of editions){
    const output=process.argv[2]?path.resolve(name):path.resolve(root,'..',name);
    const page=html.replace('<html lang="en">','<html lang="en" data-entry="'+entryPoint+'">');
    fs.writeFileSync(output,page);
    console.log(JSON.stringify({file:output,bytes:Buffer.byteLength(page),textures:textures.length}));
  }
}

pack().catch(error => { console.error(error); process.exitCode = 1; });
