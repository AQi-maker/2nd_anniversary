import * as THREE from './vendor/three/three.module.js';
import { paperMaterial } from './papercraft/lib/paperkit-3d.js';
import { cutout, canvas, loadArt, lowGarden, railing, randomFrom } from './art.mjs';
import { campusPlant } from './campus-art.mjs';
import { actor, turn } from './performance.mjs';
import { cityPlaque, lotus, riverBoat, willow } from './travel-art.mjs';
import { buildTravelMap } from './travel-map.mjs';

export const travelRadius=14.65;
const camera={wideZ:2.15,wideBlur:1.9,close:[.34,8.05,9.40],aim:[.12,1.45,1.05],
  portraitScale:.91,closeFov:{landscape:30,portrait:31},push:[5.62,1.51],blur:5.6,focusBand:.33,depthWeight:.65};
export const travelBeats=[
  {...camera,title:'杭州',line:'在西湖边慢慢走，看塔影和一池荷花。',print:'travel-hangzhou',
    light:['#ffe7cb',2.05,'#e7eef1',.77],skyLight:.58,pageColor:'#f3ead9',skyColor:'#c9c7b1',ao:'#685749',leak:'#aa8a69',dark:false},
  {...camera,title:'苏州',line:'夏天的平江路，你穿着浅绿碎花旗袍。',print:'travel-suzhou',
    closeFov:{...camera.closeFov,portrait:41},
    light:['#fff0ce',2.04,'#d5ebea',.83],skyLight:.59,pageColor:'#f2ecdb',skyColor:'#cad2bc',ao:'#62554b',leak:'#a28967',dark:false},
  {...camera,title:'重庆',line:'洪崖洞亮灯后，我们把两江夜色拍进同一张照片。',print:'travel-chongqing',
    light:['#bac4f2',1.17,'#ffc991',.72],skyLight:.39,pageColor:'#a69aad',skyColor:'#625e83',ao:'#544055',leak:'#846987',dark:true},
  {...camera,title:'嘉兴',line:'南湖下着小雨，我们撑着一把伞沿湖走。',print:'travel-jiaxing',
    light:['#cfdfdf',1.58,'#edddc6',.71],skyLight:.64,pageColor:'#d9ded3',skyColor:'#a9bbbe',ao:'#53655f',leak:'#899f91',dark:false}
];

const smooth=(t,a,b)=>THREE.MathUtils.smoothstep(t,a,b);
const lerp=THREE.MathUtils.lerp;
const tau=Math.PI*2;
const prep=image=>cutout(image,undefined,null);
const position=(from,to,t)=>[lerp(from[0],to[0],t),lerp(from[1],to[1],t)];
const propsStart=4.02;
const mapEnd=4.06;

function setInk(disk,texture) {
  if(disk.ink.map===texture) return;
  disk.ink.map=texture;
  disk.ink.needsUpdate=true;
}

function ambientLight(scene,beat) {
  const mapKey=new THREE.Color('#fff0d4'),mapFill=new THREE.Color('#ece1c5');
  const mapSky=new THREE.Color('#cbb68f'),mapPage=new THREE.Color('#efdfbf'),mapLeak=new THREE.Color('#ae8c6b');
  const [key,level,fill,strength]=beat.light;
  const sceneKey=new THREE.Color(key),sceneFill=new THREE.Color(fill);
  const sceneSky=new THREE.Color(beat.skyColor),scenePage=new THREE.Color(beat.pageColor),sceneLeak=new THREE.Color(beat.leak);
  const light=[new THREE.Color(),level,new THREE.Color(),strength];
  const climate={light,skyColor:new THREE.Color(),pageColor:new THREE.Color(),leak:new THREE.Color(),skyLight:.58};
  scene.climate=climate;
  return amount=>{
    light[0].copy(mapKey).lerp(sceneKey,amount);light[1]=lerp(2.16,level,amount);
    light[2].copy(mapFill).lerp(sceneFill,amount);light[3]=lerp(.82,strength,amount);
    climate.skyColor.copy(mapSky).lerp(sceneSky,amount);
    climate.pageColor.copy(mapPage).lerp(scenePage,amount);
    climate.leak.copy(mapLeak).lerp(sceneLeak,amount);
    climate.skyLight=lerp(.58,beat.skyLight,amount);
    scene.dark=beat.dark && amount>.66;
  };
}

