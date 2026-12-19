import * as THREE from './vendor/three/three.module.js';
import { canvas, grassCenter, randomFrom } from './art.mjs';

const tau = Math.PI * 2;
const colors = {
  park: ['#8c88aa','#f6b298','#ffdb9d','#aa7a72','#676c56'],
  moon: ['#162446','#3b497e','#9987a3','#535775','#283e4a'],
  grass: ['#5f698f','#bd99aa','#ffceb1','#906e86','#515770'],
  dinner: ['#0e1636','#1b2950','#394165','#212944','#181d33'],
  bund: ['#131b46','#34366d','#965e8f','#393c6c','#202c4a'],
  yuyuan: ['#1e2443','#484362','#95615d','#504054','#282d40'],
  home: ['#494268','#b07c88','#ffcb96','#855b65','#594659'],
  'travel-hangzhou': ['#b2cadb','#e6e4d2','#ffdca6','#9eaba2','#658985'],
  'travel-suzhou': ['#b8d1d5','#dde5d5','#f4ddbd','#919d8a','#617e6a'],
  'travel-jiaxing': ['#8b9eb5','#bbccd0','#d8dfc9','#92a5a8','#6d8680'],
  'travel-chongqing': ['#302746','#665074','#d99874','#553d54','#373755'],
  zhangjiajie: ['#8eaec7','#e6deda','#f6d7a9','#8f9ca3','#637781']
};

function oval(ctx, x, y, rx, ry, ink, angle = 0) {
  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, angle, 0, tau);
  ctx.fill();
}

// Wrap the back of the miniature in a painted paper cyclorama during the push-in.
export function horizon(kind, radius) {
  const [zenith,sky,glow,hills,near] = colors[kind];
  const city = ['dinner','bund','travel-chongqing'].includes(kind);
  const night = city || kind === 'moon' || kind === 'yuyuan';
  const rng = randomFrom(743 + kind.length);
  const print = canvas(2048,512,(ctx,w,h) => {
    const air = ctx.createLinearGradient(0,0,0,h);
    air.addColorStop(0,zenith);
    air.addColorStop(.59,sky);
    air.addColorStop(.92,glow);
    ctx.fillStyle=air;
    ctx.fillRect(0,0,w,h);
    if (kind === 'park') {
      const sun = ctx.createRadialGradient(1200,272,23,1200,272,153);
      sun.addColorStop(0,'#ffe5a9bc');
      sun.addColorStop(1,'#ffdb9900');
      ctx.fillStyle=sun;
      ctx.fillRect(1030,110,350,320);
      oval(ctx,1200,272,28,27,'#ffedbb');
    }
    for (let i=0;i<155;i++) {
      const x=rng()*w,y=rng()*380;
      if (night) oval(ctx,x,y,1,1.2,'#ffe4aea1');
      else oval(ctx,x,y,15+rng()*99,2+rng()*9,'#fff7e22b',-.025);
    }
    for (let layer=0;layer<3;layer++) {
      ctx.fillStyle=layer===2?near:hills;
      ctx.globalAlpha=.43+layer*.26;
      ctx.beginPath();
      ctx.moveTo(0,h);
      for (let x=0;x<=w+10;x+=9) {
        const ridge=Math.sin(x*.017+layer)*23+Math.sin(x*.043+layer*4)*12;
        const peaks=kind==='zhangjiajie' ? Math.sin(.108*x+layer)*49-68 : 0;
        ctx.lineTo(x,327+layer*59+ridge+peaks+rng()*8);
      }
      ctx.lineTo(w,h);
      ctx.fill();
    }
    ctx.globalAlpha=1;
    if (city || kind==='grass' || kind==='home') {
      for (let x=0;x<w;) {
        const width=22+rng()*46,top=city ? 211+rng()*213 : 368+rng()*80;
        ctx.fillStyle=rng()>.5 ? hills : near;
        ctx.fillRect(x,top,width,h-top);
        ctx.fillRect(x+6,top-6,width*.4,7);
        for(let y=top+7;y<h;y+=11) for(let col=x+4;col<x+width-4;col+=9) {
          ctx.fillStyle=rng()>.61 ? (rng()>.4?'#fdd18baf':'#a9c9ee99') : '#0a1c3738';
          ctx.fillRect(col,y,4,6);
        }
        x+=width-2;
      }
    } else {
      for(let i=0;i<230;i++) {
        const x=rng()*w, y=h-20-rng()*48;
        oval(ctx,x,y,12+rng()*34,27+rng()*52,near);
      }
    }
    for(let i=0;i<29000;i++) {
      ctx.fillStyle=i%2?'#ffefd919':'#42253712';
      ctx.fillRect(rng()*w,rng()*h,1+rng()*2,1);
    }
  });
  const map=new THREE.CanvasTexture(print);
  map.colorSpace=THREE.SRGBColorSpace;
  const r=radius-.26;
  const arc=new THREE.CylinderGeometry(r,r,13,44,1,true,1.08,tau-2.16);
  arc.translate(0,6.46,0);
  const wall=new THREE.Mesh(arc,new THREE.MeshBasicMaterial({map,side:THREE.BackSide}));
  wall.name='弧形远景纸幕';
  wall.visible=false;
  return wall;
}

