// A single tick runs from 000009 to 000010 (or 000099 to 000100).
// Replay goes backwards in time. The historical input mechanism is one-way.
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
export function movement(t,chain){
 const input=smooth(0,.56,t),tens=smooth(.51,.80,t),hundreds=chain?smooth(.77,.97,t):0;
 return {input,tens,hundreds,lever:1-smooth(.44,.70,t),secondLever:chain?1-smooth(.72,.94,t):0,
 digits:[0,0,0,Number(chain&&hundreds>.58),chain?(tens>.58?0:9):Number(tens>.58),input>.78?0:9]};
}
export const cameraDefault=()=>({angle:0,zoom:1,pitch:0});
export const initial=()=>({place:'table',group:0,markerRow:'ten',quantity:10,t:0,cut:false,chain:false,speed:1,cameras:{table:cameraDefault(),machine:cameraDefault(),inside:cameraDefault()},origin:null});
export function restore(){
 const base=initial();try{
 const data=JSON.parse(localStorage.getItem('computing-study-v2')||sessionStorage.getItem('computing-study-v1')||'null');if(!data)return base;
 for(const key of ['place','group','quantity','markerRow','t','cut','chain','speed','origin'])if(Object.hasOwn(data,key))base[key]=data[key];
 for(const key of ['table','machine','inside'])Object.assign(base.cameras[key],data.cameras?.[key]||{});
 base.group=clamp(Math.floor(Number(base.group)||0),0,2);base.quantity=[10,11,12].includes(Number(base.quantity))?Number(base.quantity):10;base.t=clamp(Number(base.t)||0,0,1);
 base.place=base.place==='machine'?'machine':'table';base.markerRow=base.markerRow==='one'?'one':'ten';base.cut=!!base.cut;base.chain=!!base.chain;base.speed=[1,.5,.25].includes(Number(base.speed))?Number(base.speed):1;
 for(const camera of Object.values(base.cameras)){camera.angle=Number.isFinite(Number(camera.angle))?Number(camera.angle):0;camera.pitch=clamp(Number(camera.pitch)||0,-.38,.4);camera.zoom=clamp(Number(camera.zoom)||1,.7,2.5);}
 }catch{}return base;
}
export function stored(state){const value=JSON.stringify(state);try{sessionStorage.setItem('computing-study-v1',value)}catch{}try{localStorage.setItem('computing-study-v2',value)}catch{}}

// Coordinates on the two ruled rows of the interpretive board.
export const rows = { ten: -.68, one: .80 };
export const countValue = (state) => state.group < 2 ? state.quantity :
  state.quantity - 10 + (state.markerRow === 'one' ? 1 : 10);
export function counterPosition(i, count, grouped) {
  const split = i < 6;
  const j = split ? i : i - 6;
  const slots = split ? 6 : count - 6;
  const cols = Math.ceil(slots / 2);
  const x = (split ? -1.16 : 1.23) + ((j % cols) - (cols - 1) / 2) * .54;
  const z = rows.one + (Math.floor(j / cols) - .5) * .55 + .025 * Math.sin(i * 2);
  const perRow = Math.ceil(count / 2);
  const endX = ((i % perRow) - (perRow - 1) / 2) * .55 + .23;
  const endZ = rows.one + (Math.floor(i / perRow) - .5) * .55;
  return [x + (endX-x) * grouped, z + (endZ-z) * grouped];
}
