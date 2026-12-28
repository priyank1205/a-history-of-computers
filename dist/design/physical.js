import * as T from '../vendor/three.module.min.js';
import {createKit} from '../models/kit.js';
import {bodyWidths,neckRadii,gripWidths,copy,letterGaps,tileCounts,offsets,physicalLabs,physicalViews} from './physical-labs.js';
export {physicalLabs,physicalViews};

const pi=Math.PI, circle=2*pi, sides=[-1,1];

function workshop(){
  const k=createKit(), resources=new Set(), release=k.dispose;
  const keep=value=>(resources.add(value),value);
  k.dispose=()=>{for(const r of resources)r.dispose();resources.clear();release();};
  k.mat=(color,properties={})=>keep(new T.MeshStandardMaterial({color,roughness:.46,...properties}));
  k.mesh=(p,geometry,material)=>{
    const m=typeof material==='string'?k.materials[material]:material;
    const o=new T.Mesh(keep(geometry),m);
    o.castShadow=!m.transparent;o.receiveShadow=true;
    p.add(o);return o;
  };
  k.instances=(p,geometry,material,transforms)=>{
    const o=keep(new T.InstancedMesh(keep(geometry),material,transforms.length));
    transforms.forEach((matrix,i)=>o.setMatrixAt(i,matrix));
    o.castShadow=o.receiveShadow=true;p.add(o);return o;
  };
  k.map=(w,h,draw)=>{
    if(typeof document==='undefined')return null;
    const c=document.createElement('canvas');c.width=w;c.height=h;
    const ctx=c.getContext('2d');
    if(!ctx?.ellipse)return null;
    draw(ctx,w,h);
    const tex=keep(new T.CanvasTexture(c));
    tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
    return tex;
  };
  k.lathe=(p,m,profile)=>k.mesh(p,new T.LatheGeometry(profile.map(pt=>new T.Vector2(...pt)),72),m);
  k.hoop=(m,y,r,t,p)=>{const o=k.ring(m,0,y,0,r,t/r,p);o.rotation.x=pi/2;return o;};
  k.curve=(p,m,points,r)=>{
    const path=new T.CatmullRomCurve3(points.map(pt=>new T.Vector3(...pt)));
    return k.mesh(p,new T.TubeGeometry(path,points.length*8,r,14),m);
  };
  k.top=(str,x,y,z,w,p,color='#1d2223')=>{
    const o=k.label(str,x,y,z,w,color,p);o.rotation.x=-pi/2;return o;
  };
  return k;
}

export function buildPhysical(id, values=[]){
  const builder={amphora,type,thonet,morris,tiffany,bauhaus,plywood,braun,lota,valentine,walkman,oxo}[id];
  if(!builder)throw new RangeError(`Unknown design study ${id}`);
  const k=workshop();
  builder(k,physicalLabs[id].controls.map((control,i)=>values[i]??0));
  return k;
}

function oval(ctx,x,y,rx,ry,ink,turn=0){
  ctx.fillStyle=ink;ctx.beginPath();ctx.ellipse(x,y,rx,ry,turn,0,circle);ctx.fill();
}

function amphora(k,[width,handles]){
  const scale=bodyWidths[width], black=k.mat(0x251c19,{roughness:.32});
  const map=k.map(2048,1024,(c,w,h)=>{
    const clay='#cc7548',ink='#211817';
    c.fillStyle=clay;c.fillRect(0,0,w,h);
    for(const [y,size] of [[0,205],[214,7],[232,24],[265,5],[334,6],[348,10],[716,12],[738,5],[812,6],[826,22],[859,5],[940,84]]){
      c.fillStyle=ink;c.fillRect(0,y,w,size);
    }
    for(let i=0;i<32;i++){
      const x=64*i;
      c.strokeStyle=ink;c.lineWidth=8;c.beginPath();
      c.moveTo(x,322);c.lineTo(x+55,322);c.lineTo(x+55,282);c.lineTo(x+20,282);
      c.lineTo(x+20,303);c.lineTo(x+36,303);c.stroke();
      c.fillStyle=ink;c.beginPath();c.moveTo(x,940);c.lineTo(x+34,876);c.lineTo(x+64,940);c.fill();
      oval(c,x+14,781,25,9,ink,-.85);oval(c,x+44,781,25,9,ink,.85);
    }
    // Change the ground across the handle axis, then reverse the two pigments.
    c.fillStyle=ink;c.fillRect(384,358,768,358);
    for(let i=0;i<=8;i++){
      const [figure,line]=i>=2&&i<=4?[clay,ink]:[ink,clay];
      c.save();c.translate(i*256,550);
      if(i%2===0){
        c.translate(0,40);
        for(let j=-4;j<=4;j++){
          c.save();c.rotate(j*.35);oval(c,0,-72,14,58+22*Math.cos(j*.6),figure);c.restore();
        }
        for(const s of sides){
          c.strokeStyle=figure;c.lineWidth=12;c.beginPath();c.arc(38*s,35,32,0,circle);c.stroke();
          oval(c,38*s,35,10,10,figure);
        }
      }else{
        if(i%4===1)c.scale(-1,1);
        c.strokeStyle=figure;c.lineWidth=29;c.beginPath();c.moveTo(-42,10);c.bezierCurveTo(-125,-39,-35,-50,-66,-101);c.stroke();
        oval(c,-76,-94,26,22,figure);oval(c,-103,-94,28,6,figure);oval(c,-83,-100,5,5,line);
        oval(c,5,12,93,56,figure,-.23);
        for(let j=0;j<5;j++)oval(c,25,30-j*13,60,3,line,-.31);
        for(const s of sides){
          c.fillStyle=figure;c.fillRect(21*s,46,7,78);c.fillRect(21*s-18,120,25,7);
        }
      }
      c.restore();
    }
  });
  if(map){map.wrapS=T.RepeatWrapping;map.offset.x=.875;}
  const body=k.mat(map?0xffffff:0xc36d46,{map,roughness:.56});
  k.part('foot','Pedestal foot','A small flared ring spreads the weight where the clay meets the table.',[0,-.34,0],p=>{
    k.lathe(p,black,[[0,.02],[.63,.02],[.64,.1],[.5,.16],[.39,.25],[.38,.32],[0,.32]]);
    k.hoop('copper',.13,.561,.014,p);
    p.scale.set(scale,1,scale);
  });
  k.part('belly','Painted body','Turn the model halfway around. The bird switches from black on clay to clay on black.',[0,0,0],p=>{
    k.lathe(p,body,[[0,.27],[.39,.27],[.55,.38],[.69,.51],[.83,.69],[.96,.91],[1.06,1.15],[1.13,1.4],[1.17,1.65],[1.18,1.89],[1.16,2.09],[1.11,2.27],[1.04,2.41],[.92,2.55],[.78,2.67],[.59,2.78],[.49,2.85],[.46,2.96],[.46,3.12],[.48,3.28],[.5,3.42]]);
    k.lathe(p,black,[[.48,3.42],[.414,3.42],[.396,2.93],[.8,2.4],[.65,1],[0,.35]]);
    p.scale.set(scale,1,scale);
  });
  k.part('mouth','Rolled lip','The reinforced mouth gives a thin wall a sturdier edge.',[0,.43,0],p=>{
    k.lathe(p,black,[[.415,3.38],[.51,3.38],[.61,3.44],[.63,3.52],[.6,3.56],[.433,3.56],[.41,3.53],[.415,3.38]]);
    k.hoop(k.mat(0xc97146),3.45,.61,.012,p);
    p.scale.set(scale,1,scale);
  });
  for(const s of [1,-1].slice(0,2-handles)){
    k.part('grip'+s,s>0?'Right ear':'Left ear','Each loop joins the narrow neck to the fuller shoulder.',[s*.55,.1,0],p=>{
      k.curve(p,black,[[s*.43,3.22,0],[s*.82,3.34,0],[s*1.15,3.25,0],[s*1.23,3.01,0],[s*1.05,2.65,0],[s*.86,2.51,0]],.104);
      p.scale.set(scale,1,scale);
    });
  }
}

