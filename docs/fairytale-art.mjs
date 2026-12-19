import { canvas, randomFrom } from './art.mjs';

const tau = Math.PI * 2;
const pick = (items, random) => items[Math.floor(random() * items.length)];

export function fairytaleFloor(radius) {
  return canvas(1536,1536,(ctx,size) => {
    const random = randomFrom(264);
    const unit = size / (2 * radius);
    ctx.translate(size/2,size/2);
    ctx.scale(unit,unit);
    const colors = ['#8b9872','#97a07b','#7e926e','#849773','#a3a987'];
    ctx.fillStyle = '#8d9d76';
    ctx.fillRect(-radius,-radius,2*radius,2*radius);
    for (let i=0;i<4300;i++) {
      const x=(random()-.5)*2*radius, z=(random()-.5)*2*radius;
      ctx.fillStyle=pick(colors,random);
      ctx.globalAlpha=.12+random()*.26;
      ctx.beginPath();
      ctx.ellipse(x,z,.07+random()*.35,.06+random()*.16,random()*tau,0,tau);
      ctx.fill();
    }
    ctx.globalAlpha=1;

    const lake = new Path2D();
    lake.moveTo(-12.7,-6.4);
    lake.bezierCurveTo(-10,-11.8,-5.4,-11,-4.7,-7.4);
    lake.bezierCurveTo(-3.35,-4.16,-6.5,-2.2,-8.45,-1.75);
    lake.bezierCurveTo(-11.7,-1.3,-14,-3.3,-12.7,-6.4);
    ctx.lineWidth=.43;
    ctx.strokeStyle='#b3b397';
    ctx.stroke(lake);
    const water=ctx.createLinearGradient(-9,-11,-9,-1);
    water.addColorStop(0,'#82b4b7');
    water.addColorStop(.55,'#72a9ae');
    water.addColorStop(1,'#5f949d');
    ctx.fillStyle=water;
    ctx.fill(lake);
    ctx.save();
    ctx.clip(lake);
    for (let i=0;i<115;i++) {
      const x=-13+random()*9,z=-11+random()*10;
      ctx.fillStyle=pick(['#a4cbd0','#7caab5','#b6c7bc','#d4d4bb'],random);
      ctx.globalAlpha=.10+random()*.36;
      ctx.fillRect(x,z,.15+random()*.59,.022+random()*.037);
    }
    ctx.restore();

    const plaza=new Path2D();
    plaza.moveTo(-14.8,1.2);
    plaza.bezierCurveTo(-9.6,-1.82,-4.1,-2.28,-2.25,-2.95);
    plaza.quadraticCurveTo(-2.45,-5.5,-2.0,-9.35);
    plaza.lineTo(2.15,-9.35);
    plaza.quadraticCurveTo(2.25,-4.52,3.18,-2.35);
    plaza.bezierCurveTo(7.85,-2.6,12.1,-.7,14.85,.86);
    plaza.lineTo(14.9,4.58);
    plaza.bezierCurveTo(10.7,5.3,6.4,6,3.6,6.38);
    plaza.quadraticCurveTo(.9,8.4,1.55,14.82);
    plaza.lineTo(-1.8,14.82);
    plaza.quadraticCurveTo(-1.45,8.8,-4.05,6.31);
    plaza.bezierCurveTo(-8.7,6.0,-12.2,5.1,-14.7,4.8);
    plaza.closePath();
    ctx.lineWidth=.58;
    ctx.strokeStyle='#b98475';
    ctx.stroke(plaza);
    ctx.lineWidth=.38;
    ctx.strokeStyle='#e3b6a0';
    ctx.stroke(plaza);
    ctx.save();
    ctx.clip(plaza);
    ctx.fillStyle='#bfaa99';
    ctx.fillRect(-radius,-radius,2*radius,2*radius);
    const stones=['#dfc8ae','#d4bca8','#d9c2ac','#d5bda9','#e4ccb2','#c9b3a3','#e0c5ae'];
    for (let row=-33;row<35;row++) {
      const z=row*.45;
      for (let col=-24;col<24;col++) {
        const x=col*.77+(row%2)*.38;
        ctx.fillStyle=pick(stones,random);
        ctx.fillRect(x+.014,z+.016,.742,.42);
        ctx.fillStyle='#edddc7';
        ctx.globalAlpha=.18;
        ctx.fillRect(x+.02,z+.04,.73,.018);
        ctx.globalAlpha=1;
      }
    }
    for (const [x,z,scale] of [[.2,2.22,1.35],[-5.15,2.5,.67],[6.6,2.3,.79],[0,-3.85,.68],[0,9.1,.51]]) {
      ctx.save();
      ctx.translate(x,z);
      ctx.scale(scale,scale);
      ctx.fillStyle='#dec5a7';
      ctx.beginPath(); ctx.arc(0,0,1.55,0,tau); ctx.fill();
      for (const [r,color,weight] of [[1.47,'#aa7671',.07],[1.34,'#eee0ba',.08],[1.22,'#b38a83',.06]]) {
        ctx.beginPath(); ctx.arc(0,0,r,0,tau);
        ctx.lineWidth=weight; ctx.strokeStyle=color; ctx.stroke();
      }
      for (let i=0;i<12;i++) {
        ctx.rotate(tau/12);
        ctx.fillStyle=i%3 ? '#c09486' : '#aa7977';
        ctx.beginPath(); ctx.moveTo(0,-1.12); ctx.lineTo(.15,-.56); ctx.lineTo(0,-.26); ctx.lineTo(-.15,-.56); ctx.fill();
      }
      ctx.restore();
    }
    for (let i=0;i<280;i++) {
      const x=(random()-.5)*23,z=-5+random()*13;
      if (Math.hypot(x-.2,z-2.22)<2.15) continue;
      ctx.fillStyle=pick(['#b9776982','#f8d090ce','#ffefd5cc','#7791936b'],random);
      if (i%6) {
        ctx.beginPath();ctx.ellipse(x,z,.061,.028,random()*tau,0,tau);ctx.fill();
      } else {
        ctx.beginPath();
        for(let j=0;j<8;j++) {
          const r=j%2?.043:.156;
          ctx.lineTo(x+r*Math.cos(j*tau/8),z+r*Math.sin(j*tau/8));
        }
        ctx.fill();
      }
    }
    ctx.restore();
    for (const [x,z,color,r] of [[-4.3,-.45,'#c6a88e',1.3],[3.0,.98,'#bd9c84',1.65],[-3.95,4.15,'#c8ae8b',1.4],[6.35,1.1,'#cbaa96',1.42],[-.3,-5.9,'#ace0be',2.45]]) {
      const light=ctx.createRadialGradient(x,z,0,x,z,r);
      light.addColorStop(0,color+'53'); light.addColorStop(1,color+'00');
      ctx.fillStyle=light;
      ctx.fillRect(x-r,z-r,2*r,2*r);
    }
    for (let i=0;i<19000;i++) {
      const x=(random()-.5)*2*radius,z=(random()-.5)*2*radius;
      ctx.fillStyle=i%2 ? '#ffefd5' : '#3c304b';
      ctx.globalAlpha=.05+random()*.16;
      ctx.fillRect(x,z,.01+random()*.035,.009+random()*.018);
    }
    ctx.globalAlpha=1;
    ctx.strokeStyle='#ebcfaa'; ctx.lineWidth=.12;
    ctx.beginPath(); ctx.arc(0,0,radius-.16,0,tau); ctx.stroke();
  });
}

