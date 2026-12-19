import * as THREE from './vendor/three/three.module.js';
import { imageCard, paperMaterial } from './papercraft/lib/paperkit-3d.js';
import { canvas, cutout, loadArt, lowGarden, randomFrom } from './art.mjs';
import { campusPlant } from './campus-art.mjs';
import { actor, turn } from './performance.mjs';
import { balloonStandPrint, fairytalePlaque, mickeyBalloon, nightWindowInk, parkLamp } from './fairytale-art.mjs';
import { buildFairytaleBackdrop, duskStart, fireworksEnd, fireworksStill, nightfall } from './fairytale-night.mjs';

export const fairytaleRadius = 14.65;
export const fairytaleBeat = {
  title:'童话镇的一天', line:'这一天你是童话里的小公主',
  print:'fairytale', light:['#fff0d2',2.14,'#e1ebfd',.79], skyLight:.60,
  skyColor:'#d8d5cc', pageColor:'#f4ebdd', leak:'#ba9b78', ao:'#6c604e',
  wideZ:3.20, wideBlur:1.25,
  close:[.42,8.03,9.15], aim:[.38,1.15,2.2], portraitScale:1.02,
  closeFov:{landscape:34,portrait:38}, push:[1.56,1.57],
  blur:14, focusBand:.31, depthWeight:.76
};

const smooth = (t,a,b) => THREE.MathUtils.smoothstep(t,a,b);
const lerp = THREE.MathUtils.lerp;
const propPrint = image => cutout(image,undefined,null);
const balloonHeight = dusk => 1-smooth(dusk,.17,.79);
const walkStart=13.92, walkEnd=18.27, selfie=21.93;

function lightChange(scene) {
  const [dayKey,dayLevel,dayFill,dayFillLevel]=fairytaleBeat.light;
  const day={key:new THREE.Color(dayKey),fill:new THREE.Color(dayFill),sky:new THREE.Color(fairytaleBeat.skyColor),
    page:new THREE.Color(fairytaleBeat.pageColor),leak:new THREE.Color(fairytaleBeat.leak)};
  const night={key:new THREE.Color('#cecbff'),fill:new THREE.Color('#e7ac92'),sky:new THREE.Color('#101745'),
    page:new THREE.Color('#77759d'),leak:new THREE.Color('#79639b')};
  const lens={blur:fairytaleBeat.blur,focusBand:fairytaleBeat.focusBand,depthWeight:fairytaleBeat.depthWeight};
  const dayPosition=new THREE.Vector3(...fairytaleBeat.close), dayTarget=new THREE.Vector3(...fairytaleBeat.aim);
  const nightPosition=new THREE.Vector3(.51,4.37,11.7), nightTarget=new THREE.Vector3(-.03,2.72,-.66);
  const cameraView={position:new THREE.Vector3(),target:new THREE.Vector3(),fov:{}};
  const colors=[new THREE.Color(),dayLevel,new THREE.Color(),dayFillLevel];
  const climate={light:colors,skyColor:new THREE.Color(),pageColor:new THREE.Color(),leak:new THREE.Color(),skyLight:.6};
  return (nightBlend,tilt)=>{
    colors[0].copy(day.key).lerp(night.key,nightBlend);
    colors[1]=lerp(dayLevel,.96,nightBlend);
    colors[2].copy(day.fill).lerp(night.fill,nightBlend);
    colors[3]=lerp(dayFillLevel,.65,nightBlend);
    climate.skyColor.copy(day.sky).lerp(night.sky,nightBlend);
    climate.pageColor.copy(day.page).lerp(night.page,nightBlend);
    climate.leak.copy(day.leak).lerp(night.leak,nightBlend);
    climate.skyLight=lerp(fairytaleBeat.skyLight,.36,nightBlend);
    scene.climate=climate;
    scene.dark=nightBlend>.70;
    lens.blur=lerp(fairytaleBeat.blur,2.0,nightBlend);
    lens.focusBand=lerp(fairytaleBeat.focusBand,.72,nightBlend);
    lens.depthWeight=lerp(fairytaleBeat.depthWeight,.63,nightBlend);
    scene.lens=lens;
    scene.focus.set(lerp(.36,.24,nightBlend),lerp(1.22,2.15,nightBlend),lerp(2.06,-2.70,nightBlend));
    cameraView.position.copy(dayPosition).lerp(nightPosition,tilt);
    cameraView.target.copy(dayTarget).lerp(nightTarget,tilt);
    cameraView.fov.landscape=lerp(fairytaleBeat.closeFov.landscape,36,tilt);
    cameraView.fov.portrait=lerp(fairytaleBeat.closeFov.portrait,36,tilt);
    scene.cameraView=cameraView;
  };
}

