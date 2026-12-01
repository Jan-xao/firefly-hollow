(() => {
  "use strict";
  const W = 768, H = 512;
  const shopPos = { x: 510, y: 268 };
  const mailPos = { x: 414, y: 232 };
  const bigWindmillPos = { x: 582, y: 312 };
  const mailboxSprite = Pixel.sprite([
    "...DDDDDD...",
    "..DBRRRRBD..",
    ".DBRROORRBD.",
    ".DDDDDDDDDD.",
    "..DBWWWWBD..",
    "..DBWDDWBD..",
    "..DBWWWWBD..",
    "..DDDDDDDD..",
    "....DBBD....",
    "....DBBD....",
    "....DBBD....",
    "....DBBD....",
    "...DDDDDD..."
  ]);
  const lotusUmbrella = Pixel.sprite([
    "...VVVVVV...",
    ".VVGLLLLGVV.",
    "VGLLHHJJLLGV",
    "VGGLLLLLLGGV",
    ".VVVVDDVVVV.",
    ".....DD.....",
    ".....DD.....",
    ".....DD....."
  ]);
  const shopStall = Pixel.sprite([
    "....DDDDDDDDDDDDDDDDDD....",
    "...DhhhWWOOOAAAWWWhhhhD...",
    "..DhhhhWWOOOAAAWWWhhhhhD..",
    ".DhhhhhWWOOOAAAWWWhhhhhhD.",
    ".DhhDhhDWDWDOODAAADWDhhDD.",
    "..DBN................NBD..",
    "..DBN...D............NBD..",
    "..DB...DYD..GL..PQ...NBD..",
    "..DB...DID.ORO.PZZP..NBD..",
    "..DB....D..OO..QQQ...NBD..",
    "..DDDDDDDDDDDDDDDDDDDDDD..",
    "..DBNNNNNNNNNNNNNNNNNNBD..",
    "..DBNRROOOOOOOOOOOORRNBD..",
    "..DBNRRAAYYYYYYYYAARRNBD..",
    "..DBBNNNNNNNNNNNNNNNNBBD..",
    "..DBBNNNNNNNNNNNNNNNNBBD..",
    "..DBB................BBD..",
    "..DBB................BBD..",
    "..DDD................DDD.."
  ]);
  const decorPos = {
    windmill: { x: 256, y: 276 },
    table:    { x: 456, y: 256 },
    lantern:  { x: 516, y: 328 },
    jar:      { x: 268, y: 368 }
  };
  const decorSprites = {
    windmillTower: Pixel.sprite([
      "....DDDD....","...DBNNBD...","...DBYYBD...","...DBNNBD...",
      "..DBNNNNBD..","..DBNDDNBD..","..DBNDDNBD..",".DBNNNNNNBD.",
      ".DBBNNNNBBD.",".DDDDDDDDDD."
    ]),
    table: Pixel.sprite([
      "..KKKK..DD..","..KWWK.DAAD.","..KGGK.DBBD.","DDDDDDDDDDDD",
      "RROOOOOOOORR","BNNNNNNNNNNB",".DDDDDDDDDD.","..DBB..BBD..",
      "..DBB..BBD..","..DDD..DDD.."
    ]),
    lantern: Pixel.sprite([
      "....KK....","..KKMMKK..",".KMGLEEMK.","KCCCCCCCCK",
      ".KKKKKKKK.","..KYYYYK..","..KYIIYK..","..KYYYYK..",
      ".KMEEEEMK.","..KMMMMK..","...KMMK...","..KMEEMK..",
      ".KGMMEEMK.",".KKKKKKKK."
    ]),
    jar: Pixel.sprite([
      "...DDDDDD...","..DBNNNNBD..","...DDDDDD...","..KCCCCCCK..",
      ".KCEEEEEECK.",".KCEEEEEECK.",".KCEEEEEECK.",".KCEEEEEECK.",
      ".KCEEEEEECK.",".KTMEEEEMTK.","..DDDDDDDD..","..DBNNNNBD..",
      "..DBBNNBBD..","...DDDDDD..."
    ])
  };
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
  function landscape(image, phase, lit = true) {
    const c=buffer(W,H), g=c.getContext("2d");
    g.imageSmoothingEnabled=true;g.imageSmoothingQuality="medium";g.drawImage(image,0,0,W,H);
    const tones = {
      dawn:["#e5c9b4","rgba(175,121,128,.075)",0.65],
      day:["#f6f2dc","rgba(142,164,123,.018)",0.25],
      dusk:["#92a6ac","rgba(19,47,55,.23)",1],
      night:["#667f98","rgba(15,31,56,.43)",1.45]
    };
    const [tint,wash,light]=tones[phase];
    g.globalCompositeOperation="multiply";rect(g,0,0,W,H,tint);
    g.globalCompositeOperation="source-over";rect(g,0,0,W,H,wash);
    if (lit) {
      g.save();
      g.beginPath();
      for(const shape of windowShapes) {
        shape.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();
      }
      g.clip(); g.globalAlpha=Math.min(1,0.76+light*0.16);g.drawImage(image,0,0,W,H);g.restore();
      g.globalCompositeOperation="screen";
      for(const [x,y,r] of lights) glow(g,x,y,r,"rgba(255,170,58,"+(0.22*light)+")");
      g.save();g.translate(318,239);g.scale(1,0.49);
      glow(g,0,0,43,"rgba(255,170,60,"+(0.29*light)+")");g.restore();
      g.save();g.translate(461,198);g.scale(1,0.57);
      glow(g,0,0,37,"rgba(254,206,88,"+(0.17*light)+")");g.restore();
    } else {
      for(const shape of windowShapes) poly(g,shape,"rgba(14,29,38,.78)");
      rect(g,0,0,W,H,"rgba(7,17,26,.42)");
    }
    return c;
  }
  const plantSprites={
    shoot:Pixel.sprite([".....G..","....GLG.","GL..GHG.","GHL.GG..",".GLGG...","..GGG...","...G...."]),
    young:Pixel.sprite([".......G....","......GHG...","..GG..GJL.G.","..GHG.GLGLHG","...GLGGLGHL.","GGG.GGLGLG..","GLHL.GGGL...","..GLGGGG....","....GGG.....",".....GG....."]),
    carrot:Pixel.sprite([
      ".......V.G........","....G.GH.GG..G....","...GH.GH.GL.GHG...","...GHLGHGJLGLHG...",
      ".GG.GLGLGJGLGL..G.","..LHGLLLGHGLG.GHG.","...GLGGHGLGLGLHG..","....GGGLGHGLGLG...",
      "......GGGGLGGG....","......DROAOR......",".....DROYAAON.....",".....DOOOORON.....",
      "......DRBRRND.....",".......DRRND......","........DN........"
    ]),
    berry:Pixel.sprite([
      ".......VGGV.......","...VV.VGHLGV......","..VHHGVGLGG..VV...","..VLLLGGLGVVGHGV..",
      "...VGGGLGGHHLGV...","....DGGLGGLGGV....","...DeeDGGGDGGV....","...DhXDGGDeDGGV...",
      "..VGDDGGGDehDGHLV.",".VHHGGDeD.DDGLLGV.",".VLLLDeehDGGGGV...","..VGGDhhXDGV......",
      "....V.DDDGGV......",".......VGBV.......","........BD........"
    ]),
    bell:Pixel.sprite([
      ".....GGG...GGG....","....GHLGG.GHLGG...","....GGV.GGGV.GG...","...PQQP..G...PQP..",
      "...QWZQ..G..PZWQP.","..PZWZQP.G..QWWZQ.","..PQPZQP.G.PZWWZQP","...Q..Q..G.PQQPZQP",
      "....VG...G..Q...Q.","....VHLG.G........",".....VLLGG...VLG..","......VGGG..VLHG..",
      "........GG.VLHG...","........GGVGGV....","........GGG.......","........VG........"
    ])
  };
  const plotBadges={
    harvest:Pixel.sprite([
      "..DDDDDDDDD..",".DYYYYYYYYYD.","DYYAAAIAAAYYD","DYAAAAIAAAAYD",
      "DYAAYIIIYAAYD","DYAIIIIIIIAYD","DYAAYIIIYAAYD","DYAAAAIAAAAYD",
      "DAAOAAIAAOAAD",".DOOOOOOOOOD.","..DDDAAADDD..","....DDADD....",
      ".....DDD.....","......D......"
    ]),
    water:Pixel.sprite([
      "..UUUUUUUUU..",".UCCCCCCCCCU.","UCCCCCUCCCCCU","UCCCCUTUCCCCU",
      "UCCCUTTTUCCCU","UCCUTCMTTUCCU","UCCUTCMTTUCCU","UCCUTTTTTUCCU",
      "UECCUUUUUCCEU",".UEEEEEEEEEU.","..UUUEEEUUU..","....UUEUU....",
      ".....UUU.....","......U......"
    ]),
    plant:Pixel.sprite([
      "..DDDDDDDDD..",".DWWWWWWWWWD.","DWWWHHWWLLWWD","DWWHLGGWGGHWD",
      "DWWGGGVGGGWWD","DWWWWWGWWWWWD","DWWWWWGWWWWWD","DWWWWBBBWWWWD",
      "DSSWBBBBBWSSD",".DSSSSSSSSSD.","..DDDSSSDDD..","....DDSDD....",
      ".....DDD.....","......D......"
    ])
  };
  function bed(n,wet) {
    const c=buffer(84,46),g=c.getContext("2d"),rand=random(612+n*87);
    g.translate(42,19);
    const point=(u,v)=>[24*u+12*v,-6*u+10*v];
    const face=(a,b,h,color)=>poly(g,[a,b,[b[0],b[1]+h],[a[0],a[1]+h]],color);
    const A=point(-1,-1), B=point(1,-1), C=point(1,1), D=point(-1,1);
    poly(g,[[-38,-1],[13,-15],[39,7],[-11,22]],"rgba(23,34,27,.45)");
    face(A,D,4,"#584736");face(D,C,4,"#4a3d33");
    poly(g,[A,B,C,D],wet?"#68533d":"#816446");
    poly(g,[point(-.94,-.88),point(.94,-.88),point(.94,.88),point(-.94,.88)],wet?"#473b32":"#644b36");
    for(let j=0;j<4;j++){
      const v=-.64+j*.42;
      const [x1,y1]=point(-.89,v),[x2,y2]=point(.89,v);
      line(g,x1,y1,x2,y2,wet?"#342f2b":"#4c3a2f");
      line(g,x1,y1-1,x2,y2-1,wet?"#68503e":"#936e4a");
    }
    const soil=wet?["#473e32","#785e45","#514536","#322f2b","#8b7656"]:["#a27f58","#5d4936","#76573d","#8b6c48","#b08c63"];
    for(let k=0;k<168;k++){const [x,y]=point((rand()-.5)*1.83,(rand()-.5)*1.68);rect(g,Math.round(x),Math.round(y),rand()>.75?2:1,1,soil[Math.floor(rand()*soil.length)]);}
    for(const [a,b,col] of [[A,B,"#a48b61"],[B,C,"#7d694e"],[C,D,"#9a8159"],[D,A,"#786747"]])line(g,...a,...b,col);
    for(let k=0;k<14;k++){const [x,y]=point(rand()*2-1,1);rect(g,Math.round(x),Math.round(y)+2,2,1,k%3?"#65523f":"#887256");}
    [A,B,C,D].forEach(([x,y])=>{rect(g,x-1,y-1,3,2,"#9d8764");rect(g,x,y,1,1,"#4e493b");});
    return c;
  }
  function drawPlants(g, p, n, time, wind = 1, windVec = 0) {
    if (!p) return;
    const {x,y}=plots[n];
    const mag=Math.max(0.2,wind), lean=clamp(windVec*0.42,-1.6,1.6);
    const offsets=[[-14,2],[0,1],[13,-5]];
    offsets.forEach(([dx,dy],i)=>{
      const px=x+dx,py=y+dy;
      if(p.growth<.065){rect(g,px-1,py,4,1,"#342e25");rect(g,px,py-1,2,1,"#c6a16c");return;}
      const stage=p.growth<.28?"shoot":p.growth<.67?"young":p.crop;
      const src=plantSprites[stage], h=src.height-(stage===p.crop && p.growth<1?2:0)-(i+n)%2;
      const sway=Math.round(lean+Math.sin(time*(0.9+mag*1.3)+i+n)*(mag>2?1.4:0.62));
      rect(g,px-4,py-1,10,2,"rgba(24,36,26,.35)");
      g.save();g.translate(px+sway,py);
      if((i+n)%2)g.scale(-1,1);
      g.drawImage(src,-Math.floor(src.width/2),-h,src.width,h);g.restore();
    });
  }
  const foxRoute=[[281,319],[293,307],[300,296],[292,308],[275,320],[259,333],[248,327],[263,316]];
  const streamNodes=[[662,82,15],[656,130,22],[658,176,25],[672,226,23],[682,268,21],[684,322,19],[694,380,18],[708,442,18],[722,504,20]];
  function sampleStream(u){
    const s=clamp(u,0,1)*(streamNodes.length-1), i=Math.min(streamNodes.length-2,Math.floor(s)), f=s-i;
    const a=streamNodes[i], b=streamNodes[i+1];
    return {x:a[0]+(b[0]-a[0])*f,y:a[1]+(b[1]-a[1])*f,halfW:a[2]+(b[2]-a[2])*f};
  }
  function underBridge(x,y){
    const top=205+(x-635)*.22;
    return y>top && y<top+47;
  }
  const NAV_CELL=16, NAV_COLS=48, NAV_ROWS=32;
  function streamAtY(y){
    if(y<streamNodes[0][1]-12||y>streamNodes[streamNodes.length-1][1]+12)return null;
    for(let i=0;i<streamNodes.length-1;i++){
      const a=streamNodes[i], b=streamNodes[i+1];
      if(y>=a[1]&&y<=b[1]){
        const f=(y-a[1])/Math.max(1,b[1]-a[1]);
        return {x:a[0]+(b[0]-a[0])*f, halfW:a[2]+(b[2]-a[2])*f};
      }
    }
    const edge=y<=streamNodes[0][1]?streamNodes[0]:streamNodes[streamNodes.length-1];
    return {x:edge[0], halfW:edge[2]};
  }
  // 判定寻路网格通行代价：0 为障碍物，>1 为倾向绕行的菜地
  function navCellCost(c,r){
    if(c<2||c>46||r<10||r>30)return 0;
    const x=c*NAV_CELL+8, y=r*NAV_CELL+8;
    const atDoor=x>=292&&x<=346&&y>=230;
    if(x>=136&&x<=406&&y<=240&&!atDoor)return 0;
    if((x<560&&y<=210)||(x>=560&&y<=185))return 0;
    if(x<=145&&y<=298)return 0;
    if(x<=72&&y>=435)return 0;
    if(Math.abs(x-shopPos.x)<18&&y>=246&&y<=272)return 0;
    if(Math.abs(x-mailPos.x)<12&&y>=218&&y<=236)return 0;
    const st=streamAtY(y);
    if(st&&Math.abs(x-st.x)<st.halfW+7&&!underBridge(x,y))return 0;
    for(const p of plots){
      if(Math.abs(x-p.x)<32&&Math.abs(y-p.y)<18)return 2.4;
    }
    if(Math.abs(x-bigWindmillPos.x)<22&&y>=bigWindmillPos.y-26&&y<=bigWindmillPos.y+8)return 0;
    return 1;
  }
  function buildNavGrid(){
    const grid=new Float32Array(NAV_COLS*NAV_ROWS);
    for(let r=0;r<NAV_ROWS;r++){
      for(let c=0;c<NAV_COLS;c++)grid[r*NAV_COLS+c]=navCellCost(c,r);
    }
    return grid;
  }
  function nearestWalkable(grid,sc,sr){
    const startC=clamp(sc,0,NAV_COLS-1), startR=clamp(sr,0,NAV_ROWS-1);
    if(grid[startR*NAV_COLS+startC]>0)return [startC,startR];
    const seen=new Uint8Array(NAV_COLS*NAV_ROWS);
    const q=[[startC,startR]];
    seen[startR*NAV_COLS+startC]=1;
    for(let head=0;head<q.length;head++){
      const [c,r]=q[head];
      for(const [dc,dr] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
        const nc=c+dc, nr=r+dr;
        if(nc<0||nc>=NAV_COLS||nr<0||nr>=NAV_ROWS)continue;
        const ni=nr*NAV_COLS+nc;
        if(seen[ni])continue;
        if(grid[ni]>0)return [nc,nr];
        seen[ni]=1;
        q.push([nc,nr]);
      }
    }
    return [startC,startR];
  }
  // 8 方向 A* 寻路，并合并共线节点以获得平滑路点
  function findPath(grid,sx,sy,tx,ty){
    const rawSC=Math.floor(sx/NAV_CELL), rawSR=Math.floor(sy/NAV_CELL);
    const rawTC=clamp(Math.floor(tx/NAV_CELL),0,NAV_COLS-1), rawTR=clamp(Math.floor(ty/NAV_CELL),0,NAV_ROWS-1);
    const goalDirectlyWalkable=grid[rawTR*NAV_COLS+rawTC]>0;
    const [sc,sr]=nearestWalkable(grid,rawSC,rawSR);
    const [tc,tr]=nearestWalkable(grid,rawTC,rawTR);
    const endX=goalDirectlyWalkable?Math.round(clamp(tx,34,W-28)):tc*NAV_CELL+8;
    const endY=goalDirectlyWalkable?Math.round(clamp(ty,168,H-20)):tr*NAV_CELL+8;
    if(sc===tc&&sr===tr)return [[endX,endY]];

    const N=NAV_COLS*NAV_ROWS, sIdx=sr*NAV_COLS+sc, gIdx=tr*NAV_COLS+tc;
    const gScore=new Float32Array(N).fill(Infinity);
    const fScore=new Float32Array(N).fill(Infinity);
    const came=new Int32Array(N).fill(-1);
    const closed=new Uint8Array(N);
    const open=[sIdx];
    gScore[sIdx]=0;
    fScore[sIdx]=Math.hypot(tc-sc,tr-sr);

    while(open.length){
      let bestPos=0;
      for(let i=1;i<open.length;i++)if(fScore[open[i]]<fScore[open[bestPos]])bestPos=i;
      const cur=open.splice(bestPos,1)[0];
      if(cur===gIdx){
        const cells=[];
        for(let p=cur;p!==-1;p=came[p])cells.push([p%NAV_COLS,Math.floor(p/NAV_COLS)]);
        cells.reverse();
        const pts=[];
        for(let i=1;i<cells.length;i++){
          const prev=cells[i-1], now=cells[i], next=cells[i+1];
          if(next&&now[0]-prev[0]===next[0]-now[0]&&now[1]-prev[1]===next[1]-now[1])continue;
          pts.push([now[0]*NAV_CELL+8,now[1]*NAV_CELL+8]);
        }
        if(pts.length)pts[pts.length-1]=[endX,endY];
        else pts.push([endX,endY]);
        return pts;
      }
      closed[cur]=1;
      const cc=cur%NAV_COLS, cr=Math.floor(cur/NAV_COLS);
      for(let dr=-1;dr<=1;dr++){
        for(let dc=-1;dc<=1;dc++){
          if(!dc&&!dr)continue;
          const nc=cc+dc, nr=cr+dr;
          if(nc<0||nc>=NAV_COLS||nr<0||nr>=NAV_ROWS)continue;
          const ni=nr*NAV_COLS+nc;
          if(closed[ni]||grid[ni]<=0)continue;
          if(dc&&dr&&(grid[cr*NAV_COLS+nc]<=0||grid[nr*NAV_COLS+cc]<=0))continue;
          const stepCost=(dc&&dr?1.414:1)*grid[ni];
          const cand=gScore[cur]+stepCost;
          if(cand<gScore[ni]){
            came[ni]=cur;
            gScore[ni]=cand;
            fScore[ni]=cand+Math.hypot(tc-nc,tr-nr);
            if(!open.includes(ni))open.push(ni);
          }
        }
      }
    }
    return [[endX,endY]];
  }
  // 预绘制像素风林间大风车塔身，与主屋瓦顶及木石配色保持一致
  function buildBigWindmillTower(){
    const c=buffer(48,92), g=c.getContext("2d");
    const cx=24;
    // 顶部风向标尖顶
    rect(g,cx,2,1,5,"#483c34");
    rect(g,cx-1,4,3,2,"#df9250");
    rect(g,cx,3,1,2,"#ffdb85");
    // 苔藓青瓦圆锥顶
    for(let row=0;row<22;row++){
      const y=7+row, hw=Math.round(2+row*0.74);
      rect(g,cx-hw-1,y,hw*2+3,1,"#242f31");
      rect(g,cx-hw,y,hw*2+1,1,"#395e56");
      const litW=Math.max(1,Math.round(hw*0.9));
      rect(g,cx-hw,y,litW,1,"#4d786a");
      if(row%4===2){
        for(let x=cx-hw+1;x<=cx+hw-1;x+=3)rect(g,x,y,2,1,"#2b4843");
      }
      if(row%5===1&&hw>3)rect(g,cx-hw+2,y,2,1,"#79965b");
      if(row%6===3&&hw>5)rect(g,cx+2,y,2,1,"#526e4b");
    }
    // 屋檐木梁
    rect(g,cx-18,28,37,2,"#242f31");
    rect(g,cx-17,28,35,1,"#70503a");
    // 米白灰泥与木架塔身
    for(let row=0;row<39;row++){
      const y=30+row, hw=Math.round(12+row*0.09);
      rect(g,cx-hw-1,y,hw*2+3,1,"#483c34");
      rect(g,cx-hw,y,hw*2+1,1,"#cab696");
      rect(g,cx-hw,y,Math.round(hw*1.1),1,"#e9dbc0");
      rect(g,cx+hw-2,y,3,1,"#a88e70");
      // 垂直边柱与中柱
      rect(g,cx-hw,y,2,1,"#70503a");
      rect(g,cx+hw-1,y,2,1,"#5a4232");
    }
    // 木桁架横梁与斜撑
    rect(g,cx-14,47,29,2,"#483c34");
    rect(g,cx-13,47,27,1,"#70503a");
    line(g,cx-12,31,cx-4,46,"#70503a");
    line(g,cx+12,31,cx+4,46,"#5a4232");
    line(g,cx-13,49,cx-4,67,"#70503a");
    line(g,cx+13,49,cx+4,67,"#5a4232");
    // 小观景窗外框（窗芯发光在实时渲染时控制）
    rect(g,cx-4,52,9,10,"#483c34");
    rect(g,cx-3,53,7,8,"#1d3138");
    // 爬藤苔藓点缀
    rect(g,cx-14,58,3,4,"#526e4b");
    rect(g,cx-13,59,2,2,"#79965b");
    rect(g,cx+11,36,3,3,"#526e4b");
    // 底部石头基座
    for(let row=0;row<20;row++){
      const y=69+row, hw=Math.round(15+row*0.14);
      rect(g,cx-hw-1,y,hw*2+3,1,"#242f31");
      rect(g,cx-hw,y,hw*2+1,1,"#68736c");
      rect(g,cx-hw,y,hw,1,"#848f85");
      if(row%4===0)rect(g,cx-hw,y,hw*2+1,1,"#4f5954");
      for(let sx=cx-hw+((row%2)*4);sx<cx+hw-1;sx+=7)rect(g,sx,y,1,3,"#483c34");
    }
    // 拱形木门与石阶
    rect(g,cx-5,73,11,16,"#242f31");
    rect(g,cx-4,74,9,15,"#8c5f3f");
    rect(g,cx-2,74,3,15,"#a3724c");
    rect(g,cx,74,1,15,"#584031");
    rect(g,cx+2,81,1,2,"#ffdb85");
    rect(g,cx-7,88,15,2,"#9aa599");
    rect(g,cx-8,90,17,2,"#68736c");
    // 基座草丛
    rect(g,cx-18,86,4,3,"#526e4b");rect(g,cx-17,85,2,2,"#79965b");
    rect(g,cx+15,86,4,3,"#526e4b");rect(g,cx+16,85,2,2,"#79965b");
    return c;
  }
  function foxPosition(t) {
    const index=Math.floor(t/8)%foxRoute.length, step=t%8;
    const a=foxRoute[index], b=foxRoute[(index+1)%foxRoute.length];
    const f=clamp((step-3.1)/4.9,0,1);
    return {x:Math.round(a[0]+(b[0]-a[0])*f),y:Math.round(a[1]+(b[1]-a[1])*f),right:b[0]>=a[0],walking:f>0};
  }
  class ForestScene {
    constructor(state, hooks) {
      this.state=state;this.hooks=hooks;
      this.canvas=document.getElementById("landscape");this.g=this.canvas.getContext("2d",{alpha:false});
      this.g.imageSmoothingEnabled=false;
      this.game=document.getElementById("game");
      this.stage=document.getElementById("stage");this.view=document.getElementById("map-viewport");
      this.spots=document.getElementById("spots");this.hover="";this.fx=[];
      this.pan={x:0,y:0};this.fox=foxPosition(0);this.foxPos={x:this.fox.x,y:this.fox.y};this.foxTime=0;this.foxMode="patrol";this.foxVisit=null;this.foxGoto=null;this.pawDust=[];this.foxAct=null;this.foxIdleAt=0;
      this.displayMin=((this.state.minute%1440)+1440)%1440;
      this.lightLevel=this.state.lightsOn===false?0:1;
      this.beds=plots.map((_,n)=>[bed(n,false),bed(n,true)]);
      this.navGrid=buildNavGrid();
      this.bigWindmillTower=buildBigWindmillTower();
      this.windmillAngle=0.45;this.windmillVel=0;
      this.actorLayer=buffer(W,H);
      this.actors=this.actorLayer.getContext("2d");this.actors.imageSmoothingEnabled=false;
      this.maps={};this.darkMaps={};this.lastFrame=0;this.stillFox=false;this.lastBoltCycle=-1;
      const rand=random(361);
      this.rain=Array.from({length:320},()=>({x:rand()*W,y:rand()*H,k:rand(),depth:rand(),speed:85+rand()*45}));
      this.motes=Array.from({length:37},()=>({x:rand()*W,y:80+rand()*400,phase:rand()*6.28,speed:.4+rand()}));
      this.seasonDrops=Array.from({length:26},()=>({x:rand()*W,y:rand()*H,k:rand(),speed:13+rand()*14,drift:(rand()-.5)*14,phase:rand()*6.28}));
      this.windLeaves=Array.from({length:42},()=>({x:rand()*W,y:40+rand()*(H-80),k:rand(),speed:160+rand()*110,vy:25+rand()*35,phase:rand()*6.28}));
      this.streamRibbons=Array.from({length:34},(_,i)=>({u:(i/34+rand()*.03)%1,lane:(rand()-.5)*1.44,len:4+Math.floor(rand()*5),spd:.042+rand()*.026,phase:rand()*6.28}));
      this.streamFoam=Array.from({length:14},(_,i)=>({u:i<8?.38+rand()*.06:.14+rand()*.72,lane:i<8?(rand()-.5)*1.3:(i%2?.78:-.78),phase:rand()*6.28,spd:.7+rand()*.6}));
      this.streamLeaves=Array.from({length:5},(_,i)=>({u:i/5+rand()*.08,lane:(rand()-.5)*1.1,spd:.026+rand()*.014,phase:rand()*6.28}));
      this.streamFish=Array.from({length:2},(_,i)=>({u:.44+i*.24,lane:i?.25:-.22,spd:.018+i*.006,phase:i*2.4}));
      this.makeSpots();this.setCamera();this.bindPan();
      window.addEventListener("resize",()=>this.setCamera());
      const img=new Image();
      img.onload=()=>{
        for(const p of Farm.PHASES){
          this.maps[p.id]=landscape(img,p.id,true);
          this.darkMaps[p.id]=landscape(img,p.id,false);
        }
        document.body.classList.add("ready");
        requestAnimationFrame(t=>this.frame(t));
      };
      img.onerror=()=>hooks.error("场景载入失败，请确认 assets 文件夹与游戏入口放在一起。");
      img.src="assets/woodland.webp";
    }
    makeSpots(){
      const add=(id,label,x,y,w,h,shape)=>{
        const b=document.createElement("button");b.className="world-spot "+shape;b.dataset.spot=id;
        b.setAttribute("aria-label",label);
        Object.assign(b.style,{left:x+"px",top:y+"px",width:w+"px",height:h+"px"});
        const hover=()=>{this.hover=id;this.hooks.hover(id);};
        const leave=()=>{if(this.hover===id){this.hover="";this.hooks.hover("");}};
        b.addEventListener("pointerenter",e=>{if(e.pointerType!=="touch")hover();});
        b.addEventListener("pointerleave",leave);b.addEventListener("focus",()=>{if(b.matches(":focus-visible"))hover();});
        b.addEventListener("blur",leave);b.addEventListener("click",e=>{if(performance.now()<(this.blockClick||0))return;e.stopPropagation();this.hooks.click(id);});
        this.spots.append(b);return b;
      };
      this.homeSpot=add("home","进入林间小屋",151,61,257,177,"cottage-spot");
      this.plotButtons=plots.map(({x,y},i)=>{
        const b=add(String(i),"第 "+(i+1)+" 块菜地",x-37,y-18,74,38,"plot-spot");
        b.innerHTML='<span class="soil-hit"></span><span class="plant-hit"></span><span class="ripe-hit"></span>';
        b.style.zIndex=String(y);
        return b;
      });
      this.foxSpot=add("fox","探望小狐狸栗栗",this.fox.x-18,this.fox.y-23,33,26,"fox-spot");
      this.shopSpot=add("shop","前往林间集市",494,240,34,34,"shop-spot");
      this.mailSpot=add("mail","查看林间信箱",402,206,26,30,"mail-spot");
    }
    setCamera(){
      const width=this.view.clientWidth,height=this.view.clientHeight;
      this.scale=Math.max(width/W,height/H);
      const extraX=Math.max(0,W*this.scale-width),extraY=Math.max(0,H*this.scale-height);
      const initialX=clamp(width/2-377*this.scale,-extraX,0),initialY=-extraY*.48;
      const left=clamp(initialX+this.pan.x,-extraX,0),top=clamp(initialY+this.pan.y,-extraY,0);
      this.pan={x:left-initialX,y:top-initialY};this.origin={x:left,y:top};
      this.stage.style.transform="translate("+left+"px,"+top+"px) scale("+this.scale+")";
    }
    bindPan(){
      let drag=null;
      this.view.addEventListener("pointerdown",e=>{
        if(e.button!==0)return;
        drag={x:e.clientX,y:e.clientY,px:this.pan.x,py:this.pan.y,id:e.pointerId,active:false};
      });
      this.view.addEventListener("pointermove",e=>{
        if(!drag||drag.id!==e.pointerId)return;
        const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
        if(!drag.active && Math.hypot(dx,dy)<8)return;
        if(!drag.active){drag.active=true;this.view.setPointerCapture(e.pointerId);this.hover="";this.hooks.hover("");}
        this.pan={x:drag.px+dx,y:drag.py+dy};this.setCamera();
      });
      const up=e=>{if(drag?.active){this.blockClick=performance.now()+300;if(this.view.hasPointerCapture(e.pointerId))this.view.releasePointerCapture(e.pointerId);}drag=null;};
      window.addEventListener("pointerup",up);window.addEventListener("pointercancel",up);
      this.view.addEventListener("click",e=>{
        if(performance.now()<(this.blockClick||0))return;
        if(e.target.closest(".world-spot"))return;
        if(this.hooks.canWalk?.()===false)return;
        const r=this.view.getBoundingClientRect();
        const wx=(e.clientX-r.left-this.origin.x)/this.scale;
        const wy=(e.clientY-r.top-this.origin.y)/this.scale;
        this.sendFoxTo(wx,wy);
      });
    }
    sendFoxTo(wx,wy){
      const path=findPath(this.navGrid,this.fox.x,this.fox.y,wx,wy);
      if(!path.length)return;
      this.foxVisit=null;
      this.foxPos={x:this.fox.x,y:this.fox.y};
      this.foxGoto={path,idx:0,goal:path[path.length-1],arrivedAt:0,stayDur:5.5,startedAt:performance.now()/1000};
    }
    anchor(id){
      const pos=id==="fox"?{x:this.fox.x,y:this.fox.y-27}:id==="home"?{x:311,y:162}:id==="shop"?{x:shopPos.x,y:shopPos.y-30}:id==="mail"?{x:mailPos.x,y:mailPos.y-24}:{x:plots[+id].x,y:plots[+id].y-23};
      return {x:pos.x*this.scale+this.origin.x,y:pos.y*this.scale+this.origin.y};
    }
    foxAction(act,expr="normal",emote="",dur=2.4){
      this.foxAct={act,expr,emote,start:performance.now()/1000,dur};
    }
    foxReact(plotIdx){
      const target=plots[plotIdx]; if(!target)return;
      this.foxGoto=null;
      this.foxVisit={targetX:target.x-25,targetY:target.y+4,start:performance.now()/1000,dur:4.5};
      this.foxAction("hop","happy","emote_sparkle",2.0);
    }
    effect(target,type,meta=null){
      const pos=target==="fox"?this.fox:target==="shop"?shopPos:target==="mail"?mailPos:plots[target];if(!pos)return;
      const dur=type==="harvest"?1.0:type==="water"?0.9:type==="dew"?1.05:type==="plant"?0.8:1.15;
      const dir=(typeof target==="number" && target%2)?-9:9;
      this.fx.push({x:pos.x,y:pos.y-5,type,meta,dir,start:performance.now()/1000,dur});
    }
    drawMailbox(g,t){
      const {x,y}=mailPos;
      g.save();
      g.fillStyle="rgba(20,34,26,.38)";
      g.beginPath();g.ellipse(x,y-1,7,2.5,0,0,Math.PI*2);g.fill();
      g.drawImage(mailboxSprite,x-Math.floor(mailboxSprite.width/2),y-mailboxSprite.height);
      if(Farm.unreadMailCount(this.state)>0 && !this.game?.classList.contains("quiet")){
        const mail=Pixel.get("mail"), bob=Math.sin(t*3.6)>0.3?-1:0;
        const mx=x-6, my=y-mailboxSprite.height-12+bob;
        glow(g,x,my+4,9,"rgba(255,219,133,.32)");
        g.drawImage(mail,mx,my,12,9);
      }
      g.restore();
      if(this.hover==="mail"){
        const x1=x-9,y1=y-mailboxSprite.height-2,x2=x+9,y2=y+1;
        for(const [cx,cy,dx,dy] of [[x1,y1,4,3],[x2,y1,-4,3],[x1,y2,4,-3],[x2,y2,-4,-3]]){
          line(g,cx,cy,cx+dx,cy,"#f1d791");
          line(g,cx,cy,cx,cy+dy,"#f1d791");
        }
      }
    }
    drawShopStall(g,t,light){
      const {x,y}=shopPos;
      g.save();
      g.fillStyle="rgba(20,34,26,.42)";
      g.beginPath();g.ellipse(x,y-1,15,4,0,0,Math.PI*2);g.fill();
      g.drawImage(shopStall,x-Math.floor(shopStall.width/2),y-shopStall.height);
      g.globalCompositeOperation="screen";
      glow(g,x-5,y-11,14,"rgba(255,196,92,"+(0.22*light)+")");
      g.restore();
      if(this.hover==="shop"){
        const x1=x-15,y1=y-shopStall.height-2,x2=x+15,y2=y+1;
        for(const [cx,cy,dx,dy] of [[x1,y1,5,4],[x2,y1,-5,4],[x1,y2,5,-4],[x2,y2,-5,-4]]){
          line(g,cx,cy,cx+dx,cy,"#f1d791");
          line(g,cx,cy,cx,cy+dy,"#f1d791");
        }
      }
    }
    drawDecorBack(g,t,wind=1){
      const d=this.state.decor;
      if(!d)return;
      if(d.windmill){
        const {x,y}=decorPos.windmill, spr=decorSprites.windmillTower;
        g.save();
        g.fillStyle="rgba(20,34,26,.38)";
        g.beginPath();g.ellipse(x,y-1,8,3,0,0,Math.PI*2);g.fill();
        g.drawImage(spr,x-Math.floor(spr.width/2),y-spr.height);
        const cx=x, cy=y-spr.height+2, ang=t*(1.2*Math.max(0.5,wind));
        for(let i=0;i<4;i++){
          const a=ang+i*Math.PI/2, tx=Math.round(cx+Math.cos(a)*10), ty=Math.round(cy+Math.sin(a)*10);
          line(g,cx,cy,tx,ty,"#483c34");
          const px=-Math.sin(a)*2, py=Math.cos(a)*2;
          line(g,Math.round(cx+Math.cos(a)*3+px),Math.round(cy+Math.sin(a)*3+py),Math.round(tx+px),Math.round(ty+py),"#e3cca0");
        }
        rect(g,cx-1,cy-1,3,3,"#70503a");rect(g,cx,cy,1,1,"#ffdb85");
        g.restore();
      }
      if(d.table){
        const {x,y}=decorPos.table, spr=decorSprites.table;
        g.save();
        g.fillStyle="rgba(20,34,26,.38)";
        g.beginPath();g.ellipse(x,y-1,9,3,0,0,Math.PI*2);g.fill();
        g.drawImage(spr,x-Math.floor(spr.width/2),y-spr.height);
        for(let i=0;i<3;i++){
          const k=(t*.55+i/3)%1;
          const sx=Math.round(x-3+Math.sin(t*2+i*2)*1.5), sy=Math.round(y-spr.height-2-k*7);
          rect(g,sx,sy,1,1,"rgba(244,230,203,"+((1-k)*.65)+")");
        }
        g.restore();
      }
    }
    drawBigWindmill(g,t,wind,windVec,effLight,drawGlowOnly=false){
      const {x,y}=bigWindmillPos, spr=this.bigWindmillTower;
      const topX=x-Math.floor(spr.width/2), topY=y-spr.height+2;
      const wx=x-3, wy=topY+53;
      if(drawGlowOnly){
        if(effLight>0.04){
          g.save();
          rect(g,wx,wy,7,8,"rgba(255,214,122,"+Math.min(0.95,0.65+effLight*0.25)+")");
          rect(g,wx+2,wy+2,3,4,"rgba(255,244,205,"+Math.min(1,0.75+effLight*0.2)+")");
          rect(g,wx+3,wy,1,8,"#483c34");
          rect(g,wx,wy+4,7,1,"#483c34");
          g.globalCompositeOperation="screen";
          glow(g,x,wy+4,16,"rgba(255,186,78,"+(0.28*effLight)+")");
          g.restore();
        }
        return;
      }
      g.save();
      g.fillStyle="rgba(18,32,25,.42)";
      g.beginPath();g.ellipse(x,y+1,21,5.5,0,0,Math.PI*2);g.fill();
      g.drawImage(spr,topX,topY);
      // 未开灯状态窗户变暗，开灯时微亮
      rect(g,wx,wy,7,8,effLight>0.04?"#f4c76b":"#172a33");
      rect(g,wx+3,wy,1,8,"#483c34");
      rect(g,wx,wy+4,7,1,"#483c34");
      // 随风转动的大风车四叶风帆
      const cx=x, cy=topY+29, ang=this.windmillAngle;
      const flutterScale=Math.min(1.5,Math.abs(windVec)*0.45);
      const bladeLen=34;
      for(let pass=0;pass<2;pass++){
        const isShadow=pass===0;
        const ox=isShadow?1:0, oy=isShadow?2:0;
        for(let i=0;i<4;i++){
          const a=ang+i*Math.PI/2;
          const ux=Math.cos(a), uy=Math.sin(a);
          const px=-uy, py=ux;
          const sway=flutterScale>0.08?Math.sin(t*13+i*1.6)*flutterScale:0;
          const p1=[cx+ox+ux*8+px*1, cy+oy+uy*8+py*1];
          const p2=[cx+ox+ux*32+px*(1+sway), cy+oy+uy*32+py*(1+sway)];
          const p3=[cx+ox+ux*32+px*(7.5+sway), cy+oy+uy*32+py*(7.5+sway)];
          const p4=[cx+ox+ux*8+px*6.5, cy+oy+uy*8+py*6.5];
          if(isShadow){
            poly(g,[p1,p2,p3,p4],"rgba(18,31,26,.28)");
            continue;
          }
          poly(g,[p1,p2,p3,p4],"#e8d8b5");
          line(g,p1[0],p1[1],p4[0],p4[1],"#483c34");
          line(g,p2[0],p2[1],p3[0],p3[1],"#483c34");
          line(g,p4[0],p4[1],p3[0],p3[1],"#70503a");
          for(const r of [14,20,26]){
            const rx1=cx+ux*r+px, ry1=cy+uy*r+py;
            const rx2=cx+ux*r+px*(6.8+sway*(r/32)), ry2=cy+uy*r+py*(6.8+sway*(r/32));
            line(g,rx1,ry1,rx2,ry2,"#966643");
          }
          const tx=Math.round(cx+ux*bladeLen), ty=Math.round(cy+uy*bladeLen);
          line(g,cx,cy,tx,ty,"#483c34");
          line(g,cx+px*0.8,cy+py*0.8,tx+px*0.8,ty+py*0.8,"#966643");
        }
      }
      // 中心转轴鼓
      rect(g,cx-3,cy-3,7,7,"#242f31");
      rect(g,cx-2,cy-2,5,5,"#70503a");
      rect(g,cx-1,cy-1,3,3,"#df9250");
      rect(g,cx,cy,1,1,"#ffdb85");
      g.restore();
    }
    drawDecorFront(g,t,light){
      const d=this.state.decor;
      if(!d)return;
      if(d.lantern){
        const {x,y}=decorPos.lantern, spr=decorSprites.lantern;
        g.save();
        g.fillStyle="rgba(20,34,26,.40)";
        g.beginPath();g.ellipse(x,y-1,7,2.5,0,0,Math.PI*2);g.fill();
        g.drawImage(spr,x-Math.floor(spr.width/2),y-spr.height);
        g.globalCompositeOperation="screen";
        glow(g,x,y-8,18,"rgba(255,190,82,"+(0.25*light)+")");
        g.restore();
      }
      if(d.jar){
        const {x,y}=decorPos.jar, spr=decorSprites.jar;
        g.save();
        g.fillStyle="rgba(20,34,26,.38)";
        g.beginPath();g.ellipse(x,y-1,7,2.5,0,0,Math.PI*2);g.fill();
        g.drawImage(spr,x-Math.floor(spr.width/2),y-spr.height);
        for(let i=0;i<3;i++){
          const fx=Math.round(x+Math.sin(t*1.8+i*2.1)*3), fy=Math.round(y-8+Math.cos(t*2.2+i*1.7)*2);
          glow(g,fx,fy,4,"rgba(235,235,120,.32)","rgba(216,229,124,0)");
          rect(g,fx,fy,1,1,"#fff1c3");
        }
        g.restore();
      }
    }
    drawPlotBed(g,n){
      const {x,y}=plots[n],p=this.state.plots[n];
      const wet=p?p.wet:Farm.isWetWeather(this.state.weather);
      g.drawImage(this.beds[n][wet?1:0],x-42,y-19);
      if(this.hover===String(n)){
        const points=[[-36,-4],[12,-16],[36,4],[-12,16]];
        poly(g,points.map(([a,b])=>[x+a,y+b]),"rgba(245,216,144,.14)");
        points.forEach(([a,b],i)=>{
          const [c,d]=points[(i+1)%4],[e,f]=points[(i+3)%4];
          for(const [u,v] of [[c,d],[e,f]])line(g,x+a,y+b,x+a+(u-a)*.21,y+b+(v-b)*.21,"#f1d791");
        });
      }
      if(!p){
        rect(g,x-2,y,5,1,"#ac966e");rect(g,x,y-2,1,5,"#ac966e");
      }
    }
    drawPlotCrop(g,n,t,wind,windVec=0){
      drawPlants(g,this.state.plots[n],n,t,wind,windVec);
    }
    drawPlotBadges(g,t){
      if(this.game?.classList.contains("quiet"))return;
      for(let n=0;n<plots.length;n++){
        const {x,y}=plots[n],p=this.state.plots[n];
        let badge=null,baseY=0,bob=0,alpha=1;
        if(!p){
          badge=plotBadges.plant;
          baseY=y-18;
          bob=Math.sin(t*2+n)>.5?1:0;
          alpha=0.88;
        }else if(p.growth>=1){
          badge=plotBadges.harvest;
          baseY=y-28;
          bob=Math.sin(t*2.4+n)>.5?1:0;
        }else if(!p.tended){
          badge=plotBadges.water;
          baseY=y-26;
          bob=Math.sin((p.wet?2.2:4)*t+n)>.4?1:0;
        }else{
          const cy=y-24, remAngle=(1-p.growth)*Math.PI*2;
          g.save();
          g.globalAlpha=.9;
          g.fillStyle="#483c34";
          g.beginPath();g.arc(x,cy,6.2,0,Math.PI*2);g.fill();
          rect(g,x-1,cy-7,2,1,"#c9b27a");
          g.fillStyle="#1d352c";
          g.beginPath();g.arc(x,cy,5,0,Math.PI*2);g.fill();
          if(remAngle>0.05){
            g.fillStyle=p.wet?"#e6bf70":"#d69b63";
            g.beginPath();g.moveTo(x,cy);
            g.arc(x,cy,4.8,-Math.PI/2,-Math.PI/2+remAngle);
            g.closePath();g.fill();
          }
          const hx=Math.round(x+Math.cos(-Math.PI/2+remAngle)*4), hy=Math.round(cy+Math.sin(-Math.PI/2+remAngle)*4);
          line(g,x,cy,hx,hy,"#fff1c3");
          rect(g,x,cy,1,1,"#fff1c3");
          g.restore();
          continue;
        }
        g.save();
        g.globalAlpha=alpha;
        g.drawImage(badge,Math.floor(x-badge.width/2),baseY-Math.floor(badge.height/2)+bob);
        g.restore();
      }
    }
    drawFoxRoute(g,t){
      this.pawDust=this.pawDust.filter(d=>t-d.start<d.dur);
      for(const d of this.pawDust){
        const k=clamp((t-d.start)/d.dur,0,1);
        rect(g,Math.round(d.x),Math.round(d.y-k*4),2,1,"rgba(232,226,188,"+((1-k)*.55)+")");
      }
      const gt=this.foxGoto;
      if(!gt)return;
      const fade=gt.arrivedAt?clamp(1-(t-gt.arrivedAt)/.85,0,1):1;
      if(fade<=0.02)return;
      if(!gt.arrivedAt){
        const pts=[[this.fox.x,this.fox.y],...gt.path.slice(gt.idx)];
        let carry=0;
        for(let i=0;i<pts.length-1;i++){
          const [ax,ay]=pts[i], [bx,by]=pts[i+1], len=Math.hypot(bx-ax,by-ay);
          if(len<1)continue;
          for(let d=8-carry;d<len;d+=9){
            const u=d/len, px=Math.round(ax+(bx-ax)*u), py=Math.round(ay+(by-ay)*u);
            rect(g,px,py,2,1,"rgba(247,232,182,"+(0.52*fade)+")");
          }
          carry=(carry+len)%9;
        }
      }
      const [gx,gy]=gt.goal, pulse=(t*2.4)%1;
      g.save();
      g.strokeStyle="rgba(241,215,145,"+(0.68*fade)+")";g.lineWidth=1;
      g.beginPath();g.ellipse(gx,gy,6+pulse*5,2.5+pulse*2,0,0,Math.PI*2);g.stroke();
      g.strokeStyle="rgba(255,244,200,"+(0.85*fade)+")";
      g.beginPath();g.ellipse(gx,gy,3,1.5,0,0,Math.PI*2);g.stroke();
      g.restore();
    }
    drawFox(g,t){
      const p=this.fox,mode=this.foxMode,fa=this.foxAct;
      const u=fa?clamp((t-fa.start)/fa.dur,0,1):0, act=fa&&!p.walking?fa.act:"";
      let sx=1, sy=1, rot=0, dy=0, flipX=!p.right;
      if(act==="hop"){
        const hp=(u*2)%1; dy=Math.round(Math.sin(hp*Math.PI)*7);
        sy=hp<.15?0.88:1+Math.sin(hp*Math.PI)*.08; sx=2-sy;
      }else if(act==="spin"){
        if(Math.floor(u*4)%2)flipX=!flipX;
        dy=Math.round(Math.abs(Math.sin(u*Math.PI*2))*3);
      }else if(act==="stretch"){
        const k=Math.sin(u*Math.PI); sx=1+k*.18; sy=1-k*.16; rot=p.right?k*.07:-k*.07;
      }else if(act==="sit"){
        const k=Math.min(1,u*4,(1-u)*4); sx=1+k*.06; sy=1-k*.11; dy=Math.sin(t*3)>.6?1:0;
      }else if(act==="sniff"){
        rot=(p.right?.1:-.1)*Math.sin(u*Math.PI); dy=Math.sin(u*Math.PI*4)>0?1:0;
      }else if(act==="startle"){
        dy=Math.round(Math.max(0,Math.sin(u*Math.PI*2))*6);
        sx=u<.3?.92:1.03; sy=u<.3?1.12:.98; rot=u<.35?Math.sin(t*45)*.09:0;
      }else if(act==="blush"){
        rot=Math.sin(u*Math.PI*4)*.06; sx=1+Math.sin(u*Math.PI)*.04; sy=1-Math.sin(u*Math.PI)*.03;
      }else if(mode==="sleep"&&!p.walking){
        const br=Math.sin(t*2.1)*.04; sx=1+br; sy=.8-br;
      }else if(mode==="goto"&&p.walking){
        dy=Math.floor(t*11)%2; rot=p.right?.05:-.05;
      }else if(mode==="visit"&&!p.walking){
        dy=Math.sin(t*8)>.2?1:0;
      }else if(p.walking){
        dy=Math.floor(this.foxTime*7)%2;
      }else{
        dy=Math.sin(t*2)>.85?1:0;
      }
      let expr=fa?.expr&&fa.expr!=="normal"?fa.expr:"";
      if(!expr){
        if(mode==="sleep")expr="sleep";
        else if(mode==="visit")expr="happy";
        else if(mode==="focus")expr="curious";
        else if((t%3.6)<0.16)expr="blink";
        else expr="normal";
      }
      const src=Pixel.get(expr==="normal"?"fox":"fox_"+expr)||Pixel.get("fox");
      g.save();g.translate(p.x,p.y);
      g.fillStyle="rgba(27,43,31,.38)";g.beginPath();g.ellipse(0,0,Math.round(12*sx),3,0,0,Math.PI*2);g.fill();
      g.translate(0,-dy);
      if(rot)g.rotate(rot);
      g.scale(flipX?-sx:sx,sy);
      g.drawImage(src,-Math.floor(src.width/2),-src.height);
      g.restore();
      if(mode==="focus"&&!p.walking){
        const lx=p.x+14, ly=p.y-2;
        rect(g,lx-2,ly-5,5,5,"#483c34");rect(g,lx-1,ly-4,3,3,"#ffdb85");
        glow(g,lx,ly-3,13,"rgba(255,205,105,.38)");
      }
      if(["rain","heavy_rain","thunder","hail","typhoon"].includes(this.state.weather)&&mode!=="sleep"&&mode!=="focus"){
        const lean=this.state.weather==="typhoon"?Math.round(Math.sin(t*12)):0;
        g.drawImage(lotusUmbrella,p.x-(p.right?4:8)+lean,p.y-Math.round(src.height*sy)-8-dy);
      }
      const emoteSpr=fa?.emote?Pixel.get(fa.emote):null;
      if(emoteSpr){
        const pop=Math.min(1,(t-fa.start)*6), fadeOut=u>.82?clamp((1-u)/.18,0,1):1;
        const ex=Math.round(p.x+13), ey=Math.round(p.y-Math.round(src.height*sy)-dy-9+Math.sin(t*5)*1.2);
        g.save();g.globalAlpha=fadeOut;g.translate(ex,ey);g.scale(pop,pop);
        rect(g,-6,-7,12,1, "rgba(229,205,134,.78)");
        rect(g,-6,5,12,1,  "rgba(229,205,134,.78)");
        rect(g,-7,-6,1,11, "rgba(229,205,134,.78)");
        rect(g,6,-6,1,11,  "rgba(229,205,134,.78)");
        rect(g,-6,-6,12,11,"rgba(21,39,32,.88)");
        g.drawImage(emoteSpr,-Math.floor(emoteSpr.width/2),-Math.floor(emoteSpr.height/2));
        g.restore();
      }else if(mode==="sleep"&&!p.walking){
        const f=(t*.55)%1;
        g.save();g.globalAlpha=1-f;
        const zx=Math.round(p.x+6+Math.sin(t*2)*2), zy=Math.round(p.y-16-f*12);
        const zSpr=Pixel.get("emote_zzz");
        if(zSpr)g.drawImage(zSpr,zx,zy-5);
        g.restore();
      }else if(mode==="visit"&&!p.walking){
        const syPos=p.y-src.height-11+(Math.sin(t*5)>.2?1:0);
        rect(g,p.x-1,syPos,3,1,"#ffe097");rect(g,p.x,syPos-1,1,3,"#ffe097");
      }else if(this.state.foxEvent){
        const hy=p.y-src.height-11+(Math.sin(t*3.2)>.4?1:0);
        const heart=Pixel.get("heart");
        g.drawImage(heart,p.x-4,hy,9,8);
      }
      this.foxSpot.style.transform="translate("+(p.x-foxRoute[0][0])+"px,"+(p.y-foxRoute[0][1])+"px)";
    }
    drawStream(g,t,mix,wind){
      const flowMul=.85+Math.min(2.2,wind)*.25, season=Farm.calendar(this.state).season;
      const ribRGB=mix.nightness>.5?"218,242,235":"182,226,219";
      for(const r of this.streamRibbons){
        const u=(r.u+t*r.spd*flowMul)%1, pt=sampleStream(u), pt2=sampleStream(Math.min(1,u+.015));
        const x=Math.round(pt.x+r.lane*pt.halfW+Math.sin(t*1.8+r.phase)*1.4), y=Math.round(pt.y);
        if(underBridge(x,y))continue;
        const dx=Math.round((pt2.x-pt.x)*.35), a=.22+.28*((Math.sin(t*2.6+r.phase)+1)/2);
        const col="rgba("+ribRGB+","+a+")";
        rect(g,x,y,1,2,col);
        rect(g,x+dx,y+Math.floor(r.len*.5),1,2,col);
        if(r.len>5)rect(g,x+dx,y+r.len,1,1,col);
      }
      for(const fm of this.streamFoam){
        const u=(fm.u+((t*.018*flowMul)%.03))%1, pt=sampleStream(u);
        const x=Math.round(pt.x+fm.lane*pt.halfW), y=Math.round(pt.y+Math.sin(t*2.4+fm.phase)*1.2);
        if(underBridge(x,y))continue;
        const a=.18+.32*((Math.sin(t*fm.spd*2+fm.phase)+1)/2);
        rect(g,x,y,2,1,"rgba(232,248,242,"+a+")");
      }
      const leafCol=season==="春"?"#f3cdd4":season==="秋"?"#df9250":season==="冬"?"#e8f6f2":"#a4b76b";
      for(const lf of this.streamLeaves){
        const u=(lf.u+t*lf.spd*flowMul)%1, pt=sampleStream(u);
        const x=Math.round(pt.x+lf.lane*pt.halfW+Math.sin(t*1.4+lf.phase)*2), y=Math.round(pt.y);
        if(underBridge(x,y))continue;
        rect(g,x,y+1,2,1,"rgba(20,42,46,.3)");
        rect(g,x,y,2,1,leafCol);
      }
      for(const fs of this.streamFish){
        const u=.4+((fs.u+t*fs.spd)%.45), pt=sampleStream(u);
        const x=Math.round(pt.x+(fs.lane+Math.sin(t*.8+fs.phase)*.22)*pt.halfW), y=Math.round(pt.y);
        if(underBridge(x,y))continue;
        const wag=Math.sin(t*7+fs.phase)>0?1:-1;
        rect(g,x,y,1,2,"rgba(35,66,72,.58)");
        rect(g,x+wag,y-2,1,1,"rgba(56,98,102,.48)");
        rect(g,x,y+2,1,1,"rgba(180,224,218,.28)");
      }
    }
    environment(t,mix,wind=1,windVec=0){
      const g=this.g, weather=this.state.weather, season=Farm.calendar(this.state).season;
      const wp=Farm.weatherParams(this.state,weather);
      this.drawStream(g,t,mix,wind);
      for(let i=0;i<7;i++){
        const k=(t*.145+i/7)%1, x=Math.round(237+k*(windVec*11-3)+Math.sin(k*5)*2), y=Math.round(35-k*29);
        const w=2+Math.floor(k*6);
        rect(g,x-w/2|0,y,w,2+Math.floor(k*2),"rgba(171,180,167,"+((1-k)*.22)+")");
        rect(g,x-w/2+1|0,y-1,w-2,1,"rgba(171,180,167,"+((1-k)*.17)+")");
      }
      if(weather==="clear"){
        const beams=(wp.sunbeams??55)/100, breeze=(wp.breeze??30)/100, warmth=(wp.warmth??45)/100;
        if(mix.nightness<0.6){
          const dayFade=1-mix.nightness/0.6;
          if(warmth>0.05)rect(g,0,0,W,H,"rgba(255,220,145,"+(0.08*warmth*dayFade)+")");
          if(beams>0.03){
            g.save();g.globalCompositeOperation="screen";
            for(let i=0;i<4;i++){
              const x=120+i*165+Math.sin(t*(.18+breeze*.35)+i)*14;
              poly(g,[[x,0],[x+62,0],[x+228,H],[x+112,H]],"rgba(255,228,160,"+(0.075*beams*dayFade)+")");
            }
            g.restore();
          }
        }
        if(breeze>0.04){
          const dustN=Math.round(28*breeze);
          for(let i=0;i<dustN;i++){
            const r=this.rain[i], x=(r.x+t*(12+breeze*28)*(0.5+r.depth))%W;
            const y=(r.y+Math.sin(t*1.1+r.k*6.28)*14+H)%H;
            rect(g,Math.round(x),Math.round(y),1,1,"rgba(255,244,198,"+(0.28+r.k*.35)+")");
          }
        }
      }else if(weather==="cloudy"){
        const cover=(wp.cloudCover??55)/100, speed=(wp.cloudSpeed??40)/100;
        const nClouds=Math.max(2,Math.round(2+cover*7)), spd=6+speed*28;
        g.save();
        for(let i=0;i<nClouds;i++){
          const cx=((i*137+t*spd)%1040)-130, cy=78+(i*83)%340;
          g.fillStyle="rgba(14,28,32,"+(0.05+cover*0.13)+")";
          g.beginPath();g.ellipse(cx,cy,88+(i%3)*26,28+(i%2)*8,0,0,Math.PI*2);g.fill();
        }
        g.restore();
      }else if(weather==="overcast"){
        const gloom=(wp.gloom??55)/100, drift=(wp.cloudDrift??45)/100;
        rect(g,0,0,W,H,"rgba(20,38,46,"+(0.06+gloom*0.24)+")");
        if(drift>0.04){
          g.save();
          for(let i=0;i<5;i++){
            const cx=((i*210+t*(4+drift*18))%1060)-140, cy=65+(i*91)%330;
            g.fillStyle="rgba(18,34,42,"+(0.06+gloom*0.1)+")";
            g.beginPath();g.ellipse(cx,cy,130,36,0,0,Math.PI*2);g.fill();
          }
          g.restore();
        }
      }else if(weather==="rain"||weather==="heavy_rain"||weather==="thunder"){
        const heavy=weather!=="rain", ratio=clamp((wp.intensity??50)/100,0.1,1);
        const wDir=clamp((wp.wind??-25)/100,-1,1), tilt=wDir*0.62;
        const count=Math.max(12,Math.round(this.rain.length*ratio*(heavy?1:0.78)));
        for(let i=0;i<count;i++){
          const r=this.rain[i], layer=r.depth<.34?0:r.depth<.72?1:2;
          const spdMul=(heavy?1.48:1)*(0.72+layer*.28), spd=r.speed*spdMul;
          const y=(r.y+t*spd)%H, x=((r.x+t*spd*tilt)%W+W)%W;
          const px=Math.floor(x), py=Math.floor(y), len=Math.round((heavy?4:2.5)+layer*(heavy?2.5:1.5)+r.k*2.5);
          const alpha=(0.09+layer*.08+r.k*.14)*(0.65+ratio*.45);
          const col="rgba(172,206,216,"+alpha+")";
          const dx=Math.round(len*tilt);
          if(dx===0)rect(g,px,py,1,len,col);
          else line(g,px,py,px+dx,py+len,col);
        }
        const splashRatio=weather==="thunder"?0.72:clamp((wp.splash??55)/100,0,1);
        if(heavy && splashRatio>0.08){
          rect(g,0,Math.round(H*.56),W,Math.round(H*.44),"rgba(176,204,210,"+(0.08*splashRatio*(0.5+ratio*.5))+")");
        }
        const splashes=Math.round((heavy?54:34)*splashRatio);
        for(let i=0;i<splashes;i++){
          const r=this.rain[i], f=(t*(heavy?1.08:.82)+r.k*9)%1;
          if(f>.74){
            const x=Math.round(r.x), y=Math.round(239+(r.y%245)), w=f>.9?5:3;
            rect(g,x-w,y,w,1,"rgba(188,212,198,"+(0.26*splashRatio)+")");
            rect(g,x+1,y,w,1,"rgba(188,212,198,"+(0.22*splashRatio)+")");
          }
          const rf=(t*1.25+r.depth*7+r.k*3)%1;
          if(i%3===0){
            const pt=sampleStream(0.08+r.k*0.84), rad=(1+rf*6);
            g.strokeStyle="rgba(212,238,236,"+((1-rf)*0.34*splashRatio)+")";
            g.lineWidth=1;
            g.beginPath();g.ellipse(Math.round(pt.x+(r.depth-.5)*pt.halfW),Math.round(pt.y),rad,rad*.45,0,0,Math.PI*2);g.stroke();
          }
        }
        if(weather==="thunder"){
          const lPct=clamp((wp.lightning??65)/100,0,1);
          if(lPct>0.02){
            const period=Math.max(2.2,11.5-lPct*8.8), cycleIdx=Math.floor(t/period), phase=t%period;
            const flash1=phase<0.15, flash2=phase>0.23&&phase<0.34;
            if(flash1||flash2){
              if(cycleIdx!==this.lastBoltCycle){
                this.lastBoltCycle=cycleIdx;
                this.hooks.thunder?.();
                if(this.foxMode!=="sleep"&&this.foxMode!=="focus")this.foxAction("startle","surprised","emote_exclaim",1.5);
              }
              rect(g,0,0,W,H,flash1?"rgba(225,242,255,.28)":"rgba(225,242,255,.15)");
              if(flash1){
                let bx=120+((cycleIdx*173)%520), by=0;
                const pts=[[bx,by]];
                for(let s=1;s<=7;s++){
                  const dir=((cycleIdx*37+s*53)%11)-5;
                  bx=clamp(bx+dir*6,40,W-40); by=s*28;
                  pts.push([bx,by]);
                }
                g.save();
                g.strokeStyle="rgba(180,224,255,.45)";g.lineWidth=3;
                g.beginPath();pts.forEach(([x,y],idx)=>idx?g.lineTo(x,y):g.moveTo(x,y));g.stroke();
                g.strokeStyle="#f4fbff";g.lineWidth=1;g.stroke();
                if(pts.length>4){
                  const [sx,sy]=pts[3];
                  line(g,sx,sy,sx+(cycleIdx%2?26:-26),sy+38,"rgba(220,242,255,.85)");
                }
                g.restore();
              }
            }
          }
        }
      }else if(weather==="mist"){
        const density=(wp.density??60)/100, drift=(wp.drift??35)/100, humidity=(wp.humidity??50)/100;
        const speed=2+drift*18;
        g.save();g.scale(1,.35);
        for(let i=0;i<10;i++){
          const x=((i*125+t*speed*(i%2?1:.65))%1040)-130, y=(92+(i*67)%390)/.35;
          glow(g,x,y,105+density*45,"rgba(192,212,200,"+(0.07+density*0.21)+")","rgba(180,203,197,0)");
        }
        g.restore();
        if(humidity>0.04){
          const nMote=Math.round(32*humidity);
          for(let i=0;i<nMote;i++){
            const m=this.rain[i], x=(m.x+Math.sin(t*.4+m.k*6.28)*14+W)%W, y=140+(m.y%320);
            const a=(0.14+Math.sin(t*1.6+m.k*5)*.1)*humidity;
            rect(g,Math.round(x),Math.round(y),1,1,"rgba(220,240,235,"+clamp(a,0,.45)+")");
          }
        }
      }else if(weather==="snow"||weather==="blizzard"){
        const hard=weather==="blizzard", ratio=clamp((wp.density??(hard?85:50))/100,0.1,1);
        const wDir=clamp((wp.wind??(hard?-75:-15))/100,-1,1);
        const flakeScale=hard?1.25:0.65+((wp.flakeSize??50)/100)*0.85;
        const count=Math.max(12,Math.round(this.rain.length*ratio*(hard?1:0.55)));
        if(hard){
          const whiteout=(wp.whiteout??55)/100;
          rect(g,0,0,W,H,"rgba(205,225,234,"+(whiteout*0.22)+")");
        }
        for(let i=0;i<count;i++){
          const r=this.rain[i], layer=r.depth<.34?0:r.depth<.72?1:2;
          const spd=(hard?r.speed*1.05:r.speed*.28)*(0.7+layer*.25);
          const flutter=Math.sin(t*(1.1+layer*.4)+r.k*6.28)*(hard?5:9*flakeScale);
          const x=((r.x+t*spd*wDir*1.15+flutter)%W+W)%W, y=(r.y+t*spd)%H;
          const sz=r.k>(hard?0.45:0.7-flakeScale*0.18)?2:1;
          const alpha=(0.35+layer*0.22)*(hard?.9:.82);
          rect(g,Math.round(x),Math.round(y),sz,sz,"rgba(244,246,240,"+clamp(alpha,0.2,0.92)+")");
        }
      }else if(weather==="hail"){
        const ratio=clamp((wp.intensity??65)/100,0.15,1), wDir=clamp((wp.wind??-35)/100,-1,1);
        const bounceRatio=clamp((wp.bounce??70)/100,0,1), count=Math.round(115*ratio);
        rect(g,0,0,W,H,"rgba(18,36,44,"+(0.06+ratio*0.1)+")");
        for(let i=0;i<count;i++){
          const r=this.rain[i], spd=r.speed*(1.55+r.depth*.45);
          const y=(r.y+t*spd)%H, x=((r.x+t*spd*wDir*0.58)%W+W)%W;
          const px=Math.round(x), py=Math.round(y);
          if(i%4===0)line(g,px,py,px+Math.round(wDir*3),py+5,"rgba(186,216,226,.22)");
          rect(g,px,py,2,2,"#f1fbff");
          rect(g,px+1,py+1,1,1,"#7faaa7");
          if(bounceRatio>0.04 && i%2===0){
            const f=(t*1.55+r.k*7)%1;
            if(f>.78){
              const hop=Math.sin(((f-.78)/.22)*Math.PI)*(3+bounceRatio*11);
              const bx=Math.round(r.x+(f-.78)*wDir*38), by=Math.round(240+(r.y%240)-hop);
              rect(g,bx,by,2,1,"rgba(240,252,255,"+(0.5+bounceRatio*0.35)+")");
            }
          }
        }
      }else if(weather==="typhoon"){
        const ratio=clamp((wp.intensity??90)/100,0.2,1), wDir=clamp((wp.wind??-85)/100,-1,1);
        const debrisRatio=clamp((wp.debris??80)/100,0,1);
        rect(g,0,0,W,H,"rgba(12,26,34,"+(0.12+ratio*0.16)+")");
        const rCount=Math.round(this.rain.length*(0.35+ratio*0.65));
        for(let i=0;i<rCount;i++){
          const r=this.rain[i], gustPulse=1+Math.sin(t*2.4+r.depth*2)*0.18;
          const spd=r.speed*(1.6+r.depth*.8)*gustPulse, y=(r.y+t*spd)%H, x=((r.x+t*spd*wDir*1.05)%W+W)%W;
          const px=Math.floor(x), py=Math.floor(y), len=Math.round(5+r.k*7);
          line(g,px,py,px+Math.round(len*wDir*1.05),py+len,"rgba(182,216,222,"+(0.14+r.k*0.24)+")");
        }
        if(Math.abs(wDir)>0.1){
          g.save();
          g.strokeStyle="rgba(205,232,230,"+(0.06+Math.abs(wDir)*0.08)+")";g.lineWidth=1;
          for(let i=0;i<4;i++){
            const wy=110+i*95, shift=((t*(180+i*35)*(wDir>=0?1:-1))%W+W)%W;
            g.beginPath();g.moveTo(shift-90,wy);g.quadraticCurveTo(shift,wy-12,shift+95,wy+4);g.stroke();
          }
          g.restore();
        }
        const leafCount=Math.round(this.windLeaves.length*debrisRatio);
        for(let i=0;i<leafCount;i++){
          const lf=this.windLeaves[i], dirSign=wDir>=0?1:-1;
          const x=((lf.x+t*lf.speed*(0.6+Math.abs(wDir)*0.8)*dirSign)%W+W)%W;
          const y=(lf.y+t*lf.vy+Math.sin(t*7+lf.phase)*10)%H;
          rect(g,Math.round(x),Math.round(y),3,2,lf.k>.45?"#79965b":"#df9250");
        }
      }else if(weather==="rainbow"){
        const vivid=(wp.vividness??75)/100, sunshower=(wp.sunshower??25)/100, beams=(wp.sunbeams??60)/100;
        if(beams>0.03 && mix.nightness<0.65){
          g.save();g.globalCompositeOperation="screen";
          for(let i=0;i<2;i++){
            const x=190+i*210+Math.sin(t*.2+i)*10;
            poly(g,[[x,0],[x+64,0],[x+220,H],[x+115,H]],"rgba(255,232,168,"+(0.055*beams*(1-mix.nightness))+")");
          }
          g.restore();
        }
        g.save();
        const bands=["rgba(218,118,108,","rgba(235,164,92,","rgba(255,226,130,","rgba(138,188,120,","rgba(126,188,205,","rgba(132,148,210,"];
        bands.forEach((col,i)=>{
          g.strokeStyle=col+(0.06+vivid*0.2)+")"; g.lineWidth=4;
          g.beginPath(); g.arc(620,250,158-i*4,Math.PI*1.04,Math.PI*1.76); g.stroke();
          g.strokeStyle=col+(0.025+vivid*0.065)+")"; g.lineWidth=3;
          g.beginPath(); g.arc(620,250,184-i*3,Math.PI*1.08,Math.PI*1.72); g.stroke();
        });
        g.restore();
        if(sunshower>0.03){
          const dCount=Math.round(68*sunshower);
          for(let i=0;i<dCount;i++){
            const r=this.rain[i], x=(r.x+t*r.speed*.06)%W, y=(r.y+t*r.speed*.95)%H;
            rect(g,Math.round(x),Math.round(y),1,3,"rgba(248,236,186,"+(0.16+r.k*0.22)+")");
          }
        }
      }
      if(season==="春"||season==="秋"||season==="冬"){
        for(const d of this.seasonDrops){
          const y=(d.y+t*d.speed)%H;
          const x=(d.x+t*d.drift+Math.sin(t*1.2+d.phase)*10+W*4)%W;
          const px=Math.round(x), py=Math.round(y);
          if(season==="春"){
            rect(g,px,py,d.k>.5?2:1,1,d.k>.35?"rgba(243,205,212,.72)":"rgba(255,241,195,.65)");
          }else if(season==="秋"){
            const col=d.k>.66?"rgba(223,146,80,.8)":d.k>.33?"rgba(205,118,105,.78)":"rgba(237,182,95,.75)";
            rect(g,px,py,2,d.k>.5?2:1,col);
          }else{
            rect(g,px,py,d.k>.75?2:1,d.k>.75?2:1,"rgba(244,238,220,"+(0.42+d.k*.38)+")");
          }
        }
      }
      const fireflyAlpha=Math.max(mix.nightness,(1-this.lightLevel)*.85,season==="夏"?0.55:0);
      if(fireflyAlpha>0.06){
        for(const m of this.motes){
          const q=((Math.sin(t*m.speed+m.phase)+1)/2)*fireflyAlpha;if(q<.35)continue;
          const x=Math.round(m.x+Math.sin(t*.35+m.phase)*7),y=Math.round(m.y+Math.cos(t*.38+m.phase)*4);
          glow(g,x,y,3.5+q*2,"rgba(231,231,123,"+(q*.28)+")","rgba(216,229,124,0)");
          rect(g,x,y,q>.9?2:1,1,"rgba(254,247,177,"+(q*.94)+")");
          if(q>.94)rect(g,x,y-1,1,3,"rgba(255,250,194,.65)");
        }
      }
    }
    effects(t){
      const g=this.g;
      this.fx=this.fx.filter(e=>t-e.start<e.dur);
      for(const e of this.fx){
        const f=clamp((t-e.start)/e.dur,0,1);
        g.save();g.globalAlpha=1-f;
        if(e.type==="harvest"){
          const rare=Boolean(e.meta?.rare), count=rare?14:10;
          if(rare){
            g.strokeStyle="rgba(255,224,151,"+(0.8*(1-f))+")";
            g.lineWidth=1;
            g.beginPath();g.ellipse(e.x,e.y+2,6+f*26,3+f*12,0,0,Math.PI*2);g.stroke();
          }
          for(let i=0;i<count;i++){
            const a=i*(Math.PI*2/count), dist=f*((rare?18:15)+i%3*5);
            const x=Math.round(e.x+Math.cos(a)*dist), y=Math.round(e.y-8-Math.sin(a)*dist*.55-Math.sin(f*Math.PI)*(rare?17:13));
            rect(g,x,y,2,i%2?1:2,i%2?"#fff3bc":"#ffe097");
          }
          const spr=e.meta?.crop?Pixel.get(e.meta.crop):null;
          if(spr){
            const cx=Math.round(e.x+e.dir*f), cy=Math.round(e.y-10-Math.sin(Math.min(1,f*1.12)*Math.PI)*20-f*9);
            g.globalAlpha=f<0.65?1:1-(f-0.65)/0.35;
            glow(g,cx,cy,11,"rgba(255,224,151,"+(0.35*(1-f))+")");
            g.drawImage(spr,cx-Math.floor(spr.width/2),cy-Math.floor(spr.height/2));
          }
        }else if(e.type==="water"){
          g.strokeStyle="rgba(175,206,191,"+(0.7*(1-f))+")";
          g.lineWidth=1;
          g.beginPath();g.ellipse(e.x,e.y+4,8+f*22,4+f*10,0,0,Math.PI*2);g.stroke();
          for(let i=0;i<8;i++){
            const a=i*Math.PI/4, vx=Math.cos(a)*(10+i%2*5), vy=-14-(i%3)*4;
            const x=Math.round(e.x+vx*f), y=Math.round(e.y+vy*f+26*f*f);
            rect(g,x,y,1,2,i%2?"#e8f6f2":"#b5dcda");
          }
        }else if(e.type==="dew"){
          g.lineWidth=1;
          g.strokeStyle="rgba(168,203,208,"+(0.75*(1-f))+")";
          g.beginPath();g.ellipse(e.x,e.y+4,7+f*24,3.5+f*11,0,0,Math.PI*2);g.stroke();
          g.strokeStyle="rgba(255,219,133,"+(0.55*(1-f))+")";
          g.beginPath();g.ellipse(e.x,e.y+4,4+f*16,2+f*7,0,0,Math.PI*2);g.stroke();
          for(let i=0;i<10;i++){
            const dx=(i-4.5)*3.4, rise=(14+i%3*5)*f, sway=Math.sin(f*6+i)*2;
            const x=Math.round(e.x+dx+sway), y=Math.round(e.y-2-rise);
            rect(g,x,y,i%3?1:2,i%3?2:1,i%2?"#a8cbd0":"#fff1c3");
          }
        }else if(e.type==="plant"){
          for(let i=0;i<8;i++){
            const a=i*Math.PI/4, vx=Math.cos(a)*(8+i%3*3), vy=-11-(i%2)*4;
            const x=Math.round(e.x+vx*f), y=Math.round(e.y+2+vy*f+22*f*f);
            rect(g,x,y,2,1,i%2?"#70503a":"#483c34");
          }
          for(let i=0;i<3;i++){
            const x=Math.round(e.x+(i-1)*6), y=Math.round(e.y-6-f*(12+i*3));
            rect(g,x,y,2,2,"#c1d083");
          }
        }else{
          for(let i=0;i<8;i++){
            const a=i*Math.PI/4,x=Math.round(e.x+Math.cos(a)*f*19),y=Math.round(e.y-7-Math.sin(a)*f*8-Math.sin(f*Math.PI)*12);
            rect(g,x,y,2,i%2?1:2,"#e99984");
          }
          if(e.type==="heart"){const heart=Pixel.get("heart");g.drawImage(heart,e.x-4,e.y-22-Math.round(f*12),8,7);}
        }
        g.restore();
      }
    }
    frame(ms){
      requestAnimationFrame(t=>this.frame(t));
      if(document.hidden || ms-this.lastFrame<1000/26)return;
      const dt=this.lastFrame?Math.min(.12,(ms-this.lastFrame)/1000):0;
      this.lastFrame=ms;const t=ms/1000,g=this.g;
      if(!this.stillFox && this.hover!=="fox")this.foxTime+=dt;
      const targetMin=((this.state.minute%1440)+1440)%1440;
      let diff=targetMin-this.displayMin;
      if(diff>720)diff-=1440;
      if(diff<-720)diff+=1440;
      if(Math.abs(diff)<0.25)this.displayMin=targetMin;
      else this.displayMin=(this.displayMin+diff*Math.min(1,dt*3.8)+1440)%1440;
      const mix=Farm.lightMix(this.displayMin);
      const targetLight=this.state.lightsOn===false?0:1;
      if(Math.abs(targetLight-this.lightLevel)<0.01)this.lightLevel=targetLight;
      else this.lightLevel+=(targetLight-this.lightLevel)*Math.min(1,dt*4.5);

      if(this.foxAct && t-this.foxAct.start>=this.foxAct.dur)this.foxAct=null;
      if(this.foxGoto?.arrivedAt && t-this.foxGoto.arrivedAt>=this.foxGoto.stayDur)this.foxGoto=null;
      if(this.foxVisit && t-this.foxVisit.start>=this.foxVisit.dur)this.foxVisit=null;
      this.foxMode=this.foxGoto?"goto":this.foxVisit?"visit":this.state.focus.active?"focus":mix.nightness>0.78?"sleep":"patrol";
      if(this.foxMode==="patrol"){
        this.fox=foxPosition(this.foxTime);
        this.foxPos={x:this.fox.x,y:this.fox.y};
      }else if(this.foxMode==="goto"){
        const gt=this.foxGoto;
        if(gt.arrivedAt){
          this.fox={x:gt.goal[0],y:gt.goal[1],right:this.fox.right,walking:false};
        }else{
          let rem=dt*78, right=this.fox.right;
          while(gt.idx<gt.path.length&&rem>0){
            const [gx,gy]=gt.path[gt.idx], dx=gx-this.foxPos.x, dy=gy-this.foxPos.y, dist=Math.hypot(dx,dy);
            if(Math.abs(dx)>0.2)right=dx>=0;
            if(dist<=rem){
              this.foxPos.x=gx;this.foxPos.y=gy;rem-=dist;gt.idx++;
            }else{
              this.foxPos.x+=dx/dist*rem;this.foxPos.y+=dy/dist*rem;rem=0;
            }
          }
          const arrived=gt.idx>=gt.path.length;
          if(arrived){
            gt.arrivedAt=t;
            const picks=[["hop","happy","emote_sparkle"],["sniff","curious","emote_question"],["spin","happy","emote_music"]];
            const pick=picks[Math.floor(Math.random()*picks.length)];
            this.foxAction(pick[0],pick[1],pick[2],2.2);
          }else if(!this.pawDust.length||t-this.pawDust[this.pawDust.length-1].start>=0.13){
            this.pawDust.push({x:this.foxPos.x+(right?-4:4),y:this.foxPos.y,start:t,dur:0.45});
            if(this.pawDust.length%2===1)this.hooks.step?.();
          }
          this.fox={x:Math.round(this.foxPos.x),y:Math.round(this.foxPos.y),right,walking:!arrived};
        }
      }else{
        const goal=this.foxMode==="visit"?{x:this.foxVisit.targetX,y:this.foxVisit.targetY}:this.foxMode==="focus"?{x:316,y:254}:{x:304,y:258};
        const dx=goal.x-this.foxPos.x, dy=goal.y-this.foxPos.y, dist=Math.hypot(dx,dy);
        if(dist>1.5){
          const step=Math.min(dist,dt*48);
          this.foxPos.x+=dx/dist*step;this.foxPos.y+=dy/dist*step;
          this.fox={x:Math.round(this.foxPos.x),y:Math.round(this.foxPos.y),right:dx>=0,walking:true};
        }else{
          this.foxPos={x:goal.x,y:goal.y};
          this.fox={x:goal.x,y:goal.y,right:this.foxMode==="visit"?true:false,walking:false};
        }
      }
      if(!this.fox.walking && !this.foxAct && this.foxMode!=="sleep" && this.foxMode!=="focus" && !this.stillFox){
        if(!this.foxIdleAt)this.foxIdleAt=t+3.2+Math.random()*2.8;
        else if(t>=this.foxIdleAt){
          const idles=[["sit","happy","emote_music",2.5],["stretch","sleep","emote_sparkle",2.3],["sniff","curious","emote_question",2.1],["spin","happy","emote_music",1.9],["hop","happy","emote_sparkle",1.8]];
          const pick=idles[Math.floor(Math.random()*idles.length)];
          this.foxAction(pick[0],pick[1],pick[2],pick[3]);
          this.foxIdleAt=t+5.5+Math.random()*4.0;
        }
      }else if(this.fox.walking){
        this.foxIdleAt=0;
      }

      g.drawImage(this.maps[mix.from],0,0);
      if(mix.t>0.005){
        g.save();g.globalAlpha=mix.t;g.drawImage(this.maps[mix.to],0,0);g.restore();
      }
      if(this.lightLevel<0.995){
        const darkA=1-this.lightLevel;
        g.save();
        g.globalAlpha=darkA*(1-mix.t);g.drawImage(this.darkMaps[mix.from],0,0);
        if(mix.t>0.005){g.globalAlpha=darkA*mix.t;g.drawImage(this.darkMaps[mix.to],0,0);}
        g.restore();
      }
      const wInfo=Farm.weatherWind(this.state);
      const gust=1+Math.sin(t*.72)*.14+Math.sin(t*1.85)*.08;
      const wind=wInfo.mag*gust, windVec=wInfo.vec*gust;
      const windSign=Math.abs(windVec)<0.01?0:(windVec>0?1:-1);
      const targetSpin=windSign===0?0:windSign*(0.48+Math.min(3.8,Math.abs(windVec))*1.15);
      this.windmillVel+=(targetSpin-this.windmillVel)*Math.min(1,dt*3.2);
      this.windmillAngle=(this.windmillAngle+this.windmillVel*dt)%(Math.PI*2);
      const effLight=mix.light*this.lightLevel;
      this.drawMailbox(g,t);
      this.drawShopStall(g,t,effLight);
      this.drawDecorBack(g,t,wind);
      this.drawFoxRoute(g,t);
      // Draw all raised soil beds first, then depth-sort crops, big windmill, and fox above them.
      const actors=this.actors;
      actors.clearRect(0,0,W,H);
      for(let n=0;n<plots.length;n++)this.drawPlotBed(actors,n);
      const objects=plots.map((p,n)=>({y:p.y,n}));
      objects.push({y:this.fox.y+8,n:-1});
      objects.push({y:bigWindmillPos.y,n:-2});
      objects.sort((a,b)=>a.y-b.y);
      for(const o of objects){
        if(o.n===-1)this.drawFox(actors,t);
        else if(o.n===-2)this.drawBigWindmill(actors,t,wind,windVec,effLight,false);
        else this.drawPlotCrop(actors,o.n,t,wind,windVec);
      }
      actors.globalCompositeOperation="source-atop";
      const TINTS={day:[240,227,178,.035],dawn:[204,157,134,.10],dusk:[26,55,56,.18],night:[20,37,61,.39]};
      const tf=TINTS[mix.from], tt=TINTS[mix.to];
      const darkBoost=(1-this.lightLevel)*.22;
      const rgba=[0,1,2].map(i=>Math.round((tf[i]+(tt[i]-tf[i])*mix.t)*(1-darkBoost*.55))).concat(Math.min(.68,tf[3]+(tt[3]-tf[3])*mix.t+darkBoost).toFixed(3));
      rect(actors,0,0,W,H,"rgba("+rgba.join(",")+")");
      actors.globalCompositeOperation="source-over";g.drawImage(this.actorLayer,0,0);
      this.drawBigWindmill(g,t,wind,windVec,effLight,true);
      this.drawDecorFront(g,t,effLight);
      this.environment(t,mix,wind,windVec);this.drawPlotBadges(g,t);this.effects(t);
      this.hooks.foxMove?.();
    }
  }
  window.ForestScene=ForestScene;
})();