function kiosk(color) {
  return canvas(360,340,ctx=>{
    ctx.fillStyle='#714636';
    ctx.fillRect(34,102,292,238);
    ctx.fillStyle='#fff0be';
    ctx.fillRect(42,112,276,221);
    ctx.fillStyle='#663e38';
    ctx.fillRect(55,131,250,85);
    for(let i=0;i<6;i++){
      ctx.fillStyle=i%2?'#df945e':color;
      ctx.fillRect(53+i*43,248,39,73);
      oval(ctx,72+i*43,283,11,13,'#ffe5a1');
      ctx.fillStyle='#f4d893';
      ctx.fillRect(64+i*43,182,19,29);
      oval(ctx,74+i*43,181,13,11,['#dd615a','#ffd8b9','#f6b850'][i%3]);
    }
    ctx.fillStyle='#9c5440';
    ctx.fillRect(20,216,320,15);
    ctx.fillStyle='#ffe4a8';
    ctx.fillRect(19,213,322,6);
    for(let i=0;i<9;i++) {
      const x=i*40;
      ctx.fillStyle=i%2?'#fff1c7':color;
      ctx.beginPath();ctx.moveTo(45+30*i,36);ctx.lineTo(75+30*i,36);
      ctx.lineTo(x+40,111);ctx.arc(x+20,111,20,0,Math.PI);ctx.fill();
    }
    ctx.fillStyle='#855540';ctx.fillRect(43,28,274,9);
    for(let i=0;i<9;i++) oval(ctx,52+i*32,25,6,6,'#ffde8c');
  });
}

function festoon(lanterns) {
  return canvas(720,296,(ctx,w,h)=>{
    ctx.fillStyle='#78523b';
    for (const x of [8,w-17]) {
      ctx.fillRect(x,12,9,h-12);
      oval(ctx,x+4,12,8,9,'#d9ac62');
    }
    ctx.lineWidth=4;ctx.strokeStyle='#634737';
    ctx.beginPath();ctx.moveTo(12,22);ctx.quadraticCurveTo(w*.5,141,w-12,22);ctx.stroke();
    for (let i=1;i<12;i++) {
      const t=i/12,x=12+(w-24)*t,y=22+238*t*(1-t);
      if(lanterns) {
        ctx.fillStyle='#ffc972';ctx.fillRect(x-2,y,4,65);
        oval(ctx,x,y+30,18,22,i%2?'#f48247':'#ffd393');
        oval(ctx,x,y+30,10,20,i%2?'#ffc05e':'#ffe8aa');
        ctx.fillStyle='#a55634';ctx.fillRect(x-9,y+6,18,5);ctx.fillRect(x-9,y+50,18,4);
      } else {
        ctx.fillStyle=['#d7574d','#ffdf92','#6eafa2','#f0976c'][i%4];
        ctx.beginPath();ctx.moveTo(x-21,y);ctx.lineTo(x+20,y);ctx.lineTo(x+3,y+47);ctx.fill();
      }
    }
  });
}

