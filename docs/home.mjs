import * as THREE from './vendor/three/three.module.js';
import { canvas, cutout, loadArt, pose } from './art.mjs';
import { hinge, paperMaterial } from './papercraft/lib/paperkit-3d.js';
import { actor, turn } from './performance.mjs';
import { roomDepth, roomStock } from './home-stock.mjs';

export const homeBeat = {
  title:'我们的小房间', line:'做一顿晚饭，一起看会儿剧。',
  light:['#ffe2bb',2.05,'#f5dcce',.81], skyLight:.61,
  pageColor:'#d7bfac', skyColor:'#a88780', ao:'#655048', leak:'#946c5a',
  close:[.42,7.48,9.64], aim:[.05,1.52,-.18], blur:5.2, focusBand:.39, depthWeight:.47,
  push:[2.43,1.49], portraitScale:1.04
};

const smooth=(t,a,b)=>THREE.MathUtils.smoothstep(t,a,b);
const cookEnd=5;
const footY=.163;
const roomOpening=7.25;
const boyAt=[-.85,-1.62], girlAt=[-1.98,-1.92];
const tableAt=[1.55,.35];
const boySeat=[1.09,1.46], girlSeat=[2.01,1.49];

function mirror(image) {
  return canvas(image.width,image.height,(ctx,w,h)=>{
    ctx.translate(w,0);
    ctx.scale(-1,1);
    ctx.drawImage(image,0,0,w,h);
  });
}

function walkPlate(image,bowl) {
  return canvas(image.width,image.height,(ctx,w,h)=>{
    ctx.drawImage(image,0,0);
    const x=w*.85, y=h*.555;
    ctx.fillStyle='#846258';
    ctx.beginPath();
    ctx.ellipse(x,y,w*.125,h*.041,0,0,2*Math.PI);
    ctx.fill();
    ctx.fillStyle=bowl?'#e0aa9c':'#e9d5b3';
    ctx.beginPath();
    ctx.ellipse(x,y-h*.005,w*.122,h*.032,0,0,2*Math.PI);
    ctx.fill();
    for(const [i,dx] of [-.061,0,.059].entries()){
      ctx.fillStyle=['#758c60','#be805b','#a6aa72'][i];
      ctx.beginPath();
      ctx.ellipse(x+dx*w,y-h*.011,w*.031,h*.014,-.17,0,2*Math.PI);
      ctx.fill();
    }
  });
}

function heartCard(printCard) {
  const ink=canvas(228,203,ctx=>{
    const heart=new Path2D();
    heart.moveTo(114,187);
    heart.bezierCurveTo(79,161,14,118,16,71);
    heart.bezierCurveTo(17,18,81,10,114,54);
    heart.bezierCurveTo(145,12,211,21,212,72);
    heart.bezierCurveTo(214,113,169,149,114,187);
    heart.closePath();
    ctx.fillStyle='#dd8b89';
    ctx.strokeStyle='#995c60';
    ctx.lineWidth=7;
    ctx.fill(heart);
    ctx.stroke(heart);
    ctx.strokeStyle='#f1b3a8';
    ctx.lineWidth=5;
    ctx.beginPath();
    ctx.moveTo(42,65);
    ctx.quadraticCurveTo(53,38,82,46);
    ctx.stroke();
  });
  const heart=printCard(cutout(ink,undefined,null),.30,.035);
  heart.name='两人之间的小爱心';
  return heart;
}

function cookingEffects(scene,stock) {
  const children=scene.group;
  const drops=new THREE.Group();
  drops.name='洗菜水线';
  drops.position.set(-1.64,1.47,-2.11);
  const clear=new THREE.MeshBasicMaterial({color:'#adc5ce',transparent:true,opacity:.70});
  for(let i=0;i<4;i++){
    const trail=new THREE.Mesh(new THREE.PlaneGeometry(.016,.115),clear);
    trail.position.set((i-1.5)*.026,-.040-i*.044,.019);
    drops.add(trail);
  }
  children.add(drops);

  const flecks=new THREE.Group();
  flecks.name='锅中的菜';
  const inks=['#b77b52','#90a070','#cd9765','#7d955f','#d6aa70','#9faa77'];
  for(const [i,ink] of inks.entries()){
    const piece=new THREE.Mesh(new THREE.BoxGeometry(.089-i*.006,.034,.062),paperMaterial({color:ink}));
    piece.castShadow=true;
    flecks.add(piece);
  }
  children.add(flecks);
  const tossTimes=[.88,1.92,3.10,4.16];

  return t=>{
    const washing=t<2.88;
    drops.visible=washing;
    if(washing){
      for(const [i,drop] of drops.children.entries()) drop.position.y=-.035-(t*.77+i*.055)%.205;
    }
    const toss=tossTimes.find(at=>t>=at && t<at+.55);
    const kick=toss===undefined ? 0 : Math.sin(Math.PI*(t-toss)/.55);
    const carried=smooth(t,.22,.72)*(1-smooth(t,4.50,4.96));
    stock.wok.position.set(.41*carried,THREE.MathUtils.lerp(1.394,.892,carried)+.103*kick,.92*carried);
    stock.wok.rotation.z=.28*kick-.27*smooth(t,4.22,4.55)*(1-smooth(t,4.58,4.96));
    flecks.visible=toss!==undefined;
    if(toss===undefined) return 0;
    const progress=(t-toss)/.55;
    const plate=toss===tossTimes.at(-1);
    const {x,y,z}=stock.wok.position;
    for(const [i,piece] of flecks.children.entries()){
      const angle=i*2.4;
      piece.position.set(
        THREE.MathUtils.lerp(-.36+x,plate ? -.82 : -.36+x,progress)+.084*Math.cos(angle),
        THREE.MathUtils.lerp(.135+y,plate ? 1.46 : .135+y,progress)+(4*progress*(1-progress))*(.35+i*.027),
        THREE.MathUtils.lerp(-2.598+z,plate ? -2.24 : -2.598+z,progress)+.11*Math.sin(angle)
      );
      piece.rotation.set(angle+progress*3.1,progress*4.2,angle*.25);
    }
    return kick;
  };
}

