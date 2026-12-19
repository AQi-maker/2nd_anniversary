import * as THREE from './vendor/three/three.module.js';
import { canvas, cutout, duskPrint, loadArt, pose } from './art.mjs';
import { paperMaterial } from './papercraft/lib/paperkit-3d.js';
import { actor, turn } from './performance.mjs';
import { classicalFacade, dinnerSky, flowerTops, gardenFacade, landmarkLights, redLantern, skylineStock } from './shanghai-art.mjs';

export const shanghaiBeats = [
  {
    title: '纪念的那天', line: '上海中心大厦 · 窗边的晚餐',
    photo: 'shanghai/dinner.jpg', print: 'dinner',
    light: ['#ffe3cb', 2.18, '#b7c4ed', .73], leak: '#887184', ao: '#55464d',
    close: [.85, 7.2, 15.4], aim: [.12, 2.08, .12], blur: 6
  },
  {
    title: '上海外滩', line: '抱着花，在江边留了一张照片。',
    photo: 'shanghai/bund.jpg', print: 'bund',
    light: ['#829add', .91, '#e7b691', .54], leak: '#625675', ao: '#443849',
    pageColor: '#9697bc', skyColor: '#454660', skyLight: .41,
    close: [1.42, 7.31, 15.45], aim: [.17, 2.04, .02], blur: 6
  },
  {
    title: '豫园', line: '沿着九曲桥的灯，再往前走一小段。',
    photo: 'shanghai/yuyuan.jpg', print: 'yuyuan',
    light: ['#bcb9d1', .70, '#f2bf97', .60], leak: '#795765', ao: '#513d48',
    pageColor: '#9b869c', skyColor: '#413b4d', skyLight: .38,
    close: [1.8, 7.68, 15.78], aim: [.18, 1.97, .04], blur: 6.7
  }
];

const smooth = (t, start, end) => THREE.MathUtils.smoothstep(t, start, end);
const lerp = THREE.MathUtils.lerp;
const faceZ = .078;

function mirrored(image) {
  return canvas(image.width, image.height, (ctx, w, h) => {
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(image, 0, 0, w, h);
  });
}

function carriedFlowers(image) {
  return canvas(image.width, image.height, (ctx, w, h) => {
    ctx.drawImage(image, 0, 0);
    const x = w * .74, y = h * .53, d = h * .11;
    ctx.fillStyle = '#e8bf8d';
    ctx.beginPath();
    ctx.moveTo(x - d * .63, y - d * .50);
    ctx.lineTo(x + d * .56, y - d * .47);
    ctx.lineTo(x + d * .12, y + d * .77);
    ctx.lineTo(x - d * .18, y + d * .72);
    ctx.fill();
    for (const [i, dx] of [-.37, .07, .38].entries()) {
      ctx.fillStyle = ['#cc766e', '#e19b89', '#b7605d'][i];
      ctx.beginPath();
      ctx.arc(x + dx * d, y - d * (.49 + .22 * (i % 2)), .27 * d, 0, 2 * Math.PI);
      ctx.fill();
    }
    ctx.fillStyle = '#a95757';
    ctx.fillRect(x - d * .14, y + d * .24, d * .34, d * .14);
  });
}

function stockMesh(geometry, color, parent, x, y, z, options = {}) {
  const object = new THREE.Mesh(geometry, paperMaterial({color, ...options}));
  object.position.set(x, y, z);
  object.castShadow = true;
  object.receiveShadow = true;
  parent.add(object);
  return object;
}

function strip(parent, color, x,y,z, width,height,depth) {
  return stockMesh(new THREE.BoxGeometry(width,height,depth), color, parent, x,y,z);
}

function round(parent, color, x,y,z, radius,height, options) {
  return stockMesh(new THREE.CylinderGeometry(radius,radius,height,24), color, parent,x,y,z,options);
}

function lightPrint(image,height,strength) {
  const map = new THREE.CanvasTexture(image);
  map.colorSpace = THREE.SRGBColorSpace;
  const ink = new THREE.MeshBasicMaterial({
    map, color:new THREE.Color().multiplyScalar(strength), blending:THREE.AdditiveBlending,
    transparent:true, alphaTest:.004, depthWrite:false
  });
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(height * image.width / image.height,height),ink);
  glow.position.set(0,height/2,faceZ);
  return glow;
}

