export function canvas(width, height, paint) {
  const image = document.createElement('canvas');
  image.width = width;
  image.height = height;
  paint(image.getContext('2d'), width, height);
  return image;
}

export async function loadArt(name) {
  const source = './assets/' + (name === 'garden-finale/lettering.png' ? name : name.replace(/\.png$/, '.webp'));
  const image = new Image();
  image.src = source;
  try {
    await image.decode();
    return image;
  } catch {
    const response = await fetch(source, {cache:'reload'});
    if (!response.ok) throw new Error('Could not load paper art: ' + name);
    try {
      return await createImageBitmap(await response.blob());
    } catch (cause) {
      throw new Error('Could not decode paper art: ' + name, {cause});
    }
  }
}

export function cutout(source, box = [0, 0, 1, 1], key = 'green') {
  const [x, y, w, h] = box;
  const leftEdge = Math.round(source.width * x), topEdge = Math.round(source.height * y);
  const width = Math.round(source.width * (x + w)) - leftEdge;
  const height = Math.round(source.height * (y + h)) - topEdge;
  const image = document.createElement('canvas');
  image.width = width;
  image.height = height;
  const ctx = image.getContext('2d', {willReadFrequently:true});
  ctx.drawImage(source, leftEdge, topEdge, width, height, 0, 0, width, height);
  const pixels = ctx.getImageData(0, 0, width, height);
  let left = width, right = 0, top = height, bottom = 0;
  for (let row = 0; row < height; row++) {
    for (let col = 0; col < width; col++) {
      const p = 4 * (row * width + col);
      const r = pixels.data[p], g = pixels.data[p + 1], b = pixels.data[p + 2];
      const spill = key === 'green' ? g - Math.max(r, b) : Math.min(r, b) - g;
      if (key === 'white' ? Math.min(r, g, b) > 240 && Math.max(r, g, b) - Math.min(r, g, b) < 15 : key && spill > 53) {
        pixels.data[p + 3] = 0;
      }
      if (pixels.data[p + 3] < 20) continue;
      left = Math.min(left, col);
      right = Math.max(right, col);
      top = Math.min(top, row);
      bottom = Math.max(bottom, row);
    }
  }
  ctx.putImageData(pixels, 0, 0);
  if (left >= right || top >= bottom) throw new Error('Empty card cutout');
  const croppedWidth = right - left + 1, croppedHeight = bottom - top + 1;
  return canvas(croppedWidth, croppedHeight, out => out.drawImage(image, left, top, croppedWidth, croppedHeight, 0, 0, croppedWidth, croppedHeight));
}

export function pose(source, column, row) {
  return cutout(source, [column / 4, row / 3, 1 / 4, 1 / 3], 'magenta');
}

export function selfiePrint(girl, boy) {
  const height = 320;
  const girlHeight = 285;
  const girlWidth = Math.round(girl.width * girlHeight / girl.height);
  const boyWidth = Math.round(boy.width * height / boy.height);
  return canvas(girlWidth + boyWidth - 27, height, ctx => {
    ctx.drawImage(boy, girlWidth - 27, 0, boyWidth, height);
    ctx.save();
    ctx.translate(girlWidth / 2 + 10, height);
    ctx.rotate(.07);
    ctx.drawImage(girl, -girlWidth / 2, -girlHeight, girlWidth, girlHeight);
    ctx.restore();
  });
}

export function duskPrint(tree, blue) {
  return canvas(tree.width, tree.height, (ctx, width, height) => {
    ctx.drawImage(tree, 0, 0);
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = blue;
    ctx.fillRect(0, 0, width, height);
  });
}

export function randomFrom(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function speckle(ctx, width, height, seed, count, color) {
  const rng = randomFrom(seed);
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) ctx.fillRect(rng() * width, rng() * height, 1 + rng() * 2.4, .7 + rng());
}

export const grassCenter = z => .8 + z * .15 - 1.1 * Math.sin((z + 2) * .29);

function stones(ctx, w, h, inks, mortar, step, rng) {
  ctx.fillStyle = mortar;
  ctx.fillRect(0, 0, w, h);
  for (let y = 0, row = 0; y < h; y += step, row++) {
    for (let x = row % 2 * -step; x < w; x += step * 2) {
      ctx.fillStyle = inks[Math.floor(rng() * inks.length)];
      ctx.fillRect(x + 1.2, y + 1.2, step * 2 - 2.4, step - 2.4);
      ctx.fillStyle = '#f4ead01f';
      ctx.fillRect(x + 1, y + step - 3, step * 2 - 2, 1.4);
    }
  }
}

