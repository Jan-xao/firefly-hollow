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