function cityLayer(scene, tools, index, {x = 0, z, height, widthScale = 1, preset}) {
  const {silhouettes, windows} = skylineStock(index, preset);
  const node = new THREE.Group();
  node.scale.x = widthScale;
  const glow = lightPrint(windows,height,preset === 'bund' ? 1.58 : 1.91);
  node.add(tools.printCard(silhouettes,height,.07),glow);
  tools.mount(scene,node,{x,z,yaw:0,delay:.04 + .11 * index});
  return glow.material;
}

function lightLandmark(scene,tools,image,preset,{x,z,height,yaw=.05,strength=.90,delay=.16}) {
  const node = new THREE.Group();
  const print = tools.printCard(image,height,.09);
  const glow = lightPrint(landmarkLights(image,preset),height,strength);
  node.add(print,glow);
  tools.mount(scene,node,{x,z,yaw,delay});
}

function warmPool(scene,x,y,z,intensity,range = 8,color='#ffb675') {
  const light = new THREE.PointLight(color,intensity,range,2);
  light.position.set(x,y,z);
  scene.group.add(light);
}

function facadeBlock(scene,tools,image,{x,z,height,yaw,garden = false}) {
  const node = new THREE.Group();
  const width = image.width/image.height*height;
  const depth = garden ? .72 : .87;
  const wallHeight = height * (garden ? .55 : .72);
  strip(node,garden ? '#6a4946' : '#7b6466',0,wallHeight/2,-depth/2,width*.89,wallHeight,depth);
  strip(node,garden ? '#464052' : '#69545a',0,wallHeight,-depth/2,width*.92,.09,depth*1.05);
  node.add(tools.printCard(image,height,.09));
  tools.mount(scene,node,{x,z,yaw,delay:.26});
}

function planter(scene, tools, flowers, {x,z,width,depth = .66,yaw = 0, height = .83, color = '#8d9a79'}) {
  const node = new THREE.Group();
  strip(node,color,0,.18,0,width,.36,depth);
  strip(node,'#c9ccaa',0,.36,0,width+.085,.105,depth+.10);
  strip(node,'#665b43',0,.417,0,width*.91,.028,depth*.68);
  for (const side of [-1,1]) {
    const stems = tools.printCard(flowers,height,.044);
    // Bury the transparent bottom margin of the print below the soil surface.
    stems.position.set(0,.41-height*.075,side*depth*.24);
    stems.scale.x = Math.min(1.35,width*.89/(height*flowers.width/flowers.height));
    node.add(stems);
  }
  tools.mount(scene,node,{x,z,yaw,delay:.37});
}

function windowWall(scene, tools) {
  const node = new THREE.Group();
  const width = 22.45, height = 8.05;
  strip(node,'#c9caaa',0,.18,0,width,.34,.24);
  strip(node,'#f1ecd9',0,.39,.028,width,.13,.30);
  strip(node,'#f3eedf',0,height+.016,0,width,.23,.25);
  strip(node,'#bfc6a3',0,height-.135,0,width,.10,.265);
  const paneHeight = height - .41;
  for (const side of [-1,1]) {
    for (let i=0;i<9;i++) {
      const x=side*(width*.5-.48+i*.34);
      strip(node,i%2?'#919e82':'#cdd2ae',x,height/2,.28+i*.44,.64,height,.24).rotation.y=-side*.81;
      strip(node,'#cfac78',x,height-.19,.38+i*.44,.68,.11,.33).rotation.y=-side*.81;
    }
  }
  const paneCenter = height - paneHeight / 2;
  for (const proportion of [-.5,-.29,-.093,.093,.29,.5]) {
    const x = width * proportion;
    strip(node,'#eeeada',x,paneCenter,0,.115,paneHeight,.19);
    strip(node,'#a6ad8b',x+.055,paneCenter,.052,.036,paneHeight,.15);
  }
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(width,paneHeight),
    new THREE.MeshBasicMaterial({color:'#5d7396',transparent:true,opacity:.042,depthWrite:false}));
  glass.position.set(0,paneCenter,.13);
  node.add(glass);
  tools.mount(scene,node,{x:0,z:-4.93,yaw:0,delay:.24});
}

