import {physicalHistory} from './physical-history.js';
import {digitalHistory} from './digital-history.js';
import {physicalLabs, physicalViews} from './physical-labs.js';
import {digitalLabs} from './digital.js';

export const eras=[
 ['Craft & print','530 BCE – 1455','amphora','A potter can repeat a curve by eye. A printer can take a page apart and reuse every letter. What has to stay the same for a copy to work?', 'amphora type'],
 ['Industry & ornament','1859 – 1901','thonet','Factories made identical parts practical. Designers still had to decide which traces of the hand people would value, pay for and live with.', 'thonet morris tiffany'],
 ['Modern living','1923 – 1958','braun','Glass, plywood and steel changed what a home could look like. An everyday Indian water vessel challenged the idea that good design had to come out of a studio.', 'bauhaus plywood braun lota'],
 ['New interactions','1963 – 1984','walkman','People began to point at pictures, carry music and send documents across an office. The shape of a button mattered as much as the machinery behind it.', 'sketchpad mouse valentine walkman star icons'],
 ['Everyday interfaces','1990 – 2007','ipod','A peeler, a link and a wheel all make a promise about what a hand can do next. How clear is that promise to someone using the product for the first time?', 'oxo hypertext start ipod touch'],
 ['Adaptive systems','2010 – 2023','responsive','Layouts flex to fit a screen. A design system specifies how a button moves. Software suggests what to write. Which decisions should stay with the person using it?', 'responsive material access copilot']
].map(([title,dates,image,text,list],i)=>({title,dates,image,text,ids:list.split(' '),n:i+1}));

// Each pairing is a question about two products, not a claim of direct influence.
const pairs=[
 ['amphora','lota','Carrying water','Look at the space left for a hand. One vessel provides handles. The other asks the curve of the neck to do that work.'],
 ['type','icons','Working on a grid','What makes a mark recognizable when space is scarce? Set letters close together, then try thickening a line within a tiny grid of pixels.'],
 ['thonet','sketchpad','Making copies','Change a repeated part. On a chair, each replacement means making another piece. In a drawing, a single edit can reach every linked instance.'],
 ['morris','responsive','Where the pattern breaks','Watch what happens at a boundary. A print has to meet its neighbor along a seam. A web page can change the number of neighbors in a row.'],
 ['tiffany','access','Designing with light','The glass shade looks different with the bulb off. A word in the same gray can disappear against a different ground. Change the light, then change the paper.'],
 ['bauhaus','material','Light as a clue','A glass stem lets you see through a lamp. In a digital interface a carefully placed shadow suggests which surface sits above the other.'],
 ['plywood','touch','Fitting a body','A curved seat anticipates a posture. A pinch gesture anticipates a particular movement of two fingers. Whose movements does each design assume?'],
 ['braun','star','Showing what is inside','A lid reveals a record. A picture of a document stands in for data. Compare what each surface lets you know before you act.'],
 ['mouse','oxo','The cost of precision','Widen the target, then widen the handle. Both choices can ask less of a hand, but only one can be made after the product has shipped.'],
 ['valentine','copilot','Who wrote that?','Follow the distance between an intention and a sentence. When you hand over the wording as well as the printing, how do you spot a change in meaning?'],
 ['walkman','ipod','Music in a pocket','A cassette gives every track a physical location on a strip of tape. A digital library can reorder the songs. What happens to fast-forward?'],
 ['hypertext','start','Finding the next step','A link offers a route from inside a sentence. Start gives you one dependable place to look. Try to predict the destination before opening it.']
];
export const paths=[
 ['The hand at work','From the curve of a vessel to a gesture on glass.','amphora lota plywood mouse oxo touch'],
 ['A thousand copies','How a repeatable part becomes a system of rules.','type thonet morris sketchpad responsive material'],
 ['Seeing what to do','How light, depth and symbols guide the eye.','tiffany bauhaus braun star icons access'],
 ['Giving up control','Who decides what happens after a click?','valentine walkman hypertext start ipod copilot']
].map(([name,desc,ids],i)=>({name,desc,ids:ids.split(' '),n:i+1}));

export const connections={
 type:['jacquard','Compare the type a compositor arranges with a chain of cards a weaver can rerun. Where does each craft store a pattern?'],
 morris:['jacquard','Morris’s blocks place color on cloth. A Jacquard loom forms a pattern inside the weave. Follow the holes that select the threads.'],
 braun:['altair','Compare two front panels. One gives a listener controls for sound. The other asks a programmer to enter the machine’s bits by hand.'],
 sketchpad:['alto','Drawing with a light pen required a responsive screen. On the Alto, see how storing a page as bits made editing images part of everyday work.'],
 mouse:['alto','Move from the size of a target to the machinery behind it. The Alto couples a mouse to a display whose individual pixels can be rewritten.'],
 valentine:['ctss','A typewriter makes a mark on paper. At a time-sharing terminal, the same gesture sends a request to a computer shared with other people.'],
 star:['alto','Go back to Xerox PARC’s experimental workstation. What had to be built before a document could appear as a movable object on a desk?'],
 icons:['alto','A screen icon is a tiny drawing in memory. Follow the link between a bit and a visible dot in a bitmap display.'],
 hypertext:['web','A short word hides a network address. Follow a link from the browser to the server and back.'],
 start:['ctss','Before a taskbar could show several open jobs, machines had to divide their time between tasks. See how a shared processor switches turns.'],
 ipod:['mobile','A dedicated player puts a library in one hand. See how music, communication and a screen can share a pocket computer.'],
 touch:['mobile','Look underneath a gesture. A phone has to sense the touch, compute a response and refresh the display on a battery.'],
 responsive:['web','One address can deliver the same document to two very different screens. Follow the request before the browser lays out the page.'],
 material:['mobile','A moving surface has to be redrawn. Open the phone to see the hardware that makes a changing interface portable.'],
 access:['web','A browser can draw the same text in many ways. Trace how the document arrives before its colors are chosen.'],
 copilot:['accelerator','A rewrite appears a few words at a time. Explore the parallel arithmetic behind a model’s predictions.']
};

const records={...physicalHistory,...digitalHistory};
export const studios=eras.flatMap(era=>era.ids).map((id,i)=>{
 const [one,two,theme,question]=pairs.find(([one,two])=>id===one||id===two);
 const era=eras.find(e=>e.ids.includes(id));
 return {id,n:i+1,era,...records[id],kind:physicalLabs[id]?'Physical':'Digital',view:physicalViews[id],
  lab:physicalLabs[id]||digitalLabs[id],pair:id===one?two:one,theme,question,bridge:connections[id]};
});
export const lookup=new Map(studios.map(s=>[s.id,s]));