function picnic() {
  return canvas(370,210,ctx=>{
    ctx.fillStyle='#944f35';ctx.fillRect(36,123,184,85);
    ctx.lineWidth=10;ctx.strokeStyle='#925b3e';
    ctx.beginPath();ctx.arc(128,126,67,Math.PI,tau);ctx.stroke();
    for (let i=0;i<6;i++) {
      ctx.fillStyle='#e1a25f';ctx.fillRect(40,135+i*12,176,6);
      oval(ctx,58+i*27,121,17,16,i%2?'#da6a48':'#ffc66c');
    }
    for(const sign of [-1,1]){
      oval(ctx,295+sign*17,62,14,50,'#fff1ce',sign*.18);
      oval(ctx,295+sign*17,58,6,33,'#efb49f',sign*.18);
    }
    oval(ctx,295,164,43,44,'#eee0c7');
    oval(ctx,295,113,57,48,'#fff5df');
    for(const sign of [-1,1]){
      oval(ctx,295+sign*19,111,4,6,'#4a3133');
      oval(ctx,295+sign*33,125,10,6,'#f0b1a0');
    }
    oval(ctx,295,120,4,3,'#ae7262');
    oval(ctx,295,161,14,11,'#d79850');
  });
}

function daisies(seed) {
  const rng=randomFrom(seed);
  return canvas(250,150,ctx=>{
    for(let i=0;i<68;i++){
      const x=28+rng()*194;
      const y=126-rng()*55*(1-Math.abs(x-125)/120);
      oval(ctx,x,y,10,19,['#48624b','#719452','#879954','#506d46'][i%4],(rng()-.5)*2);
    }
    for(let i=0;i<17;i++){
      const x=23+rng()*202,y=22+rng()*62+Math.abs(x-125)*.38;
      ctx.strokeStyle='#677d43';ctx.lineWidth=3;
      ctx.beginPath();ctx.moveTo(x+5,126);ctx.lineTo(x,y);ctx.stroke();
      const ink=['#fff0c9','#ed8c68','#ffd071','#fff7db'][i%4];
      for(let j=0;j<5;j++){
        const a=j*tau/5;
        oval(ctx,x+6*Math.cos(a),y+6*Math.sin(a),6,4,ink,a);
      }
      oval(ctx,x,y,4,4,'#cb7638');
    }
  });
}

export function openingDetails({park,night,garden,stand,tree,nightTree,duskTree,pink,shrubs,printCard,mount}) {
  const rng=randomFrom(972);
  const warmLights=festoon(true);
  const flags=festoon(false);
  stand(park,kiosk('#c7544b'),{x:-4.9,z:-1.63,height:2.19,yaw:.34,delay:.3});
  stand(park,kiosk('#45938e'),{x:5.97,z:-.36,height:1.94,yaw:-.35,delay:.35});
  stand(park,flags,{x:-1.12,z:-3.28,height:2.58,yaw:.04,delay:.36});
  stand(night,picnic(),{x:3.32,z:3.55,height:1.06,yaw:-.2,delay:.31});
  for(const side of [-1,1]) {
    stand(night,warmLights,{x:side*5.7,z:-1.84,height:2.32,yaw:-side*.44,delay:.27});
    stand(garden,warmLights,{x:side*6,z:-4.25,height:1.91,yaw:-side*.39,delay:.29});
  }
  const wildflowers=[daisies(85),daisies(176)];
  // Reuse one cut silhouette per print even when the border plants vary in size.
  function sprig(scene,image,{height,...placement}) {
    const plant=printCard(image,1,.037);
    plant.scale.setScalar(height);
    mount(scene,plant,placement);
  }
  for (const [scene,foliage] of [[park,tree],[night,nightTree],[garden,duskTree]]) {
    for(let i=0;i<16;i++) {
      const angle=(i-7.5)*.268;
      const r=11.7+rng()*1.32;
      const x=Math.sin(angle)*r,z=-Math.cos(angle)*r;
      const height=(2.25+rng()*2.15)*(scene===park && z<-7 ? .59 : 1);
      sprig(scene,foliage,{x,z,height,yaw:-angle*.45,delay:.03+rng()*.22});
      sprig(scene,shrubs,{x:x*.88,z:z*.88,height:.59+rng()*.47,yaw:-angle*.52,delay:.17+rng()*.18});
    }
    for(const side of [-1,1]) {
      for(let i=0;i<14;i++) {
        const z=-4+i*.95+rng()*.62;
        const x=scene===garden ? grassCenter(z)+side*(1.9+rng()*.64) :
          side*(4.7+.67*Math.cos(z*.68)+rng()*1.1);
        if (scene===night && z>2.1 && z<5.85) continue;
        sprig(scene,wildflowers[i%2],{x,z,height:.34+rng()*.41,yaw:side*rng()*.75,delay:.22+rng()*.26});
        if(scene===garden && i%2===0) sprig(scene,pink,{x:x+side*5,z,height:1.7+rng()*.46,delay:.25});
      }
    }
  }
}
