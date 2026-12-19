import * as THREE from './vendor/three/three.module.js';
import { canvas, cutout, loadArt } from './art.mjs';
import { hinge, imageCard, paperMaterial } from './papercraft/lib/paperkit-3d.js';
import { actor } from './performance.mjs';
import { campusFloor, campusPlant, campusPlaque } from './campus-art.mjs';
import { baoLibrary, lakeSails, siyuanArch, strip, teachingBlock, yanyunPavilion } from './campus-landmarks.mjs';
import { campusWeather } from './campus-weather.mjs';

const interval = 5;
const seasons = [
  {caption:'春日出发 · 花瓣落在环湖路上',light:['#ffddbb',2.23,'#f9dfc4',.84],pageColor:'#f9ebd8',skyColor:'#d2b8a1',skyLight:.59,leak:'#a76e61'},
  {caption:'夏天遇雨 · 雨点敲过池面',light:['#a9c9e4',1.62,'#f0d0b4',.64],pageColor:'#c2ccd7',skyColor:'#71879f',skyLight:.63,leak:'#65798b'},
  {caption:'秋日抬头 · 银杏落进晚风',light:['#ffd0a0',2.32,'#f7dcb8',.83],pageColor:'#e8d1b4',skyColor:'#b68d73',skyLight:.52,leak:'#a77355'},
  {caption:'冬夜归来 · 路灯照亮雪花',light:['#9aade3',1.22,'#e7beae',.62],pageColor:'#a1add4',skyColor:'#535f89',skyLight:.45,leak:'#645c86'}
];
export const campusBeat = {
  ...seasons[0], title:'同一条路，骑过四季', line:seasons[0].caption,
  print:'campus', ao:'#644d51', close:[1.8,18.8,22.7], aim:[.15,1.10,2.47],
  blur:7.5, focusBand:.32, depthWeight:.57
};

const smooth=(t,a,b)=>THREE.MathUtils.smoothstep(t,a,b);
const lerp=THREE.MathUtils.lerp;
const clamp=THREE.MathUtils.clamp;
const flat = 1.54;

function siyuanGate(paper) {
  const node=new THREE.Group();
  node.name='思源门';
  const stone=paperMaterial({color:'#b9a48b'});
  const top=paperMaterial({color:'#d4c5aa'});
  strip(node,0,.33,0,7.66,.13,1.26,top);
  for(const x of [-3.55,-1.38,1.38,3.55]) strip(node,x,.16,0,.29,.32,1.19,stone);
  const print=siyuanArch();
  const arch=imageCard(print,{height:3.05,paper,thickness:.077,back:'mirror',rim:.027,tooth:.17,maxPx:720});
  arch.position.set(0,.32,.08);
  node.add(arch);
  for(const z of [-.61,.61]){
    strip(node,0,.60,z,7.55,.050,.051,stone);
    for(let i=-7;i<=7;i++) strip(node,i*.517,.47,z,.058,.27,.068,top);
  }
  return node;
}

function lakeFence(start,end) {
  const node=new THREE.Group();
  const stone=paperMaterial({color:'#c6b69d'});
  const lip=paperMaterial({color:'#e8d7b9'});
  const count=7;
  for(let i=0;i<=count;i++){
    const a=lerp(start,end,i/count);
    const x=5.04*Math.cos(a), z=3.43*Math.sin(a);
    strip(node,x,.28,z,.112,.56,.115,stone);
    strip(node,x,.56,z,.16,.06,.16,lip);
    if(i===count) continue;
    const next=lerp(start,end,(i+1)/count);
    const dx=5.04*Math.cos(next)-x, dz=3.43*Math.sin(next)-z;
    const width=Math.hypot(dx,dz);
    for(const y of [.24,.42]){
      const rail=strip(node,x+dx/2,y,z+dz/2,width,.065,.064,y>.30?lip:stone);
      rail.rotation.y=-Math.atan2(dz,dx);
    }
  }
  return node;
}