function leaves(ctx, x, y, size, rotation, ink) {
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(rotation);
  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.ellipse(0,0,size,size*.4,0,0,2*Math.PI);
  ctx.fill();
  ctx.restore();
}

export function diskDesign(kind, radius, plantBorders = false) {
  return canvas(1400, 1400, (ctx, w, h) => {
    const rng = randomFrom(119);
    if (kind === 'park') {
      stones(ctx,w,h,['#d7a78f','#dcad93','#deb398','#cca391','#e5b69a','#d8ae9b'],'#ac7b69',23,rng);
      const center = w * .5;
      if (plantBorders) {
        for (const [a,b] of [[.02,.49],[.94,1.62],[2.07,2.81],[3.05,3.72],[4.02,5.24],[5.49,5.99]]) {
          ctx.fillStyle = '#847f57';
          ctx.beginPath();
          ctx.arc(center,center,704,a,b);
          ctx.arc(center,center,570,b,a,true);
          ctx.closePath();
          ctx.fill();
          for (let i=0;i<56;i++) {
            const angle = a+rng()*(b-a), r = 580+rng()*123;
            leaves(ctx,center+Math.cos(angle)*r,center+Math.sin(angle)*r,3+rng()*10,angle+rng()*2,
              ['#c6b28590','#5a67488b','#a3a27c98'][i%3]);
          }
        }
      }
      for (const [ring, width, ink] of [[495,48,'#b07861'],[494,31,'#e8c0a0'],[468,5,'#aa735b'],[612,16,'#e9c5a7'],[616,4,'#bb826e']]) {
        ctx.strokeStyle = ink;
        ctx.lineWidth = width;
        ctx.beginPath(); ctx.arc(center,center,ring,0,2*Math.PI); ctx.stroke();
      }
      for (let i = 0; i < 170; i++) {
        const a = rng() * Math.PI * 2, r = 584 + rng() * 105;
        leaves(ctx,center+Math.cos(a)*r,center+Math.sin(a)*r,2+rng()*9,a+rng()*3,
          ['#a86a4a80','#a4913070','#ab775490','#79805e60'][i%4]);
      }
      // Inlaid compass rose and scalloped borders in the promenade paving.
      ctx.save();
      ctx.translate(center+26,center+112);
      for(const [r,weight,color] of [[165,10,'#ae725e'],[155,8,'#f3d4ac'],[139,2,'#a97661'],[67,4,'#efcd9e']]){
        ctx.strokeStyle=color;ctx.lineWidth=weight;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke();
      }
      for(let i=0;i<16;i++) {
        ctx.rotate(Math.PI/8);
        const tip=i%2 ? -104 : -137;
        for(const side of [-1,1]) {
          ctx.fillStyle=side<0?'#f2ce9c':'#bf836b';
          ctx.beginPath();ctx.moveTo(0,tip);ctx.lineTo(side*12,-64);ctx.lineTo(0,-47);ctx.fill();
        }
      }
      ctx.restore();
      for (const side of [-1,1]) {
        const x=center+side*307;
        ctx.fillStyle='#848653';ctx.strokeStyle='#edc396';ctx.lineWidth=9;
        ctx.beginPath();ctx.ellipse(x,center+57,89,235,side*.17,0,Math.PI*2);ctx.fill();ctx.stroke();
        for(let i=0;i<370;i++) {
          const a=rng()*Math.PI*2, r=Math.sqrt(rng());
          const dy=Math.sin(a)*r*216;
          leaves(ctx,x+Math.cos(a)*r*81-dy*side*.17,center+57+dy,3+rng()*6,a,
            ['#63764d','#95a55f','#f5cd69','#d97c66','#ffebb5'][i%5]);
        }
      }
    } else if (kind === 'moon') {
      ctx.fillStyle = '#3d584f';
      ctx.fillRect(0,0,w,h);
      const grassInks = ['#55725d88','#81916a75','#354b4d98','#596d647f','#9c9c7760'];
      for (let i = 0; i < 630; i++) {
        leaves(ctx,rng()*w,rng()*h,3+rng()*11,rng()*Math.PI,grassInks[i%grassInks.length]);
      }
      ctx.lineWidth = 1.55;
      for (let i = 0; i < 10900; i++) {
        const x = rng()*w, y = rng()*h, height = 2 + rng()*8;
        ctx.strokeStyle = grassInks[i%grassInks.length];
        ctx.beginPath();
        ctx.moveTo(x,y);
        ctx.quadraticCurveTo(x + height*.14,y - height*.67,x + (rng()-.3)*height,y - height);
        ctx.stroke();
      }
      const wash = ctx.createRadialGradient(w * .54,h * .37,5,w * .54,h * .37,w * .54);
      wash.addColorStop(0,'#ffe5aa70'); wash.addColorStop(.48,'#d1bcbd20'); wash.addColorStop(1,'#24284065');
      ctx.fillStyle = wash; ctx.fillRect(0,0,w,h);
      ctx.save();
      ctx.translate(w*.612,h*.619);ctx.rotate(-.17);
      ctx.fillStyle='#e9bc90';ctx.fillRect(-79,-50,158,100);
      ctx.fillStyle='#ae514d87';
      for(let x=-78;x<79;x+=20)ctx.fillRect(x,-50,10,100);
      for(let y=-50;y<50;y+=20)ctx.fillRect(-79,y,158,10);
      ctx.strokeStyle='#fbe1b8';ctx.lineWidth=2;ctx.strokeRect(-76,-47,152,94);
      ctx.restore();
      for(let i=0;i<230;i++){
        const x=rng()*w,y=rng()*h;
        if(Math.abs(x-w*.5)<110 || (x>765&&x<950&&y>790&&y<940))continue;
        for(let p=0;p<5;p++) {
          const a=p*Math.PI*.4;
          leaves(ctx,x+Math.cos(a)*3,y+Math.sin(a)*3,3.6,a,i%3?'#f9d98f':'#f8ecd2');
        }
      }
      for(let i=0;i<114;i++) {
        const x = rng()*w, y = rng()*h;
        if (x > w*.31 && x < w*.63 && y < h*.72) continue;
        leaves(ctx,x,y,2+rng()*6,rng()*7,['#a68f6e6b','#95867469','#ccae7c6a'][i%3]);
      }
    } else {
      ctx.fillStyle = '#3b4c47';
      ctx.fillRect(0,0,w,h);
      for(let i=0;i<1300;i++) {
        const x=rng()*w,y=rng()*h,r=4+rng()*39;
        leaves(ctx,x,y,r,rng()*7,['#717d6748','#4b605666','#aaa07a38','#673d573b'][i%4]);
      }
      const px = z => (grassCenter(z) / (2 * radius) + .5) * w;
      const py = z => (z / (2 * radius) + .5) * h;
      const path = new Path2D();
      const start = -radius - 1, end = radius + 1, half = 1.72;
      path.moveTo(px(start) - w * half / (2*radius), py(start));
      for (let z=start+.15; z<=end; z+=.15) path.lineTo(px(z)-w*half/(2*radius),py(z));
      for (let z=end; z>=start; z-=.15) path.lineTo(px(z)+w*half/(2*radius),py(z));
      path.closePath();
      ctx.strokeStyle = '#b79f82'; ctx.lineWidth = 10; ctx.stroke(path);
      ctx.save();
      ctx.clip(path);
      stones(ctx,w,h,['#77717e','#887b82','#92868c','#837a82','#716a75'],'#a79896',22,rng);
      ctx.restore();
      for(let i=0;i<1150;i++) {
        const z = -radius + rng()*2*radius, side = i%2 ? -1 : 1;
        const x = px(z) + side * w/(2*radius)*(1.32+rng()*2.25);
        leaves(ctx,x,py(z),2+rng()*5,rng()*7,['#ee9da9bc','#ffc1adac','#dfb883b0'][i%3]);
      }
    }
    if (plantBorders) {
      const inks = kind==='moon' ? ['#d49842','#eab55c','#ae703f'] :
        kind==='park' ? ['#bb6339','#b8a14c','#e29343'] : ['#ce815f','#d2a36a','#bc816d'];
      const unit=w/(2*radius);
      for(let i=0;i<128;i++){
        const z=-6+rng()*15, side=i%2 ? 1 : -1;
        const x=kind==='grass' ? grassCenter(z)+side*(1.08+rng()*.87) : side*(2.9+rng()*4.65);
        if(kind==='moon' && x<5.55 && x>1.3 && z>2.18 && z<5.08) continue;
        const u=w/2+x*unit,v=h/2+z*unit,a=rng()*Math.PI,r=4+rng()*5;
        leaves(ctx,u+1,v+2,r,a,'#512f2640');
        leaves(ctx,u,v,r,a,inks[i%3]);
        leaves(ctx,u,v,r*.84,a,'#ffe4a24d');
      }
    }
    speckle(ctx,w,h,4,20000,'#f6e5cc26');
    speckle(ctx,w,h,9,8500,'#47363230');
  });
}