function type(k,[word,gap]){
  const metal=k.mat(0x757778,{roughness:.38,metalness:.59}), step=.6+letterGaps[gap];
  const letters=[...copy[word]];
  k.part('stick','Composing stick','The corner keeps individual sorts against a common baseline.',[0,-.27,-.46],p=>{
    k.box('walnut',0,.105,-.69,3.91,.21,1.32,p);
    k.box('walnut',0,.43,-1.29,3.91,.54,.13,p);
    for(const s of sides){
      k.box('oak',s*1.83,.42,-.65,.24,.48,1.14,p);
      k.screw(s*1.83,.67,-.32,p);k.screw(s*1.83,.67,-1,p);
    }
    k.box('brass',0,.194,-.056,3.89,.07,.062,p);
  });
  letters.forEach((ch,i)=>{
    const x=(1.5-i)*step;
    k.part('sort'+i,`${ch} · metal sort`,'Each letter faces backwards. A nick in the shank helps the compositor orient the type by touch.',[(1.5-i)*.28,.37+.16*(i%2),0],p=>{
      k.box(metal,x,.633,-.66,.6,.862,.9,p);
      k.box('iron',x,.741,-.206,.567,.045,.023,p);
      k.box('iron',x,1.055,-.66,.57,.085,.86,p);
      const map=k.map(256,384,c=>{
        c.translate(128,192);c.scale(-1,1);c.textAlign='center';c.textBaseline='middle';
        c.font='bold 352px Georgia,serif';c.fillStyle='#fcf1d5';c.fillText(ch,0,19,239);
      });
      const ink=k.mat(0xffffff,{map,alphaTest:.5,roughness:.34,metalness:.23});
      const face=k.mesh(p,new T.PlaneGeometry(.57,.855),ink);
      face.position.set(x,1.1,-.66);face.rotation.x=-pi/2;
      if(i!==3)k.box('brass',x-step/2,.48,-.66,letterGaps[gap],.55,.85,p);
    });
  });
  k.part('proof','Reading proof','One impression reverses both the shapes and their order.',[0,.12,.47],p=>{
    k.box('paper',0,.045,.817,3.91,.09,1.32,p);
    const map=k.map(1564,528,c=>{
      c.fillStyle='#f2e6ca';c.fillRect(0,0,1564,528);
      c.fillStyle='#2f231c';c.font='bold 313px Georgia,serif';
      c.textAlign='center';c.textBaseline='middle';
      letters.forEach((ch,i)=>c.fillText(ch,782+(i-1.5)*400*step,281,213));
      c.strokeStyle='#b64933';c.lineWidth=3;
      for(const y of [67,461]){
        c.beginPath();c.moveTo(92,y);c.lineTo(1472,y);c.stroke();
      }
    });
    const proof=k.mesh(p,new T.PlaneGeometry(3.9,1.31),k.mat(0xffffff,{map}));
    proof.position.set(0,.093,.817);proof.rotation.x=-pi/2;
  });
}

