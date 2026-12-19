import { canvas, randomFrom } from './art.mjs';

export function floorboards() {
  return canvas(1080,640,(ctx,w,h) => {
    const rng=randomFrom(502);
    const colors=['#cba37e','#c29a78','#d0a984','#c69c76','#caa080','#d1ad8b'];
    for(let y=0,row=0;y<h;y+=34,row++){
      const offset=(row%3)*89;
      for(let x=-offset;x<w;x+=289){
        ctx.fillStyle=colors[Math.floor(rng()*colors.length)];
        ctx.fillRect(x,y,288,33);
        ctx.fillStyle='#77574258';
        ctx.fillRect(x,y+32.4,289,1.5);
        ctx.fillStyle='#e7c8a45a';
        ctx.fillRect(x+1,y+.5,286,.85);
        for(let n=0;n<15;n++){
          ctx.strokeStyle=n%2?'#8e63472b':'#f7d6a139';
          const at=y+1+rng()*31, start=x+rng()*250;
          ctx.beginPath();
          ctx.moveTo(start,at);
          ctx.quadraticCurveTo(start+12,at-1.7,start+18+rng()*19,at+.37);
          ctx.stroke();
        }
      }
    }
    // Cotton runner in front of the kitchen, with a woven border and fringe.
    ctx.fillStyle='#84544045';ctx.fillRect(283,131,266,104);
    ctx.fillStyle='#9b543d';ctx.fillRect(280,128,266,104);
    for(let y=130;y<232;y+=3) {
      ctx.fillStyle=y%2?'#f0bb8966':'#f6c49442';ctx.fillRect(280,y,266,1.5);
    }
    for (const x of [280,546]) {
      ctx.fillStyle='#ffe4b7';
      for(let y=129;y<231;y+=5) ctx.fillRect(x,y,x===280?-9:9,2.8);
    }
    for (const y of [136,218]) {
      ctx.fillStyle='#eed4a3';ctx.fillRect(280,y,266,6);
      ctx.fillStyle='#657365';ctx.fillRect(280,y+2,266,2);
    }
    for(let x=305;x<540;x+=43) {
      ctx.fillStyle='#f6d2a0';
      ctx.beginPath();ctx.moveTo(x-14,180);ctx.lineTo(x,157);ctx.lineTo(x+14,180);ctx.lineTo(x,203);ctx.fill();
      ctx.fillStyle='#7f8571';ctx.beginPath();ctx.arc(x,180,6,0,2*Math.PI);ctx.fill();
    }
  });
}

export function windowView() {
  return canvas(560,416,(ctx,w,h)=>{
    const sky=ctx.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,'#8ba6b4');
    sky.addColorStop(.55,'#d2d9c5');
    sky.addColorStop(1,'#f1d8ab');
    ctx.fillStyle=sky;
    ctx.fillRect(0,0,w,h);
    const rng=randomFrom(457);
    for(let x=0;x<w;){
      const width=28+rng()*56, height=88+rng()*133;
      ctx.fillStyle=x%3?'#aebcba':'#d1c7b5';
      ctx.fillRect(x,h-height,width,height);
      ctx.fillStyle='#dce0ce';
      for(let y=h-height+19;y<h-28;y+=18){
        for(let offset=5;offset<width-7;offset+=12){
          if(rng()>.37) ctx.fillRect(x+offset,y,5,6);
        }
      }
      x+=width+rng()*12;
    }
    for(let i=0;i<48;i++){
      const x=rng()*w, y=h-12+rng()*50, r=19+rng()*45;
      ctx.fillStyle=['#7d987b','#9aaa81','#bac09a','#90a182'][i%4];
      ctx.beginPath();
      ctx.ellipse(x,y,r,r*.83,0,0,Math.PI*2);
      ctx.fill();
    }
  });
}

