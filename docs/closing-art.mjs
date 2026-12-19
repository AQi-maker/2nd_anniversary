import { canvas, randomFrom } from './art.mjs';

const tau=Math.PI*2;
const pick=(items,random)=>items[Math.floor(random()*items.length)];

export function mountainFloor(radius) {
  return canvas(1536,1536,(ctx,size)=>{
    const unit=size/(radius*2),rng=randomFrom(2753);
    ctx.translate(size/2,size/2);ctx.scale(unit,unit);
    const ground=ctx.createLinearGradient(-radius,-7,radius,7);
    ground.addColorStop(0,'#84877b');ground.addColorStop(.49,'#a2a17b');ground.addColorStop(1,'#9b9e93');
    ctx.fillStyle=ground;ctx.fillRect(-radius,-radius,2*radius,2*radius);
    const slopeColors=['#9c987e','#676e61','#cac4a7','#80876f','#867a66','#6c7667'];
    for(let i=0;i<9500;i++) {
      const x=(rng()-.5)*radius*2,z=(rng()-.5)*radius*2;
      ctx.fillStyle=pick(slopeColors,rng);ctx.globalAlpha=.055+rng()*.17;
      ctx.beginPath();ctx.ellipse(x,z,.025+rng()*.29,.029+rng()*.21,rng()*Math.PI,0,tau);ctx.fill();
    }
    ctx.globalAlpha=1;
    const water=new Path2D('M -15.98 4.90 C -11.8 3.71 -12.5 .48 -10.5 .62 C -8.84 .34 -8.30 -2.0 -7.04 -1.2 C -5.30 -.22 -6.15 3.63 -4.22 5.10 C -2.52 6.16 -3.12 8.83 -1.16 8.72 C .44 8.62 1.78 9.65 3.47 8.78 C 6.46 7.56 7.34 8.82 9.23 9.55 C 10.58 10.14 11.43 10.57 12.42 10.28 L 12.33 11.61 C 10.47 11.70 9.23 10.84 7.53 10.20 C 5.30 9.20 4.67 10.46 2.22 10.59 C .29 10.59 -.33 9.93 -2.36 9.86 C -4.15 9.47 -4.03 7.68 -4.69 6.68 C -6.21 5.11 -6.86 4.47 -7.30 3.28 C -8.95 .03 -8.7 2.21 -10.34 2.32 C -12.7 3.92 -9.71 5.84 -15.80 7.16 Z');
    const pond=new Path2D('M 3.17 -9.97 C 4.32 -10.63 6.58 -9.89 6.39 -9.02 C 6.24 -8.23 4.94 -8.07 3.96 -8.41 C 3.11 -8.65 2.57 -9.33 3.17 -9.97 Z');
    water.addPath(pond);
    const wash=ctx.createLinearGradient(-14,1,-4,4);
    wash.addColorStop(0,'#799c99');wash.addColorStop(1,'#91b4b1');
    ctx.lineWidth=.31;ctx.strokeStyle='#a1a895';ctx.stroke(water);
    ctx.fillStyle=wash;ctx.fill(water);
    ctx.save();ctx.clip(water);
    for(let i=0;i<1380;i++) {
      ctx.fillStyle=i%3?'#dbdfcd':'#527e7d';ctx.globalAlpha=.14+rng()*.37;
      ctx.fillRect(-16+rng()*30,-11+rng()*23,.07+rng()*.36,.012+rng()*.026);
    }
    ctx.globalAlpha=1;
    for(let i=0;i<280;i++) {
      const x=-15+rng()*29,z=-2+rng()*14,r=.055+rng()*.18;
      ctx.strokeStyle='#dfebd9aa';ctx.lineWidth=.033;
      ctx.beginPath();ctx.ellipse(x,z,r*1.84,r*1.10,-.2,.1,Math.PI*1.27);ctx.stroke();
      ctx.fillStyle='#476765ac';ctx.beginPath();ctx.ellipse(x,z,r*1.25,r*.71,-.2,0,tau);ctx.fill();
      ctx.fillStyle='#aaa595';ctx.beginPath();ctx.ellipse(x,z-r*.39,r,r*.67,-.2,0,tau);ctx.fill();
    }
    ctx.restore();
    const trails=[new Path2D('M -12.6 7.2 C -9.0 5.43 -8.16 4.17 -7.09 3.44 C -6.20 2.68 -5.22 3.27 -4.13 3.86 C -2.9 4.73 -1.9 4.57 -1.07 3.30'),
      new Path2D('M .20 1.20 Q 1.5 0 2.92 1.1 Q 4.1 2.14 5.25 2.75 Q 5.85 3.05 6.65 2.45'),
      new Path2D('M -3.4 -4.3 Q -2.0 -6.6 -1.40 -5.6 Q -.48 -4.55 .33 -4.86 Q 2.55 -6.1 4.19 -5.52')];
    ctx.lineCap='round';
    for(const [i,path] of trails.entries()) {
      ctx.strokeStyle='#a49979';ctx.lineWidth=i===2?.75:1.63;ctx.stroke(path);
      ctx.strokeStyle=i===2?'#b7ae9a':'#c2b29a';ctx.lineWidth=i===2?.51:1.35;ctx.stroke(path);
      ctx.strokeStyle='#e4d7b2';ctx.lineWidth=.034;ctx.setLineDash([.31,.056]);ctx.stroke(path);ctx.setLineDash([]);
    }
    const dry=new Path2D();dry.rect(-radius,-radius,radius*2,radius*2);dry.addPath(water);
    ctx.save();ctx.clip(dry,'evenodd');
    for(let i=0;i<1600;i++) {
      const x=(rng()-.5)*radius*2,z=(rng()-.5)*radius*2;
      const r=.017+rng()*.064;
      ctx.globalAlpha=.27+rng()*.48;
      if(i%3===0) {
        ctx.fillStyle=pick(['#b0aa91','#827e6a','#cec4a4','#969383'],rng);
        ctx.beginPath();ctx.ellipse(x,z,r*1.27,r,.51+rng(),0,tau);ctx.fill();
      } else {
        ctx.strokeStyle=pick(['#758056','#879368','#657451','#a0a775'],rng);ctx.lineWidth=.020;
        ctx.beginPath();ctx.moveTo(x,z);ctx.lineTo(x-r*.62,z-r*1.3);ctx.moveTo(x,z);ctx.lineTo(x+.018,z-r*1.8);
        ctx.moveTo(x,z);ctx.lineTo(x+r,z-r*.87);ctx.stroke();
      }
    }
    ctx.restore();
    for(let i=0;i<16000;i++) {
      const x=(rng()-.5)*radius*2,z=(rng()-.5)*radius*2;
      ctx.fillStyle=i%2?'#f3ebd8':'#635c4e';ctx.globalAlpha=.037+rng()*.12;
      ctx.fillRect(x,z,.013+rng()*.027,.010+rng()*.028);
    }
    ctx.globalAlpha=1;ctx.lineWidth=.13;ctx.strokeStyle='#e6d2ab';
    ctx.beginPath();ctx.arc(0,0,radius-.15,0,tau);ctx.stroke();
  });
}