function thonet(k,[back,solid]){
  const rail=k.mat(0x754126,{map:k.materials.walnut.map,roughness:.34});
  const cane=k.mat(0xcf9c58),cane2=k.mat(0xe5bf89);
  k.part('seat','Seat ring and insert','The circular frame is the common mounting point for the legs and back.',[0,.34,.34],p=>{
    k.lathe(p,rail,[[.823,1.78],[.957,1.78],[.98,1.81],[.98,1.943],[.97,1.965],[.82,1.965],[.803,1.951],[.803,1.79],[.823,1.78]]);
    k.hoop('oak',1.966,.852,.011,p);
    if(solid)k.cyl('oak',0,1.925,0,.82,.079,p);
    else{
      for(let i=-14;i<=14;i++){
        const x=i*.056,r=Math.sqrt(.826**2-x*x);
        k.box(cane,x,1.937,0,.032,.012,2*r,p);k.box(cane2,0,1.946,x,2*r,.012,.026,p);
      }
      for(const s of sides){
        const g=k.group(0,1.953,0,p);g.rotation.y=s*pi/4;
        for(let i=-9;i<=9;i++){
          const x=i*.083,r=Math.sqrt(.816**2-x*x);
          k.box(cane,x,.003*s,0,.012,.006,2*r,g);
        }
      }
    }
  });
  k.part('brace','Lower hoop','A second circle ties all four legs together below the seat.',[0,-.45,0],p=>{
    k.lathe(p,rail,[[.80,1.18],[.86,1.18],[.86,1.28],[.8,1.28],[.8,1.18]]);
  });
  for(const s of sides){
    k.part('leg'+s,s>0?'Right front leg':'Left front leg','A turned front leg tapers toward the floor.',[s*.44,-.19,.41],p=>{
      const leg=k.lathe(p,rail,[[0,0],[.053,0],[.067,.29],[.077,.99],[.086,1.74],[.081,1.82],[0,1.82]]);
      leg.position.set(s*.712,0,.68);leg.rotation.z=s*.047;leg.rotation.x=-.044;
    });
  }
  const left=[[-.8,.033,-.86],[-.71,.64,-.76],[-.66,1.28,-.664],[-.666,1.88,-.68],[-.77,2.58,-.809],[-.805,3.05,-.93]];
  const mirror=pts=>pts.map(([x,y,z])=>[-x,y,z]).reverse();
  if(back){
    for(const s of sides)k.part('upright'+s,s>0?'Right post':'Left post','The rear leg runs into a straight side post.',[s*.55,-.15,-.32],p=>{
      k.bar(rail,[s*.8,.013,-.78],[s*.66,1.89,-.681],.077,p);
      k.bar(rail,[s*.66,1.89,-.681],[s*.825,3.69,-1.09],.077,p);
    });
    k.part('top','Cross rail','Two fasteners secure this separate top rail.',[0,.56,-.5],p=>{
      k.box(rail,0,3.73,-1.09,1.8,.157,.167,p);
      for(const s of sides)k.screw(s*.818,3.816,-1.09,p);
    });
  }else{
    k.part('arch','Continuous back and rear legs','Follow a single length of bent beech from one foot, over the crown, to the opposite foot.',[0,0,-.63],p=>{
      k.curve(p,rail,[...left,[-.7,3.39,-1.032],[-.42,3.635,-1.134],[0,3.716,-1.16],[.42,3.635,-1.134],[.7,3.39,-1.032],...mirror(left)],.079);
    });
  }
  k.part('loop','Inner back bow','A smaller bent member fills the opening and provides a second contact surface.',[0,.5,.09],p=>{
    k.curve(p,rail,[[-.647,1.89,-.69],[-.55,2.52,-.83],[-.45,2.981,-.924],[-.312,3.17,-.978],[0,3.251,-1.013],[.312,3.17,-.978],[.45,2.981,-.924],[.55,2.52,-.83],[.647,1.89,-.69]],.059);
  });
}
function strawberryBlock(c,layer,slip){
  // One mirrored repeat, redrawn for each separation so the red pass can shift independently.
  const pale='#e4d2ab',blue='#193751',green='#609282',sky='#88a69d';
  const paint=color=>layer==='discharge'?pale:color;
  const line=(commands,color,width)=>{
    c.beginPath();
    for(const points of commands){
      if(points.length===2)c.moveTo(...points);
      if(points.length===4)c.quadraticCurveTo(...points);
      if(points.length===6)c.bezierCurveTo(...points);
    }
    c.strokeStyle=color;c.lineWidth=width;c.stroke();
  };
  const leaf=(x,y,r,t)=>{
    c.save();c.translate(x,y);c.rotate(t);
    oval(c,0,0,r*.37,r,pale);oval(c,0,0,r*.3,r*.94,paint(green));
    line([[0,-r],[0,0,0,r]],pale,1.9);
    for(let j=-2;j<3;j++)line([[0,j*.27*r],[-.25*r,j*.27*r-r*.22,0,j*.27*r]],pale,1.6);
    c.restore();
  };
  const flower=(x,y,r,n=8)=>{
    c.save();c.translate(x,y);c.scale(r,r);
    for(let i=0;i<n;i++){
      c.rotate(circle/n);oval(c,0,.57,.243,.43,pale);oval(c,0,.56,.12,.27,paint(sky));
    }
    oval(c,0,0,.34,.34,paint('#e8a044'));oval(c,0,0,.14,.14,paint(blue));c.restore();
  };
  const berry=(x,y)=>{
    c.save();c.translate(x,y);
    if(layer==='fruit')c.translate(slip,0);
    c.fillStyle=paint('#bd3923');c.beginPath();c.moveTo(0,-15);
    c.bezierCurveTo(54,-35,16,41,0,43);c.bezierCurveTo(-16,41,-54,-35,0,-15);c.fill();
    if(layer==='fruit'){
      for(let i=0;i<5;i++)for(let j=-2;j<=2;j++){
        if(i>2&&Math.abs(j)===2)continue;
        oval(c,8*j+(i%2)*3,-6+9*i,1.65,2.48,'#f8b549',.32);
      }
      for(const s of [-1,0,1])oval(c,10*s,-17,5,14,green,s*1.04);
    }
    c.restore();
  };
  if(layer!=='fruit'){
    for(const path of [
      [[0,322],[88,316,64,201,145,279],[248,387,246,198,384,256]],
      [[33,384],[34,314,187,333,225,384]],
      [[0,85],[102,133,89,5,161,59],[195,83,173,153,111,125]],
      [[76,310],[17,304,13,159,72,136],[108,116,112,196,82,185]],
      [[317,251],[362,178,213,214,253,63],[286,-27,388,78,326,101]],
      [[167,322],[213,267,173,248,213,211]]
    ]){
      line(path,pale,9);line(path,paint(green),4.8);
    }
    for(const [x,y,r,t] of [[18,58,30,-.52],[72,48,39,.82],[143,26,32,1.91],[196,71,28,-.67],[235,40,39,.39],[318,41,24,-1],[282,123,35,-.25],[354,162,47,.91],[367,193,30,1.15],[345,238,28,1.38],[363,290,33,.75],[320,326,44,1.04],[300,361,31,-1.36],[238,355,33,-.5],[134,349,44,1.33],[44,351,26,.93],[58,287,27,1.16],[17,283,24,-.21],[57,201,32,-.13],[17,147,34,.08],[133,314,26,-.58],[167,94,17,.22]]){
      leaf(x,y,r,t);
    }
    flower(303,76,29);flower(126,88,22);flower(334,289,23);flower(221,312,38);
    flower(43,119,24);flower(199,18,18);flower(374,43,17);flower(35,232,18);
    // Thrush, scalloped wing, breast spots, beak and feet.
    for(const i of [0,1]){
      line([[156+i*33,232],[159+i*33,264,138+i*33,264]],paint('#e4aa59'),5);
      oval(c,145+i*33,262,14,3,paint('#eeb461'));
    }
    for(let i=0;i<3;i++){
      oval(c,268,223+i*12,69,9,pale,.35);oval(c,268,223+i*12,63,5,paint(blue),.35);
    }
    oval(c,173,197,83,55,pale,.25);
    oval(c,136,163,40,41,pale);oval(c,135,157,36,30,paint('#936048'));
    oval(c,109,158,27,6,paint('#e7a454'),-.25);
    oval(c,125,153,8,8,pale);oval(c,125,153,5,5,paint(blue));oval(c,123,151,2,2,pale);
    for(let i=0;i<4;i++)for(let j=0;j<4-i;j++)oval(c,102+j*16+8*i,190+i*15,3,6,paint('#9d623d'),-.6);
    oval(c,205,197,66,34,paint('#96523a'),.39);
    for(let i=0;i<4;i++){
      oval(c,221-i*6,185+i*11,57,6,pale,.4);
      oval(c,221-i*6,185+i*11,55,4,paint(blue),.4);
    }
    for(let i=0;i<4;i++)for(let j=0;j<3;j++)oval(c,163+i*13,174+j*11+i*4,6,3,paint('#e79549'),.37);
  }
  if(layer!=='detail'){
    berry(80,155);berry(288,290);
  }
}

