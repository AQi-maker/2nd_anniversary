import { canvas, randomFrom } from './art.mjs';

export function shanghaiFloor(kind, scale) {
  return canvas(1536, 1536, (ctx, size) => {
    const w = 1024, h = 1024;
    const extra = (1 / scale - 1) * 512;
    ctx.translate(size/2,size/2);
    ctx.scale(size*scale/w,size*scale/h);
    ctx.translate(-512,-512);
    const rng = randomFrom(193);
    const inks = {
      dinner: ['#dcd4b9', '#e8e0c8', '#dfdac5', '#e0dac9', '#d5cdb8'],
      bund: ['#797a85', '#737682', '#81808a', '#777680', '#8a8487'],
      yuyuan: ['#8b7c70', '#85776e', '#918271', '#8f8074', '#a0917e']
    }[kind];
    ctx.fillStyle = {dinner:'#9b9788',bund:'#525363',yuyuan:'#5b5151'}[kind];
    ctx.fillRect(-extra,-extra,w+2*extra,h+2*extra);
    const tile = kind === 'dinner' ? 40 : 23;
    for (let y = -extra; y < h+extra; y += tile) {
      for (let x = -extra-Math.abs(y / tile % 2) * tile / 2; x < w+extra; x += tile) {
        ctx.fillStyle = inks[Math.floor(rng() * inks.length)];
        ctx.fillRect(x, y, tile - 1, tile - 1);
        ctx.fillStyle='#ffefd831';
        ctx.fillRect(x+1, y+1, tile-3, 1);
      }
    }
    if (kind === 'dinner') {
      ctx.fillStyle = '#323639';
      ctx.fillRect(-extra,-extra,w+2*extra,328+extra);
      ctx.fillStyle = '#a4aa8c';
      ctx.fillRect(0, 329, w, 42);
      ctx.strokeStyle = '#b4a387';
      ctx.lineWidth = 2;
      ctx.strokeRect(40, 401, 944, 480);
      ctx.strokeRect(47, 408, 930, 466);
      ctx.fillStyle = '#b8b59c';
      ctx.beginPath();
      ctx.ellipse(512, 601, 208, 158, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#d8ceb7';
      ctx.stroke();
      ctx.save();
      ctx.translate(512,601);ctx.scale(1,.76);
      for(let i=0;i<56;i++){
        ctx.rotate(Math.PI/28);
        ctx.fillStyle=i%2?'#6b856b':'#f9e8bf';
        ctx.beginPath();ctx.ellipse(0,185,5.2,14,.48,0,Math.PI*2);ctx.fill();
      }
      ctx.restore();
      for (const x of [122,902]) {
        ctx.fillStyle='#78876a';
        ctx.fillRect(x-44,396,88,619);
        ctx.strokeStyle='#ead1a5';ctx.strokeRect(x-40,401,80,607);
        for(let y=442;y<1000;y+=51) {
          ctx.save();ctx.translate(x,y);ctx.rotate(.785);ctx.strokeRect(-13,-13,26,26);ctx.restore();
        }
      }
    } else if (kind === 'bund') {
      ctx.beginPath();
      ctx.moveTo(-extra,-extra);
      ctx.lineTo(w+extra,-extra);
      ctx.lineTo(w+extra,364);
      ctx.quadraticCurveTo(580,476,-extra,524);
      ctx.closePath();
      const water = ctx.createLinearGradient(0, 0, 70, 500);
      water.addColorStop(0, '#16243e');
      water.addColorStop(1, '#2e405c');
      ctx.fillStyle = water;
      ctx.fill();
      ctx.save();
      ctx.clip();
      for (let i = 0; i < 980; i++) {
        ctx.fillStyle = i % 6 === 0 ? '#a1896b65' : '#9aaac444';
        ctx.fillRect(rng() * w, rng() * 540, 1 + rng() * 38, .55 + rng());
      }
      for (const [x,color] of [[225,'#82bdff'],[370,'#f971b4'],[476,'#bb92fa'],[600,'#6be7ed'],[689,'#edcc8b'],[805,'#89a8fd']]) {
        for (let i = 0; i < 54; i++) {
          const y = 244 + rng() * 210;
          const spread = (y - 244) * .25 + 9;
          ctx.globalAlpha = (.31 + rng() * .31) * (1 - (y - 244) / 235);
          ctx.fillStyle = color;
          ctx.fillRect(x + (rng() - .5) * spread, y, 2 + rng() * spread * .8, 1 + rng() * 2.35);
        }
      }
      ctx.restore();
      ctx.strokeStyle = '#b6a387';
      ctx.lineWidth = 11;
      ctx.beginPath();
      ctx.moveTo(0, 518);
      ctx.quadraticCurveTo(580, 478, w, 393);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(-extra,-extra);
      ctx.lineTo(w+extra,-extra);
      ctx.lineTo(w+extra,250);
      ctx.bezierCurveTo(805,485,400,522,-extra,404);
      ctx.closePath();
      ctx.fillStyle = '#303936';
      ctx.fill();
      ctx.save();
      ctx.clip();
      for (let i = 0; i < 700; i++) {
        ctx.fillStyle = i % 5 === 0 ? '#df9a595c' : '#d3cd9d27';
        ctx.fillRect(rng() * w, rng() * 515, 2 + rng() * 25, .5 + rng());
      }
      ctx.restore();
      ctx.strokeStyle = '#897e66';
      ctx.lineWidth = 9;
      ctx.stroke();
    }
    if(kind!=='dinner') {
      const bund=kind==='bund';
      for(const z of [527,774]) {
        ctx.fillStyle=bund?'#44495b':'#68554c';
        ctx.fillRect(-extra,z,w+2*extra,24);
        ctx.fillStyle=bund?'#b5a088':'#c8ac82';
        ctx.fillRect(-extra,z+2,w+2*extra,2);
        ctx.fillRect(-extra,z+20,w+2*extra,2);
        for(let x=-150;x<1200;x+=24){
          ctx.save();ctx.translate(x,z+12);ctx.rotate(Math.PI/4);
          ctx.fillRect(-4,-4,8,8);ctx.restore();
        }
      }
      for(const x of [211,321,705,832]){
        const light=ctx.createRadialGradient(x,548,3,x,548,90);
        light.addColorStop(0,'#ffc47688');light.addColorStop(1,'#dd975500');
        ctx.fillStyle=light;ctx.fillRect(x-90,458,180,180);
      }
      for(let i=0;i<180;i++){
        const x=117+rng()*790,y=491+rng()*441;
        ctx.fillStyle=bund?'#ddb683a3':i%2?'#f6bd56ac':'#c97741bc';
        ctx.beginPath();ctx.ellipse(x,y,2+rng()*4,1.8,rng()*Math.PI,0,Math.PI*2);ctx.fill();
      }
    }
    for (let i = 0; i < 24000; i++) {
      ctx.fillStyle = i % 2 ? '#65574518' : '#fff5df21';
      ctx.fillRect(rng() * w, rng() * h, .6 + rng() * 2, .5 + rng());
    }
  });
}

export function skylineStock(layer, preset = 'dinner') {
  const buildings = [];
  const rng = randomFrom(970 + layer * 75);
  for (let x = 0; x < 1050;) {
    const w = 31 + rng() * 63;
    const h = 76 + rng() * (layer === 2 ? 178 : 235);
    const cap = rng() > .52;
    const windows = [];
    for (let y = 352 - h + 15; y < 340; y += 11) {
      for (let offset = 8; offset < w - 7; offset += 9) {
        const value = rng();
        if (value > .18) windows.push([Math.round(x + offset), Math.round(y), value]);
      }
    }
    const color = ['#a5d8ff','#ed8ec7','#92ddd9','#d5a9fc','#f6cc90'][buildings.length % 5];
    buildings.push({x,w,h,cap,windows,color});
    x += w - 1 + rng() * 13;
  }
  const silhouettes = canvas(1050, 352, (ctx) => {
    const face = ['#25344e', '#283953', '#344865'][layer];
    const outline = ['#354762', '#425474', '#4b5d78'][layer];
    for (const {x,w,h,cap,windows} of buildings) {
      ctx.fillStyle = outline;
      if (cap) {
        ctx.fillRect(x + w * .38, 345 - h, w * .24, 13);
        ctx.fillRect(x + w * .50, 330 - h, 1.4, 16);
      }
      ctx.fillRect(x, 352 - h, w, h);
      ctx.fillStyle = face;
      ctx.fillRect(x + 1.4, 354 - h, w - 6, h);
      ctx.fillStyle = '#7184a14c';
      for (const [wx,wy,v] of windows) {
        if (v < .72) ctx.fillRect(wx, wy, 3, 3.4);
      }
    }
  });
  const windows = canvas(1050, 352, (ctx) => {
    const bund = preset === 'bund';
    for (const [i,building] of buildings.entries()) {
      const {x,w,h,color} = building;
      if (bund && i % 3 !== 1) {
        ctx.fillStyle = color + '8c';
        ctx.fillRect(x + 2, 353 - h, w - 7, 2.9);
        ctx.fillRect(x + w - 6, 356 - h, 1.8, h * .82);
        ctx.fillRect(x + 5, 354 - h + h * .38, w - 12, 2.5);
      }
      for (const [wx,wy,v] of building.windows) {
        if (v < (bund ? .44 : .35)) continue;
        ctx.fillStyle = bund ? (v > .83 ? '#ffe9b6' : color) :
          (v > .70 ? '#ffe0a5' : v > .52 ? '#e8af72' : '#b4c6ea');
        ctx.fillRect(wx, wy, v > .78 ? 5.6 : 4.3, v > .69 ? 5.7 : 4.6);
      }
    }
  });
  return {silhouettes, windows};
}

export function dinnerSky() {
  return canvas(1370, 406, (ctx,w,h) => {
    const sky = ctx.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,'#151e38');
    sky.addColorStop(.56,'#263451');
    sky.addColorStop(1,'#43526c');
    ctx.fillStyle = sky;
    ctx.fillRect(0,0,w,h);
    const rng = randomFrom(512);
    for (let i=0;i<4000;i++) {
      ctx.fillStyle = i % 2 ? '#91a7bf10' : '#060e2816';
      ctx.fillRect(rng()*w,rng()*h,1 + rng()*2,1);
    }
  });
}