export function curtain(left) {
  return canvas(160,414,(ctx,w,h)=>{
    if(!left){
      ctx.translate(w,0);
      ctx.scale(-1,1);
    }
    ctx.beginPath();
    ctx.moveTo(7,0);
    ctx.lineTo(153,0);
    ctx.bezierCurveTo(143,125,113,166,71,209);
    ctx.bezierCurveTo(51,276,73,348,103,412);
    ctx.lineTo(8,412);
    ctx.bezierCurveTo(18,302,22,120,7,0);
    ctx.closePath();
    ctx.save();
    ctx.clip();
    ctx.fillStyle='#c5a487';
    ctx.fillRect(0,0,w,h);
    for(let i=0;i<8;i++){
      const x=12+i*19;
      ctx.strokeStyle=i%2?'#d9bda0':'#9d7d70';
      ctx.lineWidth=i%2 ? 6 : 4;
      ctx.beginPath();
      ctx.moveTo(x,0);
      ctx.bezierCurveTo(x*.94,115,32+i*6,190,31+i*6,210);
      ctx.bezierCurveTo(23+i*5,277,32+i*6,358,29+i*11,420);
      ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle='#806351';
    ctx.lineWidth=2;
    ctx.stroke();
    ctx.fillStyle='#a48568';
    ctx.fillRect(20,202,54,9);
  });
}

export function windowLaundry(kind) {
  return canvas(186,180,ctx=>{
    const [cloth,fold]={
      shirt:['#bfcdda','#879ead'], camisole:['#f0c1b5','#c68c88'],
      shorts:['#b5bb9a','#7f876a'], towel:['#e2d2a5','#b79d7e']
    }[kind];
    ctx.strokeStyle='#9c7e68';
    ctx.lineWidth=4;
    ctx.beginPath();
    ctx.moveTo(91,7);
    ctx.quadraticCurveTo(112,9,92,30);
    ctx.lineTo(38,55);
    ctx.lineTo(147,55);
    ctx.lineTo(92,30);
    ctx.stroke();
    const outlines={
      shirt:[[18,76],[43,50],[68,42],[82,52],[104,52],[116,42],[142,50],[168,76],[147,104],[128,92],[127,172],[58,172],[58,92],[39,104]],
      camisole:[[53,46],[68,46],[74,70],[111,70],[117,46],[132,46],[139,166],[47,166]],
      shorts:[[46,58],[141,58],[150,150],[105,153],[93,111],[80,153],[35,150]],
      towel:[[44,46],[145,49],[146,173],[43,168]]
    };
    ctx.beginPath();
    outlines[kind].forEach(([x,y],i)=> i ? ctx.lineTo(x,y):ctx.moveTo(x,y));
    ctx.closePath();
    ctx.fillStyle=cloth;
    ctx.strokeStyle=fold;
    ctx.lineWidth=3;
    ctx.fill();
    ctx.stroke();
    ctx.save();
    ctx.clip();
    ctx.strokeStyle=fold;
    ctx.lineWidth=2;
    for(const x of [56,78,104,127]){
      ctx.beginPath();
      ctx.moveTo(x,107);
      ctx.quadraticCurveTo(x+4,145,x+2,166);
      ctx.stroke();
    }
    ctx.restore();
  });
}

export function tabletopToy(rabbit) {
  return canvas(180,206,ctx=>{
    const fur=rabbit?'#edd9bd':'#b88d71';
    const dark=rabbit?'#b98583':'#785c4b';
    const part=(x,y,w,h,angle=0)=>{
      ctx.fillStyle=fur;
      ctx.strokeStyle=dark;
      ctx.lineWidth=4.5;
      ctx.beginPath();
      ctx.ellipse(x,y,w,h,angle,0,Math.PI*2);
      ctx.fill();
      ctx.stroke();
    };
    part(61,50,rabbit?18:24,rabbit?42:24,-.18);
    part(121,50,rabbit?18:24,rabbit?42:24,.16);
    part(92,152,44,38);
    part(61,181,26,17,-.20);
    part(122,181,25,17,.20);
    part(91,105,59,47);
    ctx.fillStyle='#5a4541';
    for(const x of [70,114]){
      ctx.beginPath();
      ctx.arc(x,102,5,0,Math.PI*2);
      ctx.fill();
    }
    ctx.fillStyle='#c78079';
    for(const x of [62,122]){
      ctx.beginPath();
      ctx.ellipse(x,117,10,5,0,0,Math.PI*2);
      ctx.fill();
    }
    ctx.fillStyle='#80584f';
    ctx.beginPath();
    ctx.ellipse(92,112,6,4,0,0,Math.PI*2);
    ctx.fill();
    ctx.strokeStyle='#80584f';
    ctx.beginPath();
    ctx.moveTo(86,120);
    ctx.quadraticCurveTo(92,127,99,120);
    ctx.stroke();
    ctx.fillStyle=rabbit?'#a4ab85':'#b87d7c';
    ctx.beginPath();
    ctx.moveTo(73,140);
    ctx.lineTo(111,142);
    ctx.lineTo(105,153);
    ctx.lineTo(77,151);
    ctx.fill();
  });
}

export function dramaScreen() {
  return canvas(568,340,(ctx,w,h)=>{
    const paper=ctx.createLinearGradient(0,0,w,h);
    paper.addColorStop(0,'#3b4d61');
    paper.addColorStop(1,'#242735');
    ctx.fillStyle=paper;
    ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#f4e3b2';
    ctx.font='800 99px "Microsoft YaHei","SimHei",sans-serif';
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    ctx.fillText('极限挑战',w/2,h/2+3,w*.88);
  });
}
