import { history, eras, eraFor } from '../history-data.js';
import { plates, previews } from '../artwork.js';
import { jackets } from './artwork.js';
import { eras as designEras, studios } from '../design/guide.js';
import { images, studies } from '../design/artwork.js';

// Extra names visitors might use when they don't know an object's title.
const aliases = {
  table: 'counting board tokens counters arithmetic',
  antikythera: 'ancient Greece astronomy gears calendar',
  'place-value': 'India Indian numerals decimal numbers',
  'slide-rule': 'analog analogue calculator logarithms',
  pascaline: 'Pascaline adding machine gears mechanical calculator',
  jacquard: 'punch cards punched cards fabric textile weaving',
  'analytical-engine': 'Ada Lovelace programming punched cards',
  tape: 'Turing machine algorithms',
  binary: 'half adder bits logic gates',
  eniac: 'vacuum tubes programming',
  core: 'RAM storage',
  fortran: 'programming languages software',
  planar: 'IC silicon chips semiconductor',
  ctss: 'terminal keyboard timesharing',
  system360: 'mainframe System360',
  arpanet: 'internet networking',
  chip4004: 'microprocessor CPU chip',
  alto: 'GUI bitmap pixels desktop mouse',
  altair: 'PC personal computer kit',
  internet: 'TCPIP networking packets',
  web: 'WWW WorldWideWeb hyperlinks internet browser',
  param: 'Indian supercomputer',
  mobile: 'smartphone mobile phone touchscreen Apple',
  accelerator: 'GPU AI artificial intelligence machine learning chips',
  exascale: 'supercomputer supercomputing',
  amphora: 'ancient Greek Greece pottery vase ceramics clay jar',
  type: 'print printing press letterpress typography book',
  thonet: 'furniture bentwood cafe chair',
  morris: 'printing patterns textile fabric arts crafts',
  tiffany: 'stained glass lighting art nouveau',
  bauhaus: 'lighting modernism',
  plywood: 'mid-century furniture LCW molded wood',
  braun: 'mid-century SK4 radio audio turntable music vinyl record player',
  lota: 'Indian water vessel',
  sketchpad: 'CAD computer aided design drawing graphics',
  mouse: 'computer mouse Fitts law pointer pointing device',
  valentine: 'red typewriter keyboard',
  walkman: 'portable music audio cassette headphones',
  star: 'GUI graphical interface printer office',
  icons: 'interface bitmap pixel art camera',
  oxo: 'accessibility inclusive design ergonomics kitchen',
  hypertext: 'WWW world wide web first browser hyperlinks',
  start: 'Windows95 desktop operating system',
  ipod: 'portable music audio MP3 player',
  touch: 'smartphone mobile phone touchscreen multitouch pinch gestures',
  responsive: 'RWD CSS media queries layout mobile tablet web development',
  material: 'UI design system floating action button',
  access: 'accessibility inclusive design color colour legibility',
  copilot: 'AI artificial intelligence generative AI writing assistant',
};

// SVG image documents are isolated from the live controls and their fragment IDs.
function studioImage({ id, lab }) {
  const defaults = lab.controls.map(() => 0);
  const src = images[id] || studies[id + '-' + defaults.join('')];
  if (src) return src;
  const svg = lab.render(defaults)
    .replace(/<style>[\s\S]*?<\/style>/g, '')
    .replace(/ (?:tabindex|role|aria-label|data-[\w-]+)="[^"]*"/g, '')
    .replace(/ds\d+-/g, 'preview-');
  return 'data:image/svg+xml,' + encodeURIComponent(svg).replaceAll("'", '%27');
}

function computerItem(room) {
  const { id, date, year, topic, region } = room;
  const { title, summary, people, purpose } = history[id];
  const plate = plates.find(p => p.room === id);
  return {
    id, title, date, year, summary, kind: 'Exhibit', href: '#' + id,
    keywords: [people, purpose, topic, region, eras[eraFor(id)].title, plate?.name, aliases[id]],
    modelPreview: !plate, image: plate?.src || previews[id],
  };
}

function designItem(studio) {
  const { id, title, date, year, summary, kind, by, hook, theme } = studio;
  const image=studioImage(studio);
  return {
    id, title, date, year, summary, kind, href: '#design/' + id,
    keywords: [by, hook, theme, aliases[id]],
    modelPreview: !images[id] && !image.startsWith('data:image/svg+xml'), image,
  };
}

// Add a collection here with a stable ID, overview route and an adapter from
// its source records. Keep the published IDs stable for bookmarks and progress.
const collections = [
  {
    id: 'computers', name: 'Computers', title: 'A history of computers', href: '#history',
    jacket: jackets.computers, eraCount: eras.length,
    description: 'Move a counter, flip a switch and follow a packet across the internet.',
    items: rooms => rooms.map(computerItem),
  },
  {
    id: 'design', name: 'Design', title: 'A history of design', href: '#design',
    jacket: jackets.design, eraCount: designEras.length,
    description: 'Take apart a chair, turn a scroll wheel and see how small choices shape everyday objects.',
    items: () => studios.map(designItem),
  },
];

export function createCatalog(rooms) {
  return collections.map(({items, ...collection}) => ({
    ...collection,
    items: items(rooms).map(({id, keywords, ...item}) => ({
      ...item, key: collection.id + '/' + id, collection: collection.id,
      keywords: [collection.name, id, item.kind, ...keywords].filter(Boolean).join(' '),
    })),
  }));
}

const normalize = text => text.toLowerCase().normalize('NFD')
  .replace(/[\p{M}'’]/gu, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

// Prefer an exact title, then a phrase, then individual terms across fields.
// Short keywords need word boundaries so 'AI' never matches 'chair'.
export function searchCatalog(items, query = '') {
  const phrase = normalize(query).replace(/\bmac\b/g, 'macintosh');
  if (!phrase) return items.slice();
  const terms = phrase.split(' ');
  return items.map(item => {
    const title = normalize(item.title);
    const headings = title.split(' ');
    const year = Number.isFinite(item.year) ? item.year : '';
    const tags = normalize(item.keywords + ' ' + item.date + ' ' + year).split(' ');
    const body = normalize(item.summary).split(' ');
    let score = title === phrase ? 100 : (' ' + title).includes(' ' + phrase) ? 50 : 0;
    for (const term of terms) {
      const prefix = word => word.startsWith(term);
      if (headings.includes(term)) score += 12;
      else if (tags.includes(term)) score += 7;
      else if (headings.some(prefix)) score += 6;
      else if (term.length > 3 && tags.some(prefix)) score += 3;
      else if (body.includes(term) || (term.length > 3 && body.some(prefix))) score++;
      else return null;
    }
    return {item, score};
  }).filter(Boolean).sort((a, b) => b.score - a.score).map(hit => hit.item);
}
