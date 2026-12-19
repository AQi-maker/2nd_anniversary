import * as THREE from './vendor/three/three.module.js';
import { paperMaterial } from './papercraft/lib/paperkit-3d.js';
import { canvas, cutout, loadArt, lowGarden, randomFrom } from './art.mjs';
import { campusPlant } from './campus-art.mjs';
import { cityPlaque } from './travel-art.mjs';
import { grassSprigs, metalPlaque } from './closing-art.mjs';
import { actor, turn } from './performance.mjs';

export const mountainRadius=16.2;
export const mountainBeat={
  title:'张家界',line:'宝宝的家',print:'zhangjiajie',dark:false,
  light:['#ffe4c3',2.27,'#d5e2e8',.79],skyLight:.59,
  pageColor:'#e5e2cd',skyColor:'#c9d1cb',ao:'#656255',leak:'#9f8d75',
  close:[-6.40,6.57,9.39],aim:[-6.95,1.27,2.15],portraitScale:.97,
  closeFov:{landscape:33,portrait:34},push:[1.67,1.73],wideZ:3.94,wideBlur:1.9,
  blur:6.5,focusBand:.32,depthWeight:.71
};

const smooth=(t,a,b)=>THREE.MathUtils.smoothstep(t,a,b);
const point=arr=>new THREE.Vector3(...arr);
const crop=image=>cutout(image,undefined,null);

function mistPrint() {
  return canvas(480,108,(ctx,w,h)=>{
    const tint=ctx.createLinearGradient(0,0,0,h);
    tint.addColorStop(0,'#e1e6d9');tint.addColorStop(1,'#baccc4');
    ctx.fillStyle=tint;ctx.beginPath();ctx.moveTo(6,84);
    ctx.bezierCurveTo(46,55,73,68,104,55);ctx.bezierCurveTo(155,14,174,39,209,42);
    ctx.bezierCurveTo(255,24,285,31,324,49);ctx.bezierCurveTo(358,43,399,50,425,61);
    ctx.bezierCurveTo(450,60,475,69,474,83);ctx.bezierCurveTo(427,105,77,110,6,84);ctx.fill();
    ctx.strokeStyle='#f1efe089';ctx.lineWidth=2.6;
    ctx.beginPath();ctx.moveTo(25,84);ctx.bezierCurveTo(141,70,302,98,461,74);ctx.stroke();
  });
}

function solid(group,geometry,color,x,y,z,metalness=0) {
  const material=paperMaterial({color});material.metalness=metalness;
  const mesh=new THREE.Mesh(geometry,material);mesh.position.set(x,y,z);
  mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);return mesh;
}

function rope(group,curve,r,color,segments=26) {
  return solid(group,new THREE.TubeGeometry(curve,segments,r,6,false),color,0,0,0);
}

function trailMesh(route, width, count, height) {
  const group=new THREE.Group(),rng=randomFrom(201);
  const slab=new THREE.BoxGeometry(width,.115,route.getLength()/count+.018);
  const tint=['#b6ac96','#aea58b','#c1b69a','#a69f8a','#c2b59e'];
  const steps=new THREE.InstancedMesh(slab,paperMaterial({color:'#ffffff'}),count);
  const dummy=new THREE.Object3D();
  for(let i=0;i<count;i++) {
    const s=(i+.5)/count,p=route.getPointAt(s),v=route.getTangentAt(s);
    dummy.position.set(p.x,p.y-height,p.z);
    dummy.rotation.set(0,Math.atan2(v.x,v.z),.011*(rng()-.5));
    dummy.updateMatrix();steps.setMatrixAt(i,dummy.matrix);
    steps.setColorAt(i,new THREE.Color(tint[i%tint.length]));
  }
  steps.castShadow=true;steps.receiveShadow=true;group.add(steps);
  return group;
}

