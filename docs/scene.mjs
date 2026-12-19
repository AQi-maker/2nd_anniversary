import * as THREE from './vendor/three/three.module.js';
import { imageCard, hinge, paperMaterial, paperTextures, paperLights, fitShadow, PAPER_LIGHT, PaperPost } from './papercraft/lib/paperkit-3d.js';
import { createLife } from './papercraft/lib/paper-life.js';
import { cutout, pose, loadArt, diskDesign, duskPrint, grassCenter, lantern, lowGarden, meadowPrint, moonFace, railing, randomFrom, selfiePrint, skyline, track, wheel } from './art.mjs';
import { horizon, openingDetails } from './landscape.mjs';
import { actor, choreograph, performanceEnd } from './performance.mjs';
import { goldenFoliage, marginCard, marginLayout, prologueLabel, prologuePrint, routeArrow, stationeryPrint } from './stationery.mjs';
import { shanghaiFloor } from './shanghai-art.mjs';
import { buildShanghai, shanghaiBeats } from './shanghai.mjs';
import { campusFloor } from './campus-art.mjs';
import { buildCampus, campusBeat } from './campus.mjs';
import { buildHome, homeBeat } from './home.mjs';
import { buildFairytale, fairytaleBeat, fairytaleRadius } from './fairytale.mjs';
import { fairytaleFloor } from './fairytale-art.mjs';
import { buildTravel, travelBeats, travelRadius } from './travel.mjs';
import { travelFloor } from './travel-art.mjs';
import { buildZhangjiajie, mountainBeat, mountainRadius } from './zhangjiajie.mjs';
import { buildGardenFinale, gardenBeat, gardenRadius } from './garden-finale.mjs';
import { mountainFloor, gardenFloor } from './closing-art.mjs';
import { createViewDrag } from './view-drag.mjs';

const radius = 11.65;
const fullView = document.documentElement.dataset.view === 'full';
const miniatureScale = fullView ? .76 : 1;
const miniatureRadius = radius / miniatureScale;
const platformSpacing = 48;
const platformCenters = [0,platformSpacing,2*platformSpacing,3*platformSpacing,4*platformSpacing,247,303];
const platformRadii = [radius,radius,radius,fairytaleRadius,travelRadius,mountainRadius,gardenRadius];
const overview = fullView ? [0,24.8,35.4] : [9.4,24.8,35.4];
const glideStart = 1.04;
const glideHold = .22;
const prologueEnd = 4.48;
const actorEntrance = 2.93;
const fullEntranceEnd = 4.18;
const openingBeats = [
  {
    title: '上海欢乐谷', line: '欢乐谷的夕阳下，我们凑在同一个镜头里。',
    photo: 'happy-valley.jpg', print: 'park', portraitPan: -.33,
    light: ['#ffe3c9', 1.9, '#f7e6ce', .86], leak: '#a97055', ao: '#6a4935',
    close: [1.38, 7.46, 15.45], aim: [.65, 1.62, 1.15], blur: 10
  },
  {
    title: '中秋集会', line: '月亮很大，你站在它的光里。',
    photo: 'mid-autumn.jpg', print: 'moon', dark: true, portraitPan: -.66,
    light: ['#a5b8f2', 1.02, '#e9c2a3', .64], leak: '#634c77', ao: '#41314e',
    close: [1.8, 7.85, 15.75], aim: [.05, 1.92, -.15], blur: 10
  },
  {
    title: '校园粉黛花海', line: '沿着一盏盏小路灯，走进粉黛花海。',
    photo: 'pink-grass.jpg', print: 'grass',
    light: ['#adbbeb', 1.33, '#ffcfaf', .59], leak: '#72536f', ao: '#483b53',
    close: [2.35, 7.75, 16.25], aim: [.38, 1.43, .5], blur: 6, focusBand:.34, depthWeight:.60
  }
];
const campusPage = {...campusBeat,platform:platformCenters[2]};
const homePage = {...homeBeat,platform:platformCenters[2]};
const fairytalePage = {...fairytaleBeat,platform:platformCenters[3]};
const travelPages = travelBeats.map(beat=>({...beat,platform:platformCenters[4]}));
const mountainPage = {...mountainBeat,platform:platformCenters[5]};
const gardenPage = {...gardenBeat,platform:platformCenters[6]};
const beats = fullView ?
  [...openingBeats,...shanghaiBeats.map(beat=>({...beat,platform:platformCenters[1]})),campusPage,homePage,fairytalePage,...travelPages,mountainPage,gardenPage] : openingBeats;
const campusIndex = fullView ? beats.indexOf(campusPage) : -1;
const homeIndex = fullView ? beats.indexOf(homePage) : -1;
const lastScene = beats.length - 1;
const platformAt = index => beats[index].platform ?? 0;
const stage = document.querySelector('#stage');
const status = document.querySelector('#status');
const previous = document.querySelector('#previous');
const next = document.querySelector('#next');
const photoButton = document.querySelector('#photo-open');
const photoDialog = document.querySelector('#original');
const chapterButtons = [...document.querySelectorAll('[data-scene]')];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const from = xyz => new THREE.Vector3(...xyz);

const touchDevice = matchMedia('(pointer: coarse)').matches;
const renderer = new THREE.WebGLRenderer({ antialias: !touchDevice });
renderer.setPixelRatio(Math.min(devicePixelRatio, touchDevice ? 1.16 : 1.4));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.domElement.setAttribute('aria-hidden', 'true');
stage.prepend(renderer.domElement);
const world = new THREE.Scene();
const defaultSky = fullView ? '#7f7899' : '#d8bd99';
const defaultPage = fullView ? '#eeefff' : '#eadac0';
world.background = new THREE.Color(defaultSky);
const camera = new THREE.PerspectiveCamera(37, 1, .2, fullView ? 480 : 150);
const paper = paperTextures(renderer, { color: '#f8eedb', seed: 18, unitsPerTile: 5, fibres: .8 });
const lights = paperLights(world, {
  key: '#ffd3a6', keyIntensity: 2.3, keyDir: [-.9, 1.4, .65],
  fill: '#f6dabb', fillIntensity: .82, skyIntensity: .55, shadowExtent: 14,
  distance: 35, mapSize: touchDevice ? 1024 : 1536, target: from([0, 0, 0])
});
const post = new PaperPost(renderer, world, camera, {
  exposure: .85, contrast: 1.035, saturation: 1.03,
  hazeAmount: .02, shadowTint: '#453951', shadowLift: .025,
  focusBand: .19, ramp: .24, maxBlur: 17, depthWeight: .82,
  nearGain: 1.73, farGain: 1.06, aoRadius: 1.24, edgeLine: .21, taps: touchDevice ? 12 : 16,
  vignette: fullView ? .095 : .05
});