export function grassSprigs(seed) {
  return canvas(242,139,(ctx)=>{
    const rng=randomFrom(seed);
    for(let i=0;i<41;i++) {
      const x=23+rng()*192,h=18+rng()*82,side=(rng()-.5)*55;
      ctx.fillStyle=pick(['#6d7952','#849065','#a09b66','#596b51','#93976a'],rng);
      ctx.beginPath();ctx.moveTo(x-3,128-rng()*10);
      ctx.quadraticCurveTo(x+side*.60,119-h*.58,x+side,118-h);
      ctx.quadraticCurveTo(x+side*.49,123-h*.40,x+3,130);ctx.fill();
    }
    for(let i=0;i<17;i++) {
      const x=17+rng()*210,y=117+rng()*16,r=2+rng()*8;
      ctx.fillStyle=pick(['#867d67','#a99e81','#b6ab91','#7e7c69'],rng);
      ctx.beginPath();ctx.ellipse(x,y,r*1.29,r*.54,-.11,0,tau);ctx.fill();
    }
  });
}

export function gardenFloor(radius) {
  return canvas(1536,1536,(ctx,size)=>{
    const scale=size/(radius*2),rng=randomFrom(5082);
    ctx.translate(size/2,size/2);ctx.scale(scale,scale);
    ctx.fillStyle='#8d9880';ctx.fillRect(-radius,-radius,2*radius,2*radius);
    const leaves=['#7d8a76','#92a08a','#778573','#a8ab90','#96a089','#839584','#738375'];
    const blooms=['#f1d4ce','#deacb7','#ecd1b9','#f4e9da','#cda4bd','#d9acaf','#b9acc8','#e4c8bc','#f3dfda','#d8b3c2'];
    for(let i=0;i<12500;i++) {
      const x=(rng()-.5)*radius*2,z=(rng()-.5)*radius*2;
      if(Math.abs(x)<1.73) continue;
      const r=.054+rng()*.13;
      ctx.fillStyle=pick(leaves,rng);
      ctx.beginPath();ctx.ellipse(x+.042,z+.075,r*1.45,r*.63,rng()*Math.PI,0,tau);ctx.fill();
      ctx.fillStyle=pick(blooms,rng);
      for(let n=0;n<5;n++) {
        const a=n*tau/5;
        ctx.beginPath();ctx.ellipse(x+Math.cos(a)*r*.60,z+Math.sin(a)*r*.54,r*.58,r*.40,a,0,tau);ctx.fill();
      }
      ctx.fillStyle=i%3?'#dfc4a4':'#b59a83';ctx.beginPath();ctx.arc(x,z,r*.27,0,tau);ctx.fill();
    }
    const trackWidth=1.78;
    ctx.fillStyle='#9a8179';ctx.fillRect(-trackWidth-.09,-radius-.1,2*(trackWidth+.09),2*radius+.2);
    const plankColors=['#c7a697','#c1a294','#ccb1a0','#b99b91','#cfb2a2','#c5aa9d','#c2a194'];
    for(let z=-radius-.1;z<radius;z+=.45) {
      ctx.fillStyle=pick(plankColors,rng);ctx.fillRect(-trackWidth,z,2*trackWidth,.425);
      ctx.fillStyle='#f2cc931f';ctx.fillRect(-trackWidth,z+.012,2*trackWidth,.030);
      for(let n=0;n<19;n++) {
        const x=-trackWidth+rng()*trackWidth*2, y=z+.035+rng()*.36;
        ctx.strokeStyle=n%3 ? '#815e482d' : '#fbe0a938';ctx.lineWidth=.014;
        ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+.19,y+.024,Math.min(trackWidth,x+.23+rng()*.84),y+.014);ctx.stroke();
      }
      for(const x of [-trackWidth+.13,trackWidth-.13]) {
        ctx.fillStyle='#795840';ctx.beginPath();ctx.arc(x,z+.15,.025,0,tau);ctx.fill();
      }
    }
    ctx.fillStyle='#ad9187';ctx.fillRect(-trackWidth-.055,-radius,.067,radius*2);ctx.fillRect(trackWidth-.015,-radius,.067,radius*2);
    for(let i=0;i<170;i++){
      const x=(i%2?1:-1)*(trackWidth-rng()**2*.84),z=(rng()-.5)*radius*2;
      const angle=rng()*tau;
      ctx.fillStyle='#85596548';ctx.beginPath();ctx.ellipse(x,z+.026,.08,.05,angle,0,tau);ctx.fill();
      ctx.fillStyle=pick(blooms,rng);ctx.beginPath();ctx.ellipse(x,z,.08,.048,angle,0,tau);ctx.fill();
    }
    for(let i=0;i<15000;i++) {
      ctx.fillStyle=i%2?'#fef1db':'#654437';ctx.globalAlpha=.04+rng()*.18;
      ctx.fillRect((rng()-.5)*radius*2,(rng()-.5)*radius*2,.008+rng()*.019,.008+rng()*.027);
    }
    ctx.globalAlpha=1;
  });
}