function lamp(parent,color,intensity,range,x,y,z) {
  const light=new THREE.PointLight(color,intensity,range,2);
  light.position.set(x,y,z);parent.add(light);
}

function spark() {
  const s=new THREE.Shape();
  for(let i=0;i<8;i++) {
    const a=i*Math.PI/4,r=i%2?.041:.139;
    s[i===0?'moveTo':'lineTo'](Math.cos(a)*r,Math.sin(a)*r);
  }
  const m=new THREE.Mesh(new THREE.ShapeGeometry(s),paperMaterial({color:'#fff3c9',emissive:'#ffcf8b',emissiveIntensity:1.2,side:THREE.DoubleSide}));
  m.visible=false;
  return m;
}

function duskWindows(image) {
  // A translucent screen-print of the bright window colours sits on the cut card.
  return canvas(image.width,image.height,(ctx,w,h)=>{
    ctx.drawImage(image,0,0);
    const data=ctx.getImageData(0,0,w,h);
    for(let i=0;i<data.data.length;i+=4) {
      const r=data.data[i],g=data.data[i+1],b=data.data[i+2];
      data.data[i+3]*=Math.max(0,Math.min(1,(r-209)/40,(g-125)/100,(g-b-9)/64));
    }
    ctx.putImageData(data,0,0);
  });
}

function rain(parent,umbrella) {
  const rng=randomFrom(1964), count=90;
  const group=new THREE.Group();group.name='嘉兴南湖微雨';parent.add(group);
  const geometry=new THREE.BufferGeometry();
  const vertices=new Float32Array(count*6);
  const attribute=new THREE.BufferAttribute(vertices,3).setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('position',attribute);
  const drops=new THREE.LineSegments(geometry,new THREE.LineBasicMaterial({color:'#dbe8e5',opacity:.45,transparent:true,depthWrite:false}));
  drops.frustumCulled=false;group.add(drops);
  const grains=Array.from({length:count},()=>({x:(rng()-.5)*16,z:-6+rng()*10,start:rng()*4.5,speed:3.9+rng()*2.8,long:.09+rng()*.18}));
  const waterRings=Array.from({length:17},()=>{
    const mat=new THREE.MeshBasicMaterial({color:'#ddebe2',side:THREE.DoubleSide,opacity:0,transparent:true,depthWrite:false});
    const ring=new THREE.Mesh(new THREE.RingGeometry(.90,1,18),mat);
    ring.position.set(-5.7+rng()*10,.015,-3.7+rng()*3.55);ring.rotation.x=-Math.PI/2;group.add(ring);
    return {ring,phase:rng(),period:.8+rng()*1.18};
  });
  let time=0;
  return {group,reset(){time=0;},update(dt){
    time+=dt;
    for(const [i,d] of grains.entries()) {
      const y=4.5-(time*d.speed+d.start)%4.5;
      const x=d.x+y*.113+Math.sin(time*.25)*.16;
      const under=y<1.77 && Math.abs(x-umbrella.position.x)<.66 && Math.abs(d.z-umbrella.position.z)<.36;
      vertices.set(under ? [x,y,d.z,x,y,d.z] : [x,y,d.z,x+d.long*.113,y+d.long,d.z+.019],i*6);
    }
    attribute.needsUpdate=true;
    for(const {ring,phase,period} of waterRings) {
      const u=(time/period+phase)%1;
      ring.scale.setScalar(.028+u*.24);
      ring.material.opacity=(1-u)*.34*smooth(u,0,.12);
    }
  }};
}

