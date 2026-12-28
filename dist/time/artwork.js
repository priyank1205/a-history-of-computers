const repeat=(n,paint)=>Array.from({length:n},(_,i)=>paint(i)).join('');

// Original exercise in one-bit drawing. Quantize the same camera to three grids.
export function camera(size){
  let path='';
  for(let row=0;row<size;row++)for(let col=0;col<size;col++){
    const x=(col+.5)*32/size,y=(row+.5)*32/size;
    const box=(a,b,c,d)=>x>=a&&x<c&&y>=b&&y<d;
    const r=Math.hypot(x-16,y-17);
    const body=box(2,8,30,26)&&!box(4.5,10.5,27.5,23.5);
    const finder=box(10,4,22,8)&&Math.abs(x-16)<=y-1;
    const shutter=box(4,5.5,8,8);
    const lens=(r>=4.1&&r<6.4)||(r<2.6&&!(x<16&&y<17));
    if(body||finder||shutter||lens||box(24,12,26,14))path+=`M${col} ${row}h1v1h-1z`;
  }
  return path;
}

export function sketch(){
  return `<svg class="tm-sketch" viewBox="0 0 408 337" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="tm-stock" x2=".36" y2="1">
        <stop stop-color="#fffcf1"/><stop offset=".24" stop-color="#fffef5"/><stop offset=".89" stop-color="#f9f6e9"/><stop offset="1" stop-color="#ece6d5"/>
      </linearGradient>
      <linearGradient id="tm-lead" x1="0" x2="1" y1="0" y2=".3">
        <stop stop-color="#34322f"/><stop offset=".4" stop-color="#22201f"/><stop offset="1" stop-color="#3a3731"/>
      </linearGradient>
      <linearGradient id="tm-collar">
        <stop stop-color="#6e624e"/><stop offset=".24" stop-color="#d4cbb3"/><stop offset=".35" stop-color="#faf4d6"/><stop offset=".73" stop-color="#b9af99"/><stop offset="1" stop-color="#655e54"/>
      </linearGradient>
      <linearGradient id="tm-wood"><stop stop-color="#c68546"/><stop offset=".43" stop-color="#ffd39a"/><stop offset="1" stop-color="#a5703a"/></linearGradient>
      <linearGradient id="tm-tape" x2="1" y2=".12"><stop stop-color="#dabc83"/><stop offset=".22" stop-color="#f5da9f"/><stop offset=".74" stop-color="#eacf95"/><stop offset="1" stop-color="#fae3b1"/></linearGradient>
      <pattern id="tm-grid" width="7.6" height="7.6" patternUnits="userSpaceOnUse" x="21" y="23">
        <path d="M0 7.6V0H7.6" stroke="#73a0c5" stroke-opacity=".76" stroke-width="1.05"/>
      </pattern>
      <pattern id="tm-hatch" width=".55" height=".55" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
        <path d="M.28 0v.56" stroke="#efe6c7" stroke-width=".082" opacity=".18"/>
      </pattern>
      <filter id="tm-paper-shade" width="160%" height="160%" x="-28%" y="-25%">
        <feDropShadow dx="1" dy="2" stdDeviation="1" flood-color="#524329" flood-opacity=".34"/>
        <feDropShadow dx="2" dy="8" stdDeviation="7" flood-color="#5c4a2e" flood-opacity=".21"/>
      </filter>
      <filter id="tm-pencil-shade" width="300%" height="160%" x="-100%" y="-18%">
        <feDropShadow dx="3" dy="4" stdDeviation="2.4" flood-color="#35240e" flood-opacity=".35"/>
      </filter>
    </defs>
    <g transform="translate(47 25) rotate(-6 142 145)">
      <g filter="url(#tm-paper-shade)">
        <path d="M0 0H285V279L270 290H0Z" fill="url(#tm-stock)"/>
        <path d="M0 0H285V279L270 290H0Z" fill="url(#tm-grid)"/>
        <path d="M270 290Q273 283 270 276L285 279Z" fill="#fffdec"/>
        <path d="M21 23h243v243H21Z" stroke="#648bb4" opacity=".62"/>
      </g>
      <path d="M83 -9l3 4-2 3 2 4-2 4 2 3-3 4 2 5-2 3 117 5-2-5 2-3-2-5 2-4-1-5 1-4-1-4Z" opacity=".8" fill="url(#tm-tape)"/>
      <g transform="translate(21 23) scale(7.6)">
        <path d="${camera(32)}" fill="url(#tm-lead)"/>
        <path d="${camera(32)}" fill="url(#tm-hatch)" transform="translate(.04 .04)"/>
      </g>
      <g stroke="#514937" opacity=".72" stroke-width="1.35" stroke-linecap="round">
        <path d="M20 253v14m2-5 74 .5 154-1h16m-243-3 6-3m-6 3 5 3m235-3-5-4m5 4-6 4m6-5v13"/>
        <path d="M130 274c6-6 13-3 6 2 11 0-1 11-6 6m13-8c8-8 13-1 1 9l9-1" stroke-width="1.8" transform="rotate(-4 140 277)"/>
      </g>
    </g>
    <g transform="translate(383 33) rotate(17)" filter="url(#tm-pencil-shade)">
      <rect fill="#a55337" width="18" height="25" rx="5" x="-9"/>
      <path d="M-8 6Q-8 0 2 1v22H-8" fill="#e79a76"/>
      <path d="M-10 26H10V234L0 273-10 234Z" fill="url(#tm-wood)"/>
      <path d="M-10 28H10V234L7 231l-4 4-6-5-4 5-3-2Z" fill="#d37903"/>
      <path d="M-9 25H-4V233L-7 235l-2-2Z" fill="#ffd362"/>
      <path d="M-4 25H4V234l-3 2-5-3Z" fill="#f3a914"/>
      <path d="M8 25H10V234L8 232Z" fill="#7d4305"/>
      <path d="M-3 261q3-2 6 0l-3 12Z" fill="#272625"/>
      <rect fill="url(#tm-collar)" x="-10" y="15" width="20" height="25" rx="1"/>
      ${repeat(5,i=>`<path d="M-10 ${17+i*5}h20" stroke="#463b2c" opacity=".62"/>`)}
      <path d="M-8 41v184" stroke="#ffeb9a"/>
    </g></svg>`;
}

export const symbol=(d,fill=false,size=20)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill?'currentColor':'none'}" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7"><path d="${d}"/></svg>`;
export const glyph={
  back:symbol('M6 5v14M18 5 8 12l10 7Z',true),
  forward:symbol('M18 5v14M6 5l10 7-10 7Z',true),
  play:symbol('M6 4.5 19 12 6 19.5Z',true,17),pause:symbol('M6 5h3v14H6zm9 0h3v14h-3z',true,17),
  index:symbol('M8 5h13M8 12h13M8 19h13M3 5h.6M3 12h.6M3 19h.6'),
  time:symbol('M3 12a9 9 0 1 0 9-9 9 9 0 0 0-7 3M12 7v5l3.5 2.5M3 2.5V7h4.5'),
  add:symbol('M12 4v16M4 12h16',false,18),
  close:symbol('M6 6l12 12M6 18 18 6',false,18),
  find:symbol('M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5'),
  link:symbol('M9 15l6-6m-4-2 2-2a4.5 4.5 0 1 1 6 6l-2 2M7 11l-2 2a4.5 4.5 0 0 0 6 6l2-2'),
  full:symbol('M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',false,17)
};