export function skyline(kind) {
  return canvas(1190, 540, (ctx, w, h) => {
    const park = kind === 'park';
    const contour = new Path2D('M0 523 L0 222 Q90 200 142 219 Q210 120 296 161 Q360 91 437 120 Q500 75 570 110 Q656 68 731 107 Q798 81 876 144 Q940 131 982 183 Q1070 170 1112 211 L1190 264 L1190 540 L0 540 Z');
    const sky = ctx.createLinearGradient(0,60,0,510);
    sky.addColorStop(0,park ? '#9b829b' : '#2d3b60');
    sky.addColorStop(.68,park ? '#e1a086' : '#5a6280');
    sky.addColorStop(1,park ? '#f1bd95' : '#888299');
    ctx.fillStyle = sky; ctx.fill(contour);
    ctx.save();
    ctx.clip(contour);
    if (park) {
      ctx.fillStyle = '#ffe1a4';
      ctx.beginPath(); ctx.arc(200,309,46,0,2*Math.PI); ctx.fill();
    }
    const rng = randomFrom(67);
    for(let i=0;i<31;i++) {
      ctx.fillStyle = park ? '#efc2af4f' : '#b5b6c325';
      ctx.beginPath();
      ctx.ellipse(rng()*w,128+rng()*255,22+rng()*130,5+rng()*13,-.035,0,2*Math.PI);
      ctx.fill();
    }
    ctx.fillStyle = park ? '#998e83' : '#546078';
    ctx.beginPath(); ctx.moveTo(0,398);
    for(let x=0;x<=w;x+=17) ctx.lineTo(x,410+rng()*30+Math.sin(x/115)*40);
    ctx.lineTo(w,h); ctx.lineTo(0,h); ctx.fill();
    if (!park) {
      for(const [x,y,width,levels] of [[36,330,183,3],[833,342,229,3],[1062,385,118,2]]) {
        ctx.fillStyle='#353f58'; ctx.fillRect(x,y,width,h-y);
        ctx.fillStyle='#858093'; ctx.fillRect(x-5,y,width+10,6);
        for(let row=0;row<levels;row++) for(let col=0;col<Math.floor(width/29);col++) {
          ctx.fillStyle = rng()>.55 ? '#c6a071' : '#4a5270';
          ctx.fillRect(x+11+col*29,y+20+row*37,12,14);
        }
      }
    }
    speckle(ctx,w,h,17,14500,'#f3d7bc29');
    ctx.restore();
  });
}