function mirror(image) {
  return canvas(image.width,image.height,(ctx,w) => {
    ctx.translate(w,0);
    ctx.scale(-1,1);
    ctx.drawImage(image,0,0);
  });
}

function route(a,b,c,t) {
  const u = 1-t;
  return [u*u*a[0]+2*u*t*b[0]+t*t*c[0],u*u*a[1]+2*u*t*b[1]+t*t*c[1]];
}

function balloon(printCard,image,height,tip,length) {
  const group = new THREE.Group();
  const cord = new THREE.TubeGeometry(new THREE.CubicBezierCurve3(
    new THREE.Vector3(0,0,0), new THREE.Vector3(-.095,length*.32,.012),
    new THREE.Vector3(tip+.11,length*.72,.014), new THREE.Vector3(tip,length,.014)
  ),14,.010,4,false);
  group.add(new THREE.Mesh(cord,paperMaterial({color:'#f3d9ab'})));
  const head=printCard(image,height,.037);
  head.position.set(tip,length,.014);
  group.add(head);
  return group;
}

function paperFloorMesh(geometry,color,x,y,z) {
  const mesh=new THREE.Mesh(geometry,paperMaterial({color}));
  mesh.position.set(x,y,z);
  mesh.receiveShadow=true;
  return mesh;
}

function garden(scene,put,mount) {
  const random=randomFrom(1241);
  const trees=[campusPlant(1,420),campusPlant(1,1015),campusPlant(2,218),campusPlant(0,17)];
  const beds=[propPrint(lowGarden()),campusPlant(1,184,true),campusPlant(0,93,true)];
  const groves=[[-3.47,-7.1],[-5.65,-8.9],[-7.03,-9.55],[-10.35,-7.35],[-12.0,-4.45],[-10.8,-2.9],
    [2.96,-7.49],[4.92,-8.57],[6.0,-9.31],[6.73,-6.55],[9.02,-5.95],[10.4,-5.11],[11.6,-3.42],
    [-6.1,-.18],[-8.75,5.3],[-10.25,4.95],[-6.74,7.55],[-4.13,8.36],[-3.28,10.1],
    [9.33,4.93],[8.51,6.03],[6.73,8.1],[4.18,8.68],[3.22,10.36]];
  for (const [i,[x,z]] of groves.entries()) {
    put(trees[i%trees.length],x,z,.94+random()*1.44,.18+random()*.64,.48*(random()-.5));
  }
  const flowerBeds=[[-3.8,.13],[-3.7,4.2],[4.45,4.3],[1.8,5.2],[-2.7,5.4],[2.95,-1.10],[-2.57,-3.98],
    [2.85,-4.48],[-1.75,-6.1],[2.35,-6.9],[6.1,-2.95],[8.13,-1.2],[-6.02,-1.42],[-8.5,-.28],
    [-10.25,3.45],[10.78,2.84],[8.9,5.5],[6.59,6.65],[4.48,7.5],[-5.21,7.12],[-3.3,8.03],[-.8,11.6],[2.6,11.4],
    [-2.85,-1.92],[-3.52,-1.66],[-4.23,-1.55],[-5.01,-1.28],[3.7,-2.13],[4.4,-1.99],[5.11,-1.83],[5.72,-1.61],
    [-3.18,4.85],[-2.37,5.78],[2.58,5.61],[3.28,5.43]];
  for (const [i,[x,z]] of flowerBeds.entries()) {
    const height=.16+Math.round(random()*3)*.10;
    put(beds[i%beds.length],x,z,height,.23+random()*.56,(random()-.5)*.83);
    put(beds[(i+1)%beds.length],x+.22,z+.17,height*.73,.29+random()*.57,.46);
  }
  // A low fountain gives the upper plaza a second foreground-to-castle layer.
  const fountain=new THREE.Group();
  const basin=paperFloorMesh(new THREE.CylinderGeometry(.83,.85,.14,24),'#b99795',0,.072,0);
  const pool=paperFloorMesh(new THREE.CylinderGeometry(.74,.74,.018,24),'#7895a7',0,.15,0);
  const rim=paperFloorMesh(new THREE.TorusGeometry(.77,.067,6,30),'#e5c4a3',0,.157,0);
  rim.rotation.x=-Math.PI/2;
  const pedestal=paperFloorMesh(new THREE.CylinderGeometry(.17,.25,.34,12),'#dfbfac',0,.29,0);
  const top=paperFloorMesh(new THREE.CylinderGeometry(.34,.27,.06,18),'#e5c3ae',0,.49,0);
  fountain.add(basin,pool,rim,pedestal,top);
  mount(scene,fountain,{x:-3.9,z:-1.87,yaw:0,delay:.42});
}

