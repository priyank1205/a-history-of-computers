import {glyph} from './artwork.js';

export function dial(){
  return `<div class="tm-wheel" aria-hidden="true" title="Turn to change date"><div class="tm-rim"><div class="tm-knob"><span></span></div></div></div>`;
}
export function tuner(){
  return `<div class="tm-tuner">
    <div class="tm-stepper">
      <button type="button" data-tm-step="-1" aria-label="Previous date" title="Previous date (left arrow)">${glyph.back}</button>
      <button type="button" data-tm-step="1" aria-label="Next date" title="Next date (right arrow)">${glyph.forward}</button>
    </div>
    <div class="tm-rail" role="slider" aria-orientation="horizontal" aria-label="Museum timeline" aria-describedby="tm-help" tabindex="0" aria-valuemin="1">
      <div class="tm-track" aria-hidden="true"></div><div class="tm-needle"></div>
    </div>${dial()}
  </div>`;
}

// The scale gives each museum stop one detent. The tape follows the pointer
// continuously while the exhibition changes only when the nearest date changes.
export function bindTuner(page,list,start,select,pause){
  const rail=page.querySelector('.tm-rail'),track=page.querySelector('.tm-track');
  const knob=page.querySelector('.tm-wheel'),steps=[...page.querySelectorAll('[data-tm-step]')];
  const max=list.length-1,clamp=n=>Math.max(0,Math.min(max,n));
  let index=start,gesture=null,wheel=0,lastWheel=0;
  track.innerHTML=list.map(s=>`<div class="tm-tick"><b class="${s.date.length>6?'tm-era':''}">${s.date}</b><span></span></div>`).join('');
  rail.setAttribute('aria-valuemax',max+1);

  function position(value){
    track.style.setProperty('--at',value);
    knob.style.setProperty('--turn',((value-start)*30-32)+'deg');
  }
  function set(next,moving=false){
    const previous=index;
    index=clamp(Math.round(next));
    track.children[previous]?.classList.remove('on');
    track.children[index].classList.add('on');
    rail.setAttribute('aria-valuenow',index+1);
    rail.setAttribute('aria-valuetext',list[index].date+', '+list[index].title);
    steps[0].disabled=index===0;
    steps[1].disabled=index===max;
    position(moving?clamp(next):index);
    if(previous!==index)select(index,moving);
  }
  set(start);
  function step(delta){pause();set(index+delta);}
  for(const b of steps)b.onclick=()=>step(Number(b.dataset.tmStep));
  function keys(e){
    if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||gesture||document.querySelector('dialog[open]'))return;
    const slider=e.target===rail;
    const delta={ArrowLeft:-1,ArrowRight:1,...(slider?{ArrowUp:1,ArrowDown:-1,Home:-max,End:max,PageDown:-5,PageUp:5}:{})}[e.key];
    if(typeof delta==='number'){e.preventDefault();step(delta);}
  }
  window.addEventListener('keydown',keys);

  function onWheel(e){
    if(e.ctrlKey||e.metaKey||gesture)return;
    const across=Math.abs(e.deltaX)>Math.abs(e.deltaY);
    if(!across&&document.activeElement!==rail&&e.currentTarget!==knob)return;
    e.preventDefault();
    const now=performance.now(),distance=(across?e.deltaX:e.deltaY)*(e.deltaMode===1?18:1);
    if(now-lastWheel>180||Math.sign(wheel)!==Math.sign(distance))wheel=0;
    lastWheel=now;wheel+=distance;
    if(Math.abs(wheel)>=50){step(Math.sign(wheel));wheel=0;}
  }
  for(const element of [rail,knob]){
    const turning=element===knob;
    element.addEventListener('wheel',onWheel,{passive:false});
    element.onpointerdown=e=>{
      if(e.button!==0||!e.isPrimary||gesture)return;
      pause();
      const rect=element.getBoundingClientRect();
      const cx=rect.x+rect.width/2,cy=rect.y+rect.height/2;
      const angle=(x,y)=>Math.atan2(y-cy,x-cx)*180/Math.PI;
      gesture={id:e.pointerId,element,x:e.clientX,y:e.clientY,cx,angle,prev:angle(e.clientX,e.clientY),
        linear:Math.hypot(e.clientX-cx,e.clientY-cy)<rect.width*.23,
        value:index,offset:index,unit:track.firstElementChild.getBoundingClientRect().width};
      element.setPointerCapture(e.pointerId);
      page.classList.add('tm-moving');
      if(!turning)rail.focus({preventScroll:true});
    };
    element.onpointermove=e=>{
      const g=gesture;
      if(g?.element!==element||g.id!==e.pointerId)return;
      const dx=e.clientX-g.x,dy=e.clientY-g.y;
      if(!g.drag&&Math.hypot(dx,dy)<4)return;
      g.drag=true;
      if(turning&&!g.linear){
        const angle=g.angle(e.clientX,e.clientY);
        g.value=clamp(g.value+((angle-g.prev+540)%360-180)/30);
        g.prev=angle;
      }else g.value=g.offset+(turning?(dx-dy)/19:-dx/g.unit);
      set(g.value,true);
    };
    const end=e=>{
      const g=gesture;
      if(g?.element!==element||g.id!==e.pointerId)return;
      gesture=null;
      page.classList.remove('tm-moving');
      if(e.type==='pointerup'&&!g.drag){
        set(g.offset+(turning?(e.clientX<g.cx?-1:1):Math.round((e.clientX-g.cx)/g.unit)));
      }else position(index);
    };
    element.onpointerup=element.onpointercancel=element.onlostpointercapture=end;
  }
  return {set,leave:()=>window.removeEventListener('keydown',keys)};
}