export function railing() {
  return canvas(620,190,ctx => {
    ctx.fillStyle = '#625650';
    ctx.fillRect(24,55,572,17);
    ctx.fillRect(26,127,569,11);
    for (let x=35;x<620;x+=62) ctx.fillRect(x,58,10,115);
    for (const x of [24,581]) {
      ctx.fillRect(x,37,16,153);
      ctx.fillStyle='#a2937a'; ctx.fillRect(x,34,16,11);
      ctx.beginPath(); ctx.arc(x+8,27,13,0,2*Math.PI); ctx.fill();
      ctx.fillStyle='#625650';
    }
    ctx.fillStyle='#c9af8a'; ctx.fillRect(24,54,572,3);
  });
}

export function lowGarden() {
  return canvas(470,210,(ctx,w,h) => {
    const rng = randomFrom(195);
    for (let layer=0;layer<3;layer++) for(let index=0;index<38;index++) {
      const x= 27+index*11, height=(Math.sin(x/82)*.25+.75)*(31+rng()*116);
      leaves(ctx,x,h-25-height*.49,height*.61,(rng()-.5)*2-1.5,
        ['#475c4e','#65795a','#878d67'][layer]);
    }
    for(let i=0;i<18;i++) {
      const x=36+rng()*400,y=136+rng()*39,r=4+rng()*3;
      ctx.fillStyle=i%3 ? '#edc199' : '#d28983';
      for(let petal=0;petal<5;petal++) {
        const angle=petal*Math.PI*2/5;
        ctx.beginPath(); ctx.arc(x+Math.cos(angle)*r,y+Math.sin(angle)*r,r*.67,0,Math.PI*2);ctx.fill();
      }
    }
  });
}