function morris(k,[ink,offset]){
  for(const s of sides){
    k.part(s>0?'rail':'weight',s>0?'Hanging rail':'Weighted hem',s>0?'A horizontal rod holds the sample open.':'A lower rod keeps the repeating print taut.',[0,s*.39,0],p=>{
      const y=2+s*1.87;
      k.bar('walnut',[-2.22,y,0],[2.22,y,0],.081,p);
      for(const x of sides){
        k.bar('brass',[x*2.11,y,0],[x*2.18,y,0],.1,p);
        k.sphere('oak',x*2.22,y,0,.097,p);
      }
    });
  }
  const print=(p,layer,z)=>{
    const map=k.map(1536,1536,c=>{
      if(layer==='cloth'){
        c.fillStyle='#153456';c.fillRect(0,0,1536,1536);
        for(let i=0;i<1536;i+=4){
          c.fillStyle='#ddd0ae16';c.fillRect(0,i,1536,1);
          c.fillStyle='#040c2094';c.fillRect(i,0,1,1536);
        }
        return;
      }
      for(let row=0;row<4;row++)for(let col=0;col<4;col++){
        c.save();
        const flipped=(row+col)%2===1;
        c.translate((col+(flipped?1:0))*384,row*384);
        if(flipped)c.scale(-1,1);
        strawberryBlock(c,layer,flipped?-offsets[offset]:offsets[offset]);c.restore();
      }
    });
    const mat=k.mat(map?0xffffff:0x16364d,{map,roughness:1,side:T.DoubleSide,alphaTest:.38});
    const g=new T.PlaneGeometry(3.84,3.76,80,22),v=g.attributes.position;
    for(let i=0;i<v.count;i++)v.setZ(i,.03*Math.sin(v.getX(i)*8.59)*Math.cos(v.getY(i)*.8));
    g.computeVertexNormals();
    const o=k.mesh(p,g,mat);o.position.set(0,2,z);
    if(layer!=='cloth')o.castShadow=false;
  };
  k.part('indigo','Indigo ground','Dark blue fills the spaces between every pair of birds.',[0,0,-.58],p=>print(p,'cloth',.082));
  if(ink!==2)k.part('discharge','Discharged areas','Here a separate sheet represents the light areas made by removing indigo from the cotton.',[0,0,-.19],p=>print(p,'discharge',.087));
  if(!ink){
    k.part('detail','Foliage and birds','Colored ornament fills the pale shapes. These layers group several print passes together.',[0,0,.25],p=>print(p,'detail',.092));
    k.part('fruit','Berry print','The red fruit has to meet its pale silhouette at every repeat.',[0,0,.72],p=>print(p,'fruit',.097));
  }
}
function tiffany(k,[count,off]){
  const n=tileCounts[count],bronze=k.mat(0x65452b,{metalness:.62}),lead=k.mat(0x302a24);
  const patina=k.mat(0x496454,{metalness:.52});
  k.part('foot','Cast foot','A broad base balances the wide head. Ribs gather toward the narrower stalk.',[0,-.34,0],p=>{
    k.lathe(p,bronze,[[0,0],[.78,0],[.8,.09],[.77,.15],[.64,.17],[.59,.23],[.39,.29],[.25,.39],[.15,.48],[0,.48]]);
    k.hoop(patina,.14,.761,.029,p);
    for(let i=0;i<24;i++){
      const g=k.group(0,0,0,p);g.rotation.y=circle*i/24;
      k.curve(g,bronze,[[0,.16,.68],[0,.256,.54],[0,.323,.36],[0,.427,.193]],.024);
    }
  });
  k.part('stem','Branching stem','Three spreading arms carry the gallery at the crest of the shade.',[0,0,0],p=>{
    k.lathe(p,patina,[[.17,.4],[.19,.47],[.12,.76],[.103,1.44],[.16,1.79],[.22,1.9],[.177,2.02],[.11,2.13]]);
    for(let i=0;i<6;i++){
      const g=k.group(0,0,0,p);g.rotation.y=circle*i/6;
      k.curve(g,bronze,[[0,.35,.28],[0,.48,.18],[.03,1.14,.093],[0,1.61,.116],[0,1.88,.212],[0,2.06,.135]],.032);
      if(i%2===0)k.curve(g,bronze,[[0,1.85,.16],[0,2.26,.422],[0,2.97,.53],[0,3.46,.205]],.025);
    }
    k.hoop(bronze,2.052,.134,.032,p);k.cyl(bronze,0,2.147,0,.123,.24,p);
    k.sphere(off?'ivory':'amber',0,2.39,0,.205,p);
  });
  const colors=[0x214f42,0x5d8b64,0x429899,0x7ebaa5,0x9861a9,0x473c92,0x5965af,0xa8aeeb,0xe9d3e5];
  const map=k.map(256,256,c=>{
    c.fillStyle='#fff';c.fillRect(0,0,256,256);
    for(let i=0;i<217;i++){
      const x=(i*37)%256,y=(i*73)%256;
      oval(c,x,y,5+i%32,3+i%10,'#3c32551d',1.13+.47*Math.sin(i*.13));
    }
  });
  const mats=colors.map(color=>k.mat(color,{map,metalness:.14,roughness:.25,emissive:color,emissiveMap:map,emissiveIntensity:off?0:.85,side:T.DoubleSide}));
  const repeat=i=>5*circle*i/n;
  const pigment=(j,i)=>{
    const x=Math.cos(repeat(i+.5));
    if(j===5)return i%2?2:0;
    if(j===4)return x>.22?6:((i+1)%3);
    if(j===3)return x>-.55?4+(i+j)%3:i%2;
    if(j===2)return x>.64?8:x<-.67?3:5+i%2;
    if(j===1)return x>-.65?4+i%4:3;
    return x>.15?6+i%3:4+i%2;
  };
  const point=(j,i)=>{
    const r=[1.47,1.45,1.38,1.225,1,.67,.26][j];
    const y=[2.054,2.342,2.57,2.86,3.113,3.337,3.465][j];
    const a=circle*(i+.26*Math.sin(j*pi/2)+.11*Math.cos(repeat(i)))/n;
    const drop=Math.cos(repeat(i))*[.196,.102,.051,.045,.032,.029,0][j];
    return [r*Math.sin(a),y-drop,r*Math.cos(a)];
  };
  k.part('glass','Colored glass','Each small face is a pane. Look for the hanging clusters of purple between the green leaves.',[0,.45,0],p=>{
    const positions=[],uv=[],indices=mats.map(()=>[]),g=new T.BufferGeometry();
    for(let j=0;j<6;j++)for(let i=0;i<n;i++){
      const start=positions.length/3;
      positions.push(...point(j,i),...point(j,i+1),...point(j+1,i+1),...point(j+1,i));
      uv.push(0,0,1,0,1,1,0,1);
      indices[pigment(j,i)].push(start,start+1,start+2,start,start+2,start+3);
    }
    let start=0;
    indices.forEach((group,i)=>{g.addGroup(start,group.length,i);start+=group.length;});
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices.flat());g.computeVertexNormals();
    k.mesh(p,g,mats);
  });
  k.part('seams','Soldered seams','A dark network turns all the small pieces into one shade.',[0,.82,0],p=>{
    const joints=[],edges=[],up=new T.Vector3(0,1,0);
    const edge=(a,b,r)=>{
      const u=new T.Vector3(...a),v=new T.Vector3(...b);
      const size=new T.Vector3(r,u.distanceTo(v),r);
      const orientation=new T.Quaternion().setFromUnitVectors(up,v.clone().sub(u).normalize());
      edges.push(new T.Matrix4().compose(u.lerp(v,.5),orientation,size));
    };
    for(let j=0;j<=6;j++)for(let i=0;i<n;i++){
      edge(point(j,i),point(j,i+1),j?.014:.023);
      if(j<6)edge(point(j,i),point(j+1,i),.014);
      joints.push(new T.Matrix4().makeTranslation(...point(j,i)));
    }
    k.instances(p,new T.CylinderGeometry(1,1,1,7),lead,edges);
    k.instances(p,new T.SphereGeometry(.016,7,5),lead,joints);
  });
  k.part('cap','Crown and finial','The metal cap meets the shade at a circular opening.',[0,1.13,0],p=>{
    k.lathe(p,bronze,[[0,3.44],[.288,3.44],[.31,3.501],[.254,3.561],[.098,3.59],[.058,3.673],[0,3.68]]);
    k.sphere(bronze,0,3.71,0,.078,p);
    for(let i=0;i<12;i++)k.sphere(lead,.237*Math.cos(i*pi/6),3.554,.237*Math.sin(i*pi/6),.027,p);
  });
}

