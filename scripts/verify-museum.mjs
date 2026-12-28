// Run with Node 22+. No server, browser, network or persistent storage needed.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {eras, history} from '../dist/history-data.js';
import {eras as designEras, studios, paths} from '../dist/design/guide.js';
import {atrium, jackets} from '../dist/museum/artwork.js';
import {createCatalog, searchCatalog} from '../dist/museum/catalog.js';
import {createVisit, tours} from '../dist/museum/visit.js';

// Use the same ordered room list as the live site. Its only browser dependency
// at import time is the visitor's reduced-motion preference.
globalThis.matchMedia = () => ({matches: false});
const {rooms} = await import('../dist/collection.js');
delete globalThis.matchMedia;

const collections = createCatalog(rooms);
const items = collections.flatMap(c => c.items);
const index = new Map(items.map(item => [item.key, item]));
const dist = new URL('../dist/', import.meta.url);

function checkText(value, label) {
  assert.equal(typeof value, 'string', label);
  assert(value.trim() && !/\b(undefined|null|NaN|Infinity)\b/.test(value), label);
}

function checkImage(src) {
  checkText(src, 'image source');
  if (src.startsWith('data:image/svg+xml,')) {
    const svg = decodeURIComponent(src.slice(src.indexOf(',') + 1));
    assert.match(svg, /^<svg\s[^>]*viewBox="[\d. ]+"[\s\S]*<\/svg>$/);
    assert.doesNotMatch(svg, /<(?:script|foreignObject)\b|\s(?:tabindex|on\w+|data-set|data-cycle)=/i);
    const ids = new Set(Array.from(svg.matchAll(/\sid="([^"]+)"/g), match => match[1]));
    for (const [,id] of svg.matchAll(/url\(#([^)]+)\)/g)) assert(ids.has(id), 'Missing SVG fragment '+id);
    return;
  }
  const url = new URL(src, dist);
  assert(url.href.startsWith(dist.href), 'Expected local image '+src);
  const bytes = readFileSync(url);
  assert.equal(bytes.toString('ascii', 0, 4), 'RIFF', src);
  assert.equal(bytes.toString('ascii', 8, 12), 'WEBP', src);
  assert.equal(bytes.readUInt32LE(4) + 8, bytes.length, 'Truncated image '+src);
}

function checkCatalog() {
  assert.deepEqual(createCatalog(rooms), collections, 'Catalog keys and thumbnails must be stable');
  assert.equal(new Set(collections.map(c => c.id)).size, collections.length);
  assert.equal(new Set(collections.map(c => c.jacket)).size, collections.length);
  assert.equal(index.size, items.length, 'Duplicate exhibit key');
  assert.equal(new Set(items.map(item => item.href)).size, items.length, 'Duplicate exhibit link');
  checkImage(atrium);
  for (const c of collections) {
    for (const key of ['id','name','title','description','href']) checkText(c[key], c.id+' '+key);
    assert.equal(c.jacket, jackets[c.id]);
    checkImage(c.jacket);
    assert(c.items.length > 0 && c.eraCount > 0);
    for (const item of c.items) {
      assert.equal(item.collection, c.id);
      assert(item.key.startsWith(c.id+'/'));
      for (const key of ['title','date','summary','keywords','kind','href']) checkText(item[key], item.key+' '+key);
      assert(item.key === 'computers/table' || Number.isFinite(item.year), item.key);
      assert(item.keywords.includes(c.name) && item.keywords.includes(item.kind), item.key);
      checkImage(item.image);
    }
  }
  for (const [id, href, source, chapters, prefix] of [
    ['computers', '#history', rooms, eras, '#'],
    ['design', '#design', studios, designEras, '#design/']
  ]) {
    const collection = collections.find(c => c.id === id);
    assert.equal(collection.href, href);
    assert.equal(collection.eraCount, chapters.length);
    assert.deepEqual(collection.items.map(item => item.href), source.map(row => prefix+row.id));
    for (const row of source) {
      const item = index.get(id+'/'+row.id);
      assert.equal(item.title, row.title);
      assert.equal(item.date, row.date);
      assert.equal(item.year, row.year);
      const author = id === 'computers' ? history[row.id].people : row.by;
      assert(item.keywords.includes(author), 'Missing maker for '+item.key);
    }
  }
}

function checkSearch() {
  const before = items.map(item => item.key);
  assert.deepEqual(searchCatalog(items, '  '), items);
  assert.deepEqual(searchCatalog(items, 'Kadabra'), []);
  for (const item of items) assert.equal(searchCatalog(items, item.title)[0]?.key, item.key);
  for (const [query, key] of Object.entries({
    Mac:'design/icons', iPhone:'computers/mobile', print:'design/type',
    'computer mouse':'design/mouse', '1455':'design/type', Corbato:'computers/ctss',
    'world wide web':'computers/web', India:'computers/place-value', SK4:'design/braun',
    'Macintosh 1984':'design/icons', 'WILLIAM MORRIS':'design/morris',
    'Gebruder Thonet':'design/thonet', '  AI  chip  ':'computers/accelerator'
  })) assert.equal(searchCatalog(items, query)[0]?.key, key, query);
  const results = q => searchCatalog(items, q).map(item => item.key);
  assert.deepEqual(results('music'), ['design/braun','design/walkman','design/ipod']);
  assert(results('iPhone').includes('design/touch'));
  assert(!results('AI').includes('design/thonet'), 'Short words should match whole keywords');
  assert.deepEqual(items.map(item => item.key), before, 'Search must preserve catalog order');
}

function checkTours() {
  assert(tours.length);
  assert.equal(new Set(tours.map(t => t.id)).size, tours.length);
  for (const tour of tours) {
    for (const field of ['id','title','text']) checkText(tour[field], field);
    assert(index.has(tour.cover),'Missing cover reference '+tour.cover);
    const stops = new Set(), histories = new Set();
    for (const [key, prompt] of tour.stops) {
      assert(index.has(key), 'Missing destination '+key+' in '+tour.id);
      checkText(prompt, key+' prompt');
      histories.add(index.get(key).collection);
      stops.add(key);
    }
    assert.equal(stops.size, tour.stops.length, 'Duplicate stop in '+tour.id);
    assert(histories.size > 1, 'Tour should cross histories '+tour.id);
  }
}

function checkVisits() {
  const db = new Map(), key = 'working-museum-visit-v1';
  const oldComputer = 'history-rooms-v2', oldDesign = 'a-history-design-v1';
  const put = (name,data) => db.set(name, JSON.stringify(data));
  const table = 'computers/table', mouse = 'design/mouse', invalid = 'design/missing';
  const trail = '#design/mouse/path-'+paths.find(p => p.ids.includes('mouse')).n;
  const start = () => createVisit(items);
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  try {
    Object.defineProperty(globalThis, 'localStorage', {configurable:true, value:{
      getItem:name => db.get(name) ?? null,
      setItem:(name,value) => db.set(name,value)
    }});
    let visit = start();
    assert.deepEqual(visit.index, index);
    assert.deepEqual(visit.recent, []);
    assert.equal(visit.saved.size, 0);
    visit.toggle(invalid);
    visit.open(invalid, '#missing');
    assert.equal(visit.link(invalid), undefined);
    assert.equal(db.size, 0);
    visit.toggle(mouse);
    visit.open(table);
    visit.open(mouse, trail);
    visit.open(table);
    assert.equal(visit.link(mouse), trail);
    visit = start();
    assert.deepEqual(visit.recent, [table,mouse]);
    assert.deepEqual([...visit.saved], [mouse]);
    visit.toggle(mouse);
    assert.equal(start().saved.size, 0);
    put(key, {saved:[invalid,null,table,table], recent:[mouse,mouse,invalid,42]});
    assert.deepEqual([...start().saved], [table]);
    assert.deepEqual(start().recent, [mouse]);
    put(key, {saved:'invalid', recent:{}});
    assert.equal(start().saved.size, 0);
    assert.deepEqual(start().recent, []);
    db.set(key, '{');
    put(oldComputer, {visited:['alto','missing','table'], lastId:'table'});
    put(oldDesign, {records:{braun:[0,0], mouse:[0,0,1], missing:[]}, last:'mouse', path:1});
    const oldData = [db.get(oldComputer), db.get(oldDesign)];
    visit = start();
    assert.deepEqual(visit.recent, [table, mouse, 'computers/alto', 'design/braun']);
    assert.equal(visit.link(mouse), trail);
    visit.open(mouse, '#design/mouse');
    assert.equal(visit.link(mouse), '#design/mouse');
    visit.open(table, trail);
    assert.equal(visit.link(table), '#table');
    visit.open('design/braun');
    assert.equal(start().recent[0], 'design/braun', 'Existing museum order overrides legacy guesses');
    assert.deepEqual([db.get(oldComputer), db.get(oldDesign)], oldData, 'Leave original progress untouched');

    // Privacy settings may prevent reading localStorage itself.
    Object.defineProperty(globalThis, 'localStorage', {configurable:true, get(){throw new Error('Blocked');}});
    visit = start();
    visit.toggle(mouse);
    visit.open(mouse, trail);
    assert(visit.saved.has(mouse));
    assert.deepEqual(visit.recent, [mouse]);
    assert.equal(visit.link(mouse), trail);
  } finally {
    if (original) Object.defineProperty(globalThis, 'localStorage', original);
    else delete globalThis.localStorage;
  }
}

checkCatalog();
checkSearch();
checkTours();
checkVisits();
console.log('Verified '+collections.length+' histories, '+items.length+' searchable exhibits, artwork, '+tours.length+' cross-history tours, bookmarks, legacy progress and storage fallback.');