export async function buildTravel(scenes,{printCard,mount,stand,disk,floors,onCaption}) {
  const files=['pagoda','huizen','bridge','hongya','qiansimen','yanyu','qipao-walk','qipao-fan','rain-a','rain-b','hangzhou-pair','chongqing-pair'];
  const [prints,extras]=await Promise.all([
    Promise.all(files.map(async name=>[name,await loadArt('travel/'+name+'.png')])).then(Object.fromEntries),
    Promise.all(['shanghai/pearl.png','fairytale/boy-idle.png','fairytale/camera.png'].map(loadArt))
  ]);
  const icons=[cutout(extras[0],undefined,'white'),prints.pagoda,prints.huizen,prints.hongya,prints.yanyu];
  const plants=[prep(willow(553)),prep(willow(81,true)),campusPlant(0,82),campusPlant(1,731),campusPlant(2,471)];
  const flowers=[prep(lotus(917)),prep(lowGarden()),campusPlant(0,23,true),campusPlant(1,281,true)];
  const boats=[prep(riverBoat()),prep(riverBoat(true))];
  const rail=prep(railing());
  const blank=new THREE.CanvasTexture(canvas(16,16,ctx=>{ctx.fillStyle='#e4d3a7';ctx.fillRect(0,0,16,16);}));
  blank.colorSpace=THREE.SRGBColorSpace;
  for(const [index,scene] of scenes.entries()) {
    const beat=travelBeats[index];
    const props=new THREE.Group();scene.group.add(props);props.name=beat.title+'立体纸景';
    const map=buildTravelMap(scene.group,{radius:travelRadius-.05,printCard,icons});
    const overviewView={position:new THREE.Vector3(0,36.5,23),target:new THREE.Vector3(0,.13,1.10),mix:0};
    scene.overviewView=overviewView;
    const climate=ambientLight(scene,beat);
    const rng=randomFrom(2256+index*109);
    const put=(art,x,z,height,delay=.16,yaw=.08,y=.020)=>stand(scene,typeof art==='string' ? prints[art] : art,
      {parent:props,x,y,z,height,delay:propsStart+delay,yaw});
    const landmarks=[
      [['pagoda',3.05,-2.70,2.48,.14,-.16],['bridge',-4.45,-1.24,1.36,.27,.35],['yanyu',6.9,-6.23,1.72,.51,-.29]],
      [['huizen',0,-3.49,2.05,.17,.09],['huizen',4.00,-4.12,1.94,.45,-.10],['huizen',-6.75,-4.59,1.97,.30,.12],['huizen',9.13,-4.12,1.65,.43,-.21],['bridge',-3.15,-1.43,1.62,.22,.77]],
      [['hongya',-.90,-3.12,2.59,.17,.07,.10],['qiansimen',4.95,-4.39,2.02,.31,-.10],['huizen',-6.3,-5.88,1.38,.54,.24]],
      [['yanyu',1.33,-3.96,2.35,.17,-.06],['bridge',-6.12,-3.03,1.19,.39,.11],['huizen',5.08,-5.89,1.41,.56,-.24]]
    ][index];
    for(const [name,x,z,h,d,yaw,y] of landmarks) {
      if(index===2 && name==='hongya') {
        const building=new THREE.Group();building.name='亮灯的洪崖洞';
        const texture=new THREE.CanvasTexture(duskWindows(prints.hongya));texture.colorSpace=THREE.SRGBColorSpace;
        const glow=new THREE.Mesh(new THREE.PlaneGeometry(h*prints.hongya.width/prints.hongya.height,h),new THREE.MeshBasicMaterial({
          map:texture,transparent:true,alphaTest:.025,depthWrite:false,blending:THREE.AdditiveBlending}));
        glow.position.set(0,h/2,.042);building.add(printCard(prints.hongya,h,.076),glow);
        mount(scene,building,{parent:props,x,y,z,yaw,delay:propsStart+d});
      } else put(name,x,z,h,d,yaw,y);
    }
    const groves=[
      [[-9.3,-1.5],[-7.15,-.45],[-4.89,-5.8],[-1.9,-5.9],[1.55,-4.3],[5.44,-4.8],[7.71,-3.8],[8.6,1.62],[6.42,5.31],[-6.10,5.55],[-5.5,3.19],[-11.15,3.1]],
      [[-9.17,-3.7],[-6.31,-4.3],[-4.57,-4.75],[-1.57,-4.3],[2.53,-4.05],[5.52,-4.86],[8.27,-4.5],[-5.8,.55],[-7.56,3.5],[6.31,2.65],[8.4,4.9],[-10.95,4.7]],
      [[-9.1,-4.9],[-5.8,-7.45],[-3.1,-3.43],[2.28,-3.29],[5.32,-7.24],[8.55,-5.27],[-8.8,2.42],[-6.98,5.0],[5.89,4.58],[8.67,3.38]],
      [[-8.7,-5.45],[-7.60,-4.19],[-2.03,-5.38],[.02,-6.43],[4.0,-4.54],[6.48,-5.22],[-5.40,1.11],[-8.2,2.33],[2.85,5.06],[5.1,3.62],[7.93,2.81],[9.44,4.14]]
    ][index];
    for(const [i,[x,z]] of groves.entries()) {
      const choice=index===2 ? 2+i%3 : i%4===0 ? 2+i%3 : index===3 ? 1 : 0;
      put(plants[choice],x,z,1.03+rng()*1.68,.23+rng()*.57,(rng()-.5)*.78);
    }
    const beds=[[-7.71,2.4],[-5.1,3.82],[-3.95,2.8],[-2.28,5.0],[.0,5.75],[2.86,4.10],[4.15,3.35],[5.51,4.60],
      [8.13,3.51],[9.31,5.02],[-7.02,-.77],[-4.00,-.19],[-2.3,-.43],[1.87,-1.12],[4.9,-.26],[7.43,1.9]];
    for(const [i,[x,z]] of beds.entries()) put(flowers[1+i%3],x,z,.15+rng()*.32,.34+rng()*.58,(rng()-.5)*.88);
    const rails=[
      [[-4.92,.63],[-3.20,.19],[-1.42,-.03],[.36,-.19],[4.32,.05],[6.11,.28],[7.87,.65]],
      [[-6.11,.16],[-1.84,.75],[-.03,.78],[1.81,.70],[3.62,.66],[5.43,.58],[7.24,.71]],
      [[-5.6,.11],[-3.77,-.36],[-1.95,-.46],[-.12,-.30],[1.71,-.12],[3.53,.14],[5.32,.37]],
      [[-6.03,.56],[-4.23,.88],[-2.43,1.04],[-.63,.98],[1.16,.80],[2.97,.60],[4.77,.63],[6.56,.70]]
    ][index];
    for(const [x,z] of rails) put(rail,x,z,index===2?.40:.31,.63+rng()*.30,.035*(rng()-.5));
    for(const [i,[x,z]] of [[-3.11,4.42],[-1.83,5.34],[1.33,4.95],[3.96,4.64],[5.60,5.31]].entries()) {
      put(flowers[1+i%3],x,z,.22+rng()*.13,.73+rng()*.27,(rng()-.5)*.48);
    }
    if(index===0 || index===3) {
      for(const [x,z] of [[-4.9,-1.62],[-3.24,-1.30],[2.27,-2.13],[4.67,-1.58],[6.0,-2.30],[-7.9,-2.77]]) {
        put(flowers[0],x,z,.24+rng()*.26,.34+rng()*.47,.26*(rng()-.5));
      }
    }
    const boatAt=[[-2.48,-3.11],[-5.27,-2.62],[6.12,-2.46],[-3.25,-3.50]][index];
    const boat=put(boats[index>=2 ? 1 : 0],boatAt[0],boatAt[1],.59,.46,-.10);
    put(boats[0],index===2 ? -6.45 : 7.1,index===1 ? -1.65 : -4.37,.46,.76,.17);
    stand(scene,prep(cityPlaque(beat.title)),{parent:props,x:0,y:-.463,z:travelRadius+.93,height:.91,delay:propsStart+.25,yaw:0});
    if(index===2) {
      lamp(props,'#ffbc73',27,12,-1.10,2.55,-2.30);
      lamp(props,'#df997b',14,8,-4.75,1.94,-.75);
      lamp(props,'#ffd1a3',11,7,2.2,2.27,2.25);
    }

    const castPrints=index===0 ? [prints['hangzhou-pair']] : index===1 ? [prints['qipao-walk'],prints['qipao-fan']] :
      index===2 ? [prints['chongqing-pair']] : [prints['rain-a'],prints['rain-b']];
    const cast=actor(castPrints,printCard,[1.37,1.31,1.40,1.83][index]);
    const positions=[[[ -2.34,2.04],[.54,1.65]],[[2.00,2.37],[-.09,1.82]],[[-1.55,2.42],[.05,1.67]],[[-2.23,1.89],[.92,2.41]]];
    const [start,finish]=positions[index];
    const castFold=mount(scene,cast.node,{parent:props,x:start[0],z:start[1],yaw:index===3?-.04:.05,delay:.05,actorCard:true});
    castFold.group.name=['西湖散步的两人','浅绿碎花旗袍','洪崖洞合照的两人','嘉兴共撑一把伞的两人'][index];
    let photographer=null,photoFold=null;
    if(index===1) {
      photographer=actor([extras[1],extras[2]],printCard,1.29);
      photoFold=mount(scene,photographer.node,{parent:props,x:-1.75,z:2.47,yaw:.10,delay:.17,actorCard:true});
    }
    const shutter=spark();props.add(shutter);
    if(index===3) scene.life=rain(props,castFold.group);
    scene.focus.set(.16,1.06,1.80);
    scene.duration=[6.2,6.7,6.2,7.2][index];
    scene.actorEntrance=7.20;
    scene.openingDuration=8.12;
    scene.autoNext=true;
    scene.nextHold=.82;
    scene.replay='重播这站';
    let mapCaption;
    const caption=showing=>{
      if(mapCaption===showing) return;
      mapCaption=showing;
      scene.heading=showing ? '我们的旅行' : beat.title;
      scene.caption=showing ? map.label(index) : beat.line;
      onCaption(scene.heading,scene.caption);
    };

    scene.present=(mode,t)=>{
      if(mode==='opening') {
        const showing=t<mapEnd;
        setInk(disk,showing ? blank : floors[index]);
        map.show(index,t);
        props.visible=!showing;
        overviewView.mix=smooth(t,.04,.73)*(1-smooth(t,3.30,4.47));
        climate(smooth(t,3.53,4.68));
        caption(showing);
      } else {
        map.group.visible=false;
        shutter.visible=false;
      }
    };
    scene.performance={
      stopFlash(){shutter.visible=false;},
      update(t) {
        map.group.visible=false;props.visible=true;setInk(disk,floors[index]);climate(1);
        caption(false);
        const strollEnd=index===3 ? 6.48 : 3.64;
        const step=smooth(t,.36,strollEnd);
        const active=smooth(t,.36,.78)*(1-smooth(t,strollEnd-.45,strollEnd));
        const phase=t*15.1;
        const [x,z]=position(start,finish,step);
        const pairX=photoFold ? (photoFold.group.position.x+x)/2 : x*.72;
        scene.portraitPan=pairX-camera.aim[0];
        castFold.group.position.set(x,.027+active*.053*Math.abs(Math.sin(phase)),z);
        castFold.group.rotation.z=.065*Math.sin(phase*.57)*active;
        if(index===1) {
          turn(cast,0,1,smooth(t,3.38,4.03),-1);
          turn(photographer,0,1,smooth(t,4.10,4.72),1);
        } else if(index===3) {
          cast.show(active>.05 ? Math.floor(t/.36)%2 : 0,.12*Math.sin(phase*.51)*active);
        } else cast.show(0,.09*Math.sin(phase*.53)*active);
        const exposure=index===1 ? 5.00 : 4.45;
        shutter.visible=(index===1 || index===2) && t>=exposure && t<exposure+.19;
        shutter.position.set(index===1 ? photoFold.group.position.x+.42 : x+.42,index===1 ? 1.10 : 1.24,z+.22);
        shutter.scale.setScalar(Math.max(.01,1.18*(1-smooth(t,exposure+.04,exposure+.19))));
        boat.group.position.x=boatAt[0]+1.05*smooth(t,.30,scene.duration);
        boat.group.position.y=.025+.012*Math.sin(t*2.4);
        scene.focus.set(lerp(x,.05,.31),index===3 ? 1.30 : .96,z);
      }
    };
  }
}
