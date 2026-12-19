import { canvas, randomFrom } from './art.mjs';

const tau=Math.PI*2;
const choose=(items,rng)=>items[Math.floor(rng()*items.length)];
const grounds={
  'travel-hangzhou':{base:'#8c9c70',water:['#7babb0','#9abfbb'],edge:'#a6aa82',sand:'#c4b296',
    path:'M -16 1.0 C -9.2 2.3 -3.4 -.92 3.6 -.86 C 9.13 -.72 14.1 1.78 18 3.1 L 18 -17 L -17 -17 Z',
    promenade:'M -17 1.3 C -10.4 2.65 -4.4 .17 2.2 -.03 C 8.8 -.27 13.8 1.44 17 3.47 L 17 9.3 C 9.83 6.73 5.77 5.40 -.55 5.5 C -8.2 5.71 -13.4 7.2 -17 6.58 Z'},
  'travel-suzhou':{base:'#a19c82',water:['#7faea2','#578e83'],edge:'#a7a297',sand:'#bfb7a6',
    path:'M -17 -6.5 C -11.5 -5.1 -9.4 -4.50 -5.12 -3.45 C .3 -2.12 5.1 -2.54 8.9 -2.68 L 16 -.64 L 17 2.05 C 10.9 .85 6.7 -.67 2.38 -.15 C -4 .5 -8.8 -1.04 -12.2 -1.93 L -17 -3.02 Z',
    promenade:'M -17 -3 C -13.7 -2.42 -7.81 .00 -2.45 .43 C 4.4 1.06 7.8 -.31 15.4 2.09 L 17 17 L -17 17 Z'},
  'travel-chongqing':{base:'#7e6c74',water:['#29455d','#3f6477'],edge:'#475665',sand:'#88787e',
    path:'M -16 -9.40 C -9.83 -7.91 -6.13 -7.28 -1.20 -7.32 C 7.18 -7.4 10.27 -8.08 17 -7.77 L 17 -.24 C 10.7 .1 8.2 -.25 3.92 -.76 C -3.96 -1.67 -8.96 -.76 -16 1.07 Z',
    promenade:'M -17 1.04 C -6.2 -1.26 -2.3 -1.38 2.4 -.36 C 8.2 .79 11.9 .71 17 .14 L 17 17 L -17 17 Z'},
  'travel-jiaxing':{base:'#7b907e',water:['#759da8','#9db8bb'],edge:'#9ca79b',sand:'#b2aea0',
    path:'M -17 -17 L 17 -17 L 17 1.58 C 10.6 .74 6.9 -.50 .7 .20 C -5.43 .98 -10.41 .08 -17 -1.55 Z',
    promenade:'M -17 -1.45 C -11.23 -.01 -5.36 1.44 .83 .59 C 7.6 -.34 12.73 1.48 17 1.68 L 17 9.37 C 10.61 7.90 7.4 6.39 .20 7.05 C -6.37 7.67 -12.93 6.23 -17 4.83 Z'}
};