function setTable(scene, tools) {
  const node = new THREE.Group();
  round(node,'#797e5c',0,.10,0,.66,.17);
  round(node,'#a3a685',0,.55,0,.31,.9);
  round(node,'#a59a78',0,1.05,0,1.85,.18);
  round(node,'#f2e9d3',0,1.16,0,1.84,.13);
  const dishes = [
    {x:-.95,z:.21,type:'steak'}, {x:.96,z:.20,type:'salmon'},
    {x:0,z:.95,type:'pasta'}, {x:-.44,z:-.67,type:'salad'}, {x:.73,z:-.56,type:'dessert'}
  ];
  for (const [i,{x,z,type}] of dishes.entries()) {
    const size = i < 2 ? .47 : .335;
    round(node,'#d4ccb2',x,1.237,z,size,.053);
    round(node,'#fff5df',x,1.267,z,size*.94,.034);
    const meal = {steak:'#8e4d3d',salmon:'#d28460',pasta:'#dcac61',salad:'#779050',dessert:'#a97255'}[type];
    if (i < 2) {
      const serving = strip(node,meal,x,1.326,z,.40,.08,.25);
      serving.rotation.y = i === 0 ? -.54 : .43;
      for (const d of [-.10,0,.10]) strip(node,i === 0 ? '#674332' : '#f3b995',x+d,1.371,z,.028,.014,.20);
      for (const offset of [-.17,.13]) round(node,'#728959',x + offset,1.306,z+.17,.062,.038);
    } else {
      for (let k=0;k<8;k++) {
        const a = k * Math.PI / 4;
        round(node,k % 3 ? meal : '#be744a',x+Math.cos(a)*.11,1.32,z+Math.sin(a)*.11,.072,.065);
      }
      round(node,meal,x,1.35,z,.095,.07);
    }
  }
  for (const x of [-1.22,1.24]) {
    round(node,'#bac6a6',x,1.244,-.62,.126,.023);
    round(node,'#ced7b5',x,1.38,-.62,.032,.25);
    round(node,'#d4b69d',x,1.525,-.62,.13,.16);
    round(node,'#b5846d',x,1.61,-.62,.107,.016);
    for (const z of [.54,.69]) strip(node,'#9e9d87',x,1.24,z,.27,.023,.034);
    strip(node,'#b0b597',x,1.24,.88,.24,.028,.17);
  }
  round(node,'#b1aa80',.03,1.274,-.28,.17,.085);
  round(node,'#f3d4a4',.03,1.385,-.28,.059,.25);
  round(node,'#ffe3ad',.03,1.54,-.28,.045,.079,
    {emissive:'#ffbb63',emissiveIntensity:.55});
  tools.mount(scene,node,{x:0,z:1.12,yaw:0,delay:.38});
}

function littleTable(scene, tools, x,z) {
  const node = new THREE.Group();
  round(node,'#a0a584',0,.44,0,.25,.83);
  round(node,'#eae3cd',0,.90,0,.76,.11);
  round(node,'#c2a98c',0,.99,0,.13,.18);
  round(node,'#efe6bc',0,1.13,0,.083,.11,{emissive:'#ffba6a',emissiveIntensity:.44});
  for (const side of [-1,1]) {
    strip(node,'#9da281',side*.9,.43,.43,.47,.13,.45);
    strip(node,'#777e62',side*.9,.64,.63,.47,.50,.095);
    strip(node,'#989579',side*.9,.22,.43,.12,.42,.29);
  }
  tools.mount(scene,node,{x,z,yaw:.16,delay:.43});
}