export function landmarkLights(image, type) {
  return canvas(image.width, image.height, (ctx,w,h) => {
    const rng = randomFrom(104);
    const lines = (color, width, points) => {
      ctx.beginPath();
      ctx.moveTo(points[0][0] * w,points[0][1] * h);
      for (const [x,y] of points.slice(1)) ctx.lineTo(x * w,y * h);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineJoin = 'round';
      ctx.stroke();
    };
    const halo = (color,x,y,radius) => {
      const glow = ctx.createRadialGradient(x*w,y*h,0,x*w,y*h,radius*h);
      glow.addColorStop(0,color+'de');
      glow.addColorStop(.52,color+'56');
      glow.addColorStop(1,color+'00');
      ctx.fillStyle = glow;
      ctx.fillRect(x*w-radius*h,y*h-radius*h,radius*h*2,radius*h*2);
    };
    const led = (color,points) => {
      lines(color+'33',7,points);
      lines(color,1.7,points);
    };
    if (type === 'pearl') {
      for (const [x,y,rx,ry] of [[.50,.207,.076,.022],[.50,.362,.173,.044],[.50,.736,.243,.060]]) {
        halo('#f47ad0',x,y,ry*1.52);
        ctx.beginPath();
        ctx.ellipse(x*w,y*h,rx*w,ry*h,0,0,Math.PI*2);
        ctx.strokeStyle = '#ffc0ee';
        ctx.lineWidth = 2.8;
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(x*w,y*h,rx*w,ry*h*.27,0,Math.PI,2*Math.PI);
        ctx.strokeStyle = '#ff95c7';
        ctx.stroke();
      }
      led('#ffe0f4',[[.5,.01],[.50,.17]]);
      led('#e7aafa',[[.425,.42],[.425,.668]]);
      led('#f9b3ed',[[.565,.42],[.57,.671]]);
    } else if (type === 'tower' || type === 'financial') {
      const tower = type === 'tower';
      const ribbon = tower
        ? [[.58,.023],[.67,.13],[.61,.25],[.49,.34],[.47,.43],[.51,.51],[.65,.63],[.78,.77],[.83,.91],[.70,.97]]
        : [[.154,.018],[.285,.165],[.49,.76],[.71,.17],[.845,.02]];
      led(tower ? '#88e9ff' : '#aaa9ff',ribbon);
      led(tower ? '#baa3ff' : '#81c8ff',tower ? [[.57,.02],[.47,.19],[.38,.4],[.26,.62],[.15,.88],[.14,.955]] : [[.16,.044],[.16,.94],[.84,.94],[.84,.044]]);
      for (let row = tower ? 2 : 9; row < 37; row++) {
        for (let col = 1; col < 9; col++) {
          const y = row / 38, x = .05 + col*.094;
          const value = rng();
          if (value < .59 || (tower && (x < .55-y*.44 || x > .68+y*.23))) continue;
          ctx.fillStyle = value > .88 ? '#f8ddbafa' : tower ? '#89dae4b0' : '#a7b3ffbc';
          ctx.fillRect(x*w,y*h,w*.058,h*.0065);
        }
      }
      for (const y of [.38,.63,.865]) {
        led(tower ? '#88def7' : '#c29ef5',[[tower ? .55-y*.44 : .17,y],[tower ? .67+y*.23 : .83,y]]);
      }
    } else if (type === 'pavilion') {
      for (const [start,end,y] of [[.24,.78,.409],[.16,.85,.689]]) {
        for (let x = start; x < end; x += .083) {
          halo('#f29a46',x,y,.069);
          ctx.fillStyle = '#fbc879';
          ctx.fillRect(x*w,y*h,w*.023,h*.059);
          ctx.fillStyle = '#ffe0a3';
          ctx.fillRect((x+.004)*w,(y+.009)*h,w*.014,h*.040);
        }
        led('#f4bc76',[[start-.05,y+.077],[end+.026,y+.077]]);
      }
    } else {
      for (const y of [.65,.74,.82,.925]) {
        for (const x of [.11,.20,.41,.49,.59,.79,.87]) {
          halo('#eba956',x,y,.034);
          ctx.fillStyle = '#ffdb9b';
          ctx.fillRect(x*w-.011*w,y*h-.017*h,w*.022,h*.034);
        }
      }
      halo('#edba71',.505,.305,.070);
    }
    ctx.globalCompositeOperation = 'destination-in';
    ctx.drawImage(image,0,0,w,h);
  });
}