export function travelFloor(kind,radius) {
  const plan=grounds[kind];
  return canvas(1536,1536,(ctx,size)=>{
    const rng=randomFrom(1274+kind.length*31);
    const unit=size/(2*radius);
    ctx.translate(size/2,size/2);ctx.scale(unit,unit);
    ctx.fillStyle=plan.base;ctx.fillRect(-radius,-radius,2*radius,2*radius);
    for(let i=0;i<3400;i++) {
      ctx.fillStyle=choose(['#eadfbc','#9fa77d','#5d7463','#536858'],rng);
      ctx.globalAlpha=.06+rng()*.18;
      ctx.beginPath();ctx.ellipse((rng()-.5)*size/unit,(rng()-.5)*size/unit,.04+rng()*.25,.036+rng()*.11,rng()*Math.PI,0,tau);ctx.fill();
    }
    ctx.globalAlpha=1;
    const water=new Path2D(plan.path);
    ctx.lineWidth=.45;ctx.strokeStyle=plan.edge;ctx.stroke(water);
    const blue=ctx.createLinearGradient(0,-radius,0,radius*.25);
    blue.addColorStop(0,plan.water[0]);blue.addColorStop(1,plan.water[1]);
    ctx.fillStyle=blue;ctx.fill(water);
    ctx.save();ctx.clip(water);
    for(let i=0;i<750;i++) {
      const x=(rng()-.5)*2*radius,z=(rng()-.66)*2*radius;
      ctx.fillStyle=choose(['#e0e5cf','#b9d5ce','#416f79','#678e8e'],rng);
      ctx.globalAlpha=.10+rng()*.22;
      ctx.fillRect(x,z,.07+rng()*.91,.012+rng()*.027);
    }
    if(kind==='travel-chongqing') {
      for(let i=0;i<690;i++) {
        const x=(rng()-.5)*24,z=-8+rng()*7.2;
        const alignment=Math.max(0,Math.sin(x*1.73+.6));
        ctx.fillStyle=choose(['#ffe3a6','#f6af65','#e48679','#a9c0da'],rng);
        ctx.globalAlpha=(.07+rng()*.46)*alignment;
        ctx.fillRect(x,z,.05+rng()*.52,.018+rng()*.033);
      }
    }
    ctx.globalAlpha=1;
    if(kind==='travel-jiaxing') {
      ctx.lineWidth=.026;
      for(let i=0;i<158;i++){
        const x=(rng()-.5)*24,z=-rng()*9,r=.08+rng()*.24;
        ctx.strokeStyle=i%2?'#deeed290':'#598a875c';
        ctx.beginPath();ctx.ellipse(x,z,r,r*.67,0,0,tau);ctx.stroke();
        if(i%3===0){ctx.beginPath();ctx.ellipse(x,z,r*.52,r*.35,0,0,tau);ctx.stroke();}
      }
    } else if(kind==='travel-hangzhou'||kind==='travel-suzhou') {
      for(let i=0;i<27;i++){
        const cx=(rng()-.5)*23,cz=-rng()*4;
        if(Math.abs(cx)<1.9) continue;
        for(let j=0;j<8;j++){
          const x=cx+(rng()-.5)*1.44,z=cz+(rng()-.5)*.82,r=.064+rng()*.15;
          ctx.fillStyle=choose(['#7a9e72','#598368','#90ac75','#759560'],rng);
          ctx.beginPath();ctx.moveTo(x,z);ctx.ellipse(x,z,r,r*.8,rng()*tau,.35,tau);ctx.fill();
          ctx.fillStyle=j===1?'#f7c1bb':'#c6d390';ctx.beginPath();ctx.arc(x,z,j===1?.067:.021,0,tau);ctx.fill();
        }
      }
    } else {
      for(const cx of [-4.6,-1.8,-.86,.5,3.3,5.8]) for(let i=0;i<60;i++) {
        const z=-4.4+rng()*4.8;
        ctx.fillStyle=choose(['#fca359aa','#feb87283','#ffc3875c','#fc826698'],rng);
        ctx.fillRect(cx+(rng()-.5)*(.35+.18*(z+4.4)),z,.06+rng()*.32,.025+rng()*.038);
      }
    }
    ctx.restore();
    if(kind!=='travel-suzhou') {
      const islands=kind==='travel-jiaxing' ? [[1,-5.0,5.6,2.38],[-6.9,-6.8,1.85,.72]] :
        kind==='travel-hangzhou' ? [[4.1,-4.95,5.4,2.25],[-6.7,-7.15,2.18,.85]] : [[-1.2,-4.33,4.1,2.25]];
      for(const [x,z,w,h] of islands) {
        ctx.fillStyle=plan.edge;ctx.beginPath();ctx.ellipse(x,z,w,h,-.11,0,tau);ctx.fill();
        ctx.fillStyle=plan.base;ctx.beginPath();ctx.ellipse(x,z,w-.20,h-.18,-.11,0,tau);ctx.fill();
      }
    }
    const path=new Path2D(plan.promenade);
    ctx.lineWidth=.38;ctx.strokeStyle=plan.edge;ctx.stroke(path);ctx.fillStyle=plan.sand;ctx.fill(path);
    ctx.save();ctx.clip(path);
    const stones=kind==='travel-chongqing' ? ['#958382','#a18b80','#8d7b83','#8f777c','#a79386'] :
      kind==='travel-jiaxing' ? ['#aaa99c','#bab8a9','#b4b2a6','#b0b1aa','#9fa39c'] :
      ['#d3c3a6','#c1b6a3','#dbcdaf','#c8bcab','#b9ae9b','#d0c2b0'];
    for(let j=-13;j<37;j++) for(let i=-21;i<22;i++) {
      const x=i*.79+(j%2)*.395,z=j*.46;
      ctx.fillStyle=choose(stones,rng);ctx.fillRect(x+.017,z+.018,.755,.423);
      ctx.fillStyle='#f1e4c1';ctx.globalAlpha=.15;ctx.fillRect(x+.025,z+.028,.70,.023);ctx.globalAlpha=1;
    }
    for(let i=0;i<1150;i++) {
      const x=(rng()-.5)*radius*2,z=(rng()-.18)*radius;
      ctx.fillStyle=choose(kind==='travel-suzhou'?['#a05d64','#c9948d','#6f8157']:['#9c9078','#ece2cd','#8b9382'],rng);
      ctx.globalAlpha=.13+rng()*.39;
      ctx.fillRect(x,z,.014+rng()*.028,.010+rng()*.025);
    }
    ctx.globalAlpha=1;
    for(let i=0;i<48;i++){
      const cx=(rng()-.5)*24,cz=.4+rng()*5.5;
      if (Math.abs(cx)<1.95 && cz>1.2 && cz<4.9) continue;
      for(let j=0;j<8;j++) {
        const x=cx+(rng()-.5)*1.8,z=cz+(rng()-.5)*1.25;
        ctx.fillStyle=choose(kind==='travel-suzhou'?['#b85366bd','#df928d','#fce1b7','#a3606ba8']:
          ['#b2845f85','#ebcd87a6','#8c925990','#ad956390'],rng);
        ctx.beginPath();ctx.ellipse(x,z,.05+rng()*.075,.039,rng()*tau,0,tau);ctx.fill();
      }
    }
    ctx.restore();
    for(let i=0;i<12000;i++) {
      ctx.globalAlpha=.045+rng()*.12;ctx.fillStyle=i%2 ? '#f8eed3' : '#655544';
      ctx.fillRect((rng()-.5)*radius*2,(rng()-.5)*radius*2,.009+rng()*.027,.009+rng()*.031);
    }
    ctx.globalAlpha=1;
    ctx.lineWidth=.12;ctx.strokeStyle=kind==='travel-chongqing' ? '#baa18e' : '#e7d5af';
    ctx.beginPath();ctx.arc(0,0,radius-.16,0,tau);ctx.stroke();
  });
}