function dinnerScene(scene, tools, art, cast) {
  tools.stand(scene,dinnerSky(),{x:-.30,z:-9.81,height:7.96,yaw:0,delay:.07});
  const city = [
    cityLayer(scene,tools,0,{z:-6.08,height:5.83,widthScale:1.36}),
    cityLayer(scene,tools,1,{z:-7.85,height:6.87,widthScale:1.20}),
    cityLayer(scene,tools,2,{z:-9.43,height:7.55,widthScale:1.17})
  ];
  windowWall(scene,tools);
  setTable(scene,tools);
  littleTable(scene,tools,-5.85,-.92);
  littleTable(scene,tools,5.95,-1.04);
  for (const side of [-1,1]) {
    littleTable(scene,tools,side*8.1,5.6);
    littleTable(scene,tools,side*4.9,8.1);
    planter(scene,tools,art.flowers,{x:side*10.3,z:.74,width:3.45,yaw:side*1.25});
    tools.stand(scene,art.magnolia,{x:side*8.95,z:3.8,height:1.4,yaw:-side*.47,delay:.36});
  }
  for (const [x,z,width,yaw,height] of [
    [-6.2,-3.5,3.28,.03,1.18],[6.15,-3.45,3.1,-.12,1.12],
    [-7.08,2.26,2.7,.51,.99],[7.04,2.52,2.59,-.57,.93],
    [-4.35,5.48,1.72,.17,.61],[4.45,5.44,1.72,-.17,.61]
  ]) planter(scene,tools,art.flowers,{x,z,width,yaw,height});
  for (const [x,z,height,yaw] of [[-7.3,-2.8,2.42,.22],[7.21,-2.6,2.35,-.18],[-8.05,.25,1.74,.32],[8.14,.1,1.66,.05]]) {
    tools.stand(scene,art.magnolia,{x,z,height,yaw,delay:.47});
  }
  const boy = actor(cast.boyDinner,tools.printCard,2.72,{0:2.29,2:2.13});
  const girl = actor(cast.girlDinner,tools.printCard,2.72,{0:2.29});
  const boyFold = tools.mount(scene,boy.node,{x:-2.62,z:2.24,yaw:.08,delay:.20,actorCard:true});
  const girlFold = tools.mount(scene,girl.node,{x:2.41,z:2.28,yaw:-.09,delay:.25,actorCard:true});
  scene.focus.set(.16,1.24,2.37);
  scene.duration = 8.3;
  scene.performance = {
    update(t) {
      const rise = smooth(t,.9,1.51);
      const step = smooth(t,1.50,2.31);
      const kneel = smooth(t,2.35,3.03);
      const delight = smooth(t,3.15,3.79);
      const receive = smooth(t,4.03,4.66);
      boyFold.group.position.x = lerp(-2.62,.30,step) - receive*.66;
      boyFold.group.position.z = lerp(2.24,3.35,step);
      girlFold.group.position.x = lerp(2.41,2.14,delight);
      girlFold.group.position.z = lerp(2.28,2.86,delight);
      if (t < 1.52) turn(boy,0,1,rise);
      else if (t < 3.04) turn(boy,1,2,kneel);
      else turn(boy,2,3,receive);
      if (t < 3.83) turn(girl,0,1,delight,-1);
      else turn(girl,1,2,receive,-1);
      for (const [i,ink] of city.entries()) {
        const onset = 4.77 + i * .87;
        ink.opacity = .008 + .94 * smooth(t,onset,onset+1.29);
      }
    }
  };
}

function riverRailing(scene, tools) {
  const node = new THREE.Group();
  for (let i = -5; i <= 5; i++) {
    const x = i * 1.66;
    strip(node,'#777474',x,.57,-x*.10,.12,1.17,.12);
    round(node,'#ad9e81',x,1.16,-x*.10,.093,.115);
  }
  for (const y of [.24,.57,1.06]) {
    const bar = strip(node,y > 1 ? '#b7a184' : '#7d7a73',0,y,0,17.1,.085,.12);
    bar.rotation.y = .0997;
  }
  tools.mount(scene,node,{x:0,z:-1.60,yaw:0,delay:.24});
}