function snowBanks(printCard) {
  const art=canvas(447,129,(ctx)=>{
    for(const [i,[x,y,rx,ry]] of [[74,86,67,34],[150,81,83,43],[258,82,99,43],[354,87,79,35]].entries()){
      ctx.fillStyle=['#afbdc8','#d5dfe1','#e2e8e5','#c9d6dc'][i];
      ctx.beginPath();
      ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);
      ctx.fill();
      ctx.fillStyle='#edeae0';
      ctx.beginPath();
      ctx.ellipse(x-7,y-16,rx*.62,ry*.42,-.09,0,Math.PI*2);
      ctx.fill();
    }
  });
  return printCard(art,.44,.055);
}

function lanternPost() {
  const obj=new THREE.Group();
  const frame=paperMaterial({color:'#625452'});
  const lamp=paperMaterial({color:'#f7d99a',emissive:'#f6bb67',emissiveIntensity:.94});
  strip(obj,0,.105,0,.26,.21,.25,frame);
  strip(obj,0,1.17,0,.073,2.23,.073,frame);
  strip(obj,0,2.21,0,.31,.047,.27,frame);
  strip(obj,0,2.35,0,.22,.25,.20,lamp);
  strip(obj,0,2.53,0,.36,.08,.31,frame);
  return obj;
}

function bench() {
  const obj=new THREE.Group();
  const wood=paperMaterial({color:'#b38362'});
  const metal=paperMaterial({color:'#67655b'});
  for(const x of [-.54,.54]) strip(obj,x,.25,0,.068,.50,.40,metal);
  for(const z of [-.14,0,.14]) strip(obj,0,.52,z,1.34,.055,.11,wood);
  for(const y of [.69,.81]) strip(obj,0,y,-.23,1.34,.071,.042,wood);
  return obj;
}

function seasonalCards(rotor,paper,printCard) {
  const groves=seasons.map((_,season)=>{
    const group=new THREE.Group();
    group.name='季节植被';
    rotor.add(group);
    const folds=[];
    const add=(child,x,z,yaw,delay)=>{
      const fold=hinge(child,{at:new THREE.Vector3(x,.035,z),yaw,flat,open:0});
      folds.push({fold,delay});
      group.add(fold.group);
    };
    const trees=[32,466].map(seed=>imageCard(campusPlant(season,seed),{
      height:2.6,paper,thickness:.06,cross:true,angle:67,back:'mirror',rim:.026,tooth:.24,maxPx:480
    }));
    const shrubs=[613,93].map(seed=>imageCard(campusPlant(season,seed,true),{
      height:.55,paper,thickness:.038,back:'mirror',rim:.029,tooth:.19,maxPx:368
    }));
    const places=[
      [-4.45,4.97,2.14],[2.52,5.43,2.82],[5.47,3.21,2.74],
      [6.12,-.18,3.27],[5.76,-2.83,2.72],[-3.47,-5.50,2.11],
      [-6.35,1.15,1.92],[-5.73,-3.27,2.27],[.18,-6.34,2.12],[3.48,-5.33,2.17]
    ];
    for(const [i,[x,z,h]] of places.entries()){
      const tree=trees[i%2].clone();
      tree.scale.setScalar(h/2.6);
      tree.name='校园树';
      // Fold toward the rim, away from the landmarks on the inner side of the trees.
      add(tree,x,z,Math.atan2(x,z),.028*i);
    }
    for(const [i,[x,z,h]] of [
      [-6.32,4.24,.60],[-3.70,5.95,.60],[-.90,6.13,.56],[.82,6.40,.61],
      [4.11,4.71,.62],[6.57,1.88,.65],[6.87,-1.64,.61],[5.03,-5.22,.57],
      [-2.45,-6.47,.58],[-6.83,-.62,.47],[-6.08,-3.52,.48],[-4.55,-5.44,.52],
      [1.72,-6.76,.45],[3.61,-5.96,.52],[6.48,-3.13,.42],[-6.42,2.98,.45]
    ].entries()){
      const shrub=shrubs[i%2].clone();
      shrub.scale.setScalar(h/.55);
      add(shrub,x,z,Math.atan2(x,z),.024*i+.11);
    }
    if(season!==0){
      for(const [i,[x,z]] of [[-5.69,4.42],[4.24,3.88],[6.50,-1.91],[-2.68,-5.30]].entries()){
        add(lanternPost(),x,z,i*.33,.19+.052*i);
      }
    }
    if(season===3){
      const pile=snowBanks(printCard);
      for(const [i,[x,z,yaw]] of [[-6.13,2.78,.35],[5.55,3.09,-.65],[-2.30,5.72,.24],[2.80,-5.68,2.73]].entries()){
        add(pile.clone(true),x,z,yaw,.20+.07*i);
      }
    }
    return {group,folds};
  });
  return (time,opening=1,closing=1) => {
    for(const [i,{group,folds}] of groves.entries()){
      const timeIn=time-i*interval;
      const entrance=i===0 ? opening : timeIn;
      const departing=i===groves.length-1 ? 0 : smooth(timeIn,interval-.55,interval);
      group.visible=timeIn>=0 && departing<1;
      if(!group.visible) continue;
      for(const {fold,delay} of folds){
        const age=entrance-delay;
        const p=smooth(age,0,.69)+.12*smooth(age,.15,.49)*(1-smooth(age,.49,.91));
        const visible=age>0 && departing<.996;
        fold.group.visible=visible;
        if(visible){
          const amount=p*(1-departing)*closing;
          fold.pivot.rotation.x=flat*(1-amount);
          fold.pivot.children[0].userData.follow?.(Math.min(1,amount));
        }
      }
    }
  };
}