export function willow(seed,autumn=false) {
  return canvas(400,440,(ctx)=>{
    const rng=randomFrom(seed);
    const boughs=[[93,122],[123,88],[153,107],[191,57],[224,88],[268,84],[309,113],[326,150],[69,165],[145,158],[243,133],[283,169]];
    ctx.strokeStyle='#56493b';ctx.lineCap='round';ctx.lineWidth=31;
    ctx.beginPath();ctx.moveTo(198,421);ctx.bezierCurveTo(176,320,236,195,190,126);ctx.stroke();
    ctx.strokeStyle='#81634b';ctx.lineWidth=9;
    ctx.beginPath();ctx.moveTo(194,416);ctx.bezierCurveTo(175,307,225,202,183,128);ctx.stroke();
    for(const [x,y] of boughs) {
      ctx.strokeStyle='#635747';ctx.lineWidth=6+rng()*7;
      ctx.beginPath();ctx.moveTo(201,218);ctx.quadraticCurveTo(205,139,x,y+8);ctx.stroke();
      for(let i=0;i<21;i++) {
        const u=x+(rng()-.5)*83,v=y+(rng()-.5)*56,tail=58+rng()*123;
        ctx.strokeStyle=choose(autumn?['#788155','#a7a15d','#b4aa6b','#758453']:['#56774b','#729753','#8aa365','#a0ae6a'],rng);
        ctx.lineWidth=1.8+rng()*2.7;
        ctx.beginPath();ctx.moveTo(u,v);ctx.quadraticCurveTo(u+(rng()-.26)*51,v+tail*.36,u+(rng()-.5)*35,v+tail);ctx.stroke();
        for(let n=0;n<6;n++) {
          const t=(n+.5)/6;
          ctx.fillStyle=ctx.strokeStyle;ctx.beginPath();ctx.ellipse(u+Math.sin(t*Math.PI)*11+(rng()-.5)*17,v+tail*t,3.4+rng()*2.5,10+rng()*6,(rng()-.5)*.59,0,tau);ctx.fill();
        }
      }
    }
  });
}

