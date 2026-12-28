// Run with Node 22.13+. No network, real audio device or browser storage required.
import assert from 'node:assert/strict';
import {JSDOM, VirtualConsole} from 'jsdom';
import {createCatalog} from '../dist/museum/catalog.js';
import {coverRows, doublePixels, drawBitmap} from '../dist/bitmap.js';
import {createVisit} from '../dist/museum/visit.js';
import {createWorkshops, workshops} from '../dist/workshop/index.js';
import {workshopRecords} from '../dist/workshop/records.js';
import {cutRecord, pressingSpeed} from '../dist/workshop/record.js';

const titles = {
  jacquard: 'Punch a pattern',
  binary: 'Follow the carry',
  baby: 'Write a tiny program',
  arpanet: 'Find another route',
  morris: 'Print a textile',
  icons: 'Draw a desktop icon',
  responsive: 'Make a page fit',
  braun: 'Spin a record',
};
const ids = Object.keys(titles);
const directory = '#museum/workshops';
const storageKey = 'working-museum-workshops-v1';

function checkAudio() {
  const sampleRate = 24000;
  const piano = cutRecord(false, sampleRate), tone = cutRecord(true, sampleRate);
  for (const audio of [piano, tone]) {
    assert(audio instanceof Float32Array);
    assert.equal(audio.length, sampleRate * 10);
    assert(audio.every(v => Math.abs(v) <= 1), 'Clipped or non-finite audio');
    assert(audio.some(v => Math.abs(v) > .01), 'Silent recording');
  }
  assert(!piano.every((v, i) => v === tone[i]), 'The two recordings must sound different');
  const cycles = tone.reduce((n, v, i) => n + (v > 0 && tone[i-1] <= 0 ? 1 : 0), 0);
  assert.equal(cycles / 10, 220, 'Expected a 220 Hz tone');
  assert.equal(Math.round(cycles / 10 * 45 / pressingSpeed), 297);
}

const errors = [];
const virtualConsole = new VirtualConsole().on('jsdomError', error => errors.push(error));
const {window} = new JSDOM('<main></main><div id="study"></div><div id="ds-bench"></div><button id="save"></button>', {
  url: 'https://museum.test/', pretendToBeVisual: true, virtualConsole
});
const {document, localStorage} = window;
const page = document.querySelector('main');
const get = selector => {
  const element = document.querySelector(selector);
  assert(element, 'Missing '+selector);
  return element;
};
const click = selector => get(selector).click();
const action = name => click('[data-action="'+name+'"]');
function range(name, value) {
  const input = get('[data-wd-range="'+name+'"]');
  input.value = value;
  input.dispatchEvent(new window.Event('input', {bubbles:true}));
}

// Change something with each instrument and observe the same value after a reload.
const interactions = {
  jacquard: [() => click('[data-hole="0"]'), '[data-readout]', /10011000/],
  binary: [() => action('example2'), '[data-readout]', /15 \+ 1 = 16/],
  baby: [() => action('run'), '[data-word]', /^3$/],
  arpanet: [() => { action('example2'); action('send'); }, '[data-readout]', /Delivered.*4 hops/],
  morris: [() => range('shift', 9), '.wd-report', /9 pixels/],
  icons: [() => { click('[data-clear]'); click('.wd-pixels button'); }, '.wd-register', /8000/],
  responsive: [() => range('width', 320), '.wd-view-bar', /1 column.*320 px/],
  braun: [() => { click('[data-audio="tone"]'); click('[data-speed="high"]'); }, '.wr-listen', /297 Hz.*7\.4 seconds/],
};

