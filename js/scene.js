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
  }
  window.ForestScene=ForestScene;
})();
