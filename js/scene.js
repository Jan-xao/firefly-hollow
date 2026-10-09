(() => {
  "use strict";
  const W = 768, H = 512;
  const shopPos = { x: 510, y: 268 };
  const mailPos = { x: 414, y: 232 };
  const plots = Array.from({length:6}, (_,n) => ({
    x: 319 + (n % 3) * 55 + Math.floor(n / 3) * 28,
    y: 334 - (n % 3) * 14 + Math.floor(n / 3) * 24
  }));
  const {poly, rect} = Pixel;
  const clamp = (x,l,h) => Math.max(l, Math.min(h,x));
  function random(seed) {
    return () => {seed = (Math.imul(1664525,seed) + 1013904223) >>> 0; return seed / 4294967296;};
  }
  function buffer(w,h) {
    const c = document.createElement("canvas"); c.width=w; c.height=h; return c;
  }
  function line(g, x1,y1,x2,y2,color) {
    let x=Math.round(x1), y=Math.round(y1);
    const endX=Math.round(x2), endY=Math.round(y2);
    const dx=Math.abs(endX-x), sx=x<endX?1:-1, dy=-Math.abs(endY-y), sy=y<endY?1:-1;
    let err=dx+dy;
    g.fillStyle=color;
    for (;;) {
      g.fillRect(x,y,1,1);
      if (x===endX && y===endY) break;
      const twice=2*err;
      if(twice>=dy){err+=dy;x+=sx;}
      if(twice<=dx){err+=dx;y+=sy;}
    }
  }
  function glow(g,x,y,r,inner,outer="rgba(255,196,97,0)") {
    const a=g.createRadialGradient(x,y,0,x,y,r); a.addColorStop(0,inner); a.addColorStop(1,outer);
    g.fillStyle=a;g.fillRect(x-r,y-r,r*2,r*2);
  }
  const windowShapes = [
    [[195,158],[222,166],[222,195],[195,190]],
    [[335,98],[352,94],[352,110],[335,115]],
    [[354,158],[377,151],[377,178],[354,185]],
    [[302,190],[309,182],[315,189],[309,195]],
    [[326,166],[335,162],[335,173],[327,176]],
    [[453,137],[469,137],[468,149],[457,152]]
  ];
  const lights = [[208,177,25],[344,105,16],[366,167,27],[309,190,13],[331,169,19],[461,143,30]];