function confetti() {
  const shape=new THREE.Shape();
  for (let i=0;i<8;i++) {
    const r=i%2 ? .036 : .112, a=i*Math.PI/4;
    const p=[r*Math.sin(a),r*Math.cos(a)];
    if (i===0) shape.moveTo(...p); else shape.lineTo(...p);
  }
  return new THREE.Mesh(new THREE.ShapeGeometry(shape),paperMaterial({
    color:'#ffdf9a',side:THREE.DoubleSide,emissive:'#ffe0a0',emissiveIntensity:.58
  }));
}

export async function buildFairytale(scene,{paper,printCard,mount,stand}) {
  const pairNames=['couple-step-a','couple-step-b','couple-stop','couple-selfie'];
  const people=[[-7.9,2.03],[-6.5,2.67],[-5.35,1.05],[-5.3,1.65],[-7.1,4.06],[-9.6,2.65],
    [-2.69,-1.75],[-1.55,-3.27],[-1.19,-3.56],[.83,-5.43],[1.19,-4.96],
    [3.08,-2.01],[4.89,-1.03],[5.25,-1.31],[5.7,2.38],[6.83,3.18],[8.16,2.26],[9.49,1.31],
    [7.11,4.38],[-5.45,4.3],[.75,7.85],[-.58,8.2],[-.47,11.1],[8.3,3.96]];
  const crowdNames=people.map((_,index)=>'crowd/visitor-'+String(index+1).padStart(2,'0'));
  const names=['castle','avenue','carousel','castle-night','avenue-night','carousel-night','ship','tron','honey','camera','peace','walk','accept','boy-happy','girl-happy','boy-idle',...pairNames,...crowdNames,'crowd/vendor'];
  const prints=Object.fromEntries(await Promise.all(names.map(async name => [name,await loadArt('fairytale/'+name+'.png')])));
  const put=(image,x,z,height,delay,yaw=0) => stand(scene,image,{x,z,height,delay,yaw});
  const entries=[
    ['castle',.12,-7.65,5.75,.12,-.04], ['avenue',-6.26,-.68,2.46,.38,.26],
    ['avenue',8.72,-.18,2.02,.47,-.40], ['carousel',5.46,-2.46,2.65,.30,-.08],
    ['ship',-7.75,-5.28,2.46,.38,.13], ['tron',7.30,-6.85,1.62,.45,-.25],
    ['honey',-7.40,5.38,1.76,.59,.22]
  ];
  const nightSwap=[];
  for (const [name,x,z,height,delay,yaw] of entries) {
    const darkArt=prints[name+'-night'];
    if (!darkArt) {
      put(prints[name],x,z,height,delay,yaw);
      continue;
    }
    const landmark=new THREE.Group();
    landmark.name=name==='castle' ? '奇幻童话城堡' : name;
    const dayCard=printCard(prints[name],height,.074);
    const nightCard=imageCard(darkArt,{
      paper,height,thickness:.074,back:'kraft',contact:.14,tooth:.17,rim:.027,maxPx:720,
      glow:nightWindowInk(darkArt),glowColor:'#ffffff',glowIntensity:0
    });
    nightCard.visible=false;
    landmark.add(dayCard,nightCard);
    mount(scene,landmark,{x,z,delay,yaw});
    nightSwap.push({dayCard,nightCard,glow:name==='castle' ? 2.35 : 1.27});
  }
  const plaque=stand(scene,propPrint(fairytalePlaque()),{
    x:0,y:-.462,z:fairytaleRadius+1.10,height:1.06,thick:.047,yaw:0,delay:.31
  });
  plaque.group.name='童话镇的一天铭牌';
  garden(scene,put,mount);

  const lamp=propPrint(parkLamp());
  const lamps=[[-4.55,2.4,1.83],[4.48,3.56,1.7],[-2.48,-2.45,1.36],[2.58,-2.64,1.45],
    [-2.34,-5.54,1.32],[2.46,-5.65,1.34],[-7.2,3.6,1.47],[6.69,1.88,1.47],[-1.71,8.62,1.27],[3.21,7.83,1.34]];
  for (const [i,[x,z,h]] of lamps.entries()) put(lamp,x,z,h,.40+i*.026,.11);
  const boyPrints=[prints['boy-idle'],prints.camera,prints.walk,mirror(prints.walk),prints['boy-happy']];
  const girlPrints=[prints.peace,prints.accept,prints['girl-happy']];
  const random=randomFrom(5412);
  const children=new Set([2,7,12,20,23]);
  const passers=people.map(([x,z],i) => {
    const height=(children.has(i) ? .55 : .76)+random()*.19;
    const fold=put(prints[crowdNames[i]],x,z,height,.60+random()*.34,(random()-.5)*.88);
    fold.group.name='童话镇游客 '+(i+1);
    return { fold,x,z, phase:random()*Math.PI*2 };
  });

  const stallAt=[3.12,1.13];
  const booth = new THREE.Group();
  const cart=printCard(propPrint(balloonStandPrint()),1.71,.081);
  const seller=put(prints['crowd/vendor'],4.13,1.19,.98,.48,-.13);
  seller.group.name='童话镇摊主';
  const counter=paperFloorMesh(new THREE.BoxGeometry(1.61,.11,.43),'#b98766',0,.695,-.123);
  const cartBody=paperFloorMesh(new THREE.BoxGeometry(1.36,.59,.42),'#cb9f78',0,.33,-.26);
  booth.add(cart,counter,cartBody);
  mount(scene,booth,{x:stallAt[0],z:stallAt[1],yaw:-.24,delay:.40});
  const balloonColors=['#da6380','#edb961','#8dbdbb','#bc93d5','#e18767'];
  const stock=balloonColors.map(color=>propPrint(mickeyBalloon(color)));
  const stallBalloons=[];
  for (const [i,[x,z,tip,string]] of [[-.53,.22,-.48,1.05],[-.31,.18,-.21,1.47],[.04,.03,.12,1.53],[.35,-.07,.31,1.24],[.47,.17,.58,.92]].entries()) {
    const cluster=balloon(printCard,stock[i],.46,tip,string);
    cluster.name='摊位气球';
    const pivot=new THREE.Group();
    cluster.position.y=1.03;
    pivot.add(cluster);
    mount(scene,pivot,{x:stallAt[0]+x,z:stallAt[1]+z,yaw:-.11,delay:.47+i*.04});
    stallBalloons.push(cluster);
    scene.actors.push(t=>{cluster.rotation.z=.034*Math.sin(t*2.2+i*1.56);});
  }

  const featuredRoot = new THREE.Group();
  featuredRoot.name='送给她的米奇气球';
  const featured = balloon(printCard,stock[0],.64,.10,1.26);
  featuredRoot.add(featured);
  scene.group.add(featuredRoot);
  const boy=actor(boyPrints,printCard,1.51);
  const girl=actor(girlPrints,printCard,1.45);
  const homeBoy=[-1.55,2.55], homeGirl=[.18,1.95], atStall=[2.45,1.91], endBoy=[-.87,2.05];
  const boyStand=mount(scene,boy.node,{x:homeBoy[0],z:homeBoy[1],yaw:.05,delay:.07,actorCard:true});
  const girlStand=mount(scene,girl.node,{x:homeGirl[0],z:homeGirl[1],yaw:.025,delay:0,actorCard:true});
  boyStand.group.name='童话镇男生';
  girlStand.group.name='童话镇女生';
  const pair=actor(pairNames.map(name=>prints[name]),printCard,1.58);
  pair.node.name='夜景牵手与合照';
  pair.node.visible=false;
  scene.group.add(pair.node);
  const coupleFlash=new THREE.Vector3();
  const flash=confetti();
  flash.name='童话镇拍照闪光';
  scene.group.add(flash);
  const foregroundSparkles=Array.from({length:7},(_,i) => {
    const spark=confetti();
    const x=-2.1+4.2*random(), y=2.3+random()*1.45, z=.25+random()*1.86;
    spark.position.set(x,y,z);
    scene.group.add(spark);
    return {spark,x,y,z,phase:i*.81};
  });
  const cartTie=[3.03,1.39,1.29];
  const receivingHand=[-.25,.92,2.02];
  const endGrip=[.53,1.00,2.03];
  const backdrop=buildFairytaleBackdrop(scene.group,printCard,lamps);
  const setClimate=lightChange(scene);
  const setLight=(t,mix,shot,tilt=mix)=>{
    setClimate(mix,tilt);
    const balloonsUp=balloonHeight(tilt);
    for (const cluster of stallBalloons) {
      cluster.visible=balloonsUp>.01;
      cluster.scale.setScalar(Math.max(.002,balloonsUp));
    }
    for (const {dayCard,nightCard,glow} of nightSwap) {
      dayCard.visible=mix<.47;
      nightCard.visible=!dayCard.visible;
      nightCard.userData.setGlow(glow*smooth(mix,.40,.90));
    }
    backdrop.lights(t,mix,shot*smooth(tilt,.16,.76));
  };
  scene.actorEntrance=3.21;
  scene.openingDuration=4.24;
  scene.duration=fireworksEnd;
  scene.stillFrames=[fireworksStill];
  scene.replay='重播这幕';
  let lastMoment=0;

  scene.present=(mode,t) => {
    const going=mode==='closing';
    const raised=smooth(t,.30,1.01);
    if (!going) featuredRoot.position.set(cartTie[0],cartTie[1]*raised,cartTie[2]);
    const balloonsUp=going ? balloonHeight(scene.duskAmount) : 1;
    featuredRoot.visible=going ? t<.57 && balloonsUp>.01 : t>.63;
    featuredRoot.scale.setScalar(Math.max(.001,balloonsUp*(going ? 1-smooth(t,.12,.57) : smooth(t,.58,1.09))));
    for (const {spark} of foregroundSparkles) spark.visible=false;
    if(going) {
      const carry=1-smooth(t,0,.62);
      pair.node.scale.set(1,Math.max(.003,carry),1);
      setLight(Math.min(lastMoment,14.43),scene.duskAmount*carry,carry,scene.duskAmount);
    } else setLight(0,0,1);
  };

  function nightStroll(t) {
    const cut=smooth(t,13.22,13.92);
    pair.node.visible=cut>=.5;
    if(cut>0 && cut<.5) {
      boy.node.rotation.y=-Math.PI*cut;
      girl.node.rotation.y=Math.PI*cut;
    }
    boy.node.visible=!pair.node.visible;
    girl.node.visible=!pair.node.visible;
    if(!pair.node.visible) return;

    const step=smooth(t,walkStart,walkEnd);
    const [x,z]=route([-.345,2],[-1.89,1.25],[-.45,.63],step);
    const footfall=(t-walkStart)*Math.PI/.39;
    const moving=smooth(t,walkStart,walkStart+.42)*(1-smooth(t,walkEnd-.46,walkEnd));
    pair.node.position.set(x,.027+moving*.057*Math.abs(Math.sin(footfall)),z);
    pair.node.scale.setScalar(1);
    if(t<walkStart) turn(pair,2,0,cut,-1);
    else if(t<walkEnd-.28) pair.show(Math.floor((t-walkStart)/.39)%2,.08*Math.sin(footfall)*moving);
    else if(t<walkEnd) turn(pair,0,2,smooth(t,walkEnd-.28,walkEnd),-1);
    else turn(pair,2,3,smooth(t,19.08,19.87),1);

    flash.visible=t>=selfie && t<selfie+.16;
    if(flash.visible) {
      pair.node.localToWorld(coupleFlash.set(-.49,1.29,.095));
      flash.position.copy(scene.group.worldToLocal(coupleFlash));
      flash.scale.setScalar(1.09*(1-smooth(t,selfie+.045,selfie+.16)));
    }
  }

  scene.performance={
    stopFlash() { flash.visible=false; },
    update(t) {
      lastMoment=t;
      const dusk=smooth(t,duskStart,nightfall);
      scene.duskAmount=dusk;
      setLight(t,dusk,1);
      const boyAt=t<2.68 ? homeBoy : t<5.38 ? route(homeBoy,[.36,3.55],atStall,smooth(t,2.68,4.76)) :
        route(atStall,[1.27,3.04],endBoy,smooth(t,5.38,7.39));
      const walking=(t>2.68 && t<4.76) || (t>5.38 && t<7.39);
      const bob=walking ? .071*Math.abs(Math.sin(t*13.5)) : 0;
      boyStand.group.position.set(boyAt[0],.027+bob,boyAt[1]);
      boyStand.group.rotation.y=.046+(walking ? .078*Math.sin(t*12) : 0);
      if(t<2.44) turn(boy,0,1,smooth(t,.42,.94));
      else if(t<2.96) turn(boy,1,2,smooth(t,2.44,2.96),-1);
      else if(t<5.09) boy.show(2);
      else if(t<5.53) turn(boy,2,3,smooth(t,5.09,5.53));
      else if(t<7.34) boy.show(3);
      else if(t<7.73) turn(boy,3,2,smooth(t,7.34,7.73),-1);
      else if(t<8.15) boy.show(2);
      else turn(boy,2,4,smooth(t,8.15,8.54));

      if(t<7.30) turn(girl,0,1,smooth(t,6.86,7.30),-1);
      else turn(girl,1,2,smooth(t,7.93,8.46));

      flash.visible=t>=1.65 && t<=1.85;
      flash.position.set(-1.17,1.10,2.71);
      flash.scale.setScalar(1.29*(1-smooth(t,1.71,1.85)));
      const facing=1-2*(smooth(t,5.09,5.53)-smooth(t,7.34,7.73));
      const grip=[boyAt[0]+.31*facing,.95+bob,boyAt[1]+.09];
      const transfer=smooth(t,7.57,7.97);
      const raise=smooth(t,7.93,8.46);
      const unhook=smooth(t,4.72,5.21);
      featuredRoot.position.set(...cartTie.map((base,axis)=>lerp(
        lerp(base,grip[axis],unhook),lerp(receivingHand[axis],endGrip[axis],raise),transfer
      )));
      const balloonsUp=balloonHeight(dusk);
      featuredRoot.visible=balloonsUp>.01;
      featuredRoot.scale.setScalar(Math.max(.001,balloonsUp));
      featured.rotation.z=.083*Math.sin(t*3.3)+.043*Math.sin(t*6.7);
      nightStroll(t);

      for (const {fold,x,z,phase} of passers) {
        fold.group.position.x=x+.17*Math.sin(t*.61+phase);
        fold.group.position.z=z+.09*Math.sin(t*.8+phase);
      }
      for (const {spark,x,y,z,phase} of foregroundSparkles) {
        const flicker=.61+.39*Math.sin(t*2.1+phase);
        spark.visible=t>8.55 && t<11.86;
        spark.position.set(x+.07*Math.sin(t+phase),y+.13*smooth(t,8.55,10.23),z);
        spark.scale.setScalar(flicker*.81*smooth(t,8.55,9.23)*(1-smooth(t,10.8,11.86)));
      }
    }
  };
}