export function fairytalePlaque() {
  return canvas(760,208,(ctx,w,h) => {
    ctx.fillStyle='#9b6552';
    ctx.beginPath(); ctx.roundRect(6,44,w-12,h-48,43); ctx.fill();
    ctx.fillStyle='#f3d8ab';
    ctx.beginPath(); ctx.roundRect(12,50,w-24,h-59,38); ctx.fill();
    ctx.strokeStyle='#ad776b'; ctx.lineWidth=3;
    ctx.beginPath(); ctx.roundRect(24,63,w-48,h-86,30); ctx.stroke();
    ctx.fillStyle='#734943';
    ctx.font='700 84px "Microsoft YaHei", "Noto Sans SC", sans-serif';
    ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillText('童话镇的一天',w/2,130);
    ctx.fillStyle='#a16a56';
    ctx.font='42px Georgia, serif';
    ctx.fillText('✦',61,128); ctx.fillText('✦',w-61,128);
    ctx.beginPath(); ctx.arc(w/2,49,44,Math.PI,0); ctx.closePath(); ctx.fill();
    ctx.fillStyle='#f5dcb2';
    ctx.font='47px Georgia, serif'; ctx.fillText('✦',w/2,33);
  });
}

export function mickeyBalloon(color) {
  return canvas(232,202,(ctx,w,h) => {
    const silhouette = new Path2D(`M 116 42 C 109 42 104 43 98 46
      C 95 22 77 6 52 6 C 24 6 5 27 5 54 C 5 78 21 96 43 101
      C 24 150 65 190 116 190 C 167 190 208 150 189 101
      C 211 96 227 78 227 54 C 227 27 208 6 180 6 C 155 6 137 22 134 46
      C 128 43 123 42 116 42 Z`);
    const gradient=ctx.createLinearGradient(35,26,185,h);
    gradient.addColorStop(0,'#fff1cb');
    gradient.addColorStop(.24,color);
    gradient.addColorStop(.80,color);
    gradient.addColorStop(1,'#754061');
    ctx.fillStyle=gradient; ctx.fill(silhouette);
    ctx.fillStyle=color;
    ctx.beginPath(); ctx.moveTo(116,181); ctx.lineTo(107,200); ctx.lineTo(127,200); ctx.fill();
    ctx.save(); ctx.clip(silhouette);
    ctx.lineWidth=11;
    ctx.strokeStyle='#68375288'; ctx.stroke(silhouette);
    ctx.strokeStyle='#ffefd1ac'; ctx.lineWidth=6; ctx.lineCap='round';
    ctx.beginPath(); ctx.ellipse(58,57,32,30,-.4,3.5,4.6); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(114,112,56,49,-.6,3.6,4.56); ctx.stroke();
    ctx.restore();
  });
}