function streetLamp(scene, tools, x,z,height) {
  const node = new THREE.Group();
  round(node,'#70716c',0,height*.43,0,.053,height*.85);
  round(node,'#76756a',0,.095,0,.167,.14);
  for (const dir of [-1,1]) {
    const arm = strip(node,'#76756a',dir*.19,height*.835,0,.39,.047,.047);
    arm.rotation.z = dir*.25;
    round(node,'#ecd7a9',dir*.36,height*.905,0,.107,.18,
      {emissive:'#ffbe75',emissiveIntensity:.39});
    round(node,'#7f7464',dir*.36,height*.96,0,.121,.063);
  }
  tools.mount(scene,node,{x,z,yaw:.1,delay:.39});
  warmPool(scene,x,height*.89,z+.72,18,6.4,'#ffc58c');
}

function bundScene(scene, tools, art) {
  for (const [index,x,z,height,widthScale] of [[2,0,-9.55,6.6,1.31],[1,-.4,-8.75,5.5,1.32],[0,0,-7.45,3.45,1.94]]) {
    const ink = cityLayer(scene,tools,index,{x,z,height,widthScale,preset:'bund'});
    ink.opacity = .73;
  }
  lightLandmark(scene,tools,art.pearl,'pearl',{x:-3.47,z:-6.80,height:7.95,strength:1.32});
  lightLandmark(scene,tools,art.financial,'financial',{x:4.90,z:-7.30,height:7.06,strength:1.39});
  lightLandmark(scene,tools,art.tower,'tower',{x:1.95,z:-7.50,height:8.69,strength:1.47});
  lightLandmark(scene,tools,art.customs,'customs',{x:-7.30,z:-.3,height:4.64,strength:.77});
  facadeBlock(scene,tools,art.classicalDome,{x:7.03,z:-.50,height:4.10,yaw:-.19});
  facadeBlock(scene,tools,art.classicalGable,{x:-6.45,z:-3.63,height:3.21,yaw:.18});
  facadeBlock(scene,tools,art.classicalGable,{x:7.75,z:1.98,height:2.55,yaw:-.40});
  tools.stand(scene,art.shikumen,{x:-8.60,z:2.9,height:1.95,yaw:.35,delay:.36});
  tools.stand(scene,art.waibaidu,{x:5.18,z:-3.90,height:.95,delay:.25,yaw:-.12});
  const boat = tools.stand(scene,art.ferry,{x:1.40,z:-4.02,height:.75,delay:.32,yaw:.09,thick:.043});
  riverRailing(scene,tools);
  streetLamp(scene,tools,-5.4,-.70,2.75);
  streetLamp(scene,tools,5.08,-.77,2.62);
  for (const side of [-1,1]) {
    facadeBlock(scene,tools,art.classicalDome,{x:side*10.36,z:-2.88,height:3.65,yaw:-side*.45});
    streetLamp(scene,tools,side*7.18,6.08,2.35);
    planter(scene,tools,art.flowers,{x:side*4.8,z:6.35,width:2.52,yaw:side*.15,height:.49});
    planter(scene,tools,art.flowers,{x:side*8.94,z:4.6,width:1.89,yaw:-side*.39,height:.61});
  }
  warmPool(scene,-3.75,3.40,4.56,25,7.75,'#ffcd94');
  warmPool(scene,2.25,3.35,4.86,28,8.5,'#ffd3a0');
  warmPool(scene,6.22,3.52,4.92,12,6.7,'#ffbd79');
  return t => { boat.group.position.x = 1.40 - smooth(t,0,8.7)*2.3; };
}