function checkDirectory(lab, visit) {
  assert.deepEqual(new Set(workshops.keys()), new Set(ids));
  assert.deepEqual(new Set(Object.keys(workshopRecords)), new Set(ids));
  assert.equal(lab.render(page), 'Workshops');
  const cards = [...page.querySelectorAll('.wk-card')];
  assert.equal(cards.length, ids.length);
  const prints = new Set();
  for (const id of ids) {
    const w = workshops.get(id), record = visit.index.get(w.key);
    assert.equal(w.id, id);
    assert.equal(w.title, titles[id]);
    assert.equal(w.key, w.collection+'/'+id);
    assert.equal(record.collection, w.collection);
    assert.equal(lab.find(w.key), w);
    assert.equal(w.href, directory+'/'+id);
    const partner = workshops.get(w.partner);
    assert.equal(partner.partner, id);
    assert.notEqual(partner.collection, w.collection);
    assert.equal(w.connection, partner.connection);
    const card = cards.find(el => el.hash === w.href);
    assert.equal(card.querySelector('strong').textContent.trim(), w.title);
    assert(card.textContent.includes(record.title) && card.textContent.includes(record.date));
    const svg = card.querySelector('.wk-cover > svg');
    assert(svg.hasAttribute('viewBox') && svg.childElementCount > 1, id+' cover');
    assert(!svg.querySelector('image, script, foreignObject'), id+' must be a local print');
    assert.doesNotMatch(svg.outerHTML, /undefined|NaN|Infinity/);
    prints.add(svg.outerHTML);
  }
  assert.equal(prints.size, ids.length, 'Each workshop needs its own cover');
}

function checkRooms(lab, visit) {
  for (const [i, id] of ids.entries()) {
    const w = workshops.get(id), record = visit.index.get(w.key), copy = workshopRecords[id];
    lab.room(w.key, record.href, get('#save'));
    assert.equal(get('#wk-shortcut').hash, w.href);
    assert.equal(get('#wk-invite').hash, w.href);
    lab.clearRoom();
    assert(!document.querySelector('#wk-shortcut, #wk-invite'));

    assert.equal(lab.render(page, id), titles[id]);
    assert.equal(get('h1').textContent, w.title+'.');
    assert.equal(get('.wk-path a').hash, directory);
    assert.equal(get('.wk-visit').hash, record.href);
    assert.equal(get('.wk-next').hash, workshops.get(w.partner).href);
    for (const value of [copy.heading, copy.story, copy.distinction, w.connection, w.brief]) {
      assert(value.trim() && page.textContent.includes(value), id+' missing label or story');
    }
    const links = [...page.querySelectorAll('.wk-essay details a')];
    assert(copy.sources.length > 0);
    assert.equal(links.length, copy.sources.length);
    for (const [j, {name, url}] of copy.sources.entries()) {
      assert(name.trim() && links[j].textContent.includes(name));
      assert.equal(new URL(url).protocol, 'https:');
      assert.equal(links[j].href, new URL(url).href);
      assert(links[j].relList.contains('noopener'));
    }

    assert.equal(lab.size, i, 'Viewing a workshop must not save it');
    const [edit, selector, expected] = interactions[id];
    assert.doesNotMatch(get(selector).textContent, expected);
    edit();
    assert.match(get(selector).textContent, expected, id+' control');
    assert.equal(lab.size, i+1);
    assert.equal(lab.latest, w);
    lab.leave();
  }
  assert.deepEqual(visit.recent, [], 'Workshops must not mark exhibits as visited');
  assert.equal(visit.saved.size, 0);
}

function checkReload(visit) {
  const lab = createWorkshops(visit);
  assert.equal(lab.size, ids.length);
  assert.equal(lab.latest.id, ids.at(-1));
  page.innerHTML = lab.myWork();
  assert.equal(page.querySelectorAll('.wk-cover > svg').length,8);
  assert.equal(page.querySelectorAll('.wk-proof').length,6);
  assert.match(get('.wk-icons').closest('a').textContent,/black pixel/);
  assert.match(get('.wk-baby').closest('a').textContent,/Line 05/);
  assert.deepEqual([...page.querySelectorAll('.wk-card')].map(card => card.hash),
    ids.toReversed().map(id => workshops.get(id).href), 'Most recent work first');
  for (const [id, [, selector, expected]] of Object.entries(interactions)) {
    lab.render(page, id);
    assert.match(get(selector).textContent, expected, id+' restored');
    lab.leave();
  }
  const w = workshops.get('jacquard');
  lab.room(w.key, visit.link(w.key), get('#save'));
  lab.clearRoom();
  const reopened = createWorkshops(visit);
  assert.equal(reopened.latest, undefined, 'Return to an exhibit clears workshop resume');
  assert.equal(reopened.size, ids.length, 'Previous edits are still on the workbench');
}