function bauhaus(k,[clear,metal]){
  const nickel=k.mat(0xdde2e3,{metalness:.74,roughness:.24});
  const glass=k.mat(0xc3e8e8,{roughness:.12,transparent:true,opacity:.32,depthWrite:false,side:T.DoubleSide});
  const edge=k.mat(0x9fbcb7,{metalness:.28,roughness:.22});
  const opal=k.mat(0xfff5dc,{emissive:0xffe6c3,emissiveIntensity:.46,roughness:.32,side:T.DoubleSide});
  const finish=metal?nickel:glass;
  k.part('foot','Circular foot','A low disk and three small feet give the slender lamp a wide stance.',[0,-.42,0],p=>{
    for(let i=0;i<3;i++)k.cyl(nickel,.741*Math.cos(i*circle/3),.06,.741*Math.sin(i*circle/3),.068,.12,p);
    k.cyl(finish,0,.167,0,.966,.107,p);
    for(const y of [.118,.216])k.hoop(metal?nickel:edge,y,.963,.011,p);
    k.cyl(nickel,0,.223,0,.264,.032,p);k.cyl(nickel,0,.269,0,.225,.07,p);
  });
  k.part('core','Inner tube','The slender metal core hides the cable.',[0,0,0],p=>{
    k.cyl(nickel,0,1.202,0,.063,1.94,p);
    k.wire('rubber',[[0,.1,0],[-.37,.038,-.16],[-1,.028,-.58],[-1.38,.028,-.556]],.022,p);
  });
  k.part('column','Outer column','The outer cylinder gives a thin support a much larger visual diameter.',[-.58,0,0],p=>{
    k.cyl(finish,0,1.187,0,.164,1.79,p);
    if(!metal)for(const y of [.306,2.063])k.hoop(edge,y,.16,.008,p);
  });
  k.part('holder','Socket and pull cord','The dangling cord is a tactile cue below the shade.',[.43,.29,0],p=>{
    k.cyl(nickel,0,2.125,0,.196,.2,p);k.cyl(nickel,0,2.26,0,.313,.092,p);
    k.cyl('ivory',0,2.4,0,.166,.258,p);k.cyl('steel',0,2.57,0,.126,.15,p);
    k.bar(nickel,[.15,2.14,0],[.385,2.14,0],.031,p);
    k.wire('ink',[[.385,2.14,0],[.412,2.11,0],[.413,2.042,0],[.413,1.16,0]],.009,p);
    k.sphere(nickel,.413,1.137,0,.052,p);
    const lamp=k.sphere(opal,0,2.854,0,.303,p);lamp.scale.y=.362;
  });
  k.part('shade','Hemispherical shade','The lip curves under the dome and sits on the circular gallery.',[0,.88,0],p=>{
    const profile=[[.29,2.302],[.735,2.302],[.935,2.363],[1.056,2.468],[1.103,2.575]];
    for(let i=0;i<=32;i++)profile.push([1.106*Math.cos(i*pi/64),2.609+1.056*Math.sin(i*pi/64)]);
    k.lathe(p,clear?glass:opal,profile);
    if(clear)k.hoop(edge,2.305,.737,.009,p);
  });
}
function plywood(k,[flat,rigid]){
  const veneer=k.mat(0xba6538,{map:k.materials.walnut.map,roughness:.32,side:T.DoubleSide});
  const ply=[0x6b341e,0xdba267].map(color=>k.mat(color,{side:T.DoubleSide}));
  const mount=rigid?'steel':'rubber';
  const surface=(p,m,nu,nv,position)=>{
    const geom=new T.PlaneGeometry(1,1,nu,nv), attr=geom.attributes.position;
    for(let i=0;i<attr.count;i++)attr.setXYZ(i,...position(attr.getX(i)+.5,attr.getY(i)+.5));
    geom.computeVertexNormals();k.mesh(p,geom,m);
  };
  const laminate=(p,point,layers=5)=>{
    for(const s of sides)surface(p,veneer,40,32,(u,v)=>point(u*2-1,v*2-1,s));
    for(let i=0;i<layers;i++){
      const level=t=>2*(i+t)/layers-1;
      for(const s of sides){
        surface(p,ply[i%2],40,1,(u,v)=>point(u*2-1,s,level(v)));
        surface(p,ply[i%2],32,1,(u,v)=>point(s,u*2-1,level(v)));
      }
    }
  };
  const rounded=(u,v)=>u*(1-.256*v**8);
  k.part('seat','Molded seat','The veneer wraps across the top. Follow the alternating layers around its curved edge.',[.11,.56,.51],p=>{
    laminate(p,(u,v,h)=>[
      rounded(u,v)*(1.208+.091*v),
      1.422+.104*v+(flat?0:.212*u*u+.065*v**2-.105*v**9)+h*.047,
      .119+rounded(v,u)*1.005
    ]);
  });
  k.part('back','Shaped backrest','A separate shell can curve around the ribs independently of the seat.',[0,.49,-.58],p=>{
    laminate(p,(u,v,h)=>[
      rounded(u,v)*(1.16+.038*v),2.441+.538*rounded(v,u),
      -1.023-.132*v+(flat?0:.296*u*u-.054*v*v)+h*.049
    ]);
  });
  k.part('spine','Curved spine','A bent strip joins the backrest to the underside of the seat.',[0,.14,-.795],p=>{
    const path=new T.CatmullRomCurve3([new T.Vector3(0,1.134,.438),new T.Vector3(0,1.014,-.82),new T.Vector3(0,1.126,-1.273),new T.Vector3(0,1.51,-1.285),new T.Vector3(0,1.978,-1.14),new T.Vector3(0,2.476,-1.207)]);
    laminate(p,(u,v,h)=>{
      const pos=path.getPoint((v+1)/2),t=path.getTangent((v+1)/2);
      return [.274*u*(1-.18*v**10),pos.y-t.z*h*.076,pos.z+t.y*h*.076];
    },8);
  });
  for(const s of sides){
    k.part('arch'+s,s>0?'Front arch':'Rear arch','Eight veneer layers form a single bent support with two feet.',[0,-.33,.61*s],p=>{
      laminate(p,(u,v,h)=>{
        const angle=pi*u*.5,z=.045+s*(.602+.313*u*u);
        const bend=flat?0:.025;
        return [1.053*u+h*.08*Math.sin(angle),(.998+s*.063+bend)*(1-u**4)+.09+.079*h*Math.cos(angle),z+.205*v];
      },8);
      for(const x of sides)k.cyl('rubber',x*1.051,.056,.045+s*.915,.082,.112,p);
    });
  }
  k.part('pads','Mounting pads','The shell touches the support at a few localized pads.',[.67,.08,.12],p=>{
    for(const s of sides){
      for(const x of sides)k.cyl(mount,x*.395,1.263+s*.066,.045+s*.602,.129,.179,p);
      k.cyl(mount,0,2.274+s*.138,-1.092-s*.03,.125,.106,p).rotation.x=pi*.58;
    }
  });
}