function cableCar(group,printCard,passengers) {
  const capsule=new THREE.Group();capsule.name='两人乘坐的黄石寨缆车';
  solid(capsule,new THREE.BoxGeometry(1.14,.20,.64),'#b45443',0,.14,0);
  solid(capsule,new THREE.BoxGeometry(1.24,.13,.71),'#974f40',0,.94,0);
  for(const x of [-.54,.54]) for(const z of [-.30,.30]) {
    solid(capsule,new THREE.BoxGeometry(.077,.72,.066),'#bc6555',x,.54,z);
  }
  solid(capsule,new THREE.BoxGeometry(1.14,.080,.645),'#d7a17a',0,.24,.0);
  solid(capsule,new THREE.BoxGeometry(1.14,.056,.640),'#daab87',0,.782,0);
  solid(capsule,new THREE.BoxGeometry(.060,.65,.66),'#ac6558',-.55,.58,0);
  solid(capsule,new THREE.BoxGeometry(.060,.65,.66),'#ac6558',.55,.58,0);
  const cabinPair=printCard(passengers,.53,.024);cabinPair.position.set(0,.239,.225);capsule.add(cabinPair);
  cabinPair.traverse(part=>{if(part.isMesh) part.receiveShadow=false;});
  cabinPair.name='缆车里的两人';
  const glass=new THREE.Mesh(new THREE.PlaneGeometry(1.02,.54),new THREE.MeshBasicMaterial({
    color:'#d4e6e0',transparent:true,opacity:.13,depthWrite:false,side:THREE.DoubleSide}));
  glass.position.set(0,.547,.307);capsule.add(glass);
  solid(capsule,new THREE.BoxGeometry(.049,.61,.052),'#975244',0,.558,.324);
  rope(capsule,new THREE.LineCurve3(new THREE.Vector3(0,.98,.04),new THREE.Vector3(-.06,1.60,0)),.036,'#585d57',7);
  solid(capsule,new THREE.BoxGeometry(.29,.065,.081),'#665c50',-.055,1.61,0);
  group.add(capsule);
  return {capsule,cabinPair};
}