function warmWindow(ctx,x,y,w,h,arched = false) {
  ctx.fillStyle = '#3c2526';
  ctx.fillRect(x-3,y-3,w+6,h+6);
  const glass = ctx.createLinearGradient(x,y,x,y+h);
  glass.addColorStop(0,'#9b4b35');
  glass.addColorStop(.52,'#dd8d49');
  glass.addColorStop(1,'#f6cc87');
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.roundRect(x,y,w,h,arched ? [w*.50,w*.50,0,0] : 0);
  ctx.fill();
  ctx.fillStyle = '#824431';
  ctx.fillRect(x+w*.46,y+3,w*.097,h-3);
  ctx.fillRect(x,y+h*.39,w,h*.051);
  ctx.fillRect(x,y+h*.66,w,h*.051);
}

export function classicalFacade(domed) {
  return canvas(620, 460, (ctx,w,h) => {
    const stone = ctx.createLinearGradient(44,27,580,408);
    stone.addColorStop(0,'#ac907e');
    stone.addColorStop(.48,domed ? '#9a7571' : '#b09982');
    stone.addColorStop(1,'#716266');
    ctx.fillStyle = stone;
    ctx.fillRect(18,104,w-36,h-114);
    ctx.fillRect(75,80,w-150,25);
    ctx.fillStyle = '#655059';
    ctx.fillRect(11,101,w-22,15);
    if (domed) {
      ctx.fillRect(227,68,166,24);
      ctx.beginPath();
      ctx.ellipse(310,70,75,63,0,Math.PI,2*Math.PI);
      ctx.fill();
      ctx.strokeStyle = '#a18d77';
      ctx.lineWidth = 4;
      for (const r of [22,46,67]) {
        ctx.beginPath();
        ctx.ellipse(310,70,r,61,0,Math.PI,2*Math.PI);
        ctx.stroke();
      }
    } else {
      ctx.beginPath();
      ctx.moveTo(158,103);
      ctx.lineTo(310,18);
      ctx.lineTo(463,103);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#c2a187';
      ctx.lineWidth = 7;
      ctx.stroke();
      ctx.fillStyle = '#ad8b72';
      ctx.beginPath();
      ctx.ellipse(310,70,18,12,0,0,Math.PI*2);
      ctx.fill();
    }
    for (let y=132;y<445;y+=18) {
      ctx.fillStyle = '#55424b62';
      ctx.fillRect(22,y,576,1.7);
    }
    for (const y of [136,242,326,423]) {
      ctx.fillStyle = '#604b53';
      ctx.fillRect(15,y,590,11);
      ctx.fillStyle = '#b3977c';
      ctx.fillRect(15,y,590,4);
    }
    for (const [i,x] of [48,126,204,282,360,438,516].entries()) {
      warmWindow(ctx,x+11,170,38,62,true);
      warmWindow(ctx,x+13,269,32,45);
      warmWindow(ctx,x+8,352,44,64,true);
      ctx.fillStyle = i % 2 ? '#ad917c' : '#9c8273';
      ctx.fillRect(x-5,149,9,173);
      ctx.fillStyle = '#c0a587';
      ctx.fillRect(x-5,148,13,5);
    }
    ctx.fillStyle = '#96796e';
    ctx.fillRect(9,432,w-18,21);
    ctx.fillStyle = '#ba997f';
    ctx.fillRect(9,432,w-18,5);
  });
}

