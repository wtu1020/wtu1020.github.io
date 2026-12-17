// The paths use the original 1942 × 809 textile artwork as their coordinate space.
(() => {
  if (!window.ResizeObserver || !window.IntersectionObserver) return;
  const hero = document.querySelector('.campusHero');
  const slides = hero?.querySelector('.campusSlides');
  if (!slides) return;
  function attach(canvas) {
    const image = slides.querySelector('.campusSlide img');
    if (!image) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const TAU = Math.PI * 2;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const small = matchMedia('(max-width:760px)');
    const outline = new Path2D('M967 715Q1006 529 1031 353Q1010 226 1127 190L1218 149L1217 67Q1261 10 1396 21L1405 101Q1481 132 1533 150Q1597 168 1597 269L1596 351Q1615 469 1662 610L1727 749L1644 791L1524 556L1497 466L1477 581L1510 727Q1342 820 1102 747L1121 558L1095 603L1056 784L973 766Z');
    const outside = new Path2D(outline);
    outside.rect(-100,-100,2200,1100);
    const threads = [
      'M1220 68Q1236 95 1285 75Q1306 104 1285 206C1264 285 1246 329 1258 387S1261 480 1243 541L1217 678L1202 779',
      'M1446 130C1352 146 1305 206 1273 286C1253 335 1277 402 1273 443Q1276 479 1267 501L1231 680L1217 778',
      'M1494 189C1471 244 1486 287 1498 368S1515 477 1547 498Q1579 519 1563 577C1546 627 1579 672 1641 696L1671 773',
      'M1686 758Q1661 688 1597 621Q1563 589 1594 527C1610 485 1530 458 1532 312',
      'M1024 376C1058 220 1163 263 1228 166L1252 98'
    ].map(d => {
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.setAttribute('d', d);
      const length = p.getTotalLength();
      return Array.from({length: 201}, (_,i)=>p.getPointAtLength(length*i/200));
    });
    // Reuse a small radial sprite for all luminous highlights.
    const light = document.createElement('canvas');
    light.width = light.height = 96;
    const brush = light.getContext('2d');
    const glow = brush.createRadialGradient(48,48,0,48,48,48);
    for (const [stop,color] of [[0,'#fff'],[.09,'#cfffff'],[.23,'#36edffe0'],[.48,'#009dff52'],[1,'#007aff00']]) glow.addColorStop(stop,color);
    brush.fillStyle = glow;
    brush.fillRect(0,0,96,96);
    function spark(x,y,r,a) {
      ctx.globalAlpha = a;
      ctx.drawImage(light,x-r,y-r,r*2,r*2);
      ctx.globalAlpha = 1;
    }
    let width,height,scale,left,top,ratio,frame=0,visible=false,elapsed=0,last=0;
    function size() {
      width = slides.clientWidth;
      height = slides.clientHeight;
      if (!height || !width) return;
      ratio = Math.min(devicePixelRatio,small.matches ? 1.6 : 1.35,2100/width);
      canvas.width = Math.round(width*ratio);
      canvas.height = Math.round(height*ratio);
      scale = Math.max(width/1942,height/809);
      const [x,y] = getComputedStyle(image).objectPosition.split(' ').map(parseFloat);
      left = (width-1942*scale)*x/100;
      top = (height-809*scale)*y/100;
    }
    function wave(t) {
      // Perspective projection of a gently deforming mesh of optical fibres.
      const rows = small.matches ? 12 : 23;
      const cols = small.matches ? 56 : 126;
      const step = width/cols;
      for(let j=0;j<rows;j++) {
        const z=j/rows;
        const drift=(t*.72+z*3.4);
        const opacity=.18+.22*Math.pow(Math.sin(z*5+t*.46),2);
        ctx.strokeStyle='rgba(49,160,255,'+opacity+')';
        ctx.lineWidth=.55+z*.45;
        ctx.fillStyle='#7bdaff';
        ctx.beginPath();
        for(let i=0;i<=cols;i++) {
          const u=i/cols;
          const x=step*i;
          const y=height*(.855+.144*z*z+.07*Math.sin(u*11+drift)+.04*Math.sin(u*15-t*.6+3*z)
            -.18*Math.exp(-Math.pow((u-.48)*9,2))*(.65+.35*Math.cos(drift)) );
          ctx.lineTo(x,y);
          if(i%3===0) ctx.fillRect(x,y,1.2,1.2);
          if(j%4===0 && i===Math.floor(((t*.084+j*.139)%1)*cols)) spark(x,y,7,.85);
        }
        ctx.stroke();
      }
    }
    // Work in the artwork's coordinate system, including when object-fit crops the sides.
    const sensors = [[1286,206],[1257,384],[1280,530],[1252,680],[1494,267],[1548,411],[1651,510]];
    const pointer = {x:0,y:0,active:false};
    function track(e) {
      if (e.pointerType !== 'mouse' || reduce.matches || !scale) return;
      const bounds = canvas.getBoundingClientRect();
      pointer.x = (e.clientX-bounds.left-left)/scale;
      pointer.y = (e.clientY-bounds.top-top)/scale;
      pointer.active = true;
    }
    function leave() { pointer.active = false; }
    hero.addEventListener('pointermove',track,{passive:true});
    hero.addEventListener('pointerleave',leave);
    function telemetry(t) {
      sensors.forEach(([x,y],i)=>{
        const near = pointer.active ? Math.max(0,1-Math.hypot(x-pointer.x,y-pointer.y)/240) : 0;
        const phase = ((t+5-i*.35)%5)/5;
        const pulse = Math.max(0,1-phase*3);
        spark(x,y,18+12*near+14*pulse,.45+near*.25+pulse*.3);
        ctx.strokeStyle='rgba(116,238,255,'+(.27+near*.45)+')';
        ctx.lineWidth=1.2;
        ctx.beginPath();
        ctx.arc(x,y,10+near*5,0,TAU);
        ctx.stroke();
        if(pulse>0){
          ctx.strokeStyle='rgba(122,239,255,'+pulse*.68+')';
          ctx.beginPath();
          ctx.arc(x,y,12+phase*100,0,TAU);
          ctx.stroke();
        }
      });
    }
    function fibres(t) {
      // A fan of fine light paths continues the weave from the sleeve.
      const count=small.matches ? 6 : 13;
      for(let i=0;i<count;i++){
        const z=i/(count-1);
        const offset=Math.sin(t*.55+z*3)*34;
        const end=225+z*465+offset;
        const y1=360+z*165+offset, y2=650-z*330-offset;
        ctx.strokeStyle=i%3===0?'#8a89ff66':'#4abbff55';
        ctx.lineWidth=i%3===0?1.5:.85;
        ctx.beginPath();
        ctx.moveTo(1555,405);
        ctx.bezierCurveTo(1720,y1,1810,y2,1990,end);
        ctx.stroke();
        if(i%2)continue;
        const u=(t*.19+z*1.7)%1,v=1-u;
        const point=(a,b,c,d)=>v*v*v*a+3*v*v*u*b+3*v*u*u*c+u*u*u*d;
        spark(point(1555,1720,1810,1990),point(405,y1,y2,end),10,.82);
      }
    }
    function draw(t) {
      ctx.setTransform(ratio,0,0,ratio,0,0);
      ctx.clearRect(0,0,width,height);
      ctx.globalCompositeOperation='lighter';
      ctx.save();
      ctx.translate(left,top);
      ctx.scale(scale,scale);
      ctx.clip(outside,'evenodd');
      spark(1370,395,695,.28+.07*Math.sin(t*.7));
      fibres(t);
      // Tilted trajectories curve behind the garment, never across the text.
      ctx.save();
      ctx.translate(1340,430);
      ctx.rotate(-.31);
      for(let n=0;n<3;n++){
        const a=481+n*25,b=240+n*20+12*Math.sin(t*.39+n);
        ctx.beginPath();
        ctx.ellipse(0,0,a,b,0,0,TAU);
        ctx.strokeStyle=n===0?'#54ccff75':'#508bff50';
        ctx.lineWidth=n===0?1.4:1;
        ctx.setLineDash(n===1?[2,10]:[]);
        ctx.stroke();
        ctx.setLineDash([]);
        const theta=(n===1?-1:1)*t*(.38+n*.06)+n*2;
        for(let j=0;j<2;j++){
          const end=theta+j*Math.PI;
          for(let k=0;k<12;k++){
            const f=end-(n===1?-1:1)*k*.027;
            spark(a*Math.cos(f),b*Math.sin(f),k===0?14:4,(12-k)/14);
          }
        }
      }
      ctx.restore();
      for(let i=0;i<75;i++){
        const x=843+(i*419%1110)+14*Math.sin(t*.34+i);
        const y=(i*123+840-(t*(8+i%12))%840)%840;
        spark(x,y,2+i%5,.42+.30*Math.sin(t*1.2+i*2));
      }
      ctx.setTransform(ratio,0,0,ratio,0,0);
      wave(t);
      ctx.restore();

      ctx.save();
      ctx.translate(left,top);
      ctx.scale(scale,scale);
      ctx.clip(outline);
      if(pointer.active) spark(pointer.x,pointer.y,220,.14);
      // A narrow travelling band reveals the knit texture without moving the image.
      const y=(t*120)%1220-180;
      const band=ctx.createLinearGradient(0,y-92,0,y+30);
      band.addColorStop(0,'#174dff00');
      band.addColorStop(.72,'#277fff23');
      band.addColorStop(.76,'#39dfff50');
      band.addColorStop(.78,'#1e97ff25');
      band.addColorStop(1,'#247bff00');
      ctx.fillStyle=band;
      ctx.fillRect(950,y-92,820,122);
      threads.forEach((points,n)=>{
        const progress=((t/(4+n*.38)+n*.345+.19)%1);
        const intensity=Math.min(1,progress*10,(1-progress)*10);
        const head=progress*200;
        for(let k=0;k<=26&&head>=k;k++) {
          const u=n%2 ? 200-head+k : head-k;
          const i=Math.min(199,Math.floor(u)), f=u-i;
          const a=points[i], b=points[i+1];
          spark(a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f,k===0?22:7,(1-k/27)*intensity*.84);
        }
      });
      telemetry(t);
      ctx.restore();
    }
    function tick(now){
      frame=requestAnimationFrame(tick);
      const delta=now-last;
      if(delta<(small.matches?48:32))return;
      elapsed+=Math.min(delta,75)/1000;
      last=now;
      draw(elapsed);
    }
    function update(){
      const running=visible&&!document.hidden&&!reduce.matches&&image.isConnected;
      canvas.hidden=reduce.matches;
      if(running&&!frame){last=performance.now();frame=requestAnimationFrame(tick)}
      if(!running&&frame){cancelAnimationFrame(frame);frame=0}
    }
    size();
    const resize = new ResizeObserver(size);
    resize.observe(slides);
    const view = new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()});
    view.observe(hero);
    reduce.addEventListener('change',update);
    document.addEventListener('visibilitychange',update);
    return () => {
      visible=false;
      update();
      hero.removeEventListener('pointermove',track);
      hero.removeEventListener('pointerleave',leave);
      view.disconnect();
      resize.disconnect();
      reduce.removeEventListener('change',update);
      document.removeEventListener('visibilitychange',update);
    };
  }
  let current, detach;
  function sync() {
    const canvas = slides.querySelector('.weaveFlow');
    if(current===canvas) return;
    detach?.();
    current=canvas;
    detach=canvas ? attach(canvas) : null;
  }
  new MutationObserver(sync).observe(slides,{childList:true});
  sync();
})();
