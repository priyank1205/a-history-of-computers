const tau=Math.PI*2, length=10, beat=length/16;
export const pressingSpeed=100/3;
const rate=rpm=>rpm/pressingSpeed;
const time=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;

// An original four-bar phrase. Render it at a fixed sample rate once, then
// change the read speed of the entire recording, including transients.
export function cutRecord(tone=false, sampleRate=24000){
  const samples=new Float32Array(sampleRate*length);
  if(tone){
    for(let i=0;i<samples.length;i++)samples[i]=.22*Math.sin(tau*220*i/sampleRate);
    return samples;
  }
  function note(start,midi,gain,decay,timbre){
    const frequency=440*2**((midi-69)/12);
    const offset=Math.round(start*sampleRate*beat);
    const size=Math.min(samples.length,Math.ceil(decay*sampleRate*6));
    for(let i=0;i<size;i++){
      const t=i/sampleRate,x=tau*frequency*t;
      const wave=Math.sin(x+.58*timbre*Math.exp(-13*t)*Math.sin(2*x))+
        .28*Math.sin(x*2.001)*Math.exp(-4*t)+timbre*.09*Math.sin(3*x)*Math.exp(-9*t);
      samples[(offset+i)%samples.length]+=wave*gain*Math.min(1,t/.009)*Math.exp(-t/decay)*Math.min(1,(size-i)/100);
    }
  }
  const chords=[[53,57,60,64],[53,55,59,64],[52,55,59,62],[52,55,58,61]];
  chords.forEach((voicing,i)=>{
    const root=[38,43,36,33][i];
    note(i*4,root,.19,.34,.32);
    note(i*4+2.47,root+7,.105,.21,.35);
    voicing.forEach((pitch,j)=>{
      note(i*4+.05+j*.014,pitch,.051,.51,.42);
      note(i*4+2.7+j*.013,pitch,.035,.23,.55);
    });
  });
  for(const [at,pitch] of [[.54,69],[1,72],[1.71,76],[2,74],[3.15,69],[4.07,71],[5.05,67],[5.64,69],[6.08,71],[7.6,64],[8,67],[9.04,71],[9.68,74],[10,76],[11.53,74],[12.14,73],[13.64,70],[14.11,69],[15.40,64]]){
    note(at,pitch,.135,.27,1);
  }
  let seed=310;
  for(let j=0;j<32;j++){
    const pos=Math.round((j*.5+(j%2?.075:0))*beat*sampleRate);
    let last=0;
    for(let i=0;i<sampleRate*.13;i++){
      seed=seed*16807%2147483647;
      const noise=seed/1073741824-1,t=i/sampleRate;
      samples[(pos+i)%samples.length]+=(noise-last)*Math.exp(-t*55)*(j%4===2?.046:.018);
      last=noise;
    }
  }
  return samples;
}