function braun(k,[lid,front]){
  const white=k.mat(0xece9da,{roughness:.32}), deck=k.mat(0xdddaca);
  const clear=k.mat(0xbcd6df,{transparent:true,opacity:.18,metalness:.17,roughness:.12,depthWrite:false});
  const edge=k.mat(0x90a6ad,{transparent:true,opacity:.57,metalness:.24,depthWrite:false});
  k.part('cabinet','Sheet-metal cabinet','Horizontal slots let the loudspeaker project through a rigid metal enclosure.',[0,-.34,0],p=>{
    k.box(white,0,.711,0,4.278,1.242,2.5,p);
    for(const s of sides){
      for(const z of sides)k.cyl('rubber',1.73*s,.058,.886*z,.11,.115,p);
      if(front&&s===1)continue;
      for(let i=0;i<9;i++)k.box('iron',s*1.016,.349+.085*i,1.252,1.666,.032,.012,p);
    }
    k.label('BRAUN',1.782,.208,1.262,.409,'#242523',p);
  });
  for(const s of sides)k.part('cheek'+s,s>0?'Right cheek':'Left cheek','Warm wood marks the ends of the cool painted metal body.',[s*.55,0,0],p=>{
    k.box('oak',s*2.232,.927,0,.198,1.711,2.51,p);
    k.bar('steel',[s*2.22,1.612,-1.143],[s*2.017,1.612,-1.143],.065,p);
  });
  k.part('platter','Disc and platter','The circular record and the pivoting arm share a deck with the radio.',[-.619,.49,.112],p=>{
    const g=k.group(-.956,1.341,.015,p);
    k.cyl('steel',0,.076,0,.928,.131,g);
    k.cyl('rubber',0,.149,0,.896,.032,g);
    k.cyl('black',0,.183,0,.833,.019,g);
    for(let i=0;i<12;i++)k.hoop('iron',.194,.305+i*.042,.0029,g);
    k.cyl('ivory',0,.197,0,.254,.01,g);
    k.top('33 ⅓',0,.205,.123,.179,g);
    k.cyl('steel',0,.227,0,.037,.097,g);
    k.cyl('steel',.927,.106,-.755,.124,.212,g);
    k.cyl(white,.927,.223,-.755,.117,.062,g);
    k.bar(white,[.927,.219,-.755],[1.069,.219,.427],.054,g);
    k.box(white,1.036,.214,.539,.144,.121,.314,g).rotation.y=-.39;
    k.box('black',1.03,.149,.578,.106,.046,.188,g);
  });
  k.part('radio','Radio and volume controls','The fine marks, pointer and white knobs provide a compact tuning interface.',[.484,.316,.684],p=>{
    const g=k.group(1.176,front?.734:1.341,front?1.265:0,p);
    if(front){g.rotation.x=pi/2;g.scale.z=.393;}
    k.box(deck,0,.008,0,1.573,.017,2.341,g);
    for(let j=0;j<3;j++){
      const z=-.989+.337*j;
      k.top(['U K W     88   90   92    94   96   98','M W     550   650   800   1000   1400','L W     150     200     250     300'][j],0,.029,z,1.408,g);
      for(let i=0;i<=30;i++)k.box('iron',(i-15)*.046,.026,z+.11,.008,.006,i%5?.052:.111,g);
    }
    k.box('red',-.202,.036,-.557,.02,.011,1.14,g);
    for(let i=0;i<5;i++)k.box(i===0?'ink':'cream',(i-2)*.247,.086,.239,.221,.125,.274,g);
    for(const s of [-1,0,1]){
      const x=.504*s;
      k.cyl('iron',x,.032,.805,.19,.038,g);
      k.cyl(white,x,.123,.805,.17,.174,g);
      k.box('ink',x+.059,.213,.72,.016,.006,.124,g).rotation.y=-.671;
    }
  });
  k.part('lid','Hinged cover','Look across its front edge to see how far it stands above the controls.',[0,.921,-.316],p=>{
    const g=k.group(0,1.612,-1.15,p);
    if(lid===2)g.rotation.x=-1.216;
    const skin=lid===1?deck:clear,trim=lid===1?deck:edge;
    k.box(skin,0,.131,1.15,4.202,.045,2.5,g);
    for(const s of sides){
      k.box(skin,0,-.079,1.15+s*1.226,4.199,.388,.045,g);
      k.box(trim,0,-.264,1.15+s*1.227,4.194,.021,.046,g);
      k.box(trim,s*2.087,.127,1.15,.026,.043,2.494,g);
      k.box(skin,s*2.087,-.075,1.15,.022,.384,2.433,g);
    }
  });
}
function lota(k,[neck,foot]){
  const radius=neckRadii[neck],base=foot?.894:.53;
  const spun=k.mat(0xe5b866,{metalness:.685,roughness:.297,map:k.materials.brass.map});
  const brushed=k.mat(0xd79a49,{metalness:.58,roughness:.364});
  k.part('base','Contact patch','This small, nearly flat region determines how the rounded pot rests.',[0,-.368,0],p=>{
    k.lathe(p,brushed,[[0,.041],[base-.056,.012],[base,.012],[base+.097,.073],[base+.166,.145],[base+.156,.204],[base-.107,.117],[0,.094]]);
  });
  k.part('bowl','Rounded belly','A broad bulge holds the water. The wall curves back in toward a hand-sized neck.',[0,0,0],p=>{
    const throat=radius-.028;
    const curve=[[base+.132,.119],[base+.241,.213],[foot?1.245:1.023,.362],[foot?1.369:1.255,.574],
      [foot?1.432:1.395,.836],[1.45,1.077],[1.422,1.316],[1.346,1.502],[1.204,1.689],[1.023,1.829],
      [.984+(throat-.81)*.417,1.922],[throat+.107,2.039],[throat+.028,2.135],[throat,2.25],[throat+.013,2.365]];
    k.lathe(p,spun,curve);
    k.lathe(p,brushed,[[throat+.013,2.365],...curve.slice().reverse().map(([x,y])=>[x-.044,y])]);
    k.hoop(brushed,1.695,1.195,.012,p);
    k.hoop(brushed,1.665,1.224,.012,p);
    for(const y of [2.235,2.285])k.hoop('brass',y,throat+.002,.01,p);
  });
  k.part('rim','Flared rim','The outward roll leaves a lip for lifting and a continuous edge for pouring.',[0,.495,0],p=>{
    k.lathe(p,spun,[[radius-.029,2.318],[radius,2.413],[radius+.068,2.472],[radius+.171,2.505],[radius+.173,2.541],[radius+.152,2.561],[radius+.053,2.524],[radius-.021,2.466],[radius-.062,2.38],[radius-.069,2.318]]);
    k.hoop(brushed,2.537,radius+.169,.018,p);
  });
}

