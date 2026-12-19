import { canvas, randomFrom } from './art.mjs';

const tau = 2 * Math.PI;
const ground = [
  ['#99a769','#bcbb88','#725c55','#b57863','#72a2a7','#ecdcc0'],
  ['#657e60','#8b9770','#465a6a','#86675d','#557f96','#b8bfc0'],
  ['#b6a058','#c7ac75','#655452','#af674e','#73949a','#ecd2a5'],
  ['#b7c6cf','#9faeba','#515972','#9b7780','#617d9d','#e3e1d7']
];

export function campusFloor(season, radius) {
  return canvas(1472,1472,(ctx,w,h) => {
    const rng = randomFrom(810);
    const [lawn,shore,road,brick,water,mark] = ground[season];
    const scale = w / (radius*2);
    ctx.translate(w/2,h/2);
    ctx.scale(scale,scale);
    const ring = (r,color,width) => {
      ctx.beginPath();
      ctx.arc(0,0,r,0,tau);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
    };
    ctx.fillStyle = lawn;
    ctx.fillRect(-radius,-radius,2*radius,2*radius);
    ring(10.91,brick,1.68);
    ring(9.00,road,2.55);
    ring(7.56,shore,.42);
    ring(10.32,'#ceb191',.06);
    ring(7.72,'#c8ac8b',.075);
    ring(7.82,'#e2caaa',.036);
    ring(10.20,'#ecdaa9',.040);
    ring(11.52,'#e3b78c',.055);
    for(let i=0;i<128;i++) {
      ctx.save();
      ctx.rotate(i*tau/128);
      ctx.fillStyle=i%2?'#e2d1b98c':'#544b5080';
      ctx.fillRect(-.174,7.53,.35,.15);
      if(i%8===0) {
        ctx.fillStyle='#373a45';ctx.fillRect(-.18,7.88,.36,.19);
        ctx.fillStyle='#9e9691';
        for(let k=0;k<6;k++)ctx.fillRect(-.14+k*.052,7.90,.017,.145);
      }
      ctx.restore();
    }
    const scatter=randomFrom(840+season);
    for(let i=0;i<104;i++){
      ctx.save();
      ctx.rotate(scatter()*tau);
      ctx.translate(0,7.98+scatter()*2.14);
      if(season===1) {
        ctx.strokeStyle='#bad9e981';ctx.lineWidth=.018;
        ctx.beginPath();ctx.ellipse(0,0,.09+scatter()*.12,.077,0,0,tau);ctx.stroke();
      } else {
        ctx.fillStyle=season===0?'#ffc3d4':season===2 ? (i%2?'#f8bb49':'#e37644') : '#eaf3f5a8';
        const petals=season===2?3:5;
        for(let p=0;p<petals;p++) {
          ctx.rotate(tau/petals);
          ctx.beginPath();ctx.ellipse(0,.057,.041,.065,0,0,tau);ctx.fill();
        }
      }
      ctx.restore();
    }
    for (let row=0;row<3;row++) {
      const r = 10.37 + row*.38;
      ring(r+.06,'#513d4245',.024);
      for(let i=0;i<94;i++){
        ctx.save();
        ctx.rotate((i + (row % 2)*.5) * tau/94);
        ctx.fillStyle = '#583b403b';
        ctx.fillRect(-.009,r,.018,.385);
        ctx.restore();
      }
    }
    for(let i=0;i<32;i++) {
      ctx.save();
      ctx.rotate(i*tau/32);
      ctx.fillStyle = '#53483d40';
      ctx.fillRect(-.47,10.69,.99,.59);
      ctx.fillStyle = lawn;
      ctx.fillRect(-.47,10.67,.94,.55);
      ctx.fillStyle = mark;
      ctx.fillRect(-.27,9.02,.54,.065);
      if (i%8===2) {
        ctx.translate(0,8.39);
        ctx.beginPath();
        ctx.moveTo(.61,0);
        ctx.lineTo(.18,-.24);
        ctx.lineTo(.18,-.08);
        ctx.lineTo(-.51,-.08);
        ctx.lineTo(-.51,.08);
        ctx.lineTo(.18,.08);
        ctx.lineTo(.18,.24);
        ctx.fill();
      }
      ctx.restore();
    }
    for (const angle of [.87,.87+Math.PI]) {
      ctx.save();
      ctx.rotate(angle);
      ctx.fillStyle = mark;
      for(let i=0;i<7;i++) ctx.fillRect(-.51,8+i*.32,1.02,.128);
      ctx.restore();
    }
    for(const angle of [.24,1.73,3.36,4.88]) {
      ctx.save();
      ctx.rotate(angle);
      ctx.fillStyle = '#c3ad87';
      ctx.fillRect(-.57,3.88,1.14,3.4);
      for(let n=0;n<11;n++) {
        ctx.fillStyle = '#92806a64';
        ctx.fillRect(-.57,3.88+n*.31,1.14,.018);
      }
      ctx.restore();
    }
    ctx.save();
    const contour = () => {
      ctx.beginPath();
      ctx.ellipse(.02,.12,5.0,3.39,.05,0,tau);
    };
    contour();
    ctx.strokeStyle = '#827155';
    ctx.lineWidth = .38;
    ctx.stroke();
    ctx.strokeStyle = '#cabb99';
    ctx.lineWidth = .27;
    ctx.stroke();
    ctx.clip();
    ctx.fillStyle = water;
    ctx.fillRect(-6,-4,12,8);
    for(let i=0;i<880;i++){
      const x=rng()*11-5.5, z=rng()*7.6-3.8;
      ctx.fillStyle = i%11===0 && season!==0 ? '#f2c78b6c' : i%3 ? '#def4f653' : '#31536f44';
      ctx.fillRect(x,z,.03+rng()*.47,.008+rng()*.025);
    }
    for(const x of [-2.6,2.5]){
      for(let i=0;i<24;i++){
        const y = -.30+rng()*2.9;
        ctx.fillStyle = season===3 ? '#eac28a81' : '#e0dbad4d';
        ctx.fillRect(x + (rng()-.5)*(.28+y*.12),y,.08+rng()*.2,.015+rng()*.028);
      }
    }
    ctx.restore();
    for(let i=0;i<19500;i++){
      const angle=rng()*tau, r=Math.sqrt(rng())*radius;
      ctx.fillStyle = i%2 ? '#fff7dc20' : '#4b3a3828';
      ctx.fillRect(Math.sin(angle)*r,Math.cos(angle)*r,.018+rng()*.05,.008+rng()*.034);
    }
    for(let i=0;i<175;i++){
      const angle=rng()*tau, r=i%3===0 ? 10.28+rng()*.94 : 6.56+rng()*1.28;
      const x=Math.sin(angle)*r, z=Math.cos(angle)*r;
      ctx.fillStyle = season===0 ? '#efb2ba91' : season===1 ? '#a7c2c886' : season===2 ? '#f2bc6696' : '#eef2ebaa';
      ctx.beginPath();
      ctx.ellipse(x,z,.035+rng()*(season===3?.18:.075),.026+rng()*.056,angle,0,tau);
      ctx.fill();
    }
    if (season===1 || season===3) {
      for(let i=0;i<22;i++){
        const angle=rng()*tau, r=season===1 ? 8.09+rng()*1.91 : 7.82+rng()*.35;
        const x=Math.sin(angle)*r, z=Math.cos(angle)*r;
        ctx.fillStyle = season===1 ? '#91aebc50' : '#f1eee4b0';
        ctx.beginPath();
        ctx.ellipse(x,z,.15+rng()*.28,.07+rng()*.12,-angle,0,tau);
        ctx.fill();
      }
    }
  });
}