function bikeCell(sheet,index) {
  const image=cutout(sheet,[index%2*.5,Math.floor(index/2)*.5,.5,.5],'magenta');
  const pixels=image.getContext('2d').getImageData(0,0,image.width,image.height).data;
  let left=image.width, right=0;
  for(let y=Math.floor(image.height*.70);y<image.height;y++){
    for(let x=0;x<image.width;x++){
      if(pixels[(y*image.width+x)*4+3]<90) continue;
      left=Math.min(left,x);
      right=Math.max(right,x);
    }
  }
  return canvas(660,515,(ctx,w,h)=>{
    const scale=Math.min(505/Math.max(1,right-left), (h-20)/image.height);
    ctx.drawImage(image,w/2-(left+right)*scale/2,h-2-image.height*scale,image.width*scale,image.height*scale);
  });
}

function blendedPrint(ink,print,radius) {
  const textures=seasons.map((_,i)=>{
    if(i===0) return print;
    const map=new THREE.CanvasTexture(campusFloor(i,radius));
    map.colorSpace=THREE.SRGBColorSpace;
    map.anisotropy=print.anisotropy;
    return map;
  });
  const second={value:textures[1]}, weight={value:0};
  const compile=ink.onBeforeCompile;
  ink.onBeforeCompile=(shader)=>{
    compile(shader);
    shader.uniforms.uCampusNext=second;
    shader.uniforms.uCampusMix=weight;
    shader.fragmentShader='uniform sampler2D uCampusNext; uniform float uCampusMix;\n'+shader.fragmentShader.replace(
      '#include <map_fragment>',
      'diffuseColor *= mix(texture2D(map,vMapUv),texture2D(uCampusNext,vMapUv),uCampusMix);'
    );
  };
  ink.customProgramCacheKey=()=> 'papercraft-campus-ground';
  return (index,next,value) => {
    ink.map=textures[index];
    second.value=textures[next];
    weight.value=value;
  };
}