function valentine(k,[packed,gray]){
  const body=k.mat(gray?0x9b9b94:0xe33629,{roughness:.273});
  const dark=k.mat(gray?0x686861:0xb8291c,{roughness:.452});
  const orange=k.mat(0xfa791e,{roughness:.311});
  k.part('base','Lower shell','A continuous plastic body surrounds the tray of keys and the printing mechanism.',[0,-.455,0],p=>{
    k.box(body,0,.198,0,3.86,.29,3.006,p);
    k.box('iron',0,.341,.299,3.36,.123,2.21,p);
    for(const s of sides){
      k.box(body,1.789*s,.482,.114,.272,.454,2.723,p).rotation.x=.135;
      for(const z of sides)k.cyl('rubber',s*1.631,.044,z*1.228,.097,.088,p);
    }
    k.box(body,0,.329,1.438,3.822,.33,.139,p);
    k.label('valentine',-1.386,.329,1.512,.645,'#fff4e7',p);
  });
  k.part('keyboard','Terraced keys','The step between rows brings the farther keys up toward the fingers.',[0,.419,.688],p=>{
    const g=k.group(0,.536,.642,p);g.rotation.x=.152;
    k.box('black',0,-.067,0,3.271,.097,1.514,g);
    const rows=['1234567890-+','QWERTYUIOP','ASDFGHJKL','ZXCVBNM,.'];
    rows.forEach((row,j)=>{
      const z=-.546+j*.274;
      [...row].forEach((ch,i)=>{
        const x=(i-(row.length-1)/2)*.263+(j>0?(j-2)*.073:0);
        k.cyl('steel',x,.046,z,.053,.114,g);
        k.box('black',x,.114,z,.238,.121,.239,g);
        k.top(ch,x,.176,z,.134,g,'#f9efde');
      });
      if(j>0)for(const s of sides){
        const width=j===1?.217:.328;
        k.box(j===3?'ink':'black',s*1.461,.114,z,width,.12,.238,g);
        k.top(j===1?'⇥':'⇧',s*1.461,.176,z,.148,g,'#f9efde');
      }
    });
    k.box('black',0,.089,.586,2.125,.138,.22,g);
  });
  k.part('hood','Ribbon cover','The two colored caps mark the ribbon spools on either side of the type basket.',[0,.728,0],p=>{
    k.box(body,0,.596,-.741,3.768,.477,1.071,p);
    k.box(body,0,.815,-.262,3.612,.114,.219,p);
    const g=k.group(0,.846,-.706,p);
    k.cyl(dark,0,0,0,.506,.025,g);
    for(let i=-14;i<=14;i++){
      const a=i*pi/30;
      k.bar('iron',[.139*Math.sin(a),.018,.138*Math.cos(a)],[.487*Math.sin(a),.018,.487*Math.cos(a)],.011,g);
    }
    for(const s of sides){
      k.cyl('black',s*1.205,.852,-.64,.391,.05,p);
      k.cyl(orange,s*1.205,.898,-.64,.269,.072,p);
      k.cyl(dark,s*1.205,.939,-.64,.056,.012,p);
    }
    k.top('olivetti',.816,.877,-.255,.433,p,'#f9f2df');
  });
  k.part('carriage','Carriage and roller','The platen spans the back. Two knurled ends let the typist advance a sheet.',[0,.341,-.53],p=>{
    k.bar('rubber',[-1.58,1.034,-1.112],[1.58,1.034,-1.112],.169,p);
    k.bar('steel',[-1.624,1.128,-.911],[1.624,1.128,-.911],.024,p);
    for(const s of sides){
      k.box(body,s*1.58,.917,-1.129,.146,.426,.353,p);
      k.bar('black',[s*1.677,1.034,-1.112],[s*1.889,1.034,-1.112],.14,p);
      k.bar('rubber',[s*.669,1.128,-.911],[s*.828,1.128,-.911],.064,p);
    }
    k.box('steel',0,1.227,-1.277,2.963,.159,.031,p);
    for(let j=-28;j<=28;j++)k.box('iron',j*.05,1.255,-1.254,.009,j%5?.046:.095,.006,p);
    k.bar('steel',[-1.812,1.022,-1.096],[-1.791,1.225,-.493],.029,p);
    k.box('ink',-1.758,1.238,-.45,.144,.065,.201,p);
  });
  k.part('handle','Case end and handle','The carrying grip remains outside the protective sleeve.',[0,.072,-1.147],p=>{
    k.box(body,0,.683,-1.535,4.066,1.421,.19,p);
    k.curve(p,'black',[[-.673,.675,-1.588],[-.669,.675,-1.797],[-.5,.675,-1.889],[.5,.675,-1.889],[.669,.675,-1.797],[.673,.675,-1.588]],.082);
    for(const s of sides)k.box('black',s*1.555,.677,-1.668,.189,.505,.072,p);
  });
  if(packed)k.part('case','Sliding sleeve','The open end of this cover meets the typewriter’s own back panel.',[0,.701,1.697],p=>{
    for(const s of sides){
      k.box(body,0,.684+s*.713,.106,4.055,.074,3.083,p);
      k.box(body,s*1.99,.684,.106,.075,1.409,3.083,p);
      k.box('black',s*2.032,.68,-1.347,.044,.31,.422,p);
      k.box('ink',s*2.045,.68,-1.461,.074,.233,.179,p);
    }
    k.box(body,0,.684,1.619,4.055,1.491,.079,p);
    k.top('olivetti',1.298,1.44,1.148,.879,p,'#fcf3d9');
  });
}
function walkman(k,[solid,one]){
  const blue=k.mat(0x274f86,{roughness:.312,metalness:.384});
  const navy=k.mat(0x152c53,{roughness:.318,metalness:.37});
  const silver=k.mat(0xd8dce1,{roughness:.303,metalness:.654});
  const orange=k.mat(0xfb7217,{roughness:.867});
  const left=-.998;
  k.part('body','Blue chassis','The metal case, transport buttons and two volume sliders turn a cassette into a pocket-sized object.',[-.23,0,-.492],p=>{
    k.box(blue,left,1.366,0,1.838,2.704,.758,p);
    k.box(navy,left,1.356,-.381,1.778,2.623,.054,p);
    k.box(silver,left+.693,1.364,.111,.452,2.702,.649,p);
    for(let j=0;j<7;j++)k.box('iron',left+.687,.783+j*.05,.439,.226,.016,.01,p);
    for(let i=0;i<4;i++){
      const y=1.082+.319*i;
      k.box('ink',left+.937,y,.16,.099,.271,.409,p);
      k.box(i===2?'blue':'steel',left+.985,y,.16,.089,.243,.376,p);
    }
    for(const s of sides){
      k.box('ink',left+.7+s*.087,2.26,.443,.059,.477,.012,p);
      k.box('black',left+.7+s*.087,2.267+s*.07,.469,.074,.128,.073,p);
    }
    k.label('TPS-L2',left+.694,.231,.444,.315,'#11192b',p);
    k.label('VOLUME',left+.695,1.922,.446,.323,'#15252f',p);
    k.screws(left+.696,1.366,.441,.44,2.68,p);
  });
  k.part('tape','Compact cassette','The reels and hubs give a recognizable visual signal that the player is loaded.',[-.29,.19,.168],p=>{
    const g=k.group(left-.231,1.406,.4,p);
    k.box('ivory',0,0,0,1.137,1.946,.069,g);
    k.box('ink',0,0,.041,.812,1.721,.019,g);
    for(const s of sides){
      const y=s*.38;
      k.cyl('rubber',0,y,.059,.36,.023,g).rotation.x=pi/2;
      k.cyl('paper',0,y,.078,.179,.021,g).rotation.x=pi/2;
      k.cyl('iron',0,y,.096,.109,.019,g).rotation.x=pi/2;
      for(let i=0;i<6;i++)k.box('ivory',.092*Math.sin(i*pi/3),y+.092*Math.cos(i*pi/3),.109,.028,.047,.008,g).rotation.z=-i*pi/3;
    }
  });
  k.part('door','Cassette door','The narrow window frames the centers of the two reels.',[-.34,.15,.823],p=>{
    const g=k.group(left-.231,1.359,.556,p);
    for(const s of sides){
      k.box(blue,s*.465,0,0,.43,2.657,.089,g);
      k.box(blue,0,s*.976,0,.528,.704,.09,g);
    }
    k.box(solid?blue:'glass',0,0,0,.513,1.287,.082,g);
    if(!solid)for(const s of sides){
      k.box(navy,s*.254,0,.047,.039,1.288,.027,g);
      k.box(navy,0,s*.637,.047,.535,.032,.027,g);
    }
    k.label('SONY',-.174,1.087,.047,.77,'#ffffff',g);
    k.label('STEREO CASSETTE PLAYER',0,-.889,.047,1.151,'#fdf5df',g);
    k.label('WALKMAN',-.203,-1.102,.047,.737,'#fdf5df',g);
    for(let i=0;i<6;i++)k.box('ivory',-.429+i*.069,.779,.051,.026,.061,.012,g);
  });
  k.part('audio','Listening ports','The orange button sits next to sockets for the headphone plugs.',[0,.772,0],p=>{
    k.box(navy,left,2.728,.081,1.797,.057,.601,p);
    k.box(orange,left+.569,2.796,.087,.467,.119,.374,p);
    for(let i=0;i<2-one;i++){
      const x=left-.603+.454*i;
      k.cyl(silver,x,2.769,.112,.146,.045,p);
      k.cyl('ink',x,2.796,.112,.083,.025,p);
      k.top(i?'B':'A',x+.14,2.761,.297,.083,p,'#ffffff');
    }
    k.cyl('black',left-.603,2.92,.112,.092,.246,p);
    k.cyl('rubber',left-.603,3.057,.112,.056,.098,p);
  });
  k.part('headphones','Lightweight headphones','A thin band holds two foam pads. The cable keeps the player separate from the listening position.',[.642,.089,.08],p=>{
    const g=k.group(1.119,0,0,p);g.rotation.y=-.284;
    const points=[];
    for(let i=0;i<=30;i++){
      const a=pi*i/30;points.push([.915*Math.cos(a),1.446+1.426*Math.sin(a),0]);
    }
    for(const z of sides){
      k.curve(g,silver,points.map(([x,y])=>[x,y,z*.055]),.023);
      k.curve(g,'black',points.slice(7,24).map(([x,y])=>[x,y,z*.048]),.058);
    }
    for(const s of sides){
      k.bar(silver,[s*.915,1.446,0],[s*.854,.702,0],.047,g);
      k.box('black',s*.879,.965,0,.124,.437,.221,g);
      const cup=k.group(s*.747,.498,0,g);cup.rotation.z=s*.136;
      k.bar('ink',[s*.19,0,0],[-s*.132,0,0],.394,cup);
      k.bar(silver,[s*.19,0,0],[s*.221,0,0],.295,cup);
      k.bar('black',[s*.22,0,0],[s*.237,0,0],.266,cup);
      const foam=k.sphere(orange,-s*.19,0,0,.482,cup);foam.scale.x=.168;
      k.bar('rubber',[-s*.329,0,0],[-s*.348,0,0],.146,cup);
    }
  });
  k.part('lead','Headphone lead','A small removable plug allows the listener to replace the headphones.',[0,-.09,.692],p=>{
    k.curve(p,'black',[[left-.603,3.087,.112],[-1.762,3.299,.128],[-2.159,3.138,.209],[-2.289,1.624,.409],[-2.171,.168,.604],[-1.623,.027,.982],[-.593,.027,1.021],[.35,.027,.94],[.559,.029,.61],[.289,.209,.006]],.023);
  });
}