// Instrument only the browser APIs needed for playback and teardown.
const frames = new Set(), playback = [];
class AudioContext {
  currentTime = 0;
  createGain() { return {gain:{}, connect(){}}; }
  createBuffer() { return {copyToChannel(){}}; }
  createBufferSource() {
    return {playbackRate:{}, connect(){}, disconnect(){},
      start(){ playback.push('start'); }, stop(){ playback.push('stop'); }};
  }
  async resume() {}
  async close() { playback.push('close'); }
}

async function checkPlayer(visit) {
  const lab = createWorkshops(visit);
  lab.render(page, 'braun');
  assert.equal(frames.size, 0, 'Restoring an edit must not start playback');
  click('.wr-play');
  await Promise.resolve();
  assert.deepEqual(playback, ['start']);
  assert.equal(frames.size, 1);
  lab.leave();
  lab.leave();
  assert.deepEqual(playback, ['start','stop','close']);
  assert.equal(frames.size, 0, 'Leaving must cancel playback animation');
}

function checkDrawing(visit) {
  assert.deepEqual(doublePixels([0x81,0x42]),[0xc003,0xc003,0x300c,0x300c]);
  localStorage.removeItem(storageKey);
  drawBitmap(page);
  click('.pixel-board button');
  const mac=coverRows();
  assert.equal(mac[0],0x80);
  const lab=createWorkshops(visit);
  lab.render(page,'jacquard');
  assert.equal(get('[data-hole="0"]').getAttribute('aria-pressed'),'true');
  click('[data-hole="1"]');
  lab.leave();
  lab.render(page,'icons');
  assert.equal(get('[data-template="3"]').getAttribute('aria-pressed'),'true');
  assert.match(get('.wd-register').textContent,/C000/);
  click('[data-invert]');
  lab.leave();
  assert.deepEqual(coverRows(),mac);
  lab.render(page,'jacquard');
  assert.equal(get('[data-hole="1"]').getAttribute('aria-pressed'),'true');
  lab.leave();
}
function checkStorage(visit) {
  localStorage.setItem(storageKey, '{');
  assert.equal(createWorkshops(visit).size, 0);
  localStorage.setItem(storageKey, JSON.stringify({work:[null,['gone',{}],['icons',null]], resume:'gone'}));
  assert.equal(createWorkshops(visit).size, 0);
  Object.defineProperty(globalThis, 'localStorage', {configurable:true, get(){throw new Error('Blocked');}});
  const lab = createWorkshops(visit);
  lab.render(page, 'binary');
  action('example2');
  lab.leave();
  lab.render(page, 'binary');
  assert.match(get('[data-readout]').textContent, /15 \+ 1 = 16/);
  lab.leave();
  assert.equal(lab.size, 1, 'Blocked storage still permits in-memory edits');
}

window.HTMLCanvasElement.prototype.getContext = () => null;
const globals = {
  document, localStorage, AudioContext, matchMedia: () => ({matches:false}),
  requestAnimationFrame(callback) { frames.add(callback); return callback; },
  cancelAnimationFrame(callback) { frames.delete(callback); },
};
const previous = Object.getOwnPropertyDescriptors(globalThis);
try {
  for (const [name, value] of Object.entries(globals)) {
    Object.defineProperty(globalThis, name, {configurable:true, value});
  }
  const {rooms} = await import('../dist/collection.js');
  const visit = createVisit(createCatalog(rooms).flatMap(c => c.items));
  const lab = createWorkshops(visit);
  checkAudio();
  checkDirectory(lab, visit);
  checkRooms(lab, visit);
  checkReload(visit);
  await checkPlayer(visit);
  checkDrawing(visit);
  checkStorage(visit);
  if (errors.length) throw new AggregateError(errors, 'Workshop DOM errors');
  console.log('Verified eight workshop instruments, covers, stories, source links, exhibit pairs, restored edits, audio and cleanup.');
} finally {
  window.close();
  for (const name of Object.keys(globals)) {
    if (previous[name]) Object.defineProperty(globalThis, name, previous[name]);
    else delete globalThis[name];
  }
}