function eave(ctx,y,x,w,deep) {
  const edge = (offset) => {
    ctx.moveTo(x,y+offset-24);
    ctx.bezierCurveTo(x + w*.11,y+offset+34,x+w*.18,y+offset-8,x+w*.5,y+offset-37);
    ctx.bezierCurveTo(x + w*.82,y+offset-8,x+w*.89,y+offset+34,x+w,y+offset-24);
  };
  ctx.beginPath();
  edge(0);
  ctx.bezierCurveTo(x+w*.92,y+deep+23,x+w*.75,y+deep+7,x+w*.5,y+deep+1);
  ctx.bezierCurveTo(x+w*.25,y+deep+7,x+w*.08,y+deep+23,x,y-24);
  ctx.fillStyle = '#3a3d49';
  ctx.fill();
  for (const [offset,color,width] of [[0,'#a48370',4],[10,'#73707a',3],[19,'#827064',2.2]]) {
    ctx.beginPath();
    edge(offset);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  for (let i=1;i<30;i++) {
    const k = i / 30;
    const step = x + w*k;
    ctx.strokeStyle = '#211d2c69';
    ctx.beginPath();
    ctx.moveTo(step,y-21+49*Math.abs(k-.5));
    ctx.lineTo(step+3,y+deep+5);
    ctx.stroke();
  }
}

export function gardenFacade(upperStorey) {
  return canvas(660, 464, (ctx,w) => {
    const base = upperStorey ? 93 : 209;
    ctx.fillStyle = '#76514d';
    ctx.fillRect(48,base,w-96,442-base);
    ctx.fillStyle = '#ae775e';
    ctx.fillRect(64,base+28,w-128,393-base);
    if (upperStorey) {
      for (const x of [128,206,284,362,440]) warmWindow(ctx,x,134,58,68);
      eave(ctx,74,38,584,39);
    }
    for (const [i,x] of [87,164,241,318,395,472,549].entries()) {
      warmWindow(ctx,x,262,36,i % 3 === 1 ? 138 : 110,true);
      ctx.fillStyle = '#744039';
      ctx.fillRect(x-14,247,9,174);
      ctx.fillStyle = '#ad7050';
      ctx.fillRect(x-14,248,2,160);
    }
    eave(ctx,218,11,638,25);
    ctx.fillStyle = '#695553';
    ctx.fillRect(34,420,w-68,35);
    ctx.fillStyle = '#b09375';
    ctx.fillRect(36,420,w-72,6);
    ctx.fillRect(54,447,w-108,5);
  });
}

export function redLantern(glowOnly = false) {
  return canvas(120, 236, (ctx) => {
    if (glowOnly) {
      const amber = ctx.createRadialGradient(57,106,2,57,106,42);
      amber.addColorStop(0,'#ffcf938e');
      amber.addColorStop(.64,'#fa9c5464');
      amber.addColorStop(1,'#f4944900');
      ctx.fillStyle = amber;
      ctx.fillRect(15,64,84,84);
      return;
    }
    ctx.fillStyle = '#755042';
    ctx.fillRect(57, 0, 5, 60);
    ctx.fillRect(57, 153, 5, 66);
    ctx.fillStyle = '#934137';
    ctx.beginPath();
    ctx.ellipse(60, 111, 55, 47, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c25342';
    ctx.beginPath();
    ctx.ellipse(58, 107, 47, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f09a61';
    ctx.lineWidth = 2;
    for (const w of [10, 26, 41]) {
      ctx.beginPath();
      ctx.ellipse(59, 110, w, 42, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#e5b171';
    ctx.fillRect(37, 65, 45, 6);
    ctx.fillRect(40, 150, 40, 6);
    for (let x = 53; x <= 65; x += 3) ctx.fillRect(x, 206, 1.8, 29);
  });
}

export function flowerTops() {
  return canvas(530, 190, (ctx) => {
    const rng = randomFrom(662);
    for (let i = 0; i < 50; i++) {
      const x = 16 + rng() * 498, y = 18 + rng() * 119;
      const size = 6 + rng() * 9;
      ctx.strokeStyle = i % 2 ? '#4e6b4f' : '#678967';
      ctx.beginPath();
      ctx.moveTo(x - 13, 178);
      ctx.lineTo(x, y);
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = '#618163';
      ctx.beginPath();
      ctx.ellipse(x - 6, y + 23, size * 1.35, size * .49, -.65, 0, Math.PI * 2);
      ctx.fill();
      if (i % 3 === 0) continue;
      ctx.fillStyle = ['#f1dec4', '#e6b6ae', '#f1ead8', '#b69bb0'][i % 4];
      for (let n = 0; n < 5; n++) {
        const angle = n * Math.PI * .4;
        ctx.beginPath();
        ctx.ellipse(x + Math.cos(angle) * size * .63, y + Math.sin(angle) * size * .63,
          size * .63, size * .42, angle, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#c99b65';
      ctx.beginPath();
      ctx.arc(x, y, size * .27, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}