export async function buildZhangjiajie(scene,{printCard,mount,stand}) {
  const names=['pillars','tianmen','mesa','evergreens','pavilion','crag','winter-walk','winter-point','summer-climb','summer-rest','cable-walk','lookout'];
  const prints=Object.fromEntries(await Promise.all(names.map(async name=>[name,await loadArt('mountain/'+name+'.png')])));
  const put=(art,x,z,h,delay=.25,yaw=0,y=.024)=>{
    const card=printCard(typeof art==='string'?prints[art]:art,1,.072);
    card.scale.set(h,h,1);
    return mount(scene,card,{x,z,y,delay,yaw});
  };
  const ground=root=>point(root);
  const stairsStart=[-.57,.04,3.58],stairsEnd=[-.57,2.16,-2.78];
  const climb=new THREE.LineCurve3(ground(stairsStart),ground(stairsEnd));
  const descent=new THREE.CatmullRomCurve3([stairsEnd,[.77,2.12,-2.14],[2.15,1.52,-.98],[3.02,.96,.39],[4.29,.40,1.71],[5.44,.068,2.55]].map(ground));
  const stoneSteps=trailMesh(climb,1.85,42,.073);stoneSteps.name='通往天门洞的天梯';
  for(const x of [-.945,.945]) {
    const start=ground(stairsStart).add(new THREE.Vector3(x,.30,0));
    const end=ground(stairsEnd).add(new THREE.Vector3(x,.30,0));
    rope(stoneSteps,new THREE.LineCurve3(start,end),.024,'#756f5b');
    for(let i=0;i<12;i++) {
      const p=start.clone().lerp(end,i/11);
      solid(stoneSteps,new THREE.BoxGeometry(.043,.28,.043),'#847d6c',p.x,p.y-.11,p.z);
    }
  }
  const deck=trailMesh(descent,1.02,34,.071);deck.name='天门山转到索道的山腰步道';
  for(let i=1;i<9;i++){
    const p=descent.getPointAt(i/9);
    for(const dx of [-.35,.35]) solid(deck,new THREE.BoxGeometry(.086,p.y,.088),'#8a795e',p.x+dx,p.y*.5-.03,p.z);
  }
  mount(scene,stoneSteps,{x:0,z:0,y:0,yaw:0,delay:.43});
  mount(scene,deck,{x:0,z:0,y:0,yaw:0,delay:.56});

  const scenic=[
    ['pillars',-10.00,-3.54,6.58,.15,.035],['pillars',-6.26,-6.4,5.0,.31,-.15],['crag',-13.40,1.34,2.87,.27,.27],
    ['crag',-9.10,-.47,1.52,.41,.10],['pillars',-13.2,-3.19,4.16,.39,.25],['pavilion',-12.37,3.5,1.56,.35,.19],
    ['tianmen',-.41,-3.33,6.79,.14,-.03],['pillars',-1.73,-8.07,4.85,.36,-.25],['crag',-3.35,-2.78,2.7,.32,.09],
    ['crag',2.7,-3.20,3.17,.48,-.19],['crag',2.64,-.28,1.16,.56,-.12],['pavilion',1.72,-3.98,1.27,.54,.11,1.74],
    ['mesa',9.19,-5.60,4.79,.17,-.09],['pillars',12.39,-4.03,4.02,.35,-.21],['crag',12.2,.65,2.02,.39,-.19],
    ['mesa',6.78,-7.32,3.15,.51,.12],['pavilion',10.31,-3.10,1.56,.43,-.09,2.09],['crag',11.00,-3.21,2.27,.45,-.05],
    ['pavilion',6.24,1.48,1.73,.46,.15],['crag',5.37,.14,1.21,.55,.23]
  ];
  for(const [id,x,z,h,d,yaw,y] of scenic) {
    const landmark=put(id,x,z,h,d,yaw,y);
    if(id==='tianmen') landmark.group.name='天门洞';
    if(id==='mesa' && h>4) landmark.group.name='黄石寨平台和绝壁';
    if(id==='pillars' && h>6) landmark.group.name='森林公园石英砂岩峰林';
  }
  const plants=[campusPlant(3,146),campusPlant(1,881),campusPlant(2,772),prints.evergreens,crop(lowGarden())];
  const rng=randomFrom(80246);
  const woods=[[-13.2,2.4],[-12.8,5.7],[-11.2,6.25],[-8.55,5.75],[-8.28,1.22],[-4.85,1.29],[-4.1,-4.59],[-10.65,-5.49],
    [-13.4,-.83],[-6.4,-2.8],[-6.7,4.80],[-4.2,5.12],[-1.22,5.96],[1.05,5.48],[3.16,4.57],[-2.33,-4.52],
    [-1.01,-8.08],[4.27,-5.05],[4.92,-3.12],[5.10,.96],[5.07,4.48],[8.15,4.95],[11.16,4.47],[13.25,3.49],
    [13.59,-2.04],[12.16,-5.25],[7.05,-5.74],[8.52,-3.74],[11.84,-1.15],[9.78,1.78],[4.48,5.2],[1.46,-7.41],[-.6,7.76]];
  for(const [i,[x,z]] of woods.entries()) {
    const cold=(x<-4.8 || x>4.3);
    put(plants[i%4===0 ? 3 : cold ? i%3===0 ? 0 : 1 : i%3===1 ? 1 : 2],x,z,.69+rng()*1.55,.27+rng()*.57,(rng()-.5)*.72);
  }
  const turf=[[-11.1,3.1],[-12.8,6.75],[-11.8,7.34],[-9.0,5.25],[-8.04,3.91],[-6.81,2.33],[-5.56,4.2],[-4.1,5.36],[-3.37,4.46],[-2.11,4.3],
    [-1.41,2.57],[.49,2.47],[1.52,3.19],[2.88,2.86],[3.74,3.75],[5.34,3.94],[6.8,3.46],[8.75,3.04],[10.2,2.61],[11.89,1.57],[13,.45],
    [4.59,-1.95],[1.55,-5.65],[-4.22,-4.37],[-6.24,-1.68],[8.4,-1.95],[10.27,-2.7],[12.1,-2.53]];
  for(const [i,[x,z]] of turf.entries()) {
    put(plants[4],x,z,.13+rng()*.28,.36+rng()*.53,(rng()-.5)*.89);
    if(i%3===0) put('crag',x+.31,z-.29,.34+rng()*.24,.48+rng()*.38,(rng()-.5)*.81);
  }
  const nearForest=[[-13.1,6.35],[-10.9,8.5],[-9.25,10.75],[-11.52,7.76],[-7.16,8.93],[-5.62,11.85],[-4.04,7.24],[-2.44,10.92],[-.12,11.9],
    [1.34,8.22],[3.52,11.38],[5.21,7.42],[6.50,8.24],[8.43,7.81],[8.94,11.21],[10.91,7.41],[12.28,5.55],[11.86,8.33]];
  for(const [i,[x,z]] of nearForest.entries()) {
    put(i%3===0 ? 'crag' : i%2 ? 'evergreens' : plants[1],x,z,.61+rng()*1.13,.44+rng()*.39,(rng()-.5)*.77);
    put(plants[4],x+.17,z+.44,.22+rng()*.22,.54+rng()*.33,(rng()-.5)*.64);
  }
  const grass=[crop(grassSprigs(442)),crop(grassSprigs(942)),crop(grassSprigs(4712))];
  const banks=[[-13.63,7.37],[-12.07,5.39],[-10.19,4.21],[-8.72,4.83],[-6.37,5.19],[-5.73,6.61],[-4.42,7.40],[-4.51,8.55],[-3.52,10.02],[-2.50,8.25],[-1.04,8.43],[-.65,10.24],
    [.51,8.43],[1.73,10.70],[2.59,8.68],[3.70,10.60],[4.50,8.35],[5.42,9.86],[6.46,8.35],[7.38,10.64],[8.39,8.96],[10.14,11.48],[10.12,9.46],[11.31,11.01],
    [-8.07,12.03],[-6.85,13.01],[-4.27,13.89],[-2.78,12.56],[-1.53,14.19],[.64,13.48],[2.44,12.66],[4.18,13.06],[5.71,12.37],[7.47,12.17],
    [-13.20,1.20],[-10.25,-5.31],[-7.31,-8.25],[-3.79,-9.21],[2.76,-8.37],[4.10,-8.54],[5.64,-8.07],[7.70,-8.04],[10.19,-6.48],[11.62,-5.42]];
  for(const [i,[x,z]] of banks.entries()) {
    put(grass[i%3],x,z,.24+rng()*.31,.53+rng()*.38,(rng()-.5)*.83);
    if(i%2===0) put('crag',x+.25,z+.21,.23+rng()*.28,.58+rng()*.39,(rng()-.5)*.87);
  }
  const cloud=crop(mistPrint());
  const mist=[[-10.1,-4.92,1.30],[-6.64,-3.46,.63],[.94,-6.92,1.65],[5.02,-4.81,1.18],[10.26,-5.49,2.10],[12.81,-3.22,1.01]]
    .map(([x,z,y],i)=>({x,fold:put(cloud,x,z,.32+(i%3)*.11,.41+i*.04,.14*(i%2),y)}));
  for(const [text,x,z] of [['国家森林公园',-9.46,5.10],['天门山',2.30,4.34],['黄石寨',8.17,4.29]]) {
    const marker=put(crop(cityPlaque(text)),x,z,.64,.53,.025);
    marker.group.name=text+'小铭牌';
  }
  const plaque=stand(scene,crop(metalPlaque()),{x:0,y:-.466,z:mountainRadius+1.03,height:1.49,thick:.088,yaw:0,delay:.35});
  plaque.group.name='金属铭牌 宝宝的家';

  const cableRig=new THREE.Group();cableRig.name='黄石寨索道架与索线';
  const cableStart=ground([6.25,1.68,2.09]),cableEnd=ground([9.87,3.83,-3.16]);
  const between=cableStart.clone().lerp(cableEnd,.50);between.y-=.22;
  const cable=new THREE.QuadraticBezierCurve3(cableStart,between,cableEnd);
  rope(cableRig,cable,.024,'#57584d');
  rope(cableRig,new THREE.QuadraticBezierCurve3(cableStart.clone().add(new THREE.Vector3(.27,0,-.24)),
    between.clone().add(new THREE.Vector3(.27,0,-.24)),cableEnd.clone().add(new THREE.Vector3(.27,0,-.24))),.019,'#6c6e61');
  for(const [x,y,z,h] of [[6.23,.78,2.12,1.65],[9.83,2.97,-3.14,1.83]]) {
    solid(cableRig,new THREE.BoxGeometry(.22,h,.21),'#81877b',x,y,z);
    solid(cableRig,new THREE.BoxGeometry(.82,.10,.10),'#827561',x,y+h*.48,z);
  }
  const topWalk=new THREE.LineCurve3(ground([9.87,2.22,-3.16]),ground([11.18,2.22,-3.35]));
  cableRig.add(trailMesh(topWalk,.77,11,.083));
  const ride=cableCar(cableRig,printCard,prints['cable-walk']);
  mount(scene,cableRig,{x:0,y:0,z:0,yaw:0,delay:.65});

  const cast=actor(['winter-walk','winter-point','summer-climb','summer-rest','cable-walk','lookout'].map(name=>prints[name]),printCard,1.50);
  const performer=mount(scene,cast.node,{x:-8.93,z:4.63,yaw:.02,delay:.10,actorCard:true});
  performer.group.name='冬装夏装换装的两人';
  const flash=solid(scene.group,new THREE.OctahedronGeometry(.124),'#ffdd9b',0,0,0);
  flash.material.emissive.set('#ffcc86');flash.material.emissiveIntensity=.83;flash.visible=false;
  const walk=new THREE.CatmullRomCurve3([[-8.93,.032,4.63],[-7.54,.033,3.93],[-6.23,.034,3.34]].map(ground));
  const approach=new THREE.CatmullRomCurve3([[-6.23,.034,3.34],[-4.45,.035,3.68],[-2.14,.043,4.35],stairsStart].map(ground));
  const boarding=new THREE.LineCurve3(ground([5.44,.068,2.55]),ground([6.25,.067,2.09]));
  const frame={position:new THREE.Vector3(),target:new THREE.Vector3(),fov:mountainBeat.closeFov};
  scene.cameraView=frame;
  scene.actorEntrance=3.65;
  scene.openingDuration=4.63;
  scene.duration=24.2;
  scene.autoNext=true;
  scene.nextHold=1.27;
  scene.replay='重播张家界';
  const position=new THREE.Vector3(),carAt=new THREE.Vector3();

  scene.performance={
    stopFlash(){flash.visible=false;},
    update(t) {
      const ascend=smooth(t,15.55,20.62);
      cable.getPointAt(ascend,carAt);
      ride.capsule.position.copy(carAt);ride.capsule.position.y-=1.60;
      ride.capsule.rotation.set(.034*Math.sin(t*2.52)*Math.sin(ascend*Math.PI),.03,.054*Math.sin(t*2.1)*Math.sin(ascend*Math.PI));
      ride.cabinPair.visible=t>=15.35 && t<20.88;
      performer.group.visible=!ride.cabinPair.visible;
      let energy=0;
      if(t<3.65) {
        walk.getPoint(smooth(t,.07,2.44),position);
        turn(cast,0,1,smooth(t,2.30,2.88),1);
        energy=1-smooth(t,1.89,2.48);
      } else if(t<6.42) {
        approach.getPoint(smooth(t,3.65,6.42),position);
        const turnBack=smooth(t,3.65,4.13);
        if(t<4.13) turn(cast,1,0,turnBack,-1);
        else turn(cast,0,2,smooth(t,5.49,6.17),1);
        energy=1;
      } else if(t<11.18) {
        climb.getPoint(smooth(t,6.42,9.88),position);
        turn(cast,2,3,smooth(t,9.72,10.28),-1);
        energy=1-smooth(t,9.38,9.88);
      } else if(t<14.72) {
        descent.getPoint(smooth(t,11.18,14.72),position);
        if(t<11.57) turn(cast,3,2,smooth(t,11.18,11.57));
        else turn(cast,2,4,smooth(t,13.02,13.72),-1);
        energy=1;
      } else if(t<15.35) {
        boarding.getPoint(smooth(t,14.72,15.35),position);cast.show(4);energy=.7;
      } else if(t<20.88) {
        position.copy(ride.capsule.position);cast.show(4);
      } else {
        topWalk.getPoint(smooth(t,20.88,22.46),position);
        turn(cast,4,5,smooth(t,22.10,22.60));
        energy=1-smooth(t,22.02,22.47);
      }
      performer.group.position.copy(position);performer.group.position.y+=energy*.046*Math.abs(Math.sin(t*14.3));
      performer.group.rotation.z=.048*Math.sin(t*7.1)*energy;
      flash.visible=t>=3.05 && t<3.20;
      flash.position.set(position.x+.52,position.y+1.10,position.z+.07);
      for(const {x,fold} of mist) fold.group.position.x=x+.13*Math.sin(t*.61+x*.64);
      const x=THREE.MathUtils.clamp(position.x,-7.20,8.05);
      scene.portraitPan=position.x-x;
      const height=position.y*.53;
      const z=THREE.MathUtils.clamp(position.z,-3.4,4.65);
      const rideView=smooth(t,15.19,16.49)*(1-smooth(t,20.53,21.47));
      frame.position.set(x+.47,THREE.MathUtils.lerp(6.45+height,3.33+position.y*.82,rideView),8.52+z*.28);
      frame.target.set(x-.10,THREE.MathUtils.lerp(1.30+height,position.y+.66,rideView),z*.72-.04);
      scene.focus.set(position.x,position.y+1.08,position.z);
    }
  };
  scene.present=(mode,t)=>{
    if(mode==='opening' && t<scene.actorEntrance+.10) performer.group.visible=false;
  };
}