function yuyuanScene(scene, tools, art) {
  for (const side of [-1,1]) {
    facadeBlock(scene,tools,art.gardenHall,{x:side*9.4,z:-5.27,height:3.56,yaw:-side*.47,garden:true});
    tools.stand(scene,art.ginkgo,{x:side*9.78,z:3.84,height:3.28,delay:.25});
    planter(scene,tools,art.flowers,{x:side*3.13,z:7.44,width:2.2,height:.45,yaw:side*.28});
  }
  lightLandmark(scene,tools,art.pavilion,'pavilion',{x:.4,z:-5.86,height:7.06,strength:1.20});
  for (const [image,x,z,height,yaw] of [
    [art.gardenTower,-5.82,-2.18,4.88,.37],[art.gardenTower,5.90,-2.80,5.26,-.34],
    [art.gardenHall,-6.86,1.21,3.63,.47],[art.gardenHall,7.15,.25,3.52,-.45]
  ]) facadeBlock(scene,tools,image,{x,z,height,yaw,garden:true});
  for (const [image,x,z,height,yaw] of [
    [art.bridge,-.77,-2.05,2.62,-.12],
    [art.ginkgo,-7.01,-3.72,5.22,.30],[art.ginkgo,7.63,-3.13,4.65,-.21],
    [art.ginkgo,8.06,2.63,2.67,.18]
  ]) tools.stand(scene,image,{x,z,height,yaw,delay:.17,thick:.085});
  const lanterns = [];
  for (const [x,z,height] of [[-6.86,1.83,3.52],[-4.57,-.52,3.68],[4.81,-.45,3.72],[7.07,2.05,3.69]]) {
    const node = new THREE.Group();
    round(node,'#846047',0,height*.48,0,.07,height*.96);
    strip(node,'#846047',.33,height-.08,0,.70,.084,.10);
    round(node,'#8b6d56',0,.10,0,.18,.18);
    const hanger = new THREE.Group();
    hanger.position.set(.65,height-.11,.062);
    const lamp = tools.printCard(art.lantern,1.28,.065);
    lamp.position.y = -1.28;
    const wick = lightPrint(art.lanternGlow,1.28,.53);
    wick.position.y -= 1.28;
    hanger.add(lamp,wick);
    node.add(hanger);
    lanterns.push(hanger);
    tools.mount(scene,node,{x,z,yaw:.12,delay:.34});
    warmPool(scene,x+.63,height-.72,z+.77,19,6.65,'#ffb36e');
  }
  warmPool(scene,-4.93,2.24,.55,28,8.3,'#ffb677');
  warmPool(scene,4.93,2.46,.42,29,8.3,'#ffc48b');
  warmPool(scene,0,2.39,-3.25,20,6.6,'#f6b077');
  warmPool(scene,-1.9,3.88,5.10,19,8.3,'#ffcea0');
  for (const [x,z,yaw] of [[-6.2,2.65,.36],[-4.65,5.2,.27],[4.65,5.90,-.26],[7.77,4.85,-.2]]) {
    planter(scene,tools,art.flowers,{x,z,yaw,width:1.83,height:.64,color:'#9d9079'});
  }
  return t => lanterns.forEach((lantern,i) => { lantern.rotation.z = Math.sin(1.86*t + i)*.069; });
}

function shutterMark(scene) {
  const shape = new THREE.Shape();
  shape.moveTo(0,.22);
  shape.quadraticCurveTo(.037,.043,.22,0);
  shape.quadraticCurveTo(.037,-.043,0,-.22);
  shape.quadraticCurveTo(-.037,-.043,-.22,0);
  shape.quadraticCurveTo(-.037,.043,0,.22);
  const ink = new THREE.MeshBasicMaterial({color:'#ffedc9',transparent:true,side:THREE.DoubleSide,depthWrite:false});
  const mark = new THREE.Mesh(new THREE.ShapeGeometry(shape),ink);
  mark.visible = false;
  mark.rotation.y = .19;
  scene.group.add(mark);
  return mark;
}

