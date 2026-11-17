import * as T from "./vendor/three.module.min.js";

const colors = {
  wood: 0x765036,
  oak: 0xac8152,
  brass: 0xc29a59,
  gold: 0xe4bb75,
  iron: 0x535b57,
  dark: 0x242d2c,
  paper: 0xe4d7af,
  ivory: 0xcac2a7,
  blue: 0x527783,
  teal: 0x377369,
  copper: 0xc3774c,
  red: 0xb54b36,
  green: 0x94d39e,
  amber: 0xffc56b,
  black: 0x101d1c,
  silver: 0xaab1aa,
};
const kinds = [
  ["astro", /antikyth|astronomical/],
  ["rule", /slide.rule|logarithm/],
  ["paper", /place.value|brahmagupta|numerals|written arithmetic/],
  ["loom", /jacquard|loom/],
  ["engine", /babbage|analytical engine|lovelace/],
  ["human", /human|table makers|computing office/],
  ["card", /hollerith|tabulat|census/],
  ["tape", /turing|tape.machine/],
  ["logic", /boolean|binary|half.adder/],
  ["relay", /relay|electromechanical|zuse|z3/],
  ["tube", /eniac|vacuum.tube/],
  ["baby", /manchester|baby|stored.program/],
  ["transistor", /transistor/],
  ["core", /magnetic.core|core.memory|ferrite/],
  ["compiler", /fortran|compiler|batch/],
  ["chip", /planar|integrated.circuit/],
  ["timeshare", /time.shar|ctss/],
  ["mainframe", /360|mainframe/],
  ["network", /arpanet|packet|internet|tcp|internetwork/],
  ["micro", /microprocessor|4004|embedded|altair/],
  ["web", /cern|world.wide.web|web.browser/],
  ["gui", /alto|macintosh|desktop|graphical|personal computer/],
  ["mobile", /portable|mobile|smartphone|iphone/],
  ["rack", /param|frontier|lineshine|exascale|cloud|distributed|parallel/],
  ["chip", /accelerator|tensor|gpu|h100|blackwell/],
  ["rack", /mapreduce/],
  ["quantum", /quantum|qubit|willow/],
];
export function createModelViewer(canvas) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
  });
  renderer.setPixelRatio(Math.min(1.8, devicePixelRatio));
  renderer.setClearColor(0, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(),
    target = new T.Vector3();
  scene.add(new T.HemisphereLight(0xfff2db, 0x334c40, 1.15));
  for (const [x, y, z, power, color] of [
    [-4, 8, 6, 3, 0xffdfb1],
    [6, 4, -5, 2.1, 0xd3e4ed],
  ]) {
    const l = new T.DirectionalLight(color, power);
    l.position.set(x, y, z);
    if(x<0){l.castShadow=true;l.shadow.mapSize.set(2048,2048);Object.assign(l.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.5,far:26});l.shadow.normalBias=.025;l.shadow.bias=-.0001;}
    scene.add(l);
  }
  const environmentScene=new T.Scene();
  environmentScene.background=new T.Color(0x4d5a4e);
  for(const [x,y,z,w,h,color] of [[-4,6,3,5,4,0xffe9bf],[4,3,-3,3,5,0xc8dce5],[0,6,-1,2,4,0xffffff]]){
    const softbox=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color,side:T.DoubleSide}));softbox.position.set(x,y,z);softbox.lookAt(0,0,0);environmentScene.add(softbox);
  }
  const pmrem=new T.PMREMGenerator(renderer),environment=pmrem.fromScene(environmentScene,.1);
  scene.environment=environment.texture;pmrem.dispose();
  environmentScene.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});
  const ground=new T.Mesh(new T.PlaneGeometry(100,100),new T.ShadowMaterial({opacity:.3}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
  const palette = {};
  for (const [name, color] of Object.entries(colors))
    palette[name] = new T.MeshStandardMaterial({
      color,
      roughness: 0.47,
      metalness: ["brass", "silver", "iron", "gold", "copper"].includes(name)
        ? 0.36
        : 0.03,
    });
  const boxShape=new T.Shape();boxShape.moveTo(-.48,-.48);boxShape.lineTo(.48,-.48);boxShape.lineTo(.48,.48);boxShape.lineTo(-.48,.48);boxShape.closePath();
  const boxGeo = new T.ExtrudeGeometry(boxShape,{depth:.96,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:2,steps:1}),
    cylGeo = new T.CylinderGeometry(1, 1, 1, 32),
    ballGeo = new T.SphereGeometry(1, 20, 12);
  boxGeo.translate(0,0,-.48);
  const gearGeo = new Map(),
    torusGeo = new T.TorusGeometry(1, 0.19, 10, 36);
  let activeRoom,root,
    roomId,
    angle = 0.33,
    elevation = 0.36,
    extent = 4,
    animation = [],
    last = [0, 0, 0],
    drag,
    raf = 0;
  function group(x = 0, y = 0, z = 0, p = root) {
    let g = new T.Group();
    g.position.set(x, y, z);
    p.add(g);
    return g;
  }
  function mesh(g, c, x, y, z, w, h, d, p = root) {
    let m = new T.Mesh(g, palette[c]);
    m.castShadow=m.receiveShadow=true;
    m.position.set(x, y, z);
    m.scale.set(w, h, d);
    p.add(m);
    return m;
  }
  const box = (c, x, y, z, w, h, d, p) => mesh(boxGeo, c, x, y, z, w, h, d, p);
  const cyl = (c, x, y, z, r, h, p) => mesh(cylGeo, c, x, y, z, r, h, r, p);
  const ball = (c, x, y, z, r, p) => mesh(ballGeo, c, x, y, z, r, r, r, p);
  function bar(c, a, b, r, p = root) {
    const va = new T.Vector3(...a),
      vb = new T.Vector3(...b),
      mid = va.clone().lerp(vb, 0.5),
      m = cyl(c, mid.x, mid.y, mid.z, r, va.distanceTo(vb), p);
    m.quaternion.setFromUnitVectors(
      new T.Vector3(0, 1, 0),
      vb.sub(va).normalize(),
    );
    return m;
  }
  function wheel(x, y, z, r, n, p = root) {
    if (!gearGeo.has(n)) {
      const s = new T.Shape();
      for (let k = 0; k < n * 4; k++) {
        let a = (2 * Math.PI * k) / (4 * n),
          rad = k % 4 === 1 || k % 4 === 2 ? 1 : 0.88;
        s[k ? "lineTo" : "moveTo"](Math.cos(a) * rad, Math.sin(a) * rad);
      }
      s.closePath();
      const hole = new T.Path();
      hole.absarc(0, 0, 0.23, 0, Math.PI * 2, true);
      s.holes.push(hole);
      gearGeo.set(
        n,
        new T.ExtrudeGeometry(s, { depth: 0.13, bevelEnabled: false }),
      );
    }
    let w = mesh(gearGeo.get(n), "brass", x, y, z, r, r, r, p);
    cyl("iron", x, y, z, 0.12, 0.32, p).rotation.x = Math.PI / 2;
    return w;
  }
  function feet(x, y, z, w, h, d, p = root) {
    box("wood", x, y + h, z, w, 0.11, d, p);
    for (const i of [-1, 1])
      for (const j of [-1, 1])
        box(
          "wood",
          x + i * (w / 2 - 0.1),
          y + h / 2,
          z + j * (d / 2 - 0.09),
          0.12,
          h,
          0.12,
          p,
        );
  }
  function keyboard(x, y, z, w, p = root) {
    box("ivory", x, y, z, w, 0.11, 0.51, p);
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 12; i++)
        box(
          "iron",
          x + ((i - 5.5) * w) / 14,
          y + 0.07,
          z + (j - 1) * 0.13,
          w / 18,
          0.04,
          0.085,
          p,
        );
  }
  function screen(x, y, z, w, h, body = "ivory", p = root) {
    box(body, x, y, z, w, h, 0.61, p);
    box("black", x, y + 0.04, z + 0.311, w * 0.84, h * 0.73, 0.025, p);
    for (let i = 0; i < 4; i++)
      box(
        "green",
        x - w * 0.17,
        y + h * 0.22 - i * h * 0.112,
        z + 0.337,
        w * (0.31 + 0.055 * (i % 3)),
        0.015,
        0.013,
        p,
      );
  }
  function punched(x, y, z, w, h, p = root) {
    const g = group(x, y, z, p);
    box("paper", 0, 0, 0, w, h, 0.06, g);
    for (let i = 0; i < 11; i++)
      for (let j = 0; j < 5; j++)
        if ((i * 3 + j * 7) % 11 < 4)
          box(
            "dark",
            ((i - 5) * w) / 13,
            ((j - 2) * h) / 6,
            0.035,
            w / 27,
            h / 14,
            0.008,
            g,
          );
    return g;
  }
  function cabinet(x, w, h, body = "iron", p = root) {
    box(body, x, h / 2, 0, w, h, 0.9, p);
    box("black", x, h / 2, 0.47, w * 0.88, h * 0.9, 0.035, p);
    for (let i = 0; i < 10; i++) {
      const yy = 0.22 + (i * (h - 0.43)) / 10;
      box("iron", x, yy, 0.5, w * 0.81, 0.055, 0.032, p);
      box("green", x + w * 0.34, yy + 0.04, 0.52, 0.035, 0.025, 0.018, p);
    }
  }
  function build(kind) {
    const spin = (o, m = 1) =>
      animation.push((v, s, t) => {
        o.rotation.z = (v * 0.2 + t) * m;
      });
    const glow = (m, active) =>
      animation.push((v, s) => {
        m.material = palette[active(v, s) ? "amber" : "iron"];
      });
    switch (kind) {
      case "astro": {
        box("wood", 0, 1.35, -0.24, 3.4, 2.6, 0.33);
        for (let [x, y, r, n, k] of [
          [-0.65, 1.36, 0.92, 36, 1],
          [0.68, 1.36, 0.51, 20, -1.8],
          [0.77, 2.15, 0.34, 14, 2.57],
        ])
          spin(wheel(x, y, -0.02, r, n), k);
        let dial = cyl("gold", -0.65, 1.36, 0.13, 0.68, 0.08);
        dial.rotation.x = Math.PI / 2;
        for (let i = 0; i < 24; i++) {
          const a = (i * Math.PI) / 12;
          box(
            "dark",
            -0.65 + 0.59 * Math.sin(a),
            1.36 + 0.59 * Math.cos(a),
            0.19,
            0.018,
            0.07,
            0.015,
          ).rotation.z = -a;
        }
        const hand = group(-0.65, 1.36, 0.21);
        box("black", 0, 0.25, 0, 0.04, 0.53, 0.03, hand);
        spin(hand, 0.6);
        break;
      }
      case "paper":
      case "human": {
        const desks = kind === "human" ? 3 : 1;
        for (let i = 0; i < desks; i++) {
          const g = group((i - (desks - 1) / 2) * 1.67, 0, 0);
          feet(0, 0, 0, 1.55, 0.7, 1.15, g);
          box("paper", 0, 0.778, 0, 1.18, 0.03, 0.87, g);
          for (let j = 0; j < 4; j++)
            for (let k = 0; k < 4; k++)
              box(
                "iron",
                -0.33 + k * 0.21,
                0.8,
                -0.25 + j * 0.13,
                0.08,
                0.01,
                0.018,
                g,
              );
          let quill = bar(
            "copper",
            [0.25, 0.8, 0.18],
            [0.65, 1.43, 0.22],
            0.027,
            g,
          );
          animation.push(
            (v, s, t) =>
              (quill.position.x =
                0.45 + (v + s * 0.5) * 0.05 + 0.08 * Math.sin(t * 4)),
          );
          if (desks === 1) g.scale.setScalar(1.9);
        }
        break;
      }
      case "rule": {
        for (let j = 0; j < 3; j++) {
          let g = group(0, 0.18 + j * 0.05, (j - 1) * 0.38);
          box(j === 1 ? "oak" : "ivory", 0, 0, 0, 4, 0.15, 0.37, g);
          for (let i = 0; i < 30; i++)
            box(
              "dark",
              -1.88 + Math.log10(1 + 9 * (i / 30)) * 3.8,
              0.084,
              0.08,
              0.015,
              0.02,
              i % 3 ? 0.08 : 0.14,
              g,
            );
          if (j === 1)
            animation.push(
              (v, s, t) => (g.position.x = 0.24 * (v + 1) * Math.min(t, 1)),
            );
        }
        const hair = box("red", 0.4, 0.4, 0, 0.027, 0.035, 1.23);
        animation.push(
          (v, s, t) => (hair.position.x = -0.4 + 0.3 * t + v * 0.16),
        );
        break;
      }
      case "loom": {
        for (let x of [-1.28, 1.28])
          for (let z of [-0.56, 0.56]) box("wood", x, 1.2, z, 0.17, 2.4, 0.17);
        for (let y of [0.34, 1.8, 2.4]) box("oak", 0, y, 0, 2.76, 0.16, 1.27);
        for (let i = 0; i < 24; i++) {
          let x = (i - 11.5) * 0.092;
          let thread = bar(
            i % 4 < 2 ? "paper" : "copper",
            [x, 0.4, 0.58],
            [x, 2.2, -0.26],
            0.019,
          );
          animation.push(
            (v, s, t) =>
              (thread.position.z =
                0.16 + (activeRoom.options[v].split(' · ').pop()[Math.floor(i/4)] === '1' ? 0.2 : 0) * Math.min(1,Math.max(0,t))),
          );
        }
        for (let i = 0; i < 9; i++)
          bar(
            "teal",
            [-1.1, 0.42 + i * 0.05, 0.56 - i * 0.025],
            [1.1, 0.42 + i * 0.05, 0.56 - i * 0.025],
            0.025,
          );
        const card=group(0,2.27,.67);box('paper',0,0,0,1.7,.43,.06,card);
        for(let i=0;i<6;i++){
          const hole=cyl('black',(i-2.5)*.245,0,.037,.057,.008,card);hole.rotation.x=Math.PI/2;
          animation.push(v=>{hole.visible=activeRoom.options[v].split(' · ').pop()[i]==='1';});
          const pin=bar('gold',[(i-2.5)*.34,1.7,.28],[(i-2.5)*.34,2.1,.28],.018);
          animation.push((v,s,t)=>{pin.position.y=(activeRoom.options[v].split(' · ').pop()[i]==='1'?.18:0)*Math.min(1,Math.max(0,t));});
        }
        break;
      }
      case "engine": {
        box("wood", 0, 0.14, 0, 3.6, 0.26, 1.55);
        for (let i = 0; i < 8; i++) {
          let x = (i - 3.5) * 0.4;
          cyl("iron", x, 1.02, 0, 0.057, 1.68);
          for (let j = 0; j < 5; j++) {
            let w = wheel(x, 0.48 + j * 0.27, 0, 0.19, 14);
            w.rotation.x = Math.PI / 2;
            animation.push(
              (v, s, t) => (w.rotation.z = (t + 0.25 * v) * (i % 2 ? -1 : 1)),
            );
          }
        }
        for (let j of [0.3, 1.86]) box("brass", 0, j, -0.34, 3.35, 0.08, 0.32);
        punched(1.5, 1.13, 0.49, 0.65, 1);
        break;
      }
      case "card":
      case "compiler": {
        box("wood", 0, 0.2, 0, 3.6, 0.39, 1.45);
        for (let n = 0; n < 5; n++)
          punched(-0.95, 0.44 + n * 0.023, 0.1, 1.25, 0.77).rotation.x = -1.32;
        box("iron", 0.62, 1.11, -0.32, 1.87, 1.49, 0.51);
        for (let j = 0; j < 2; j++)
          for (let i = 0; i < 4; i++) {
            let x = 0.03 + i * 0.39,
              y = 0.85 + j * 0.47;
            let face = cyl("ivory", x, y, -0.03, 0.154, 0.045);
            face.rotation.x = Math.PI / 2;
            let needle = group(x, y, 0.01);
            box("dark", 0, 0.052, 0, 0.016, 0.11, 0.014, needle);
            spin(needle, -0.6);
          }
        let c = punched(-0.51, 0.57, 0.51, 1.17, 0.59);
        c.rotation.x = -1.05;
        animation.push(
          (v, s, t) => (c.position.x = -0.54 + 0.37 * Math.min(2, t)),
        );
        break;
      }
      case "logic": {
        box('wood',0,.1,0,3.8,.2,2);
        const bit=(i,v)=>Number(activeRoom.options[v].split(' + ')[i]);
        for(let i=0;i<2;i++){
          const x=-1.05+i*.85;
          box('ivory',x,.3,.35,.62,.16,.68);
          const lever=group(x,.4,.35);bar('silver',[0,0,0],[0,.4,0],.04,lever);ball('dark',0,.4,0,.09,lever);
          animation.push(v=>{lever.rotation.x=bit(i,v)?-.5:.5;});
          glow(ball('amber',x,.4,-.4,.11),v=>bit(i,v));
          bar('copper',[x,.26,-.4],[.3,.26,-.4+i*.65],.018);
        }
        for(let i=0;i<2;i++){
          box('iron',1,.29,-.45+i*.9,.75,.15,.65);
          const light=ball('amber',1,.46,-.45+i*.9,.16);
          glow(light,(v,s)=>s>=i+1&&(i?(bit(0,v)&bit(1,v)):(bit(0,v)^bit(1,v))));
        }
        break;
      }
      case "relay": {
        box("dark", 0, 0.14, 0, 3.8, 0.26, 1.65);
        for (let i = 0; i < 3; i++) {
          let x = (i - 1) * 1.09;
          box("ivory", x, 0.37, 0, 0.84, 0.19, 0.99);
          for (let j = 0; j < 9; j++) {
            let c = cyl("copper", x + (j - 4) * 0.065, 0.72, 0, 0.25, 0.053);
            c.rotation.z = Math.PI / 2;
          }
          bar("iron", [x - 0.41, 0.63, 0.24], [x - 0.41, 1.04, 0.24], 0.042);
          let arm = group(x - 0.41, 1.01, 0.24);
          box("silver", 0.37, 0, 0, 0.8, 0.045, 0.15, arm);
          animation.push(
            (v, s, t) => (arm.rotation.z = s >= i && s > 0 ? -0.12 : 0.14),
          );
          glow(ball("amber", x, 0.41, 0.58, 0.088), (v, s) => s > i);
        }
        break;
      }
      case "tape": {
        box("dark", 0, 0.13, 0, 4, 0.24, 1.25);
        for (let i = 0; i < 9; i++) {
          let x = (i - 4) * 0.4;
          box("paper", x, 0.3, 0, 0.385, 0.05, 0.67);
          if(i===1||i===2){const mark=box('dark',x,.333,0,.044,.012,.25);animation.push((v,s)=>{let bit=Number(activeRoom.options[v][i-1]);if(s>=i)bit=1-bit;mark.visible=!!bit;});}
        }
        let head = group();
        box("copper", 0, 0.63, -0.45, 0.31, 0.7, 0.2, head);
        box("silver", 0, 0.93, -0.13, 0.32, 0.13, 0.74, head);
        box("iron", 0, 0.67, 0.17, 0.11, 0.43, 0.12, head);
        animation.push((v, s, t) => (head.position.x = -1.2 + 0.4 * Math.min(t,2)));
        break;
      }
      case "tube":
      case "baby": {
        for (let i = 0; i < 4; i++) {
          const x = (i - 1.5) * 0.92;
          cabinet(x, 0.85, 2.4, kind === "baby" ? "blue" : "iron");
          for (let j = 0; j < 4; j++)
            for (let k = 0; k < 3; k++) {
              let c = cyl(
                "copper",
                x + (k - 1) * 0.18,
                0.64 + j * 0.39,
                0.55,
                0.063,
                0.18,
              );
              glow(c, (v, s) => s > 0 && i === (s + v) % 4);
            }
        }
        if (kind === "baby") screen(0.78, 0.76, 0.97, 1.07, 0.93, "iron");
        break;
      }
      case "transistor": {
        box("wood", 0, 0.13, 0, 2.9, 0.24, 1.65);
        box("iron", 0, 0.42, 0, 1.15, 0.35, 0.92);
        box("black", 0, 0.65, 0, 0.76, 0.13, 0.59);
        for (let q of [-1, 1]) {
          bar("gold", [q * 1.1, 0.3, 0.16], [q * 0.43, 1.62, 0.16], 0.066);
          bar("copper", [q * 0.43, 1.62, 0.16], [q * 0.07, 0.72, 0.16], 0.041);
        }
        glow(ball("iron", 0, 0.79, -0.21, 0.073), (v, s) => s > 0);
        break;
      }
      case "core": {
        for (let x of [-1.55, 1.55]) box("oak", x, 1.23, 0, 0.12, 2.35, 0.2);
        for (let y of [0.1, 2.36]) box("oak", 0, y, 0, 3.2, 0.14, 0.22);
        for (let i = 0; i < 8; i++) {
          let x = (i - 3.5) * 0.37;
          bar("copper", [x, 0.12, 0], [x, 2.33, 0], 0.016);
          for (let j = 0; j < 6; j++) {
            let y = 0.34 + j * 0.35;
            if (i === 0) bar("copper", [-1.53, y, 0], [1.53, y, 0], 0.019);
            let c = mesh(torusGeo, "iron", x, y, 0.02, 0.113, 0.113, 0.113);
            c.rotation.y = 0.52;
            glow(c, (v, s) => s > 0 && i === (v + 2) % 8 && j === 2);
          }
        }
        break;
      }
      case "timeshare":
      case "gui":
      case "web": {
        const n = kind === "timeshare" ? 3 : 1;
        for (let i = 0; i < n; i++) {
          const g = group((i - (n - 1) / 2) * 1.65, 0, 0);
          if (n > 1) g.scale.setScalar(0.76);
          let body = kind === "web" ? "dark" : "ivory";
          box(body, 0, 0.24, 0, 1.85, 0.45, 1.35, g);
          screen(0, 1.12, -0.1, 1.76, 1.35, body, g);
          keyboard(0, 0.15, 1, 1.85, g);
          const cursor = box("amber", 0.13, 1.12, 0.25, 0.06, 0.09, 0.012, g);
          animation.push((v, s, t) => {
            if(activeRoom.id==='alto'){
              const [px,py]=activeRoom.options[v].match(/\d+/g).map(Number);
              cursor.position.x=-.63+px*.18;cursor.position.y=1.55-py*.13;cursor.material=palette[s===2?'green':'amber'];
            }else cursor.position.x = -0.47 + 0.19 * (v + t);
            cursor.visible = kind !== "timeshare" || i === s % 3;
          });
          if (n === 1) {
            box(body, 1.3, 0.16, 0.91, 0.24, 0.12, 0.34, g);
            if (kind === "web")
              box("dark", 1.46, 0.75, -0.87, 1.24, 1.45, 1.23, g);
          }
        }
        break;
      }
      case "micro":
      case "chip": {
        box("teal", 0, 0.14, 0, 3.7, 0.18, 2.1);
        for (let i = 0; i < 16; i++) {
          const x = (i - 7.5) * 0.177;
          for (const z of [-1, 1]) {
            box("gold", x, 0.24, z * 0.7, 0.056, 0.043, 0.58);
            box("silver", x, 0.34, z * 0.46, 0.09, 0.14, 0.23);
          }
        }
        box("dark", 0, 0.43, 0, 2.93, 0.25, 0.84);
        if (kind === "chip") {
          box("silver", 0, 0.57, 0, 1.16, 0.05, 0.69);
          for (let i = 0; i < 6; i++)
            for (let j = 0; j < 3; j++)
              glow(
                box(
                  "teal",
                  (i - 2.5) * 0.16,
                  0.61,
                  (j - 1) * 0.17,
                  0.13,
                  0.035,
                  0.13,
                ),
                (v, s) => i % 3 === s % 3,
              );
        } else
          for (let i = 0; i < 7; i++)
            glow(
              ball("iron", (i - 3) * 0.42, 0.25, 0.88, 0.07),
              (v, s) => ((s + v + 1) >> i) & 1,
            );
        break;
      }
      case "mobile": {
        const phone = group(0, 1.4, 0);
        box("iron", 0, 0, 0, 1.35, 2.62, 0.14, phone);
        box("black", 0, 0, 0.08, 1.22, 2.45, 0.04, phone);
        for (let j = 0; j < 4; j++)
          for (let i = 0; i < 3; i++)
            box(
              ["copper", "blue", "teal", "gold"][(i + j) % 4],
              (i - 1) * 0.35,
              0.73 - j * 0.4,
              0.11,
              0.24,
              0.24,
              0.025,
              phone,
            );
        animation.push(
          (v, s, t) =>
            (phone.rotation.z =
              ((v % 2 ? -1 : 1) * Math.min(t / 2, 1) * Math.PI) / 2),
        );
        break;
      }
      case "kit": {
        box("blue", 0, 0.64, 0, 2.95, 1.23, 1.85);
        box("black", 0, 0.67, 0.945, 2.79, 1.04, 0.05);
        for (let i = 0; i < 16; i++) {
          const x = (i - 7.5) * 0.157;
          glow(
            ball("red", x, 0.95, 1, 0.042),
            (v, s) => ((v * 9 + s * 13 + 1) >> (i % 8)) & 1,
          );
          bar("silver", [x, 0.52, 1], [x, 0.66, 1.1], 0.022);
        }
        for (let i = 0; i < 6; i++)
          box("ivory", (i - 2.5) * 0.24, 0.28, 0.986, 0.13, 0.055, 0.02);
        break;
      }
      case "network": {
        const pts = [
          [-1.65, 0.3, 0.55],
          [-0.56, 0.3, -0.68],
          [0.59, 0.3, 0.6],
          [1.68, 0.3, -0.47],
        ];
        for (let i = 0; i < 4; i++) {
          let [x, y, z] = pts[i];
          box("blue", x, y, z, 0.7, 0.6, 0.62);
          for (let j = 0; j < 3; j++)
            ball("green", x - 0.18 + 0.15 * j, 0.34, z + 0.32, 0.025);
          if (i) bar("copper", pts[i - 1], pts[i], 0.03);
        }
        let packet = ball("amber", 0, 0, 0, 0.107);
        animation.push((v, s, t) => {
          let f = Math.min(3, Math.max(t, 0)),
            i = Math.min(2, Math.floor(f));
          packet.position
            .fromArray(pts[i])
            .lerp(new T.Vector3(...pts[i + 1]), f - i);
          packet.position.y += 0.24;
        });
        break;
      }
      case "quantum": {
        for (let i = 0; i < 4; i++) {
          let y = 0.35 + i * 0.64;
          cyl("brass", 0, y, 0, 0.42 + i * 0.2, 0.12);
          if (i < 3)
            for (let k = 0; k < 8; k++) {
              let a = (k * Math.PI) / 4;
              bar(
                "copper",
                [
                  Math.sin(a) * (0.33 + i * 0.2),
                  y + 0.07,
                  Math.cos(a) * (0.33 + i * 0.2),
                ],
                [
                  Math.sin(a) * (0.53 + i * 0.2),
                  y + 0.61,
                  Math.cos(a) * (0.53 + i * 0.2),
                ],
                0.025,
              );
            }
        }
        glow(ball("silver", 0, 0.22, 0, 0.12), (v, s) => s > 0);
        break;
      }
      case "mainframe": {
        cabinet(-1.03, 1.1, 2.05, "blue");
        cabinet(0.23, 1.12, 2.05, "ivory");
        const g = group(1.27, 0.7, 0.5);
        box("blue", 0, 0, 0, 1, 0.9, 0.7, g);
        box("ivory", 0, 0.5, 0, 1.13, 0.14, 0.8, g);
        for (let j = 0; j < 2; j++)
          for (let i = 0; i < 6; i++)
            glow(
              ball("iron", (i - 2.5) * 0.13, 0.61, j * 0.2 - 0.1, 0.039, g),
              (v, s) => i === v + s,
            );
        break;
      }
      default: {
        for (let i = 0; i < 6; i++) {
          let g = group(((i % 3) - 1) * 1.12, 0, -Math.floor(i / 3) * 1.46);
          cabinet(0, 1.01, 2.36, i % 3 === 0 ? "blue" : "iron", g);
          glow(
            box("teal", 0, 2.17, 0.52, 0.49, 0.085, 0.034, g),
            (v, s) => i === (v + s) % 6,
          );
        }
        break;
      }
    }
  }
  const cameraPositions=new Map(),fittingSize=new T.Vector3(4,3,2);
  let renderW=0,renderH=0;
  function render() {
    raf = 0;
    let w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!root || !w || !h) return;
    const a = w / h;
    // Fit the visible object to the stage, including its depth as the camera orbits.
    const horizontal=(Math.abs(Math.cos(angle))*fittingSize.x+Math.abs(Math.sin(angle))*fittingSize.z)/2;
    const vertical=(Math.abs(Math.sin(angle)*Math.sin(elevation))*fittingSize.x+Math.abs(Math.cos(elevation))*fittingSize.y+Math.abs(Math.cos(angle)*Math.sin(elevation))*fittingSize.z)/2;
    const view=Math.max(vertical,horizontal/a,.5)*1.16;
    if(w!==renderW||h!==renderH){renderer.setSize(w,h,false);renderW=w;renderH=h;}
    camera.left = -view * a;
    camera.right = view * a;
    camera.top = view;
    camera.bottom = -view;
    camera.near = 0.1;
    camera.far = 80;
    camera.updateProjectionMatrix();
    camera.position
      .copy(target)
      .add(
        new T.Vector3(
          Math.sin(angle) * Math.cos(elevation),
          Math.sin(elevation),
          Math.cos(angle) * Math.cos(elevation),
        ).multiplyScalar(13),
      );
    camera.lookAt(target);
    renderer.render(scene, camera);
  }
  function schedule() {
    if (!raf) raf = requestAnimationFrame(render);
  }
  function down(e) {
    drag = [e.clientX, e.clientY, angle, elevation];
    canvas.setPointerCapture(e.pointerId);
  }
  function move(e) {
    if (!drag) return;
    angle = drag[2] - (e.clientX - drag[0]) * 0.009;
    elevation = Math.max(
      0.06,
      Math.min(1.34, drag[3] + (e.clientY - drag[1]) * 0.008),
    );
    schedule();
  }
  function up() {
    drag = null;
  }
  canvas.style.touchAction = "none";
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  const observer = new ResizeObserver(schedule);
  observer.observe(canvas);
  return {
    show(room, v = 0, s = 0, t = s) {
      activeRoom=room;
      if (room.id !== roomId) {
        if(roomId)cameraPositions.set(roomId,[angle,elevation]);
        roomId = room.id;
        if (root) scene.remove(root);
        root = new T.Group();
        scene.add(root);
        animation = [];
        angle = 0.33;
        elevation = 0.36;
        const key = room.id + " " + room.title;
        let kind =
          kinds.find(([, re]) => re.test(key.toLowerCase()))?.[0] ||
          kinds.find(([, re]) =>
            re.test((room.intro || "").toLowerCase()),
          )?.[0] ||
          "rack";
        if (room.id === "altair") kind = "kit";
        build(kind);
        const bounds = new T.Box3().setFromObject(root);
        ground.position.y=bounds.min.y-.012;
        bounds.getCenter(target);
        const size = bounds.getSize(new T.Vector3());
        fittingSize.copy(size);
        extent = Math.max(size.x * 0.83, size.y * 1.05, size.z * 0.94, 1.78);
        if (
          [
            "paper",
            "human",
            "core",
            "micro",
            "chip",
            "rule",
            "logic",
            "relay",
            "tape",
          ].includes(kind)
        )
          elevation = 0.68;
        if(cameraPositions.has(roomId))[angle,elevation]=cameraPositions.get(roomId);
      }
      last = [v, s, Number.isFinite(t) ? t : s];
      for (const fn of animation) fn(...last);
      schedule();
    },
    orbit() {
      angle += Math.PI / 6;
      schedule();
    },
    reset() {
      angle = 0.33;
      elevation = 0.43;
      schedule();
    },
    dispose() {
      observer.disconnect();
      cancelAnimationFrame(raf);
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      for (const g of [boxGeo, cylGeo, ballGeo, torusGeo, ...gearGeo.values()])
        g.dispose();
      for (const m of Object.values(palette)) m.dispose();
      environment.dispose();ground.geometry.dispose();ground.material.dispose();
      renderer.dispose();
    },
  };
}