export function metalPlaque() {
  return canvas(860,227,(ctx,w,h)=>{
    const random=randomFrom(678);
    const bevel=ctx.createLinearGradient(0,16,0,h);
    for(const [p,c] of [[0,'#6e492c'],[.11,'#ffe1a5'],[.32,'#9d6636'],[.48,'#e9bd7b'],[.85,'#70472a'],[1,'#d99a58']]) bevel.addColorStop(p,c);
    ctx.fillStyle=bevel;ctx.beginPath();ctx.roundRect(5,16,w-10,h-20,54);ctx.fill();
    const face=ctx.createLinearGradient(0,26,0,h-10);
    for(const [p,c] of [[0,'#e3bb7c'],[.32,'#f8dda4'],[.52,'#d7ab70'],[.77,'#ba895a'],[1,'#eac793']]) face.addColorStop(p,c);
    ctx.beginPath();ctx.roundRect(21,33,w-42,h-54,37);ctx.fillStyle=face;ctx.fill();ctx.save();ctx.clip();
    for(let i=0;i<1300;i++) {
      ctx.fillStyle=i%2?'#fff1c8':'#68492f';ctx.globalAlpha=.035+random()*.12;
      ctx.fillRect(random()*w,random()*h,.5+random()*88,.4+random());
    }
    ctx.restore();
    for(const x of [56,w-56]) {
      ctx.fillStyle='#926339';ctx.beginPath();ctx.arc(x,h*.54,13,0,tau);ctx.fill();
      ctx.fillStyle='#ffe4ab';ctx.beginPath();ctx.arc(x-2,h*.54-2,7,0,tau);ctx.fill();
    }
    ctx.font='700 92px "KaiTi","STKaiti","Microsoft YaHei",serif';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillStyle='#f1cd8e';ctx.fillText('宝宝的家',w/2,131);
    ctx.fillStyle='#634225';ctx.fillText('宝宝的家',w/2,124);
  });
}