export function lotus(seed) {
  return canvas(290,190,(ctx)=>{
    const rng=randomFrom(seed);
    for(let i=0;i<20;i++) {
      const x=20+rng()*255,y=110+rng()*65;
      ctx.fillStyle=choose(['#527251','#789365','#839d67','#66845b'],rng);
      ctx.strokeStyle='#587052';ctx.lineWidth=1.5;
      ctx.beginPath();ctx.ellipse(x,y,13+rng()*16,6+rng()*8,(rng()-.5)*.65,.06,tau-.14);ctx.fill();ctx.stroke();
    }
    for(const [x,y] of [[72,90],[145,82],[215,111]]) {
      ctx.strokeStyle='#5d7850';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x,y+57);ctx.quadraticCurveTo(x-5,y+12,x,y);ctx.stroke();
      for(let i=-2;i<=2;i++) {
        ctx.fillStyle=choose(['#d5a8a5','#edc7b7','#bd7584','#e6b1ac'],rng);
        ctx.beginPath();ctx.ellipse(x+i*6,y-2,6,19, -.49*i,0,tau);ctx.fill();
      }
      ctx.fillStyle='#edcb8e';ctx.beginPath();ctx.arc(x,y+2,4.5,0,tau);ctx.fill();
    }
  });
}

export function riverBoat(warm=false) {
  return canvas(410,200,(ctx)=>{
    ctx.fillStyle=warm?'#894e48':'#6f6053';ctx.strokeStyle='#56443b';ctx.lineWidth=6;
    ctx.beginPath();ctx.moveTo(20,139);ctx.quadraticCurveTo(189,161,381,139);ctx.lineTo(350,181);ctx.quadraticCurveTo(201,194,60,183);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='#a97652';ctx.fillRect(94,82,215,65);
    ctx.fillStyle=warm?'#ffca7d':'#e4c7a1';for(let i=0;i<6;i++) ctx.fillRect(106+i*32,91,23,39);
    ctx.fillStyle=warm?'#804b4b':'#565751';ctx.beginPath();ctx.moveTo(71,87);ctx.quadraticCurveTo(205,13,334,86);ctx.quadraticCurveTo(207,77,71,87);ctx.fill();ctx.stroke();
    ctx.strokeStyle='#bea27f';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(53,145);ctx.quadraticCurveTo(203,163,352,147);ctx.stroke();
  });
}

export function cityPlaque(title) {
  return canvas(600,205,(ctx,w,h)=>{
    ctx.fillStyle='#ab775f';ctx.beginPath();ctx.roundRect(1,34,w-2,h-36,23);ctx.fill();
    ctx.fillStyle='#f2dbb3';ctx.beginPath();ctx.roundRect(8,40,w-16,h-50,19);ctx.fill();
    ctx.strokeStyle='#b08a71';ctx.lineWidth=2.8;ctx.beginPath();ctx.roundRect(19,53,w-38,h-76,13);ctx.stroke();
    ctx.fillStyle='#704737';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='700 69px "Microsoft YaHei", sans-serif';ctx.fillText(title,w/2,121);
    ctx.font='34px Georgia, serif';ctx.fillText('✦',47,125);ctx.fillText('✦',w-47,125);
  });
}