export function meadowPrint({ grass, shade, flowers }) {
  return canvas(410,144,(ctx,w,h) => {
    const rng = randomFrom(509);
    ctx.fillStyle = shade;
    ctx.beginPath();
    ctx.moveTo(10,h);
    ctx.quadraticCurveTo(52,127,107,131);
    ctx.quadraticCurveTo(158,120,215,131);
    ctx.quadraticCurveTo(300,118,402,h);
    ctx.fill();
    for (let i=0;i<78;i++) {
      const x = 21+rng()*(w-42), y = h-rng()*10, tall = 12+rng()*48;
      const lean = (rng()-.44)*35;
      ctx.fillStyle = i%3 ? grass : shade;
      ctx.beginPath();
      ctx.moveTo(x-3,y);
      ctx.quadraticCurveTo(x-2,y-tall*.55,x+lean,y-tall);
      ctx.quadraticCurveTo(x+5,y-tall*.57,x+4,y);
      ctx.fill();
    }
    for (let i=0;i<9;i++) {
      const x=34+rng()*(w-70),y=h-23-rng()*41,r=3.3+rng()*3;
      ctx.strokeStyle = shade;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x,y+29); ctx.quadraticCurveTo(x-3,y+11,x,y); ctx.stroke();
      for(let j=0;j<5;j++) {
        const a = j*Math.PI*.4;
        leaves(ctx,x+Math.cos(a)*r,y+Math.sin(a)*r,r,a,flowers[i%flowers.length]);
      }
      leaves(ctx,x,y,r*.52,0,'#e2ae71');
    }
  });
}

export const moonFace = () => canvas(560, 568, (ctx, w, h) => {
  ctx.fillStyle = '#ffebbb';
  ctx.beginPath();
  ctx.arc(280, 282, 276, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.clip();
  const rng = randomFrom(37);
  for (let i = 0; i < 50; i++) {
    const x = 95 + rng() * 395, y = 74 + rng() * 405, radius = 8 + rng() * 48;
    const shading = ctx.createRadialGradient(x, y, 4, x, y, radius);
    shading.addColorStop(0, i % 3 ? '#ae856d42' : '#fffbedb7');
    shading.addColorStop(1, '#a77d6100');
    ctx.fillStyle = shading;
    ctx.fillRect(x-radius, y-radius, radius*2, radius*2);
  }
  speckle(ctx,w,h,22,13000,'#8f634520');
  ctx.restore();
});

export const track = () => canvas(800, 420, ctx => {
  const route = new Path2D('M15 264 C 140 264 135 82 298 70 C 454 58 481 271 594 263 C 657 258 710 211 788 231');
  ctx.strokeStyle = '#976b5e';
  ctx.lineWidth = 7;
  for (const [x, top] of [[58,256],[115,232],[170,145],[225,96],[283,72],[337,77],[391,104],[447,166],[502,220],[555,257],[608,258],[663,239],[720,225],[775,230]]) {
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.lineTo(x, 419);
    ctx.moveTo(x, top+38);
    ctx.lineTo(x+32, Math.min(419, top+103));
    ctx.stroke();
  }
  ctx.strokeStyle = '#91443f';
  ctx.lineWidth = 25;
  ctx.stroke(route);
  ctx.strokeStyle = '#e29c7b';
  ctx.lineWidth = 10;
  ctx.stroke(route);
});

export const wheel = () => canvas(400, 428, ctx => {
  const x = 200, y = 180, radius = 150;
  ctx.strokeStyle = '#694b62';
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.moveTo(134, 427); ctx.lineTo(x,y); ctx.lineTo(268,427);
  ctx.stroke();
  ctx.lineWidth = 12;
  ctx.beginPath(); ctx.arc(x,y,radius,0,2*Math.PI); ctx.stroke();
  for (let i = 0; i < 10; i++) {
    const angle = i * Math.PI / 5;
    const px = x + Math.cos(angle)*radius, py = y + Math.sin(angle)*radius;
    ctx.strokeStyle = '#9a716c';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(px,py); ctx.stroke();
    ctx.fillStyle = i % 2 ? '#bf765e' : '#bb955b';
    ctx.fillRect(px-13,py-9,26,25);
  }
});

export function lantern() {
  return canvas(150, 290, ctx => {
    ctx.fillStyle = '#453738';
    ctx.fillRect(64, 74, 23, 216);
    ctx.fillRect(34, 45, 82, 91);
    ctx.fillRect(28, 32, 94, 13);
    ctx.fillStyle = '#ffd493';
    ctx.fillRect(46, 58, 58, 63);
    ctx.fillStyle = '#fae4b1';
    ctx.fillRect(47, 58, 25, 58);
    ctx.fillStyle = '#986946'; ctx.fillRect(74, 48, 7, 86);
  });
}