export function sunsetSky() {
  return canvas(1440,512,(ctx,w,h)=>{
    const colors=ctx.createLinearGradient(0,0,0,h);
    colors.addColorStop(0,'#c8b6ce');colors.addColorStop(.58,'#e4cad3');colors.addColorStop(1,'#f6e3d8');
    ctx.fillStyle=colors;ctx.fillRect(0,0,w,h);
    const sun=ctx.createRadialGradient(w*.55,h*.74,0,w*.55,h*.74,h*.54);
    sun.addColorStop(0,'#fff1e0');sun.addColorStop(.34,'#ffe6d3ab');sun.addColorStop(1,'#ffe6d300');
    ctx.fillStyle=sun;ctx.fillRect(0,0,w,h);
  });
}

export function messagePaper() {
  return canvas(2048,1024,(ctx,w,h)=>{
    const rng=randomFrom(1902);
    const wash=ctx.createLinearGradient(0,h*.35,0,h);
    wash.addColorStop(0,'#cdb2d0');wash.addColorStop(.52,'#edc9d5');wash.addColorStop(.74,'#f5d6cd');wash.addColorStop(1,'#dec7d1');
    ctx.fillStyle=wash;ctx.fillRect(0,0,w,h);
    for(const [x,y,r,inner,outer] of [
      [.48,.72,.24,'#fff2e1','#fff2e100'],[.56,.80,.19,'#ffddc1ba','#ffddc100'],
      [.29,.69,.24,'#e9d7e6bd','#e9d7e600'],[.74,.52,.21,'#d8c0d8db','#d8c0d800'],
      [.51,.49,.14,'#f8e4e480','#f8e4e400']
    ]) {
      const radius=w*r;
      const haze=ctx.createRadialGradient(w*x,h*y,0,w*x,h*y,radius);
      haze.addColorStop(0,inner);haze.addColorStop(1,outer);
      ctx.fillStyle=haze;ctx.fillRect(w*x-radius,h*y-radius,radius*2,radius*2);
    }
    for(let i=0;i<24500;i++) {
      ctx.fillStyle=i%2?'#fff8ef':'#8d7488';ctx.globalAlpha=.018+rng()*.065;
      ctx.fillRect(rng()*w,rng()*h,.53+rng()*2.7,.39+rng()*.81);
    }
  });
}

export function forwardSign() {
  return canvas(570,505,(ctx)=>{
    ctx.fillStyle='#b79b94';ctx.fillRect(272,213,27,290);
    ctx.fillStyle='#d6bdb1';ctx.fillRect(276,213,16,290);
    const shape=new Path2D('M 285 16 Q 294 16 305 26 L 492 141 Q 505 149 499 158 Q 495 163 477 163 L 477 249 Q 477 264 462 264 L 109 264 Q 94 264 94 249 L 94 163 Q 73 163 70 156 Q 66 148 80 138 L 267 26 Q 278 16 285 16 Z');
    const shade=ctx.createLinearGradient(0,21,0,290);
    shade.addColorStop(0,'#f5e5de');shade.addColorStop(.54,'#efd8d2');shade.addColorStop(1,'#d8b6b1');
    ctx.fillStyle=shade;ctx.fill(shape);ctx.lineWidth=5;ctx.strokeStyle='#ad8b87';ctx.stroke(shape);
    ctx.save();ctx.clip(shape);
    ctx.strokeStyle='#fbebe17d';ctx.lineWidth=1;
    for(let i=0;i<26;i++) {
      const y=30+i*9;ctx.beginPath();ctx.moveTo(34,y);ctx.bezierCurveTo(123,y+12,365,y-13,540,y+2);ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle='#956b75';ctx.lineWidth=5;ctx.lineCap='round';ctx.lineJoin='round';
    ctx.beginPath();ctx.moveTo(285,78);ctx.lineTo(285,137);ctx.moveTo(263,100);ctx.lineTo(285,78);ctx.lineTo(307,100);ctx.stroke();
    ctx.fillStyle='#65434d';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='53px "STXingkai","KaiTi","Microsoft YaHei",serif';ctx.fillText('去往：',203,205);
    ctx.font='italic 61px Georgia,serif';ctx.fillText('forver',345,207);
  });
}
