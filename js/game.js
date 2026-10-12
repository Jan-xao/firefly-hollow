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
