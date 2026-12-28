// Run with node scripts/verify-design.mjs. No browser, server or network needed.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import * as THREE from '../dist/vendor/three.module.min.js';
import {history, eraFor} from '../dist/history-data.js';
import {eras, studios, paths, lookup, connections} from '../dist/design/guide.js';
import {physicalHistory} from '../dist/design/physical-history.js';
import {digitalHistory} from '../dist/design/digital-history.js';
import {physicalLabs, buildPhysical} from '../dist/design/physical.js';
import {digitalLabs} from '../dist/design/digital.js';
import {images, studies} from '../dist/design/artwork.js';

const dom = new JSDOM();
const parser = new dom.window.DOMParser();
const dist = new URL('../dist/', import.meta.url);
const invalid = /\b(?:undefined|null|NaN|Infinity)\b/;
const states = {Physical:0, Digital:0};
const fallbackKeys = new Set();
const svgIds = new Set();
const ordered = ids => [...ids].sort();

function prose(value, field) {
  assert.equal(typeof value, 'string', field);
  assert(value.trim() && !invalid.test(value), `Missing or invalid ${field}`);
}
function verifyImage(path) {
  prose(path, 'image path');
  const url = new URL(path, dist);
  assert(url.href.startsWith(dist.href), `Expected local art at ${path}`);
  const file = readFileSync(url);
  assert.equal(file.toString('ascii', 0, 4), 'RIFF', path);
  assert.equal(file.toString('ascii', 8, 12), 'WEBP', path);
  assert.equal(file.readUInt32LE(4) + 8, file.length, `Truncated image at ${path}`);
}
function verifyCollection() {
  assert.equal(studios.length, 24);
  assert.equal(lookup.size, studios.length, 'Repeated studio IDs');
  for (const [kind, records, labs] of [
    ['Physical', physicalHistory, physicalLabs], ['Digital', digitalHistory, digitalLabs]
  ]) {
    const ids = studios.filter(s => s.kind === kind).map(s => s.id);
    assert.equal(ids.length, 12, kind);
    assert.deepEqual(ordered(ids), ordered(Object.keys(records)), `${kind} histories`);
    assert.deepEqual(ordered(ids), ordered(Object.keys(labs)), `${kind} experiments`);
  }
  for (const [id,path] of Object.entries(images)) {
    assert(lookup.has(id), `Unknown cover ${id}`);
    verifyImage(path);
  }
  for (const [i,era] of eras.entries()) {
    assert.equal(era.n, i+1);
    assert(era.ids.includes(era.image) && images[era.image], `Missing cover for ${era.title}`);
    prose(era.text, era.title);
    for (const id of era.ids) assert.equal(lookup.get(id).era, era, `Era for ${id}`);
  }
  for (const [i,path] of paths.entries()) {
    assert.equal(path.n, i+1);
    prose(path.name, 'trail title');
    prose(path.desc, path.name);
    assert(path.ids.length > 1, path.name);
  }
  assert.deepEqual(ordered(paths.flatMap(p => p.ids)), ordered(lookup.keys()), 'Trails must cover every studio once');
  for (const [id,[target,description]] of Object.entries(connections)) {
    assert(lookup.has(id) && Object.hasOwn(history,target) && eraFor(target) >= 0, `${id} → ${target}`);
    prose(description, `Connection for ${id}`);
  }
}

function verifyStory(s,i) {
  assert.equal(s.n, i+1);
  assert.equal(lookup.get(s.id), s);
  assert(Number.isFinite(s.year) && (!i || s.year >= studios[i-1].year), 'Timeline order');
  for (const key of ['title','date','by','hook','summary','constraint','decision','legacy','theme','question']) {
    prose(s[key], key);
  }
  assert.notEqual(s.pair, s.id);
  const paired = lookup.get(s.pair);
  assert.equal(paired?.pair, s.id, 'Missing reciprocal comparison');
  assert.equal(paired.question, s.question);
  assert.equal(paired.theme, s.theme);
  assert.deepEqual(s.bridge, connections[s.id]);
  assert(s.sources.length, 'Missing sources');
  for (const {name,url} of s.sources) {
    prose(name, 'source title');
    assert.equal(new URL(url).protocol, 'https:', url);
  }
  prose(s.lab.task, 'task');
  assert(s.lab.controls.length >= 2, 'At least two design variables');
  for (const {label,choices} of s.lab.controls) {
    prose(label, 'control name');
    assert(choices.length >= 2 && new Set(choices).size === choices.length, label);
    for (const choice of choices) prose(choice, label);
  }
}