const nTimes=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
function player(){
  return `<svg viewBox="0 0 750 464" class="wr-player" aria-label="Top view of a record deck with tonearm, speed switch and volume dial" role="img">
  <defs>
   <linearGradient id="wr-wood"><stop stop-color="#915032"/><stop offset=".13" stop-color="#f3bf7d"/><stop offset=".6" stop-color="#c98847"/><stop offset="1" stop-color="#905030"/></linearGradient>
   <linearGradient id="wr-enamel" x2="0.8" y2="1"><stop stop-color="#faf9ed"/><stop offset=".6" stop-color="#e2dfd1"/><stop offset="1" stop-color="#d5d1c2"/></linearGradient>
   <linearGradient id="wr-metal" x2="0" y2="1"><stop stop-color="#fdfcf7"/><stop offset=".5" stop-color="#b0aca4"/><stop offset="1" stop-color="#80786e"/></linearGradient>
   <linearGradient id="wr-rod"><stop stop-color="#77756d"/><stop offset=".26" stop-color="#e7e4d7"/><stop offset=".38" stop-color="#fff"/><stop offset="1" stop-color="#a39f96"/></linearGradient>
   <radialGradient id="wr-dial" cx=".35" cy=".25"><stop stop-color="#fffeef"/><stop offset=".9" stop-color="#e4e1d5"/><stop offset="1" stop-color="#b8b4aa"/></radialGradient>
   <pattern id="wr-grain" width="5" height="36" patternUnits="userSpaceOnUse"><path stroke="#74431e" stroke-width=".7" opacity=".34" fill="none" d="M1 -1q4 26 0 38M4 -1q-2 21 0 38"/></pattern>
   <pattern id="wr-grill" x="0" y="0" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.85" fill="#35342e"/></pattern>
   <filter id="wr-lift" width="160%" height="175%" x="-30%" y="-25%"><feDropShadow dx="3" dy="5" stdDeviation="3" flood-color="#443425" flood-opacity=".34"/></filter>
  </defs>
  <g fill="url(#wr-enamel)" stroke="#b6b2a7"><rect x="16" y="14" width="718" height="436" rx="4"/><rect x="32" y="17" width="686" height="430" rx="2" stroke="#fffef7"/></g>
  ${[14,717].map(x=>`<rect x="${x}" y="12" width="19" height="440" fill="url(#wr-wood)" rx="3"/><rect x="${x}" y="12" width="19" height="440" fill="url(#wr-grain)"/>`).join('')}
  <rect x="515" y="40" width="81" height="380" fill="url(#wr-grill)"/>
  <g transform="translate(250 226)">
    <circle r="204" fill="#8c8984" filter="url(#wr-lift)"/><circle r="201" fill="url(#wr-metal)" stroke="#fdfbf3"/>
    <circle r="197" fill="#151617"/><circle r="191" fill="#222222"/>
    ${nTimes(79,i=>`<circle r="${190-i*1.56}" fill="none" stroke="${i%12===0?'#101011':'#414143'}" stroke-width="${i%12===0?2.2:.65}"/>`)}
    <path d="M0 0 -184 -58A193 193 0 0 1 -112 -157Z M0 0 184 58A193 193 0 0 1 112 157Z" fill="#a5a8b4" opacity=".09"/>
    <path d="M0 0 -168 -96A193 193 0 0 1 -142 -131Z M0 0 168 96A193 193 0 0 1 142 131Z" fill="#edeafb" opacity=".07"/>
    <g data-label>
      <circle r="65" fill="#ed4b1a" stroke="#151311" stroke-width="3"/><path d="M-60 -15A62 62 0 0 1 60 -15Z" fill="#ffcc8b"/>
      <g fill="#261b14" text-anchor="middle"><text y="-28" font-family="Geist" font-size="16" font-weight="720" letter-spacing="2">SIDE A</text>
      <text y="29" font-family="Geist Mono" font-size="13">33⅓ RPM</text><text y="45" font-family="Geist" font-size="9" font-weight="600">MONO</text></g>
      <circle cx="0" cy="-182" r="4" fill="#f36a3e"/>
    </g>
    <circle r="9" fill="#282723"/><circle r="6" fill="url(#wr-dial)"/>
  </g>
  <g transform="translate(479 88)"><circle r="28" fill="#393733"/><circle r="23" fill="url(#wr-dial)"/></g>
  <g data-arm transform="rotate(0 479 88)" filter="url(#wr-lift)">
    <rect x="471" y="36" width="16" height="315" rx="6" fill="url(#wr-rod)" stroke="#807b70"/>
    <rect x="463" y="32" width="32" height="42" rx="4" fill="url(#wr-rod)"/><circle cx="479" cy="88" r="13" fill="url(#wr-dial)"/>
    <path d="M465 322h28v57l-4 9h-20l-4-9Z" fill="#e8e4da" stroke="#807e78"/>
    <path d="M471 379h16v6h-16Z" fill="#d4411a"/>
  </g>
  <g fill="#393938" font-family="Geist Mono" font-size="13" text-anchor="middle">
   <rect x="625" y="46" width="64" height="180" fill="#d3cebf" stroke="#afad9e"/>
   ${nTimes(25,i=>`<path d="M632 ${64+i*6}h${i%4?7:15}" stroke="#292827" stroke-width="1"/>`)}
   ${nTimes(7,i=>`<text x="666" y="${69+i*24}">${88+3*i}</text>`)}
   <path d="M623 124h68" stroke="#bb3612" stroke-width="3"/>
   <g filter="url(#wr-lift)"><circle cx="657" cy="277" r="33" fill="url(#wr-dial)" stroke="#ada998"/><path data-hand d="M657 252v8" stroke="#41433b" stroke-width="3"/></g>
   <rect x="621" y="342" width="74" height="45" fill="#8b887c" rx="4"/>
   <rect data-switch x="623" y="344" width="35" height="41" rx="3" fill="url(#wr-metal)"/>
   <text x="638" y="410">33</text><text x="680" y="410">45</text>
  </g></svg>`;
}
const triangle='<path d="M7 4 20 12 7 20Z"/>';
export const recordWorkshop={
  title:'Spin a record',
  brief:'Play the same groove at two speeds. Listen for what changes besides the tempo.',
  mount(host,initial,save){
    let rpm=initial?.rpm===45?45:pressingSpeed;
    let tone=initial?.tone===true;
    let volume=Number.isFinite(initial?.volume)?Math.min(1,Math.max(0,initial.volume)):.58;
    let ctx,source,gain,on=false,offset=0,base=0,raf=0,running=false,closed=false;
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    const keep=()=>save({rpm,tone,volume});
    const cuts=new Map();
    const samples=()=>{if(!cuts.has(tone))cuts.set(tone,cutRecord(tone));return cuts.get(tone);};
    host.innerHTML=`<div class="wr-lab">
      <div class="wr-deck"><div class="wr-art">${player()}<button class="wr-vinyl" aria-label="Play or pause the record" title="Play or pause"></button>
        <button class="wr-toggle" aria-label="45 RPM" title="Switch speeds"></button>
        <div class="wr-dial" tabindex="0" role="slider" aria-valuemin="0" aria-valuemax="100" aria-label="Volume dial" title="Drag up or down to change the volume"></div></div>
       <div class="wr-seek"><div><canvas aria-hidden="true" width="960" height="74"></canvas><span class="wr-playhead"></span>
       <input type="range" min="0" max="1000" value="0" aria-label="Needle position"></div>
       <p><span data-time></span><span>Original loop · 33⅓ RPM</span></p></div>
      </div>
      <div class="wr-panel">
       <div class="wr-row"><button class="wr-play"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${triangle}</svg><span>Play record</span></button><button class="wr-home">Start over</button></div>
       <div class="wr-setting"><h3>On the record</h3><div role="group" aria-label="Recording"><button data-audio="music">Electric piano</button><button data-audio="tone">Test tone</button></div></div>
       <div class="wr-setting"><h3>Turntable speed</h3><div role="group" aria-label="Turntable speed"><button data-speed="low">33⅓ RPM</button><button data-speed="high">45 RPM</button></div></div>
       <label class="wr-level">Volume <input type="range" min="0" max="100" value="${Math.round(volume*100)}" aria-label="Record volume"></label>
       <div class="wr-listen" role="status"><strong></strong><p></p></div>
       <div class="wr-warning" hidden>Audio isn’t available here. The moving needle, waveform and readings still show the effect.</div>
      </div></div>`;
    const q=sel=>host.querySelector(sel);
    const seek=q('.wr-seek input');
    const dial=q('.wr-dial'),slider=q('.wr-level input');
    function paintLevel(){
      slider.value=Math.round(100*volume);
      dial.setAttribute('aria-valuenow',slider.value);
      dial.setAttribute('aria-valuetext',slider.value+'%');
      q('[data-hand]').setAttribute('transform',`rotate(${(volume-.5)*280} 657 277)`);
    }
    function setLevel(percent){
      volume=Math.max(0,Math.min(100,percent))/100;
      if(gain)gain.gain.setTargetAtTime(.4*volume,now(),.015);
      paintLevel();keep();
    }
    let turn;
    dial.onpointerdown=e=>{
      if(e.button!==0||!e.isPrimary)return;
      turn={y:e.clientY,start:volume*100,id:e.pointerId};
      dial.setPointerCapture(e.pointerId);
    };
    dial.onpointermove=e=>{
      if(turn&&turn.id===e.pointerId)setLevel(Math.round(turn.start+turn.y-e.clientY));
    };
    dial.onlostpointercapture=()=>{turn=null;};
    dial.onkeydown=e=>{
      const step={ArrowUp:5,ArrowRight:5,ArrowDown:-5,ArrowLeft:-5,Home:-100,End:100}[e.key];
      if(step){e.preventDefault();setLevel(100*volume+step);}
    };
    paintLevel();
    const now=()=>ctx?ctx.currentTime:performance.now()/1000;
    const position=()=>on?(offset+(now()-base)*rate(rpm))%length:offset;
    function waveform(){
      const c=q('canvas'),pen=c.getContext('2d'),data=samples();
      if(!pen)return;
      pen.clearRect(0,0,c.width,c.height);pen.fillStyle='#625e55';
      for(let i=0;i<320;i++){
        let peak=0;
        const start=i*750;
        for(let s=start;s<start+750;s+=3)peak=Math.max(peak,Math.abs(data[s]));
        const h=Math.min(36,1+peak*76);
        pen.fillRect(i*3,37-h,2,2*h);
      }
    }
    let angle=0,clock=0;
    function frame(){
      const t=position(),fraction=t/length;
      const current=now();
      if(on&&clock)angle=(angle+Math.max(0,current-clock)*6*rpm)%360;
      clock=on?current:0;
      const degree=reduce.matches?0:angle;
      q('[data-label]').setAttribute('transform',`rotate(${degree})`);
      q('[data-arm]').setAttribute('transform',`rotate(${!on&&!offset?0:20+fraction*22} 479 88)`);
      seek.value=Math.round(fraction*1000);
      seek.setAttribute('aria-valuetext',`${(t/rate(rpm)).toFixed(1)} seconds`);
      q('.wr-playhead').style.left=fraction*100+'%';
      q('[data-time]').textContent=time(t/rate(rpm))+' / '+time(Math.round(length/rate(rpm)));
      if(on)raf=requestAnimationFrame(frame);
    }
    function update(){
      cancelAnimationFrame(raf);
      q('.wr-vinyl').setAttribute('aria-pressed',on);
      q('.wr-play span').textContent=on?'Pause':'Play record';
      q('.wr-play svg').innerHTML=on?'<path d="M5 4h5v16H5zm9 0h5v16h-5z"/>':triangle;
      q('.wr-toggle').setAttribute('aria-pressed',rpm===45);
      q('[data-switch]').setAttribute('x',rpm===45?658:623);
      for(const b of host.querySelectorAll('[data-speed]'))b.setAttribute('aria-pressed',(rpm===45)===(b.dataset.speed==='high'));
      for(const b of host.querySelectorAll('[data-audio]'))b.setAttribute('aria-pressed',tone===(b.dataset.audio==='tone'));
      q('.wr-listen strong').textContent=(tone?`${Math.round(220*rate(rpm))} Hz`:`${(96*rate(rpm)).toFixed(rpm===45?1:0)} BPM`)+` · ${(length/rate(rpm)).toFixed(1)} seconds`;
      q('.wr-listen p').textContent=rpm===45
        ?'The needle meets 35% more groove each second. The pitch rises by the same factor, and ten seconds of sound fit into 7.4 seconds.'
        :'One turn takes 1.8 seconds. This is the speed the recording was made for. Switch to 45 RPM and watch the duration change.';
      frame();
    }
    function silence(){if(source){source.stop();source.disconnect();source=null;}}
    function start(){
      silence();base=now();
      if(!ctx||!on)return;
      const data=samples(),buf=ctx.createBuffer(1,data.length,24000);
      buf.copyToChannel(data,0);source=ctx.createBufferSource();source.buffer=buf;
      source.loop=true;source.playbackRate.value=rate(rpm);source.connect(gain);
      source.start(0,offset);
    }
    function pause(){offset=position();on=false;silence();update();}
    q('.wr-play').onclick=async()=>{
      if(running)return;
      if(on){pause();return;}
      running=true;
      try{
        if(!ctx){
          ctx=new AudioContext();gain=ctx.createGain();gain.gain.value=.4*volume;gain.connect(ctx.destination);
        }
        await ctx.resume();
      }catch{
        ctx?.close().catch(()=>{});ctx=null;gain=null;
        if(!closed)q('.wr-warning').hidden=false;
      }finally{running=false;}
      if(closed||document.hidden)return;
      on=true;start();keep();update();
    };
    q('.wr-vinyl').onclick=()=>q('.wr-play').click();
    q('.wr-home').onclick=()=>{angle=0;on=false;silence();offset=0;update();};
    slider.oninput=e=>setLevel(+e.target.value);
    q('.wr-toggle').onclick=()=>q(rpm===45?'[data-speed="low"]':'[data-speed="high"]').click();
    seek.oninput=()=>{offset=Math.min(length-.001,+seek.value*length/1000);if(on)start();update();};
    for(const b of host.querySelectorAll('[data-speed]'))b.onclick=()=>{
      offset=position();base=now();rpm=b.dataset.speed==='high'?45:pressingSpeed;
      if(source)source.playbackRate.setValueAtTime(rate(rpm),base);
      keep();update();
    };
    for(const b of host.querySelectorAll('[data-audio]'))b.onclick=()=>{
      offset=position();tone=b.dataset.audio==='tone';waveform();if(on)start();keep();update();
    };
    const hide=()=>{if(document.hidden&&on)pause();};
    document.addEventListener('visibilitychange',hide);
    waveform();update();
    return ()=>{closed=true;cancelAnimationFrame(raf);silence();document.removeEventListener('visibilitychange',hide);ctx?.close().catch(()=>{});};
  }
};