const tableSize = fullView ? 760 : 180;
let tableMap = paper.map;
if (fullView) {
  const span = 60;
  tableMap = new THREE.CanvasTexture(stationeryPrint(span));
  tableMap.colorSpace = THREE.SRGBColorSpace;
  tableMap.wrapS = tableMap.wrapT = THREE.RepeatWrapping;
  tableMap.anisotropy = Math.min(8,renderer.capabilities.getMaxAnisotropy());
  const repeat = tableSize / span;
  tableMap.repeat.set(repeat,repeat);
  tableMap.offset.set((1-repeat)/2,(1-repeat)/2);
}
const table = new THREE.Mesh(new THREE.PlaneGeometry(tableSize,tableSize),
  paperMaterial({ color: defaultPage, map: tableMap, normalMap: paper.normalMap, normalScale: .095 }));
table.rotation.x = -Math.PI / 2;
table.position.y = -.49;
table.receiveShadow = true;
world.add(table);

if (fullView) {
  const print = new THREE.CanvasTexture(prologuePrint());
  print.colorSpace = THREE.SRGBColorSpace;
  print.anisotropy = Math.min(8,renderer.capabilities.getMaxAnisotropy());
  const {x,z,width,depth} = prologueLabel;
  const bounds = new THREE.Vector4(x,z,width,depth);
  const compilePaper = table.material.onBeforeCompile;
  // The ink belongs to the tabletop's own depth surface, even during the pullback.
  table.material.onBeforeCompile = shader => {
    compilePaper(shader);
    shader.uniforms.uOpeningPrint = { value:print };
    shader.uniforms.uOpeningBounds = { value:bounds };
    shader.vertexShader = 'varying vec2 vPaperPosition;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\nvPaperPosition = vec2(position.x,-position.y);'
    );
    shader.fragmentShader = `varying vec2 vPaperPosition;
      uniform sampler2D uOpeningPrint;
      uniform vec4 uOpeningBounds;
    ` + shader.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      vec2 openingUV = (vPaperPosition - uOpeningBounds.xy) / uOpeningBounds.zw + .5;
      vec4 openingInk = texture2D(uOpeningPrint,vec2(openingUV.x,1.0 - openingUV.y));
      diffuseColor.rgb = mix(diffuseColor.rgb,openingInk.rgb,openingInk.a);
    `);
  };
  table.material.customProgramCacheKey = () => 'papercraft-table-with-opening-print';
}

const prints = Object.fromEntries(beats.filter(beat=>beat.print).map(({print,platform}) => {
  const art = print === 'zhangjiajie' ? mountainFloor(mountainRadius) : print === 'garden-finale' ? gardenFloor(gardenRadius) :
    print.startsWith('travel-') ? travelFloor(print,travelRadius) :
    print === 'fairytale' ? fairytaleFloor(fairytaleRadius) :
    print === 'campus' ? campusFloor(0,radius) :
      platform ? shanghaiFloor(print,miniatureScale) : diskDesign(print,miniatureRadius,fullView);
  const texture = new THREE.CanvasTexture(art);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return [print, texture];
}));

function buildDisk(x, print, diskRadius = radius) {
  const group = new THREE.Group();
  group.position.x = x;
  world.add(group);
  for (const [index, color] of ['#c19b75', '#dfba8e', '#b9916c', '#e6c49c', '#c5a078', '#e9cda5'].entries()) {
    const stock = new THREE.Mesh(new THREE.CylinderGeometry(diskRadius - index * .008, diskRadius - index * .008, .074, 128),
      paperMaterial({ color }));
    stock.position.y = -.423 + .073 * index;
    stock.castShadow = true;
    stock.receiveShadow = true;
    group.add(stock);
  }
  const ink = paperMaterial({map:prints[print],normalMap:paper.normalMap,normalScale:.22});
  const disk = new THREE.Mesh(new THREE.CircleGeometry(diskRadius - .05,128),ink);
  disk.rotation.x = -Math.PI / 2;
  disk.position.y = -.012;
  disk.receiveShadow = true;
  group.add(disk);
  return {group,ink};
}
const disks = new Map([[0,buildDisk(0,'park')]]);
function addArrow(left,right,z,leftRadius = radius,rightRadius = radius) {
  const start = left + leftRadius, end = right - rightRadius;
  const length = end - start + .55, depth = 3.70;
  const map = new THREE.CanvasTexture(routeArrow(length,depth));
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = Math.min(8,renderer.capabilities.getMaxAnisotropy());
  const arrow = new THREE.Mesh(new THREE.PlaneGeometry(length,depth),
    paperMaterial({map,alphaTest:.07}));
  arrow.rotation.x = -Math.PI / 2;
  arrow.position.set((start+end)/2,-.470,z);
  arrow.receiveShadow = true;
  world.add(arrow);
}
if (fullView) {
  const [opening,shanghai,campus,fairytale,travel,mountain,finale] = platformCenters;
  disks.set(shanghai,buildDisk(shanghai,'dinner'));
  disks.set(campus,buildDisk(campus,campusPage.print));
  disks.set(fairytale,buildDisk(fairytale,fairytalePage.print,fairytaleRadius));
  disks.set(travel,buildDisk(travel,travelPages[0].print,travelRadius));
  disks.set(mountain,buildDisk(mountain,mountainPage.print,mountainRadius));
  disks.set(finale,buildDisk(finale,gardenPage.print,gardenRadius));
  addArrow(opening,shanghai,1.65);
  addArrow(shanghai,campus,2.20);
  addArrow(campus,fairytale,1.85,radius,fairytaleRadius);
  addArrow(fairytale,travel,1.85,fairytaleRadius,travelRadius);
  addArrow(travel,mountain,1.85,travelRadius,mountainRadius);
  addArrow(mountain,finale,1.85,mountainRadius,gardenRadius);
}

const [springBoy, springGirl, autumnBoy, autumnGirl, pinkStock, treeStock] = await Promise.all(
  ['separated_characters/spring_boy.png', 'separated_characters/spring_girl.png',
    'separated_characters/autumn_boy.png', 'separated_characters/autumn_girl.png',
    'muhly.png', 'tree.png'].map(loadArt)
);
const springFront = pose(springGirl,0,0);
const springBoyFront = pose(springBoy,0,0);
const springCamera = pose(springBoy,1,1);
const moonGirl = pose(autumnGirl,1,0);
const gardenGirl = pose(autumnGirl,0,0);
const autumnBack = pose(autumnBoy,0,1);
const autumnCamera = pose(autumnBoy,1,1);
const autumnWalk = [
  pose(autumnGirl,2,0),
  pose(autumnGirl,3,0)
];
const pink = cutout(pinkStock), tree = cutout(treeStock);
const nightTree = fullView ? goldenFoliage(tree) : duskPrint(tree, 'rgba(37,45,87,.55)');
const duskTree = duskPrint(tree, 'rgba(34,52,82,.39)');
const moon = moonFace(), rail = track(), ferris = wheel(), lampCard = lantern();
const border = railing(), shrubs = cutout(lowGarden(), undefined, null);
const templates = new WeakMap();
const scenes = beats.map((_,index) => {
  const group = new THREE.Group();
  group.position.x = platformAt(index);
  if (fullView && index < campusIndex) group.scale.setScalar(miniatureScale);
  group.visible = false;
  world.add(group);
  return { group, folds: [], actors: [], focus: new THREE.Vector3() };
});

function printCard(image, height, thickness) {
  if (!templates.has(image)) templates.set(image, new Map());
  const versions = templates.get(image);
  const key = height + ':' + thickness;
  if (!versions.has(key)) versions.set(key, imageCard(image, {
    height, paper, thickness, back: 'kraft', maxPx: 720, tooth: .17,
    contact: .14, rim: .027
  }));
  return versions.get(key).clone(true);
}
function mount(scene, node, { x, y = .027, z, yaw = .25, delay = 0, actorCard = false, parent = scene.group }) {
  const fold = hinge(node, { at: from([x, y, z]), flat: 1.54, open: 0, yaw, size: .44 });
  parent.add(fold.group);
  scene.folds.push({ fold, delay, actorCard });
  return fold;
}
function stand(scene, image, {height, thick = .06, ...placement}) {
  return mount(scene, printCard(image,height,thick),placement);
}
function practical(scene, x, z, height, power = 7) {
  stand(scene, lampCard, {x, z, height, delay: .22, yaw: .35});
  const light = new THREE.PointLight('#ffb75f', power, 7);
  light.position.set(x, height * .78, z + .23);
  scene.group.add(light);
}

if (fullView) {
  const icons = Object.fromEntries(['cloud','heart','star'].map(kind =>
    [kind,printCard(cutout(marginCard(kind),undefined,null),1,.037)]));
  const margin = new THREE.Group();
  margin.name = '纸面装饰';
  const plaqueSpace = (x,z) => [fairytalePage,travelPages[0],mountainPage].some((beat,i)=>
    Math.abs(x-beat.platform) < 3.6 && Math.abs(z-[fairytaleRadius,travelRadius,mountainRadius][i]-1.15) < 1.5);
  for (const [kind,x,z,height,yaw] of marginLayout(platformCenters,platformRadii,plaqueSpace)) {
    const piece = icons[kind].clone(true);
    piece.position.set(x,-.47,z);
    piece.rotation.set(-.17,yaw,.11*Math.sin(x*.69+z));
    piece.scale.setScalar(height);
    margin.add(piece);
  }
  world.add(margin);
}

const [park, night, garden] = scenes;
if (fullView) {
  const meadow = cutout(meadowPrint({grass:'#7e935e',shade:'#546d48',flowers:['#e8cd9e','#d4a9a2','#dbbc74']}),undefined,null);
  const moonMeadow = cutout(meadowPrint({grass:'#657c58',shade:'#3d5749',flowers:['#b9b39a','#b29170']}),undefined,null);
  const gardenMeadow = cutout(meadowPrint({grass:'#66795c',shade:'#405c53',flowers:['#d6a0a6','#ebbaab']}),undefined,null);
  const beds = [
    [park,meadow,[[-6.55,5.8],[-5.85,8.75],[5.6,8.2],[6.8,5.58],[7.65,3.15],[-6.32,.37],[-6.49,-1.35],[6.25,-3.92],[-3.6,-6.1],[-4.42,6.8],[3.85,6.98]]],
    [night,moonMeadow,[[-5.83,4.76],[-5.02,7.53],[-3.8,8.72],[5.6,7.5],[6.61,4.35],[5.17,.65],[3.86,-3.25],[-4.74,-.6]]],
    [garden,gardenMeadow,[[-5.6,6.45],[6.37,4.91],[-6.64,2.33],[5.86,-1.84],[-4.2,-4.9],[3.23,8.32]]]
  ];
  for (const [scene,print,positions] of beds) {
    positions.forEach(([x,z],index) => stand(scene,print,{
      x,z,height:[.36,.47,.54][index%3],yaw:.24+Math.sin(index*2.39)*.69,delay:.12+index%4*.047
    }));
  }
}
if (fullView) {
  openingDetails({park,night,garden,stand,tree,nightTree,duskTree,pink,shrubs,printCard,mount});
} else {
  const duskSky = skyline('moon');
  stand(park,skyline('park'),{x:.05,z:-7.45,height:6.45,yaw:.02,delay:.03,thick:.085});
  stand(night,duskSky,{x:.25,z:-7.5,height:6.42,yaw:.02,delay:.025});
  stand(garden,duskSky,{x:.25,z:-7.65,height:6.05,yaw:.03,delay:.025});
}
stand(park, rail, {x: -1.5, z: -5.7, height: 4.55, yaw: .07, delay: .07});
stand(park, ferris, {x: 5.5, z: -5.8, height: 4.55, yaw: .09, delay: .11});
for (const [x,z,h,yaw] of [[-7.4,-2.9,4.5,.55],[-5.7,-6.2,3.2,.24],[6.8,-2.4,3.8,.41],[8.1,2,3.3,.45],[-7.5,3.9,3.4,.52],[-4.9,-4.55,2.7,-.29],[5.8,4.7,2.48,.64]]) {
  stand(park, tree, {x, z, height:h, yaw, delay:.16});
}
for (const [x,z,yaw] of [[-5.1,7.3,.44],[5.4,7.4,-.39],[-8.1,.1,.55],[7.4,-3.5,-.5]]) {
  stand(park,border,{x,z,height:1.01,delay:.18,yaw});
}
for (const [x,z,h,yaw] of [[-5,9,1.1,.62],[4.3,9.4,.91,-.3],[-8.25,.75,1.04,.8],[7.7,3.3,.83,-.5],[-7.3,6.2,1.17,.58],[8.8,-1.4,.8,-.53],[-8,-3,1.02,.48]]) {
  stand(park,shrubs,{x,z,height:h,delay:.21,yaw});
}
for (const [x,z] of [[-4,.55],[4,-2.3],[5.5,2.8],[-6,5.2]]) practical(park,x,z,1.45,1.4);
if (!fullView) {
  const selfie = stand(park, selfiePrint(springFront,springBoyFront), {x:1.22,z:3.22,height:3.1,yaw:.25,delay:.32});
  const photographer = stand(park, selfiePrint(springFront,springCamera), {x:1.22,z:3.22,height:3.1,yaw:.25,delay:.32});
  park.actors.push(t => {
    selfie.group.visible = t < 1.48;
    photographer.group.visible = t >= 1.48;
    selfie.group.position.x = 1.22 + .72 * (1 - smooth(t / 1.34));
    park.focus.set(t < 1.48 ? selfie.group.position.x : 1.22,2.54,3.22);
  });
}

stand(night, moon, {x:.8,z:-3.7,height:6.6,yaw:.16,delay:.11,thick:.12});
const moonlight = new THREE.PointLight('#ffe2a1', 26, 16);
moonlight.position.set(.8, 4.1, -2.8);
night.group.add(moonlight);
for (const [x,z,h] of [[-7.2,-2.8,5.35],[7.3,-2.4,4.25],[-5.9,-6.25,3.9],[6.66,4.32,2.5],[6.4,-5.78,2.85],[-7.4,3.68,2.9]]) {
  stand(night,nightTree,{x,z,height:h,delay:.04,yaw:.26});
}
const nightShrubs = duskPrint(shrubs, 'rgba(45,45,77,.61)');
for(const [x,z,h,yaw] of [[-5.3,8,1.22,.48],[4.9,8.5,1.28,-.42],[-7.8,1.4,1.25,.6],[6.5,-2.3,1.1,-.5],[8.3,4.44,1.34,-.37]]) {
  stand(night,nightShrubs,{x,z,height:h,delay:.18,yaw});
}
practical(night,-3.7,-.7,1.25);
practical(night,4.45,-.25,1.37);
night.actors.push(t => {
  moonlight.intensity = 26 * miniatureScale ** 2 * smooth((t - .21) / .8);
});
if (!fullView) {
  const moonFigure = stand(night, moonGirl, {x:.7,z:-.06,height:2.88,yaw:.17,delay:.35});
  stand(night, autumnBack, {x:-3.7,z:5.2,height:3.0,yaw:.40,delay:.32});
  night.actors.push(t => {
    moonFigure.group.position.x = .7 - .72 * (1 - smooth(t / 1.7));
    night.focus.set(moonFigure.group.position.x,2.27,-.06);
  });
}

const rng = randomFrom(380);
for (let depth = 0; depth < 7; depth++) {
  for (const direction of [-1, 1]) {
    for (let across = 0; across < 3; across++) {
      const z = 8.7 - depth * 2.45 + rng() * .58;
      const x = grassCenter(z) + direction * (2.37 + across * 1.35 + rng() * .64);
      if (x*x + z*z > (miniatureRadius - .7)**2) continue;
      const height = [1.22, 1.53, 1.86, 2.12][(depth + across) % 4];
      stand(garden,pink,{x,z,height,yaw:(rng()-.5)*.95+.27,delay:.08+depth*.031});
    }
  }
}
for (const [x,z,h] of [[-5.7,-6.6,4.9],[4.5,-6.55,4.52],[7.6,-4.15,3.65],[-7.2,-3.3,3.9],[7.23,1.4,3.11]]) {
  stand(garden,duskTree,{x,z,height:h,delay:.03,yaw:.24});
}
for (const [side,z] of [[-1,6.5],[1,4.7],[-1,2.85],[1,.9],[-1,-1.05],[1,-3.2],[-1,-5.1]]) {
  practical(garden,grassCenter(z) + side * 1.88,z,.82,3.7);
}
if (!fullView) {
  const walking = autumnWalk.map(image => stand(garden,image,{x:.25,z:.65,height:2.78,delay:.36,yaw:.23}));
  const stopped = stand(garden,gardenGirl,{x:.12,z:-.32,height:2.78,delay:.36,yaw:.20});
  stand(garden,autumnCamera,{x:-1.17,z:6.45,height:2.92,delay:.32,yaw:.63});
  garden.actors.push(t => {
    const walkingNow = t >= .8 && t < 2.16;
    const foot = Math.floor(t * 5) % 2;
    const z = THREE.MathUtils.lerp(2.32,-.61,smooth((t-.8)/1.36));
    const x = grassCenter(z);
    for (const [i,figure] of walking.entries()) {
      figure.group.visible = walkingNow && foot === i;
      figure.group.position.set(x,.027,z);
    }
    stopped.group.visible = !walkingNow;
    stopped.group.position.set(x,.027,z);
    garden.focus.set(x,2.39,z);
  });
}

function cast(scene, {girlPrints,boyPrints,boyAt,route,focusMix,tempo}) {
  const girl = actor(girlPrints,printCard,2.87);
  const boy = actor(boyPrints,printCard,3.04);
  const [x,z] = route(0);
  const girlStand = mount(scene,girl.node,{x,z,yaw:.2,delay:.22,actorCard:true});
  const boyStand = mount(scene,boy.node,{...boyAt,actorCard:true});
  scene.performance = choreograph({
    group:scene.group,girl,boy,girlStand,boyStand,route,focus:scene.focus,focusMix,tempo
  });
}
function life(scene, seed, box) {
  scene.life = createLife({scene:scene.group,camera,seed,heroHeight:3,box,groundY:() => .025});
  return scene.life;
}
if (fullView) {
  cast(park,{
    girlPrints:[springFront,pose(springGirl,2,0),pose(springGirl,3,0),pose(springGirl,3,2)],
    boyPrints:[springBoyFront,springCamera],
    boyAt:{x:1.87,z:3.0,yaw:.27,delay:.29},
    route:k => [THREE.MathUtils.lerp(-1.92,.43,k),THREE.MathUtils.lerp(3.43,3.08,k)],
    focusMix:.41,tempo:1.06
  });
  const parkAir=life(park,53,{w:4.65,d:1.52,h:1.68});
  park.lifeCenter=from([0,0,-.5]);
  parkAir.flyers({
    count:5,colors:['#ffe181','#ffad75','#a1dcea'],size:.16,roam:.34,height:[.47,.83],
    flap:5.4,anchors:[[-4.3,3.1],[4.95,1.1],[-2.52,.38],[3.7,5.17],[.9,-2.4]]
  });
  parkAir.fallers({
    count:14,colors:['#e9ac4b','#d87b42','#b9bf62'],size:[.11,.18],fall:[.21,.34],
    sway:.34,tumble:1.65,land:2.6,wind:.14
  });
  cast(night,{
    girlPrints:[moonGirl,...autumnWalk,moonGirl],
    boyPrints:[autumnBack,autumnCamera],
    boyAt:{x:-2.71,z:4.34,yaw:.38,delay:.29},
    route:k => [THREE.MathUtils.lerp(-1.54,.85,k),THREE.MathUtils.lerp(.4,-.12,k)],
    focusMix:.29,tempo:.89
  });
  const moonAir=life(night,83,{w:4.65,d:1.05,h:1.54});
  night.lifeCenter=from([0,0,-1.96]);
  moonAir.fallers({
    count:12,colors:['#f2c16e','#c89159','#d79942'],size:[.13,.2],fall:[.21,.33],
    sway:.26,tumble:1.45,land:3.1,wind:.12
  });
  moonAir.flyers({
    count:3,colors:['#ffe7aa','#b6d5fc'],size:.15,roam:.28,height:[.38,.67],
    flap:4.1,anchors:[[-3.75,.33],[2.75,1.41],[4.66,4.16]]
  });
  cast(garden,{
    girlPrints:[moonGirl,...autumnWalk,pose(autumnGirl,3,2)],
    boyPrints:[autumnBack,autumnCamera],
    boyAt:{x:-.72,z:4.34,yaw:.49,delay:.29},
    route:k => {
      const z = THREE.MathUtils.lerp(2.48,-1.35,k);
      return [grassCenter(z),z];
    },
    focusMix:.33,tempo:.93
  });
  const gardenAir=life(garden,174,{w:4.1,d:1.1,h:1.76});
  garden.lifeCenter=from([0,0,-3.64]);
  gardenAir.flyers({
    count:5,colors:['#ffd9de','#f8e6ab','#dfbeff'],size:.16,roam:.29,height:[.78,.99],
    flap:4.9,anchors:[[3.14,2.02],[-2.78,1.66],[2.86,5.54],[-2.72,-2.1],[4.54,-1.73]]
  });
  gardenAir.fallers({
    count:11,colors:['#e2946c','#ffc07b','#d2b66f'],size:[.12,.18],fall:[.19,.3],
    sway:.32,tumble:1.52,land:2.9,wind:.13
  });
  await buildShanghai(scenes.slice(openingBeats.length,campusIndex),{mount,stand,printCard});
  await buildCampus(scenes[campusIndex],{
    paper,printCard,mount,radius,disk:disks.get(campusPage.platform),print:prints.campus,
    onSeason:line=>{ document.querySelector('#excerpt').textContent=line; }
  });
  await buildHome(scenes[homeIndex],{paper,printCard,mount});
  await buildFairytale(scenes[beats.indexOf(fairytalePage)],{paper,printCard,mount,stand});
  await buildTravel(scenes.slice(beats.indexOf(travelPages[0]),beats.indexOf(mountainPage)),{
    printCard,mount,stand,disk:disks.get(travelPages[0].platform),floors:travelPages.map(beat=>prints[beat.print]),
    onCaption:(title,line)=>{
      document.querySelector('#scene-title').textContent=title;
      document.querySelector('#excerpt').textContent=line;
    }
  });
  await buildZhangjiajie(scenes[beats.indexOf(mountainPage)],{printCard,mount,stand});
  await buildGardenFinale(scenes[beats.indexOf(gardenPage)],{camera,printCard,mount});
  for (const [index,scene] of scenes.entries()) {
    if (index < campusIndex) {
      // Keep light falloff proportional to the miniature, including the animated moon.
      for (const lamp of scene.group.children.filter(node => node.isPointLight)) {
        lamp.distance *= miniatureScale;
        lamp.intensity *= miniatureScale ** 2;
      }
    }
    if (index === campusIndex || beats[index] === gardenPage || beats[index] === fairytalePage) continue;
    const diskRadius = platformRadii[platformCenters.indexOf(platformAt(index))];
    scene.horizon = horizon(index===homeIndex ? 'home' : beats[index].print, diskRadius / scene.group.scale.x);
    scene.group.add(scene.horizon);
  }
}

let selected = 0;
let mode = 'opening';
let time = 0;
let destination = 0;
let glideDuration = 0;
let previousFrame = 0;
let previousRender = -Infinity;
let performanceTime = 0;
let performanceHold = 0;
let dirty = true;
const viewDrag = createViewDrag(stage, () => { dirty = true; });
let lightingSettling = false;
const lightColorTarget = new THREE.Color();
const incomingLightColor = new THREE.Color();
const shadowTint = new THREE.Color(post.o.aoTint);
const target = new THREE.Vector3();
const wideFocus = new THREE.Vector3(0, 1.3, -1.3);
const wideTarget = new THREE.Vector3(fullView ? 0 : .1,1.54,0);
const titleOnPaper = new THREE.Vector3(-23.2,table.position.y,2.4);
const titleCamera = new THREE.Vector3(-22.44,7.46,6.8);
const startPosition = new THREE.Vector3();
const sceneFocus = new THREE.Vector3();
const widePosition = new THREE.Vector3();
const fixedStep = 1 / 60;
const restShadow = new THREE.Vector3();
let overviewFov = 37;
let elapsed = 0;
const smooth = raw => {
  const t = THREE.MathUtils.clamp(raw,0,1);
  return t * t * (3 - 2 * t);
};

function updateControls() {
  const beat = beats[selected];
  const scene = scenes[selected];
  const nightHeading = beat.dark ?? (Boolean(beat.platform) && beat !== fairytalePage);
  document.documentElement.toggleAttribute('data-city-light',nightHeading);
  document.documentElement.toggleAttribute('data-garden-finale',beat === gardenPage);
  document.querySelector('#scene-title').textContent = scene.heading ?? beat.title;
  document.querySelector('#excerpt').textContent = scene.caption ?? beat.line;
  const busy = mode !== 'still';
  previous.disabled = busy || selected === 0;
  next.disabled = busy;
  const nextBeat = beats[selected+1];
  next.textContent = selected === lastScene ? (fullView ? '从头再看' : '重看第一幕') :
    nextBeat === campusPage ? '校园四季' : nextBeat === homePage ? '回家' :
    nextBeat === fairytalePage ? '童话镇的一天' : nextBeat === travelPages[0] ? '我们的旅行' :
    nextBeat === mountainPage ? '张家界' : nextBeat === gardenPage ? gardenPage.title :
    travelPages.includes(beat) ? nextBeat.title :
    fullView && selected === openingBeats.length - 1 ? '纪念的那天' : '下一景';
  photoButton.textContent = scene.replay ?? (scene.stillFrames ? (reducedMotion.matches ? '下一季' : '重播四季') : '看原照');
  photoButton.toggleAttribute('data-replay', Boolean(scene.replay || scene.stillFrames));
  photoButton.disabled = busy;
  chapterButtons.forEach((button, index) => {
    button.disabled = busy;
    if (index === selected) button.setAttribute('aria-current', 'step');
    else button.removeAttribute('aria-current');
  });
}
function changePrint(index) {
  if (!beats[index].print) return;
  const {ink} = disks.get(platformAt(index));
  ink.map = prints[beats[index].print];
  ink.needsUpdate = true;
}
function begin(index, immediate = false, prologue = false) {
  viewDrag.reset();
  scenes[selected].group.visible = false;
  selected = index;
  const scene = scenes[selected];
  scene.group.visible = true;
  changePrint(index);
  for (const { fold, delay, actorCard } of scene.folds) {
    fold.reset(immediate ? 1 : 0);
    fold.group.visible = immediate || !actorCard;
    if (!immediate) fold.set(1,delay+(actorCard ? scene.actorEntrance ?? actorEntrance : 0));
  }
  mode = immediate ? 'still' : prologue ? 'prologue' : 'opening';
  document.documentElement.toggleAttribute('data-prologue',mode === 'prologue');
  time = immediate ? 3 : 0;
  scene.actors.forEach(act => act(time));
  scene.stillFrame = 0;
  performanceHold = 0;
  performanceTime = immediate ? scene.stillFrames?.[0] ?? scene.duration ?? performanceEnd : 0;
  scene.performance?.update(performanceTime);
  if (!immediate) scene.present?.(mode,time);
  if (scene.life) {
    scene.life.reset(scene.lifeCenter);
    scene.life.group.visible = false;
  }
  updateControls();
  dirty = true;
}
function go(index) {
  if (mode !== 'still' || index === selected || index < 0 || index >= scenes.length) return;
  if (reducedMotion.matches) {
    begin(index,true);
    return;
  }
  destination = index;
  const distance = Math.abs(platformAt(index)-platformAt(selected));
  glideDuration = 3.06*Math.sqrt(distance/platformSpacing);
  mode = 'closing';
  time = 0;
  const scene = scenes[selected];
  scene.performance?.stopFlash?.();
  if (scene.life) scene.life.group.visible = false;
  updateControls();
}
function clock(dt) {
  const scene = scenes[selected];
  if (mode === 'still') {
    if (!scene.performance || reducedMotion.matches || photoDialog.open) return;
    const end = scene.duration ?? performanceEnd;
    if (performanceTime < end) {
      performanceTime = Math.min(end, performanceTime + dt);
      scene.performance.update(performanceTime);
      dirty = true;
    }
    if ((selected === campusIndex || scene.autoNext) && performanceTime === end) {
      performanceHold += dt;
      if (performanceHold >= (scene.nextHold ?? .42)) go(selected+1);
    }
    if (scene.life) {
      scene.life.update(dt);
      scene.life.group.visible = true;
      dirty = true;
    }
    return;
  }
  time += dt;
  if (mode === 'prologue') {
    if (time >= prologueEnd) begin(0);
    dirty = true;
    return;
  }
  if (mode === 'closing' && time >= .36 && time - dt < .36) {
    for (const { fold, delay } of scene.folds) fold.set(0, .34 - delay * .7);
  }
  for (const {fold,delay,actorCard} of scene.folds) {
    if (mode === 'opening' && actorCard && time >= (scene.actorEntrance ?? actorEntrance) + delay) fold.group.visible = true;
    fold.update(dt);
  }
  scene.actors.forEach(act => act(mode === 'closing' ? 3 : time));
  scene.present?.(mode,time);
  const closingEnd = glideDuration ? glideStart+glideDuration+glideHold : 1.16;
  if (mode === 'closing' && time >= closingEnd) {
    begin(destination,false,fullView && !glideDuration && selected === lastScene && destination === 0);
  }
  else if (mode === 'opening' && time >= (scene.openingDuration ?? (fullView ? fullEntranceEnd : 2.95))) {
    mode = 'still';
    updateControls();
  }
  dirty = true;
}
function placeCamera(lightStep = fixedStep) {
  const beat = beats[selected];
  const scene = scenes[selected];
  const lens = scene.lens ?? beat;
  const fromPlatform = platformAt(selected);
  const toPlatform = platformAt(destination);
  const crossing = mode === 'closing' && glideDuration > 0;
  const progress = crossing ? smooth((time-glideStart)/glideDuration) : 0;
  const platformX = THREE.MathUtils.lerp(fromPlatform,toPlatform,progress);
  const comingIn = mode === 'opening';
  const [pushStart,pushLength] = beat.push ?? [.58,1.98];
  const fraction = comingIn ? smooth((time-pushStart)/pushLength) : mode === 'closing' ? 1 - smooth(time / .71) : 1;
  const portrait = camera.aspect < 1;
  const frameLens = scene.cameraView?.fov ?? beat.closeFov;
  const miniature = fullView && selected < campusIndex;
  let closeFov = (portrait ? frameLens?.portrait : frameLens?.landscape) ?? overviewFov;
  if (portrait && miniature) closeFov = 41;
  const fov = THREE.MathUtils.lerp(overviewFov,Math.min(overviewFov,closeFov),fraction);
  if (camera.fov !== fov) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
  const tallFrame = portrait && fullView ? THREE.MathUtils.clamp(.64/camera.aspect,1,1.3) : 1;
  const distanceScale = portrait ? 1.18*tallFrame : 1;
  const closeScale = portrait ? (miniature ? Math.min(1.19,distanceScale) : (beat.portraitScale ?? 1)*distanceScale) : 1;
  const overviewView=comingIn ? scene.overviewView : null;
  widePosition.set(...overview);
  if (overviewView) widePosition.lerp(overviewView.position,overviewView.mix);
  const travelPortrait=overviewView && portrait ? 1+.27*overviewView.mix : 1;
  widePosition.multiplyScalar(distanceScale*travelPortrait);
  if (mode === 'prologue') {
    const scaleForTitle = portrait ? THREE.MathUtils.clamp(1.18/camera.aspect,1,2.62) : 1;
    startPosition.copy(titleCamera).sub(titleOnPaper).multiplyScalar(scaleForTitle).add(titleOnPaper);
    const pullback = smooth((time-.95)/3.13);
    const slide = smooth((time-1.11)/3.12);
    camera.position.set(
      THREE.MathUtils.lerp(startPosition.x,widePosition.x,slide),
      THREE.MathUtils.lerp(startPosition.y,widePosition.y,pullback),
      THREE.MathUtils.lerp(startPosition.z,widePosition.z,pullback)
    );
    target.copy(titleOnPaper).lerp(wideTarget,slide);
    post.focus.copy(titleOnPaper).lerp(wideFocus,slide);
    post.o.focusBand = THREE.MathUtils.lerp(.31,.19,slide);
    post.o.maxBlur = THREE.MathUtils.lerp(8,9,slide);
    post.o.depthWeight = .82;
  } else {
    camera.position.copy(scene.cameraView?.position ?? from(beat.close)).multiplyScalar(closeScale).lerp(widePosition,1-fraction);
    target.copy(wideTarget);
    post.focus.copy(wideFocus);
    if (overviewView) {
      target.lerp(overviewView.target,overviewView.mix);
      post.focus.lerp(overviewView.target,overviewView.mix);
    }
    target.lerp(scene.cameraView?.target ?? from(beat.aim),fraction);
    // Pan both endpoints together on narrow screens, preserving lens and pitch.
    if (portrait) {
      const pan = scene.portraitPan ?? beat.portraitPan ?? 0;
      const shift = pan * fraction * smooth((.82-camera.aspect)/.27);
      // Scale the mountain tracking shot around the hikers instead of the disk centre.
      if (beat === mountainPage) camera.position.x -= scene.cameraView.target.x*(closeScale-1)*fraction;
      camera.position.x += shift;
      target.x += shift;
    }
    post.focus.lerp(sceneFocus.copy(scene.focus).multiplyScalar(scene.group.scale.x),fraction);
    if (scene.horizon) {
      scene.horizon.visible = fraction > .12;
      scene.horizon.scale.y = smooth((fraction-.12)/.76) * (portrait ? 1.38 : 1);
    }
    const wideZ = (crossing ? beats[destination] : beat).wideZ ?? 0;
    camera.position.z += wideZ*(1-fraction);
    target.z += wideZ*(1-fraction);
    camera.position.x += platformX;
    target.x += platformX;
    post.focus.x += platformX;
    post.o.focusBand = THREE.MathUtils.lerp(.19,lens.focusBand ?? .19,fraction);
    post.o.maxBlur = THREE.MathUtils.lerp(beat.wideBlur ?? 9,lens.blur,fraction);
    post.o.depthWeight = THREE.MathUtils.lerp(.82,lens.depthWeight ?? .82,fraction);
  }
  viewDrag.apply(camera, target, lightStep, {
    still: mode === 'still', finale: beat === gardenPage, reducedMotion: reducedMotion.matches
  });
  camera.lookAt(target);
  camera.updateMatrixWorld();
  fitShadow(lights,restShadow.set(platformX,0,0));
  const mix = crossing ? progress : mode === 'closing' ? smooth((time-.5)/.66) : 0;
  updateLighting(scene,beat,beats[destination],mix,lightStep);
}

function updateLighting(scene,beat,upcoming,mix,dt) {
  // Reach 99% of a hard change in 0.4 s while following existing lighting cues.
  const blend = reducedMotion.matches ? 1 : 1-Math.exp(-Math.log(100)*dt/.4);
  lightingSettling = false;
  const ease = (current,target) => {
    if (blend === 1 || Math.abs(target-current) <= .001) return target;
    lightingSettling = true;
    return THREE.MathUtils.lerp(current,target,blend);
  };
  const adjustColor = (color,from,to) => {
    lightColorTarget.set(from).lerp(incomingLightColor.set(to),mix);
    color.setRGB(ease(color.r,lightColorTarget.r),ease(color.g,lightColorTarget.g),ease(color.b,lightColorTarget.b));
  };
  const adjustLevel = (light,from,to) => {
    light.intensity = ease(light.intensity,THREE.MathUtils.lerp(from,to,mix));
  };
  const climate = scene.climate ?? beat;
  if (beat === fairytalePage || scene.dark !== undefined) document.documentElement.toggleAttribute('data-city-light',scene.dark);
  const [key, intensity, fill, fillIntensity] = climate.light;
  const [toKey,toIntensity,toFill,toFillIntensity] = upcoming.light;
  adjustColor(lights.key.color,key,toKey);
  adjustLevel(lights.key,intensity,toIntensity);
  adjustColor(lights.fill.color,fill,toFill);
  adjustLevel(lights.fill,fillIntensity,toFillIntensity);
  adjustLevel(lights.sky,climate.skyLight ?? .55,upcoming.skyLight ?? .55);
  adjustColor(world.background,climate.skyColor ?? defaultSky,upcoming.skyColor ?? defaultSky);
  adjustColor(table.material.color,climate.pageColor ?? defaultPage,upcoming.pageColor ?? defaultPage);
  adjustColor(PAPER_LIGHT.leak.value,climate.leak,upcoming.leak);
  adjustColor(shadowTint,beat.ao,upcoming.ao);
  post.grade.uniforms.uAoTint.value.set(shadowTint.r,shadowTint.g,shadowTint.b);
}
function resize() {
  viewDrag.reset();
  const width = stage.clientWidth, height = stage.clientHeight;
  camera.aspect = width / height;
  overviewFov = camera.aspect < 1 ? 46 : 37;
  if (fullView && camera.aspect > 1.92) {
    // Limit the horizontal view so the previous disk is beyond the frame once the camera arrives.
    const horizontal = Math.tan(THREE.MathUtils.degToRad(37/2))*1.92;
    overviewFov = THREE.MathUtils.radToDeg(2*Math.atan(horizontal/camera.aspect));
  }
  camera.fov = overviewFov;
  camera.updateProjectionMatrix();
  renderer.setSize(width,height,false);
  post.setSize(width,height);
  dirty = true;
}
function frame(now) {
  requestAnimationFrame(frame);
  elapsed += Math.min(.1,(now-previousFrame)/1000);
  previousFrame = now;
  while (elapsed >= fixedStep) {
    clock(fixedStep);
    elapsed -= fixedStep;
  }
  if ((!dirty && !lightingSettling) || (mode === 'still' && fullView && now - previousRender < 1000/30)) return;
  dirty = false;
  const lightStep = previousRender === -Infinity ? Infinity : Math.min(.1,(now-previousRender)/1000);
  previousRender = now;
  placeCamera(lightStep);
  post.render(mode === 'prologue' ? 0 : Math.min(time,3));
}

new ResizeObserver(resize).observe(stage);
previous.addEventListener('click', () => go(selected-1));
next.addEventListener('click', () => go((selected+1)%scenes.length));
chapterButtons.forEach((button,index) => button.addEventListener('click', () => go(index)));
window.addEventListener('keydown', event => {
  if (photoDialog.open || event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.code === 'Space' && event.target.closest?.('button')) return;
  if (!['Space','ArrowRight','ArrowLeft'].includes(event.code)) return;
  event.preventDefault();
  if (mode === 'prologue' && event.code !== 'ArrowLeft') {
    begin(0);
    return;
  }
  go(event.code === 'ArrowLeft' ? selected-1 : (selected+1)%scenes.length);
});
photoButton.addEventListener('click', () => {
  const beat = beats[selected];
  const scene = scenes[selected];
  if (scene.replay) {
    begin(selected,reducedMotion.matches);
    return;
  }
  if (scene.stillFrames) {
    if (reducedMotion.matches) {
      scene.stillFrame = (scene.stillFrame+1)%scene.stillFrames.length;
      scene.performance.update(scene.stillFrames[scene.stillFrame]);
      dirty = true;
    } else {
      begin(selected);
    }
    return;
  }
  const image = document.querySelector('#original-image');
  image.src = './assets/' + beat.photo;
  image.alt = beat.title + '的纪念照片';
  document.querySelector('#photo-caption').textContent = beat.title;
  viewDrag.release();
  photoDialog.showModal();
});
document.querySelector('#photo-close').addEventListener('click', () => photoDialog.close());
photoDialog.addEventListener('close', () => photoButton.focus());
reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) begin(mode === 'closing' ? destination : selected,true);
});
begin(0,reducedMotion.matches,fullView);
resize();
status.hidden = true;
previousFrame = performance.now();
requestAnimationFrame(frame);