// Verify the ticket's displayed result independently from the actual SVG colors.
function verifyContrast(svg, metric) {
  const luminance = color => {
    assert.match(color,/^#[a-f0-9]{6}$/i);
    const [r,g,b] = color.slice(1).match(/../g).map(pair => {
      const x = parseInt(pair,16)/255;
      return x <= .04045 ? x/12.92 : ((x+.055)/1.055)**2.4;
    });
    return .2126*r+.7152*g+.0722*b;
  };
  const stock = svg.querySelector('[data-cycle="1"] rect').getAttribute('fill');
  const type = svg.querySelector('[data-cycle="0"] text').getAttribute('fill');
  const [lo,hi] = [luminance(stock),luminance(type)].sort((a,b) => a-b);
  const ratio = (hi+.05)/(lo+.05);
  assert.equal(metric, `${ratio.toFixed(2)}:1 · ${ratio >= 4.5 ? 'Pass' : 'Fail'}`);
}

function verifySvg({id,lab}, values, metric) {
  const markup = lab.render(values);
  assert.doesNotMatch(markup, invalid);
  const doc = parser.parseFromString(markup, 'image/svg+xml');
  const error = doc.querySelector('parsererror');
  assert(!error, error?.textContent);
  const svg = doc.documentElement;
  assert.equal(svg.namespaceURI, 'http://www.w3.org/2000/svg');
  assert.equal(svg.localName, 'svg');
  const bounds = svg.getAttribute('viewBox').split(/\s+/).map(Number);
  assert(bounds.length === 4 && bounds.every(Number.isFinite) && bounds[2]>0 && bounds[3]>0);
  prose(svg.getAttribute('aria-label'), 'diagram label');
  for (const node of doc.querySelectorAll('[id]')) {
    assert(!svgIds.has(node.id), `Duplicate SVG ID ${node.id}`);
    svgIds.add(node.id);
  }
  for (const [,ref] of markup.matchAll(/url\(#([^)]+)\)/g)) {
    assert(doc.getElementById(ref), `Missing paint or clip path ${ref}`);
  }
  const actions = doc.querySelectorAll('[data-cycle], [data-set], [role="button"]');
  assert(actions.length, 'No diagram actions');
  for (const action of actions) {
    assert.equal(action.getAttribute('role'), 'button');
    assert.equal(action.getAttribute('tabindex'), '0');
    prose(action.getAttribute('aria-label'), 'action label');
    const set = action.getAttribute('data-set'), cycle = action.getAttribute('data-cycle');
    assert((set === null) !== (cycle === null), 'Expected exactly one action');
    assert.match(set ?? cycle, set === null ? /^\d+$/ : /^\d+:\d+$/);
    const [axis, option] = (set ?? cycle).split(':').map(Number);
    const choices = lab.controls[axis]?.choices;
    assert(choices && (option === undefined || option < choices.length), action.outerHTML.slice(0,180));
  }
  if (id === 'access') verifyContrast(svg, metric);
  if (id === 'mouse') {
    const [width,distance] = values.slice(0,2).map((v,i) => Number(lab.controls[i].choices[v]));
    assert.equal(metric, `${Math.log2(1+distance/width).toFixed(2)} bits`);
  }
}

function verifyMesh(mesh) {
  if (!mesh.isMesh) return;
  const {geometry:g} = mesh;
  assert(g.attributes.position.count >= 3 && g.attributes.position.itemSize === 3, 'Missing vertices');
  for (const [name,a] of Object.entries(g.attributes)) {
    assert(a.array.every(Number.isFinite), `Nonfinite ${name} attribute`);
  }
  if (g.index) {
    assert.equal(g.index.count % 3, 0);
    assert(g.index.array.every(i => i < g.attributes.position.count), 'Invalid face index');
  }
  const materials = [mesh.material].flat();
  assert(materials.every(m => m?.isMaterial), 'Missing material');
  if (Array.isArray(mesh.material)) {
    assert(g.groups.every(group => materials[group.materialIndex]), 'Invalid material group');
  }
  if (mesh.isInstancedMesh) {
    assert(mesh.count > 0 && mesh.instanceMatrix.array.every(Number.isFinite), 'Invalid mesh instances');
  }
  const determinant = mesh.matrixWorld.determinant();
  assert(Number.isFinite(determinant) && determinant !== 0, 'Collapsed mesh transform');
}

function verifyModel({id,view,lab}, values, metric) {
  assert(view.length === 2 && view.every(Number.isFinite), 'Invalid camera');
  const key = `${id}-${values.join('')}`;
  assert(!fallbackKeys.has(key), `Fallback key collision ${key}`);
  fallbackKeys.add(key);
  verifyImage(studies[key]);
  const model = buildPhysical(id,values);
  const {parts,root} = model;
  try {
    assert(parts.length >= 2 && new Set(parts.map(p => p.id)).size === parts.length, 'Missing or duplicate parts');
    assert(parts.some(p => p.offset.length() > 0), 'Nothing moves in the exploded view');
    for (const p of parts) {
      prose(p.name, 'part name');
      prose(p.description, p.id);
      assert.equal(p.node.userData.partId, p.id);
    }
    // Reset each time because the kit applies explosion offsets additively.
    for (const amount of [0,.5,1]) {
      model.update(0,0,0);
      model.explode(amount);
      root.updateMatrixWorld(true);
      if (amount === 0) root.traverse(verifyMesh);
      for (const p of parts) {
        const position = p.base.clone().addScaledVector(p.offset,amount);
        assert(p.node.position.distanceTo(position) < 1e-7, `Explosion offset for ${p.id}`);
        const bounds = new THREE.Box3().setFromObject(p.node);
        assert(!bounds.isEmpty() && [...bounds.min,...bounds.max].every(Number.isFinite), `Invalid bounds of ${p.id}`);
      }
    }
    const choice = lab.controls[0].choices[values[0]];
    if (id === 'amphora') assert.equal(parts.filter(p => p.id.startsWith('grip')).length, 2-values[1]);
    if (id === 'thonet') assert.equal(parts.length, parseInt(metric,10));
    if (id === 'type') assert.equal(parts.filter(p => p.id.startsWith('sort')).map(p => p.name[0]).join(''),choice);
    if (id === 'tiffany') {
      const glass = parts.find(p => p.id === 'glass').node.children[0].geometry;
      assert.equal(glass.index.count/6, Number(choice)*6);
      assert.equal(glass.index.count/6, parseInt(metric,10));
    }
  } finally {
    model.dispose();
  }
}

verifyCollection();
for (const [index, studio] of studios.entries()) {
  const {lab,id,kind} = studio;
  let state = 'story';
  try {
    verifyStory(studio,index);
    const vectors = lab.controls.reduce((all,c) =>
      all.flatMap(prefix => c.choices.map((_,i) => [...prefix,i])), [[]]);
    const readouts = new Set();
    for (const values of vectors) {
      state = `[${values.join(', ')}]`;
      Object.freeze(values);
      const {metric,feedback} = lab.read(values);
      prose(metric,'metric');
      prose(feedback,'feedback');
      readouts.add(metric+'\n'+feedback);
      if (kind === 'Digital') verifySvg(studio,values,metric);
      else verifyModel(studio,values,metric);
      states[kind]++;
    }
    assert(readouts.size > 1, 'Readout never changes');
  } catch (cause) {
    throw new Error(`${id} ${state} failed: ${cause.message}`, {cause});
  }
}
assert.deepEqual(ordered(Object.keys(studies)), ordered(fallbackKeys), 'Unmatched physical previews');
dom.window.close();
console.log(`Verified ${studios.length} design histories, ${eras.length} eras, ${paths.length} trails, ${studios.length/2} pairs and ${Object.keys(connections).length} computer links.`);
console.log(`Verified ${states.Digital} SVG states, ${states.Physical} model states (assembled, half and fully exploded), ${fallbackKeys.size} fallback images and ${Object.keys(images).length} covers.`);
