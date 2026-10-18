(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  let stored = Farm.snapshot();
  const s = Farm.read(Date.now(),stored), crops = Farm.CROPS;
  const dialog = $("panel"), body = $("panel-body"), shopConfirm = $("shop-confirm"), audio = new WoodlandAudio();
  const toolNames = ["care","dew"];
  const hints = {
    care:"轻点菜地：空地播种 · 缺水浇水 · 成熟收获",
    dew:"滴下晨露润土并催熟 +35%"
  };
  let tool="care", panel="", bagTab="goods", shopTab="buy", journalTab="habits", seedTarget=null, lastFocus=null, hoverId="", quiet=false;
  let showAddHabit=false, focusMin=25, focusHabitId="h_focus", foxSpeech=null, lastFoxLine="", newMailIds=[];
  let scene, noticeTimer, panelTimer, storageOK=true, audioState="", slidingTime=false, slidingWeather=false;
  let foxSayData=null, foxSayTimer=null, foxNextTimer=null, lastAmbientLine="", lastFoxSayX=-1, lastFoxSayY=-1, foxJustInteracted=false;
  let foxExpr="normal", foxPlayAct="";
  const esc = v => String(v ?? "").replace(/[&<>"']/g, m => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
  const fmtSec = sec => {
    const m = Math.floor(sec / 60), r = sec % 60;
    return String(m).padStart(2,"0") + ":" + String(r).padStart(2,"0");
  };
  const icon = (name,cls="") => '<span aria-hidden="true" class="'+cls+'" data-icon="'+name+'"></span>';
  const weather = () => Farm.WEATHER.find(w=>w.id===s.weather);
  const action = (id,label,extra="",disabled=false,cls="") =>
    '<button type="button" class="action '+cls+'" data-action="'+id+'" '+extra+(disabled?" disabled":"")+'>'+label+'</button>';
  const track = n => '<span class="track"><i style="width:'+Math.max(0,Math.min(100,n))+'%"></i></span>';
  const details = (name,sub) => '<span class="item-copy"><span class="item-name">'+name+'</span><span class="item-detail">'+sub+'</span></span>';
  function put(id,value) { const el=$(id); if(el && el.textContent!==String(value)) el.textContent=value; }
  function setIcon(id,name){const el=$(id);if(el && el.dataset.icon!==name){el.dataset.icon=name;Pixel.icons(el.parentElement);}}
  function write() {
    storageOK=Farm.save(s);
    if(storageOK)stored=Farm.snapshot();
  }
  function sync() {
    const latest=Farm.snapshot(), now=Date.now();
    if(latest===stored){Farm.advance(s,now);return;}
    Object.assign(s,Farm.read(now,latest));stored=latest;
  }
  function plotAction(i){
    const p=s.plots[i];
    if(tool==="dew" && p && p.growth<1)return "dew";
    if(!p)return "plant";
    if(p.growth>=1)return "harvest";
    if(!p.tended)return "water";
    return "care";
  }
  function currentPlotLabel(i){
    const p=s.plots[i];
    if(!p)return "空菜地 · 点击播种";
    const growth=p.growth, name=crops[p.crop].name;
    if(growth>=1)return name+" · 已成熟（点击收获）";
    if(!p.tended)return name+" · "+(p.wet?"可浇水（点击浇水）":"缺水（点击浇水）");
    return name+" · "+(growth<.28?"幼苗":growth<.67?"生长中":"快成熟了");
  }
  function renderHud() {
    const d=Farm.calendar(s), w=weather(), hs=Farm.habitSummary(s);
    put("day-label",d.season+" · 第 "+d.day+" 天");put("clock-label",d.time);put("coins",s.coins);
    put("dew-count",s.dew);
    setIcon("phase-icon",d.phase.icon);setIcon("weather-icon",w.icon);put("weather-label",w.name);
    $("clock-button").setAttribute("aria-label",d.season+"季，第 "+d.day+" 天 "+d.time+"，调整时段与天气");
    $("sky-button").setAttribute("aria-label",w.name+"，调整天色与天气");
    put("quest-title",hs.total?"今日契约":"林间手记");
    put("quest-num",hs.done+"/"+hs.total);
    $("quest-bar").style.width=(hs.total?(hs.done/hs.total*100):0)+"%";

    const fp=$("focus-pill"), fb=$("focus-banner");
    if(s.focus.active){
      const rem=Farm.focusRemaining(s,Date.now());
      const str=fmtSec(rem);
      fp.classList.add("active"); put("focus-label",str);
      put("focus-banner-title",s.focus.label); put("focus-banner-time",str);
      fb.hidden=false;
    }else{
      fp.classList.remove("active"); put("focus-label","专注");
      fb.hidden=true;
    }

    const soundName=s.sound?"关闭声音（M）":"开启声音（M）";
    setIcon("sound-icon",s.sound?"sound":"mute");
    $("sound").title=soundName;$("sound").setAttribute("aria-label",soundName);$("sound").setAttribute("aria-pressed",String(s.sound));
    put("tool-hint",tool==="dew"?"滴下晨露催熟 +35%（剩余 "+s.dew+"/"+Farm.MAX_DEW+"）":hints[tool]);
    $("seed-choice").hidden=tool!=="care";
    put("seed-choice",crops[s.chosen].short+" ×"+s.seeds[s.chosen]+" ▾");
    $("seed-choice").setAttribute("aria-label","切换种子，当前"+crops[s.chosen].name);
    if(scene)scene.plotButtons.forEach((b,i)=>{
      const p=s.plots[i], op=plotAction(i);
      b.setAttribute("aria-label","第 "+(i+1)+" 块菜地，"+currentPlotLabel(i));
      if(b.dataset.op!==op)b.dataset.op=op;
      b.classList.toggle("planted",Boolean(p));
      b.classList.toggle("ripe",Boolean(p && p.growth>=1));
      b.classList.toggle("has-badge",!p || p.growth>=1 || !p.tended);
    });
    if(hoverId)showTip(hoverId);
    positionFoxSay();
    const wp=Farm.weatherParams(s);
    const isNight=Farm.lightMix(s.minute).nightness>0.55;
    const lightsOn=s.lightsOn!==false;
    const nextAudio=s.weather+String(s.sound)+String(isNight)+String(lightsOn)+JSON.stringify(wp);
    if(audioState!==nextAudio){audio.set(s.sound,s.weather,wp,{night:isNight,lightsOn});audioState=nextAudio;}
    const lightsOff=s.lightsOn===false;
    $("game").classList.toggle("lights-off",lightsOff);
    const lt=$("lights-toggle");
    if(lt){
      lt.setAttribute("aria-pressed",String(lightsOff));
      lt.title=lightsOff?"开灯（L）":"关灯模式（L）";
      lt.classList.toggle("active",lightsOff);
    }
  }

  function feedback(result) {
    if(!result?.text)return;
    const el=panel?$("panel-message"):$("notice");
    clearTimeout(panel?panelTimer:noticeTimer);
    el.hidden=false;el.classList.toggle("bad",result.ok===false);
    el.innerHTML=(result.icon?icon(result.icon):"")+"<span></span>";
    el.lastElementChild.textContent=result.text;Pixel.icons(el);
    const timer=setTimeout(()=>{el.hidden=true;},3600);
    if(panel)panelTimer=timer;else noticeTimer=timer;
  }
  function spawnFloat(target,text,iconName="",tone="") {
    if(quiet||!text)return;
    const layer=$("float-layer"); if(!layer)return;
    let x=window.innerWidth/2, y=window.innerHeight/2;
    if(target==="wallet"){
      const r=$("wallet").getBoundingClientRect();
      x=r.left+r.width/2; y=r.bottom+14;
    }else if(scene && target!==null && target!==undefined){
      const a=scene.anchor(String(target));
      x=a.x; y=a.y-4;
    }
    x=Math.max(72,Math.min(window.innerWidth-72,x));
    y=Math.max(54,Math.min(window.innerHeight-84,y));
    const el=document.createElement("div");
    el.className="float-pop"+(tone?" "+tone:"");
    el.style.left=Math.round(x)+"px";
    el.style.top=Math.round(y)+"px";
    el.innerHTML=(iconName?icon(iconName):"")+"<span></span>";
    el.lastElementChild.textContent=text;
    if(iconName)Pixel.icons(el);
    layer.append(el);
    setTimeout(()=>el.remove(),1150);
  }
  function finish(result,effect=null,target=null,meta=null) {
    if(result.ok){
      const reward=Farm.award(s);
      if(reward)result={...result,text:result.text+" · 手记奖励 "+reward+" 叶币"};
      if(effect&&target!==null&&scene)scene.effect(target,effect,meta);
      if(s.sound)audio.chime(meta?.sound||effect,meta);
      if(meta?.float)spawnFloat(meta.floatTarget??target,meta.float,meta.floatIcon??result.icon??"",meta.floatTone||"");
      write();
    }else if(s.sound && result?.text){
      audio.chime("error");
    }
    renderHud();
    if(panel)paintPanel();
    feedback(result);
  }
  function chooseTool(id){
    tool=id;
    if(s.sound)audio.chime("click");
    document.querySelectorAll("[data-tool]").forEach(b=>{
      const active=b.dataset.tool===id;b.classList.toggle("chosen",active);b.setAttribute("aria-pressed",String(active));
    });
    renderHud();
  }
  function clickWorld(id){
    if(quiet||panel)return;
    sync();
    if(id==="home"||id==="fox"||id==="shop"||id==="mail"){openPanel(id);return;}
    const n=Number(id),p=s.plots[n],op=plotAction(n);
    if(op==="dew"){finish(Farm.useDew(s,n),"dew",n,{float:"晨露 +35%",floatIcon:"dew",floatTone:"water"});return;}
    if(op==="plant"){
      if(s.seeds[s.chosen]>0){
        const c=crops[s.chosen];
        finish(Farm.plant(s,n,s.chosen),"plant",n,{float:"播下"+c.short,floatIcon:"sprout",floatTone:"green"});
        return;
      }
      openPanel("seeds",n);return;
    }
    if(op==="harvest"){
      const cropId=p.crop, c=crops[cropId], res=Farm.harvest(s,n);
      if(res.ok && scene)scene.foxReact(n);
      finish(res,"harvest",n,{
        crop:cropId, rare:res.rare,
        float:(res.rare?"✨ 稀有·"+c.rareName:c.name)+" +1",
        floatIcon:c.icon, floatTone:"gold"
      });
      return;
    }
    if(op==="water"){finish(Farm.water(s,n),"water",n,{float:"润土 +25%",floatIcon:"can",floatTone:"water"});return;}
    feedback({ok:true,icon:"timer",text:crops[p.crop].name+"正在生长，距离成熟还有 "+fmtSec(Farm.remaining(p))});
  }

  const titles={
    sky:["天色与天气","sky"], bag:["我的行囊","pack"], shop:["林间集市","shop"], journal:["林间手记","book"],
    seeds:["种子袋","seedbag"], fox:["溪畔的栗栗","fox"], home:["林间小屋","lantern"], mail:["林间信箱","mail"],
    help:["游玩指南","book"], focus:["专注沙漏","timer"]
  };
  function openPanel(name,arg=null){
    sync();
    if(!panel)lastFocus=document.activeElement;
    panel=name;
    if(name==="seeds")seedTarget=arg==="all"?"all":Number.isInteger(arg)?arg:null;
    if(name==="bag")bagTab=arg==="seeds"?"seeds":"goods";
    if(name==="shop")shopTab=["buy","sell","decor"].includes(arg)?arg:"buy";
    if(name==="journal" && ["habits","growth","quests","atlas"].includes(arg))journalTab=arg;
    if(name==="mail"){
      Farm.checkMail(s);
      newMailIds=s.mail.unlocked.filter(id=>!s.mail.read.includes(id));
      Farm.markMailRead(s);
      write();
    }
    if(name==="fox"){
      const now=Date.now();
      foxSpeech=Farm.foxTalk(s,lastFoxLine,now);
      lastFoxLine=foxSpeech.line;
      foxExpr=foxSpeech.whisper?"curious":s.daily.mood==="happy"?"happy":s.daily.mood==="tired"?"sleep":"normal";
      foxPlayAct="";
      Farm.markFoxInteract(s,now);
      if(s.foxEvent)s.foxEvent=null;
      write();
    }
    if(scene){scene.hover="";scene.stillFox=name==="fox";}
    showTip("");positionFoxSay();$("notice").hidden=true;$("panel-message").hidden=true;
    paintPanel();
    if(!dialog.open)dialog.showModal();
    if(s.sound)audio.chime(name==="fox"?"fox-happy":"open");
    $("close-panel").focus({preventScroll:true});
  }
  function closePanel(){
    if(shopConfirm?.open)shopConfirm.close();
    if(!panel)return;
    const closedPanel=panel;
    panel="";scene.stillFox=false;seedTarget=null;
    $("panel-message").hidden=true;dialog.close();
    if(s.sound)audio.chime("close");
    if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true});
    lastFocus=null;renderHud();positionFoxSay();
    if(closedPanel==="fox"&&foxJustInteracted){
      foxJustInteracted=false;
      scheduleFoxSay(2200);
    }
  }
  const spotsStyle=$("spots").style;
  for(const [op,name,hx,hy] of [
    ["plant","seedbag",26,26],["water","can",12,30],["harvest","basket",26,26],["dew","dew",26,26],["care","hand",22,20],["shop","shop",26,26],["mail","mail",26,26]
  ])spotsStyle.setProperty("--cursor-"+op,Pixel.cursor(name,hx,hy));
  Pixel.icons();renderHud();
  scene=new ForestScene(s,{click:clickWorld,hover:showTip,foxMove:positionFoxSay,canWalk:()=>!panel,step:()=>{if(s.sound)audio.chime("walk");},thunder:()=>{if(s.sound)audio.thunder();},error:msg=>{$("loading").lastElementChild.textContent=msg;}});
  if(!stored)write();
  renderHud();
  scheduleFoxSay(4800);
  let skyKey="";
  function tick(){
    const now=Date.now();
    Farm.advance(s,now);
    if(s.focus.active && Farm.focusRemaining(s,now)<=0){
      const res=Farm.finishFocus(s,now);
      if(quiet)toggleQuiet();
      finish(res,"heart","fox",{sound:"quest"});
      return;
    }
    renderHud();
    if(panel==="focus" && s.focus.active){
      put("focus-panel-time",fmtSec(Farm.focusRemaining(s,now)));
    }
    if(panel==="sky"){
      const cal=Farm.calendar(s);
      put("sky-time-readout",cal.time+" · "+cal.phase.name);
      const slider=body.querySelector("#time-slider");
      const active=slidingTime||slidingWeather||document.activeElement===slider||Boolean(document.activeElement?.matches?.(".weather-slider"));
      if(slider&&!active)slider.value=String(Math.floor(((s.minute%1440)+1440)%1440));
      const key=cal.phase.id+"-"+s.weather+"-"+cal.season+"-"+(s.clockMode||"auto");
      if(key!==skyKey&&!active){skyKey=key;paintPanel();}
    }else skyKey="";
  }
  setInterval(()=>{if(!document.hidden)tick();},400);
  window.addEventListener("storage",e=>{
    if(e.key!==Farm.KEY && e.key!==null)return;
    sync();renderHud();if(panel)paintPanel();
  });
  document.addEventListener("visibilitychange",()=>{sync();tick();audioState="";renderHud();});
})();