export async function buildCampus(scene,{paper,printCard,mount,disk,print,radius,onSeason}) {
  const rotor=new THREE.Group();
  scene.group.add(rotor);
  const grounds=blendedPrint(disk.ink,print,radius);
  const sheet=await loadArt('campus/riders.png');
  const riderHeight=2.76;
  const rider=actor(seasons.map((_,i)=>bikeCell(sheet,i)),printCard,riderHeight);
  const riderX=.02,riderZ=8.87;
  const yaw=Math.atan2(campusBeat.close[0]-riderX,campusBeat.close[2]-riderZ);
  // The whole paper card tilts toward the elevated camera while the riders stay printed in profile.
  rider.node.rotation.x=-.37;
  mount(scene,rider.node,{x:riderX,z:riderZ,yaw,delay:.24,actorCard:true});
  const foldIn=(node,x,z,yaw,delay)=>mount(scene,node,{x,z,yaw,delay,parent:rotor});
  foldIn(baoLibrary(paper),1.12,-4.17,-.11,.11);
  foldIn(teachingBlock(paper,{name:'下院',w:3.48,d:1.42,h:2.79}),-4.46,-2.20,1.04,.15);
  foldIn(teachingBlock(paper,{name:'中院',w:3.07,d:1.33,h:2.43}),-4.47,2.33,1.30,.22);
  foldIn(siyuanGate(paper),.10,.78,.06,.13);
  foldIn(yanyunPavilion(paper,printCard),-2.33,-1.22,.15,.27);
  foldIn(lakeSails(paper),2.23,-.96,-.12,.31);
  foldIn(lakeFence(.24,1.63),0,0,0,.23);
  foldIn(lakeFence(1.95,2.85),0,0,0,.26);
  foldIn(lakeFence(3.22,4.52),0,0,0,.29);
  foldIn(printCard(campusPlaque(),1.41,.074),-2.73,4.13,.16,.29);
  for(const [x,z,yaw] of [[-.69,4.66,.34],[3.43,3.62,-.50],[4.15,-5.20,-2.74],[-1.78,-6.03,3.06],[-5.92,-1.34,-1.72]]){
    foldIn(bench(),x,z,yaw,.33);
  }
  const dress=seasonalCards(rotor,paper,printCard);
  const weather=campusWeather(scene.group);
  const rideLight=new THREE.PointLight('#ffc387',0,9.2,2);
  rideLight.position.set(-2.36,3.07,10.08);
  scene.group.add(rideLight);
  const bridgeLight=new THREE.PointLight('#ffd49b',0,10.5,2);
  bridgeLight.position.set(2.45,2.42,3.8);
  scene.group.add(bridgeLight);
  const climate={
    light:[new THREE.Color(),0,new THREE.Color(),0],
    pageColor:new THREE.Color(),skyColor:new THREE.Color(),leak:new THREE.Color(),skyLight:0
  };
  const target=new THREE.Color();
  const mixColor=(out,a,b,mix)=>out.set(a).lerp(target.set(b),mix);
  const strengths=[0,0,0,0];
  scene.climate=climate;
  scene.focus.set(riderX,riderHeight*.54,riderZ-riderHeight*.18);
  scene.duration=interval*seasons.length;
  scene.stillFrames=seasons.map((_,i)=>i*interval+2.2);
  let active=-1, lastTime=0;
  scene.present=(mode,t)=>{
    const transition=mode==='closing';
    const amount=transition ? 1-smooth(t,.27,.98) : smooth(t,.20,1.95);
    if(transition){
      dress(lastTime,1,amount);
    } else {
      dress(0,amount+.11);
    }
    weather(0,[0,0,0,0]);
  };
  scene.performance={
    update(time){
      lastTime=time;
      const index=Math.min(3,Math.floor(time/interval));
      const from=Math.min(3,Math.floor((time+.55)/interval));
      const base=Math.floor((time-.55)/interval);
      const previous=clamp(base,0,3);
      const mix=previous===from ? 0 : smooth(time,from*interval-.55,from*interval+.55);
      const a=seasons[previous], b=seasons[from];
      const [key,level,fill,fillLevel]=climate.light;
      mixColor(key,a.light[0],b.light[0],mix);
      mixColor(fill,a.light[2],b.light[2],mix);
      climate.light[1]=lerp(a.light[1],b.light[1],mix);
      climate.light[3]=lerp(a.light[3],b.light[3],mix);
      climate.skyLight=lerp(a.skyLight,b.skyLight,mix);
      mixColor(climate.pageColor,a.pageColor,b.pageColor,mix);
      mixColor(climate.skyColor,a.skyColor,b.skyColor,mix);
      mixColor(climate.leak,a.leak,b.leak,mix);
      grounds(previous,from,mix);
      const rotation=time*Math.PI/interval;
      rotor.rotation.y=rotation;
      disk.group.rotation.y=rotation;
      dress(time);
      rider.show(index);
      rider.node.position.y=.034+Math.sin(time*9.7)*.032+.018*Math.sin(time*17.7);
      rider.node.rotation.z=Math.sin(time*8.1)*.019;
      strengths.fill(0);
      strengths[previous]=1-mix;
      strengths[from]+=mix;
      weather(time,strengths);
      rideLight.intensity=3+strengths[1]*4+strengths[3]*14;
      bridgeLight.intensity=4+strengths[2]*6+strengths[3]*14;
      if(index!==active){
        active=index;
        scene.caption=seasons[index].caption;
        onSeason(scene.caption);
      }
    }
  };
}