export function balloonStandPrint() {
  return canvas(480,443,(ctx) => {
    ctx.fillStyle='#6f4d4e';
    for (const x of [61,405]) ctx.fillRect(x,100,14,329);
    ctx.fillStyle='#ae726a';
    ctx.beginPath(); ctx.roundRect(49,262,382,167,[8,8,16,16]); ctx.fill();
    ctx.fillStyle='#ebcc9d'; ctx.fillRect(58,286,364,111);
    for (let i=0;i<13;i++) {
      ctx.fillStyle=i%2 ? '#f0d7b1' : '#c08272';
      ctx.fillRect(61+i*27.5,290,24,105);
    }
    ctx.fillStyle='#734e4d'; ctx.fillRect(40,253,400,20);
    ctx.fillStyle='#e8b888'; ctx.fillRect(43,252,394,8);
    for (let i=0;i<12;i++) {
      ctx.fillStyle=i%2 ? '#f4dbb7' : '#bd625e';
      ctx.beginPath(); ctx.moveTo(95+i*24,10); ctx.lineTo(119+i*24,10);
      ctx.lineTo(60+(i+1)*30,102); ctx.lineTo(60+i*30,102); ctx.fill();
      ctx.beginPath(); ctx.roundRect(60+i*30,91,30,50,[0,0,10,10]); ctx.fill();
    }
    ctx.fillStyle='#8b5a51'; ctx.beginPath(); ctx.roundRect(126,298,228,79,19); ctx.fill();
    ctx.fillStyle='#ffe3a4'; ctx.beginPath(); ctx.roundRect(132,304,216,65,16); ctx.fill();
    ctx.fillStyle='#6b484b'; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.font='600 34px "Microsoft YaHei", sans-serif'; ctx.fillText('米奇气球',240,336);
    ctx.strokeStyle='#a27763'; ctx.lineWidth=3;
    ctx.beginPath(); ctx.moveTo(78,160); ctx.quadraticCurveTo(239,199,410,160); ctx.stroke();
    for(let i=0;i<9;i++) {
      const x=89+i*39, y=161+20*Math.sin(i*Math.PI/8);
      ctx.fillStyle=['#e4ad80','#a493bd','#e1bf7c'][i%3];
      ctx.beginPath(); ctx.moveTo(x-9,y); ctx.lineTo(x+10,y); ctx.lineTo(x,y+20); ctx.fill();
    }
  });
}

export function parkLamp() {
  return canvas(112,290,(ctx) => {
    ctx.fillStyle='#453e4a';
    ctx.beginPath(); ctx.roundRect(43,262,26,28,6); ctx.fill();
    ctx.fillRect(51,68,10,211);
    ctx.fillStyle='#a77b57'; ctx.fillRect(54,97,2,167);
    ctx.strokeStyle='#54444b'; ctx.lineWidth=7;
    ctx.beginPath(); ctx.moveTo(55,113); ctx.quadraticCurveTo(43,71,21,68);
    ctx.moveTo(56,113); ctx.quadraticCurveTo(71,72,94,68); ctx.stroke();
    for (const x of [23,55,89]) {
      const y=x===55 ? 28 : 55;
      ctx.fillStyle='#9e7557'; ctx.beginPath(); ctx.roundRect(x-16,y-15,32,45,14); ctx.fill();
      ctx.fillStyle='#bbbfb9'; ctx.beginPath(); ctx.roundRect(x-12,y-10,24,35,10); ctx.fill();
      ctx.fillStyle='#e7e4cf'; ctx.beginPath(); ctx.roundRect(x-6,y-7,10,25,5); ctx.fill();
      ctx.fillStyle='#57434c'; ctx.beginPath(); ctx.moveTo(x-19,y-13); ctx.lineTo(x,y-25); ctx.lineTo(x+19,y-13); ctx.fill();
    }
  });
}

export function nightWindowInk(image) {
  const map=document.createElement('canvas');
  map.width=image.width; map.height=image.height;
  const ctx=map.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(image,0,0);
  const pixels=ctx.getImageData(0,0,map.width,map.height);
  const data=pixels.data;
  for(let i=0;i<data.length;i+=4) {
    const r=data[i],g=data[i+1],b=data[i+2],a=data[i+3]/255;
    const amber=Math.max(0,Math.min(1,(r-195)/50,(g-126)/95,(g-b-18)/72));
    const lilac=Math.max(0,Math.min(1,(b-141)/90,(r-g-17)/78,(b-g+15)/62));
    const n=Math.max(amber*.94,lilac*.72)*a;
    data[i]=r*n; data[i+1]=g*n; data[i+2]=b*n; data[i+3]=255;
  }
  ctx.putImageData(pixels,0,0);
  return map;
}