const crowns = [
  ['#d58fa3','#edb0bc','#f5c6c9','#f1a6b4','#f8dbd1'],
  ['#4e704e','#6a8d58','#7ba35f','#587d55','#a7ba70'],
  ['#b35b47','#d99249','#eeb657','#d07c45','#f0c168'],
  ['#718590','#83949d','#c8d5db','#e0e7e6','#f3eee7']
];

export function campusPlant(season, seed, bush = false) {
  const palette = crowns[season];
  return canvas(460,bush ? 217 : 560,(ctx,w,h) => {
    const rng = randomFrom(seed);
    const tips=[];
    ctx.lineCap='round';
    for(let i=0;i<14;i++){
      const direction=i%2 ? 1 : -1;
      const spread=(rng()*.35+.085)*direction;
      const x=w*(.5+spread);
      const y=h*(.12+rng()*.49);
      const base=h*(bush ? .91 : .88-rng()*.29);
      const bend=x-spread*w*.42;
      ctx.beginPath();
      ctx.moveTo(w*.50,base);
      ctx.quadraticCurveTo(bend,y+h*.07,x,y);
      ctx.strokeStyle='#67494a';
      ctx.lineWidth=(bush ? 9 : 18)-i*.6;
      ctx.stroke();
      if(season===3){
        ctx.beginPath();
        ctx.moveTo(w*.50,base-4);
        ctx.quadraticCurveTo(bend,y+h*.07-5,x,y-4);
        ctx.strokeStyle='#e5e4dd';
        ctx.lineWidth=3+i%3;
        ctx.stroke();
      }
      tips.push([x,y]);
    }
    if(!bush){
      ctx.beginPath();
      ctx.moveTo(w*.48,h*.98);
      ctx.quadraticCurveTo(w*.57,h*.78,w*.48,h*.35);
      ctx.strokeStyle='#694343';
      ctx.lineWidth=28;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(w*.48-8,h*.97);
      ctx.quadraticCurveTo(w*.56-9,h*.80,w*.48-9,h*.38);
      ctx.strokeStyle='#ac7860';
      ctx.lineWidth=8;
      ctx.stroke();
    }
    const count=season===3 && !bush ? 46 : 148;
    for(let i=0;i<count;i++){
      const [ax,ay]=tips[i%tips.length];
      const x=ax+(rng()-.5)*(bush ? 95 : 120);
      const y=ay+(rng()-.5)*(bush ? 35 : 85);
      const size=(bush ? 9 : 13)+rng()*(bush ? 19 : 23);
      const color=palette[i%palette.length];
      ctx.fillStyle='#51393447';
      ctx.beginPath();
      ctx.ellipse(x+1.7,y+3.6,size,size*.46,.28,0,tau);
      ctx.fill();
      ctx.fillStyle=color;
      if(season===3 && !bush){
        ctx.beginPath();
        ctx.ellipse(x,y,size*.56,size*.169,-.26,0,tau);
        ctx.fill();
      } else if (season===0 || (season===1 && bush)) {
        const ink=season===1 ? ['#8ba0c3','#a6b1cd','#8193bd'][i%3] : color;
        for(let petal=0;petal<5;petal++){
          const angle=petal*tau/5;
          ctx.fillStyle=ink;
          ctx.beginPath();
          ctx.ellipse(x+Math.cos(angle)*size*.53,y+Math.sin(angle)*size*.53,size*.53,size*.37,angle,0,tau);
          ctx.fill();
        }
        ctx.fillStyle=season===1?'#dfd7ed':'#d79379';
        ctx.beginPath();
        ctx.arc(x,y,size*.17,0,tau);
        ctx.fill();
      } else {
        const angle=(rng()-.5)*2.3;
        ctx.beginPath();
        ctx.ellipse(x,y,size,size*.54,angle,0,tau);
        ctx.fill();
        ctx.strokeStyle=season===3?'#e8efed':'#f1d89973';
        ctx.lineWidth=1.9;
        ctx.beginPath();
        ctx.moveTo(x-size*.61*Math.cos(angle),y-size*.61*Math.sin(angle));
        ctx.lineTo(x+size*.61*Math.cos(angle),y+size*.61*Math.sin(angle));
        ctx.stroke();
      }
    }
  });
}

export function campusPlaque() {
  return canvas(460,235,(ctx) => {
    ctx.fillStyle='#7b6754';
    ctx.fillRect(71,103,14,132);
    ctx.fillRect(375,103,14,132);
    ctx.fillStyle='#70524c';
    ctx.beginPath();
    ctx.roundRect(9,7,442,119,12);
    ctx.fill();
    ctx.fillStyle='#d4b48e';
    ctx.beginPath();
    ctx.roundRect(16,12,428,102,8);
    ctx.fill();
    ctx.fillStyle='#eee0c6';
    ctx.fillRect(25,19,411,88);
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    ctx.fillStyle='#813b3b';
    ctx.font='bold 31px "Microsoft YaHei", sans-serif';
    ctx.fillText('上海交通大学',230,47);
    ctx.font='17px "Microsoft YaHei", sans-serif';
    ctx.fillText('闵行校区  ·  思源湖畔',230,83);
  });
}