function path(start,waypoints,seat) {
  return new THREE.CatmullRomCurve3([start,...waypoints,seat].map(([x,z])=>new THREE.Vector3(x,.027,z)));
}

export async function buildHome(scene,{paper,printCard,mount}) {
  const stock=roomStock(paper,printCard);
  scene.group.add(stock.floor);
  const wall=hinge(stock.front,{at:new THREE.Vector3(0,.15,roomDepth/2),flat:1.54,open:0,size:.85});
  scene.group.add(wall.group);
  const pop=(node,x,z,delay,yaw=0)=>mount(scene,node,{x,z,delay,yaw});
  pop(stock.back,0,-roomDepth/2,.03);
  pop(stock.returns[0],-5.73,0,.14,Math.PI/2);
  pop(stock.returns[1],5.73,0,.23,-Math.PI/2);
  const furniture=[
    [stock.bed,4.08,2.43,3.96],[stock.cupboards,-1.91,-3.015,4.04],
    [stock.fridge,-3.79,-2.78,4.12],[stock.washer,-2.76,-2.74,4.20],[stock.counters,-.95,-2.64,4.28],
    [stock.shelf,1.52,-3.015,4.37],[stock.storage,-5.03,.64,4.46,-.22],
    [stock.window,4.25,-3.185,4.55],[stock.table,...tableAt,4.64],
    [stock.chair(false),...boySeat,4.73,0],[stock.chair(true),girlSeat[0]+.10,girlSeat[1]+.08,4.81,-2.52],
    [stock.deskToys,...tableAt,4.90],[stock.laundry,4.25,-2.94,4.99],[stock.laptop,tableAt[0],tableAt[1]-.14,5.07]
  ];
  const furnishings=furniture.map(([node,x,z,delay,yaw=0])=>({fold:pop(node,x,z,delay,yaw),delay}));
  const popDetail=(node,x,z,delay)=>furnishings.push({fold:pop(node,x,z,delay),delay});
  const wokTab=new THREE.Group();
  wokTab.name='小锅';
  wokTab.add(stock.wok);
  popDetail(wokTab,-.36,-2.598,4.42);
  const prep=stock.cookedPlate(.22);
  prep.dish.position.y=1.31;
  prep.dish.name='装菜盘';
  const prepTab=new THREE.Group();
  prepTab.add(prep.dish);
  popDetail(prepTab,-.82,-2.25,4.51);
  const dishes=new THREE.Group();
  dishes.name='晚饭菜盘';
  for(const [x,z,size] of [[-.64,.10,.244],[.61,.13,.237],[.009,.39,.213]]){
    const {dish}=stock.cookedPlate(size);
    dish.position.set(x,1.048,z);
    dishes.add(dish);
  }
  const dinnerTab=pop(dishes,...tableAt,4.70);
  const heart=heartCard(printCard);
  scene.group.add(heart);
  const windowLight=new THREE.PointLight('#ffe0b2',16,9.8,2);
  windowLight.position.set(4.18,2.40,-.96);
  scene.group.add(windowLight);
  const taskLamp=new THREE.PointLight('#ffc28e',11,8.8,2);
  taskLamp.position.set(-1.74,2.96,-.50);
  scene.group.add(taskLamp);

  const [source,boySheet,girlSheet]=await Promise.all([
    'home/poses.png','separated_characters/spring_boy.png','separated_characters/spring_girl.png'
  ].map(loadArt));
  const cell=(col,row)=>cutout(source,[col*.5,row/3,.5,1/3],'magenta');
  const words=[boySheet,girlSheet].map((image,col)=>[
    col ? mirror(cell(col,0)) : cell(col,0),cell(col,1),
    walkPlate(pose(image,2,0),col===1),walkPlate(pose(image,3,0),col===1),cell(col,2)
  ]);
  const boy=actor(words[0],printCard,1.87,{4:1.55});
  const girl=actor(words[1],printCard,1.81,{4:1.51});
  const boyFold=mount(scene,boy.node,{x:boyAt[0],z:boyAt[1],yaw:.19,delay:.04,actorCard:true});
  const girlFold=mount(scene,girl.node,{x:girlAt[0],z:girlAt[1],yaw:.04,delay:.16,actorCard:true});
  const boyPath=path(boyAt,[[-.80,-.20],[.13,1.41]],boySeat);
  const girlPath=path(girlAt,[[-1.54,1.64],[.58,2.08],[1.95,1.99]],girlSeat);
  const animateCook=cookingEffects(scene,stock);
  scene.openingDuration=roomOpening;
  scene.actorEntrance=6.20;
  scene.duration=13.1;
  scene.replay='重播这幕';
  scene.focus.set(-.66,1.05,-.35);

  scene.present=(mode,t)=>{
    const opening=mode==='opening';
    const raised=opening ? smooth(t,.19,1.15)*(1-smooth(t,1.47,2.38)) : 0;
    wall.pivot.rotation.x=1.54*(1-raised);
    animateCook(cookEnd);
    if(opening){
      for(const {fold,delay} of furnishings) fold.group.visible=t>=delay;
      windowLight.intensity=16*smooth(t,2.06,4.65);
      taskLamp.intensity=11*smooth(t,3.93,5.3);
    }
    if(mode==='closing') heart.visible=false;
  };

  const couples=[
    {person:boy,fold:boyFold,route:boyPath,leave:5.14,arrive:7.22,yaw:.25,plating:4.55},
    {person:girl,fold:girlFold,route:girlPath,leave:5.43,arrive:7.63,yaw:-.26,plating:3.43}
  ];

  scene.performance={
    update(t){
      const toss=animateCook(t);
      prep.meal.visible=t>=4.35;
      prep.dish.visible=t<5.35;
      dinnerTab.group.visible=t>=7.54;
      const serving=smooth(t,7.53,8.19);
      dishes.position.y=-.053*(1-serving);
      stock.lid.rotation.x=THREE.MathUtils.lerp(1.45,-.21,smooth(t,8.25,8.88));
      stock.show.visible=t>=8.62;
      for(const [i,cloth] of stock.hanging.entries()) cloth.rotation.z=.044*Math.sin(t*2.27+i)*smooth(t,0,.4);
      for(const {person,fold,route,leave,arrive,yaw,plating} of couples){
        const walking=t>=leave && t<arrive;
        const distance=smooth(t,leave,arrive);
        const walkingAge=Math.max(0,t-leave);
        const gait=2+Math.floor(walkingAge*5.4)%2;
        const footstep=walking ? .035*Math.abs(Math.sin(walkingAge*17.0)) : 0;
        const eat=smooth(t,8.50,9.15)*(1-smooth(t,11.2,11.8));
        const bounce=walking ? Math.sin(walkingAge*8.9)*.052 :
          t<cookEnd ? Math.sin(t*(person===boy ? 5.3 : 4.1))*.030 : Math.sin(t*3.5)*.036*eat;
        fold.group.position.copy(route.getPointAt(distance));
        fold.group.rotation.y=THREE.MathUtils.lerp(.11,yaw,smooth(t,arrive,arrive+.55));
        person.node.position.y=footY-.027+footstep;
        person.node.rotation.z=bounce+(person===boy ? .09*toss : 0);
        if(t<leave) turn(person,0,1,smooth(t,plating,plating+.53),person===boy ? 1 : -1);
        else if(walking) person.show(gait);
        else turn(person,1,4,smooth(t,arrive,arrive+.57),person===boy ? -1 : 1);
      }
      const dinner=smooth(t,6.68,8.27);
      scene.focus.set(THREE.MathUtils.lerp(-1.16,tableAt[0],dinner),THREE.MathUtils.lerp(1.35,1.28,dinner),THREE.MathUtils.lerp(-1.62,1.10,dinner));
      const float=smooth(t,11.54,12.93);
      heart.visible=t>=11.54;
      heart.position.set(tableAt[0]+Math.sin(float*5.1)*.103,1.48+float*1.09,1.14);
      heart.rotation.x=1.39*(1-smooth(t,11.54,11.98));
      heart.rotation.z=.14+Math.sin(float*5)*.12;
      windowLight.intensity=16;
      taskLamp.intensity=11-5.3*dinner;
    }
  };
}
