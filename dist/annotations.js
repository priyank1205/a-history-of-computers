const layer=document.getElementById('annotation-layer');
const pins=new Map();
export function annotate(items,canvas){
  const stage=layer.getBoundingClientRect(),bounds=canvas.getBoundingClientRect();
  for(const [key,el] of pins)if(!items.some(item=>item.key===key)){el.remove();pins.delete(key)}
  for(const item of items){
    let el=pins.get(item.key);
    if(!el){el=document.createElement('div');el.className='annotation';el.append(document.createElement('span'));layer.append(el);pins.set(item.key,el)}
    el.firstChild.textContent=item.label;
    const x=item.x+bounds.left-stage.left,y=item.y+bounds.top-stage.top;
    el.hidden=x<14||x>stage.width-14||y<18||y>stage.height-22;
    el.className='annotation '+(item.side||'above');
    el.style.left=x+'px';el.style.top=y+'px';
  }
}