function walkToPhoto(scene, tools, cast, ambient, garden) {
  const boy = actor(cast.boyWalk,tools.printCard,2.83);
  const girl = actor([cast.holding,garden ? cast.gardenPortrait : cast.riverPortrait,...cast.girlWalk],tools.printCard,2.76);
  const boyStart = 4.16, girlStart = garden ? 5.93 : 6.26;
  const boyDepth = 3.53, girlDepth = garden ? 3.20 : 3.65;
  const boyFold = tools.mount(scene,boy.node,{x:boyStart,z:boyDepth,yaw:.18,delay:.24,actorCard:true});
  const girlFold = tools.mount(scene,girl.node,{x:girlStart,z:girlDepth,yaw:garden ? -.22 : .10,delay:.20,actorCard:true});
  const flash = shutterMark(scene);
  const walkEnd = 4.04;
  const turnEnd = 4.60;
  const cameraUp = 4.76;
  const smile = garden ? 5.02 : 4.85;
  const snap = smile + .80;
  scene.duration = 6.8;

  // Walk side by side, then take the last steps toward the two marks for the portrait.
  scene.performance = {
    update(t) {
      const stroll = smooth(t,.20,walkEnd);
      const separate = smooth(stroll,.59,1);
      const gait = 2 + Math.min(15,Math.floor(stroll*16)) % 2;
      const boyX = boyStart - 5.34*stroll - 1.94*separate;
      const girlX = girlStart - 5.34*stroll + .16*separate;
      const boyZ = lerp(boyDepth,3.03,stroll);
      const girlZ = lerp(girlDepth,2.42,stroll);
      boyFold.group.position.set(boyX,.027,boyZ);
      girlFold.group.position.set(girlX,.027,girlZ);
      scene.portraitPan = (boyX+girlX)*.5*scene.group.scale.x - .33;
      scene.focus.set(lerp(boyX,girlX,.59),1.23,lerp(boyZ,girlZ,.55));

      if (t < walkEnd) {
        boy.show(gait);
        girl.show(gait);
      } else if (t < turnEnd) {
        const settling = smooth(t,walkEnd,turnEnd);
        turn(boy,3,0,settling,1);
        turn(girl,3,0,settling,-1);
      } else {
        turn(boy,0,1,smooth(t,cameraUp,cameraUp+.50),-1);
        turn(girl,0,1,smooth(t,smile,smile+.55),garden ? 1 : -1);
      }
      const elapsed = t-snap;
      flash.visible = elapsed >= 0 && elapsed < .31;
      flash.position.set(boyX+.51,2.35,boyZ+.20);
      flash.scale.setScalar(lerp(.65,1.34,smooth(elapsed,0,.23)));
      flash.material.opacity = 1-smooth(elapsed,.055,.32);
      ambient(t);
    },
    stopFlash() { flash.visible = false; }
  };
}

export async function buildShanghai([dinner,bund,yuyuan],tools) {
  const stock = ['pearl','shanghai-tower','financial-center','customs-house','pavilion','bridge','ferry','shikumen','waibaidu','magnolia','ginkgo'];
  const [boy,girl,poses,...places] = await Promise.all([
    'separated_characters/winter_boy.png','separated_characters/winter_girl.png',
    'shanghai/confession-poses.png',...stock.map(name => 'shanghai/'+name+'.png')
  ].map(loadArt));
  const [pearl,tower,financial,customs,pavilion,bridge,ferry,shikumen,waibaidu,magnolia,ginkgo] = places.map((image,i) =>
    cutout(image,undefined,i < 9 ? 'white' : 'green'));
  const art = {
    pearl:duskPrint(pearl,'#41466c54'), tower:duskPrint(tower,'#40568b64'),
    financial:duskPrint(financial,'#50639962'), customs:duskPrint(customs,'#57495832'),
    pavilion,bridge,ferry,shikumen,waibaidu,magnolia,ginkgo,flowers:flowerTops(),
    classicalDome:classicalFacade(true),classicalGable:classicalFacade(false),
    gardenTower:gardenFacade(true),gardenHall:gardenFacade(false),
    lantern:redLantern(),lanternGlow:redLantern(true)
  };
  const bouquetPose = (col,row) => cutout(poses,[col*.5,row*.5,.5,.5],'magenta');
  const holding = bouquetPose(0,1);
  const portrait = bouquetPose(1,1);
  const casts = {
    boyDinner:[pose(boy,0,2),bouquetPose(0,0),bouquetPose(1,0),pose(boy,1,0)],
    girlDinner:[mirrored(pose(girl,0,2)),mirrored(pose(girl,1,2)),mirrored(holding)],
    boyWalk:[pose(boy,1,0),pose(boy,1,1),...[2,3].map(col => mirrored(pose(boy,col,0)))],
    girlWalk:[2,3].map(col => mirrored(carriedFlowers(pose(girl,col,0)))),
    holding, riverPortrait:portrait, gardenPortrait:mirrored(portrait)
  };
  dinnerScene(dinner,tools,art,casts);
  walkToPhoto(bund,tools,casts,bundScene(bund,tools,art),false);
  walkToPhoto(yuyuan,tools,casts,yuyuanScene(yuyuan,tools,art),true);
}