function oxo(k,[width,smooth]){
  const r=gripWidths[width],grip=k.mat(0x2c2a2b,{roughness:.71});
  const rib=k.mat(0x39383a,{roughness:.47});
  const metal=k.mat(0xd8dee2,{metalness:.69,roughness:.286});
  const section=(id,title,desc,dir,fn)=>k.part(id,title,desc,dir,p=>{
    const g=k.group(-.631,.231,0,p);g.rotation.z=-.305;fn(g);
  });
  section('grip','Oval handle','Compare the broad face with the shallow side profile by turning the handle.',[0,0,0],p=>{
    const shell=k.lathe(p,grip,[[0,.61],[r*.928,.615],[r,.869],[r*1.027,1.353],[r*1.011,1.686],[r*.918,2.169],[r*.907,2.517],[r*.977,2.718],[r*.954,2.779],[r*.76,2.83],[0,2.833]]);
    shell.scale.z=.709;
    const badge=k.group(0,1.014,r*.727,p);
    const plaque=k.sphere('black',0,0,0,.152,badge);plaque.scale.set(.167,.086,.019);
    k.label('OXO',0,.001,.021,.232,'#d2cbc2',badge);
  });
  section('end','Hanging eye','The handle ends in a loop large enough for a kitchen hook.',[-.148,-.447,0],p=>{
    const h=k.ring(grip,0,.414,0,.593*r,.627,p);
    h.scale.y=.266;h.scale.z=.409;
    k.box(grip,0,.614,0,r*1.857,.237,r*1.075,p);
  });
  section('rest',smooth?'Smooth rest':'Flexible fins','Look across the shoulder where a thumb can settle before the handle meets the metal.',[-.173,.18,.464],p=>{
    for(const s of sides){
      const g=k.group(s*.746*r,2.253,0,p);
      if(smooth){
        const rest=k.sphere(grip,0,0,0,.34,g);rest.scale.set(.238*r,.354,.434*r);
      }else for(let i=-5;i<=5;i++){
        const fin=k.sphere(rib,s*r*.041*Math.cos(i*.36),i*.068,0,.24,g);
        fin.scale.set(.299*r,.022,(.563-.005*i*i)*r);
      }
    }
  });
  section('neck','Metal collar','A narrow neck brings the wide molded grip down to the working end.',[.146,.406,0],p=>{
    const collar=k.lathe(p,metal,[[0,2.802],[.215,2.802],[.214,2.909],[.163,2.957],[.125,3.136],[0,3.141]]);
    collar.scale.z=.719;
  });
  section('head','Swivel head','The much smaller head emphasizes the amount of the product devoted to the hand.',[.327,1.019,0],p=>{
    for(const s of sides)k.curve(p,metal,[[0,3.06,0],[s*.168,3.171,0],[s*.207,3.453,0],[s*.189,4.167,0],[s*.106,4.346,0],[0,4.359,0]],.042);
    k.bar('iron',[0,3.085,0],[0,4.347,0],.034,p);
    for(const s of sides){
      k.box(metal,s*.066,3.737,.035,.071,1.017,.047,p).rotation.y=s*.432;
      k.box('steel',0,3.745+s*.5,.031,.189,.065,.041,p);
    }
  });
}
