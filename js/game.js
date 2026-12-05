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
  const FOX_PLAY={
    hop:     { label:"开心蹦跳", expr:"happy", emote:"emote_sparkle", line:"咻——我跳得比萝卜叶子还要高！", tag:"蹦蹦跳跳", whisper:false },
    spin:    { label:"追尾转圈", expr:"happy", emote:"emote_music",   line:"呀！差点咬到自己蓬松的尾巴尖了，嘿嘿！", tag:"转圈嬉戏", whisper:false },
    stretch: { label:"伸个懒腰", expr:"sleep", emote:"emote_sparkle", line:"唔……前爪往前一伸，整只狐狸都舒展开啦。", tag:"慵懒伸展", whisper:false },
    blush:   { label:"贴贴卖萌", expr:"blush", emote:"heart",         line:"脸、脸有点热热的……不过还是想靠在你身边。", tag:"害羞贴贴", whisper:false }
  };
  let shopCart={};
  function cartEntry(id){ return shopCart[id]||(shopCart[id]={checked:false,qty:1}); }
  function cartSummary(){
    let count=0, cost=0, checkedCount=0;
    for(const id of Farm.IDS){
      const it=cartEntry(id);
      if(it.checked){ checkedCount++; count+=it.qty; cost+=it.qty*crops[id].buy; }
    }
    return {count, cost, checkedCount, allChecked:checkedCount===Farm.IDS.length};
  }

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
  function showTip(id) {
    hoverId=id;positionFoxSay();
    const el=$("world-tip");
    if(!id || panel || quiet || !scene){el.hidden=true;return;}
    const unread=id==="mail"?Farm.unreadMailCount(s):0;
    const text=id==="home"?"林间小屋 · 休息":id==="fox"?(s.foxEvent?"小狐狸 · 栗栗（有话想对你说）":"小狐狸 · 栗栗"):id==="shop"?"林间集市 · 买卖种子与收成":id==="mail"?(unread?"林间信箱（有 "+unread+" 封新信）":"林间信箱 · 珍藏明信片"):currentPlotLabel(Number(id));
    let textEl=el.querySelector(".tip-text"), dialEl=el.querySelector(".tip-dial"), timeEl=el.querySelector(".tip-time");
    if(!textEl){
      el.innerHTML='<span class="tip-dial" hidden><i class="tip-hand"></i></span><span class="tip-text"></span><time class="tip-time" hidden></time>';
      textEl=el.querySelector(".tip-text"); dialEl=el.querySelector(".tip-dial"); timeEl=el.querySelector(".tip-time");
    }
    if(textEl.textContent!==text)textEl.textContent=text;
    const p=/^\d+$/.test(id)?s.plots[Number(id)]:null;
    if(p && p.growth<1){
      const remRatio=Math.max(0,Math.min(1,1-p.growth));
      dialEl.hidden=false; timeEl.hidden=false;
      dialEl.classList.toggle("dry",!p.wet);
      dialEl.style.setProperty("--rem",Math.round(remRatio*100)+"%");
      dialEl.style.setProperty("--deg",Math.round(remRatio*360)+"deg");
      const timeStr=fmtSec(Farm.remaining(p));
      if(timeEl.textContent!==timeStr)timeEl.textContent=timeStr;
    }else{
      dialEl.hidden=true; timeEl.hidden=true;
    }
    el.hidden=false;
    const a=scene.anchor(id), room=el.offsetWidth/2+8;
    el.style.left=Math.max(room,Math.min(window.innerWidth-room,a.x))+"px";
    el.style.top=Math.max(45,a.y-6)+"px";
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
    const emptyCount=s.plots.filter(p=>!p).length;
    const waterCount=s.plots.filter(p=>p && p.growth<1 && !p.tended).length;
    const plantAllBtn=$("plant-all"), waterAllBtn=$("water-all");
    if(plantAllBtn){
      plantAllBtn.hidden=emptyCount===0;
      if(emptyCount)plantAllBtn.lastElementChild.textContent="一键播种 ("+emptyCount+")";
    }
    if(waterAllBtn){
      waterAllBtn.hidden=waterCount===0;
      if(waterCount)waterAllBtn.lastElementChild.textContent="一键浇水 ("+waterCount+")";
    }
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
  function positionFoxSay(){
    if(!foxSayData||!scene)return;
    const el=$("fox-say");if(!el)return;
    const hide=Boolean(panel||quiet||hoverId==="fox");
    el.classList.toggle("muted-hide",hide);
    if(hide)return;
    const a=scene.anchor("fox");
    const x=Math.max(122,Math.min(window.innerWidth-122,a.x));
    const y=Math.max(106,Math.min(window.innerHeight-96,a.y-8));
    if(Math.abs(x-lastFoxSayX)>0.5||Math.abs(y-lastFoxSayY)>0.5){
      lastFoxSayX=x;lastFoxSayY=y;
      el.style.left=Math.round(x)+"px";
      el.style.top=Math.round(y)+"px";
    }
  }
  function showFoxSay(payload,dur=5600){
    const el=$("fox-say");if(!el||!payload?.line)return;
    clearTimeout(foxSayTimer);
    foxSayData=payload;
    lastAmbientLine=payload.line;
    el.classList.toggle("whisper",Boolean(payload.whisper));
    el.innerHTML=(payload.whisper?'<span class="fox-say-tag">悄悄话</span>':"")+'<span></span>';
    el.lastElementChild.textContent=payload.line;
    el.hidden=false;
    lastFoxSayX=-1;lastFoxSayY=-1;
    positionFoxSay();
    requestAnimationFrame(()=>el.classList.add("show"));
    foxSayTimer=setTimeout(()=>{
      el.classList.remove("show");
      foxSayData=null;
      foxSayTimer=setTimeout(()=>{if(!foxSayData)el.hidden=true;},280);
    },dur);
  }
  function scheduleFoxSay(delayMs=null){
    clearTimeout(foxNextTimer);
    const ms=delayMs!==null?delayMs:(11500+Math.floor(Math.random()*9500));
    foxNextTimer=setTimeout(()=>{
      if(!panel&&!quiet&&!document.hidden){
        sync();
        const say=Farm.foxAmbientLine(s,Date.now(),lastAmbientLine);
        showFoxSay(say,say.whisper?6400:5400);
      }
      scheduleFoxSay();
    },ms);
  }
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
  function openShopConfirm(res){
    if(!shopConfirm || !res?.ok)return;
    put("shop-confirm-text",res.text+"，当前剩余 "+s.coins+" 叶币。是否继续在种子铺选购？");
    Pixel.icons(shopConfirm);
    if(!shopConfirm.open)shopConfirm.showModal();
    $("shop-confirm-stay")?.focus({preventScroll:true});
  }
  function seedPanel(){
    const emptyCount=s.plots.filter(p=>!p).length;
    const isAll=seedTarget==="all";
    const intro=isAll?"当前有 "+emptyCount+" 块空菜地，请先选择要一键播下的种子。":seedTarget===null?"选好种子后，轻点一块空菜地即可种下。":"为第 "+(seedTarget+1)+" 块菜地挑一包种子。";
    return '<p class="intro">'+intro+'</p><div class="item-list">'+Farm.IDS.map(id=>{
      const c=crops[id], qty=s.seeds[id];
      if(!qty){
        return '<div class="item-row">'+icon(c.icon,"item-art")+details(c.name,"已用完 · 单价 "+c.buy+" 叶币")+
          action("quick-buy","买一包",'data-crop="'+id+'"',s.coins<c.buy)+'</div>';
      }
      const qtyLabel=isAll?"×"+qty+" · 播 "+Math.min(qty,emptyCount)+" 块":"×"+qty;
      return '<button class="seed-row" data-action="pick-seed" data-crop="'+id+'">'+
        icon(c.icon,"item-art")+details(c.name,"湿土约 "+c.seconds+" 秒成熟")+'<span class="item-qty">'+qtyLabel+'</span><i class="row-arrow"></i></button>';
    }).join("")+'</div>'+action("open-shop","前往林间集市","",false,"full");
  }
  function goodsSummary(){
    let totalQty=0, totalCoins=0;
    for(const id of Farm.IDS){
      const qty=s.goods[id]||0, rQty=s.rareGoods[id]||0;
      totalQty+=qty+rQty;
      totalCoins+=qty*crops[id].sell+rQty*crops[id].rareSell;
    }
    return {totalQty,totalCoins};
  }
  function rareRowsHtml(){
    return Farm.IDS.filter(id=>s.rareGoods[id]>0).map(id=>{
      const c=crops[id], qty=s.rareGoods[id];
      return '<div class="item-row rare-row">'+icon(c.icon,"item-art")+
        details("✨ "+c.rareName,"稀有持有 "+qty+" 份 · 售价 "+c.rareSell+" 叶币")+
        action("sell-rare","售一份",'data-crop="'+id+'"')+'</div>';
    }).join("");
  }
  function bagPanel(){
    const isSeeds=bagTab==="seeds";
    const strip='<div class="summary-strip"><span>晨露 <strong>'+s.dew+'/'+Farm.MAX_DEW+'</strong></span><span>休假券 <strong>'+s.profile.restTickets+'/'+Farm.MAX_TICKETS+'</strong></span></div>';
    const {totalQty,totalCoins}=goodsSummary();
    const listHtml=Farm.IDS.map(id=>{
      const c=crops[id];
      if(isSeeds){
        const qty=s.seeds[id], active=s.chosen===id;
        return '<div class="item-row">'+icon(c.icon,"item-art")+details(c.name,"持有 "+qty+" 包 · 湿土约 "+c.seconds+" 秒成熟")+
          action("use-seed",active?"当前使用":"设为当前",'data-crop="'+id+'"',qty===0||active)+'</div>';
      }
      const qty=s.goods[id];
      return '<div class="item-row">'+icon(c.icon,"item-art")+details(c.name,"持有 "+qty+" 份 · 售价 "+c.sell+" 叶币")+
        action("sell","售一份",'data-crop="'+id+'"',qty===0)+'</div>';
    }).join("")+(isSeeds?"":rareRowsHtml());
    const footerBtn=isSeeds
      ? action("open-shop","前往林间集市补货","",false,"full")
      : (totalQty?action("sell-all","一键售出全部（+"+totalCoins+" 叶币）","",false,"full primary"):"");
    return '<div class="bag-top"><div class="panel-tabs" aria-label="行囊分类">'+
      ["goods","seeds"].map((t,i)=>'<button class="tab '+(bagTab===t?"active":"")+'" aria-pressed="'+(bagTab===t)+'" data-action="bag-tab" data-tab="'+t+'">'+["收成","种子"][i]+'</button>').join("")+
      '</div><span class="shop-balance" aria-label="'+s.coins+' 叶币">'+icon("coin")+s.coins+'</span></div>'+
      strip+'<div class="item-list">'+listHtml+'</div>'+footerBtn+
      '<p class="footnote">'+(isSeeds?"每包种子可以播种一块菜地，可在底部切换当前使用的种子。":"收成可以换成叶币，也可以留一份萝卜或莓果喂给栗栗。")+'</p>';
  }
  function shopPanel(){
    const {totalQty,totalCoins}=goodsSummary();
    let listHtml="";
    if(shopTab==="decor"){
      listHtml=Farm.DECOR_IDS.map(id=>{
        const item=Farm.DECOR[id], owned=Boolean(s.decor[id]);
        return '<div class="item-row '+(owned?"rare-row":"")+'">'+icon(item.icon,"item-art")+
          details(item.name,item.tip+" · "+(owned?"已摆在小筑中":item.cost+" 叶币"))+
          action("buy-decor",owned?"已摆放":"购置摆放",'data-id="'+id+'"',owned||s.coins<item.cost,owned?"":"primary")+
          '</div>';
      }).join("");
    }else if(shopTab==="sell"){
      listHtml=Farm.IDS.map(id=>{
        const c=crops[id], qty=s.goods[id];
        return '<div class="item-row">'+icon(c.icon,"item-art")+details(c.name,"持有 "+qty+" 份 · 收购价 "+c.sell+" 叶币")+
          action("sell","售一份",'data-crop="'+id+'"',qty===0)+'</div>';
      }).join("")+rareRowsHtml();
    }else{
      listHtml=Farm.IDS.map(id=>{
        const c=crops[id], it=cartEntry(id);
        return '<div class="item-row shop-buy-row'+(it.checked?" selected":"")+'">'+
          '<label class="shop-check" aria-label="勾选'+c.name+'种子">'+
            '<input type="checkbox" data-action="cart-toggle" data-crop="'+id+'"'+(it.checked?" checked":"")+'>'+
            '<span class="shop-check-box" aria-hidden="true"></span>'+
          '</label>'+
          icon(c.icon,"item-art")+
          details(c.name,"持有 "+s.seeds[id]+" · "+c.buy+" 叶币/包")+
          '<div class="shop-row-ctrl">'+
            '<div class="qty-stepper" role="group" aria-label="'+c.name+'购买数量">'+
              '<button type="button" class="step-btn" data-action="cart-step" data-crop="'+id+'" data-dir="-1" aria-label="减少'+c.name+'数量"'+(it.qty<=1?" disabled":"")+'>−</button>'+
              '<span class="step-qty">'+it.qty+'</span>'+
              '<button type="button" class="step-btn" data-action="cart-step" data-crop="'+id+'" data-dir="1" aria-label="增加'+c.name+'数量"'+(it.qty>=99?" disabled":"")+'>+</button>'+
            '</div>'+
            action("buy","买一包",'data-crop="'+id+'"',s.coins<c.buy)+
          '</div>'+
        '</div>';
      }).join("");
    }
    const cart=shopTab==="buy"?cartSummary():null;
    const shortage=cart && cart.cost>s.coins;
    const cartBar=shopTab==="buy"?'<div class="cart-bar">'+
      '<button type="button" class="action cart-all-btn" data-action="cart-all">'+(cart.allChecked?"取消全选":"全选")+'</button>'+
      '<div class="cart-meta">'+(cart.count?'已选 <strong>'+cart.count+'</strong> 包 · 合计 <strong>'+cart.cost+'</strong> 叶币'+(shortage?' <span class="shortage">（还差 '+(cart.cost-s.coins)+'）</span>':""):'勾选种子并选数量，可一键购买')+'</div>'+
      action("cart-buy","一键购买","",!cart.count||shortage,"primary")+
    '</div>':"";
    const sellAllBtn=shopTab==="sell" && totalQty?action("sell-all","一键售出全部（+"+totalCoins+" 叶币）","",false,"full primary"):"";
    const note=shopTab==="decor"?"购置的风物会真实出现在小筑中，并持续提供各种增益。":shopTab==="sell"?"收成可卖给林间小摊换叶币，也可以留在行囊喂给栗栗。":"勾选并调好数量可一键购入多种种子，也可点击「买一包」单次购买。";
    return '<div class="bag-top"><div class="panel-tabs" aria-label="集市分类">'+
      [["buy","种子铺"],["sell","收成收购"],["decor","小筑风物"]].map(([t,lbl])=>'<button class="tab '+(shopTab===t?"active":"")+'" aria-pressed="'+(shopTab===t)+'" data-action="shop-tab" data-tab="'+t+'">'+lbl+'</button>').join("")+
      '</div><span class="shop-balance" aria-label="'+s.coins+' 叶币">'+icon("coin")+s.coins+'</span></div>'+
      '<div class="item-list">'+listHtml+'</div>'+cartBar+sellAllBtn+
      '<p class="footnote">'+note+'</p>';
  }
  function journalPanel(){
    const tabs='<div class="bag-top"><div class="panel-tabs" aria-label="手记分页">'+
      [["habits","每日契约"],["growth","成长档案"],["quests","林间章回"],["atlas","博物志"]].map(([t,lbl])=>
        '<button class="tab '+(journalTab===t?"active":"")+'" aria-pressed="'+(journalTab===t)+'" data-action="journal-tab" data-tab="'+t+'">'+lbl+'</button>'
      ).join("")+'</div></div>';

    if(journalTab==="atlas"){
      const normalUnlocked=Farm.IDS.filter(id=>s.collected[id]>0).length;
      const rareUnlocked=Farm.IDS.filter(id=>s.rareCollected[id]>0).length;
      const cropCount=normalUnlocked+rareUnlocked;
      const decorCount=Farm.DECOR_IDS.filter(id=>s.decor[id]).length;
      const pct=Math.round(((cropCount+decorCount)/10)*100);
      const cropCards=Farm.IDS.flatMap(id=>{
        const c=crops[id], nOk=s.collected[id]>0, rOk=s.rareCollected[id]>0;
        return [
          '<div class="atlas-card '+(nOk?"":"locked")+'">'+icon(c.icon,"atlas-art")+'<div class="atlas-copy"><strong>'+(nOk?c.name:"未发现作物")+'</strong><span>'+
            (nOk?"已收获 "+s.collected[id]+" 份 · 售价 "+c.sell:"种下并收获后点亮")+'</span></div></div>',
          '<div class="atlas-card rare '+(rOk?"":"locked")+'">'+icon(c.icon,"atlas-art")+'<div class="atlas-copy"><strong>'+(rOk?"✨ "+c.rareName:"稀有变种·???")+'</strong><span>'+
            (rOk?c.rareTip+" · 售价 "+c.rareSell:"晨露催熟或星夜收获提升概率")+'</span></div></div>'
        ];
      }).join("");
      const decorCards=Farm.DECOR_IDS.map(id=>{
        const item=Farm.DECOR[id], ok=Boolean(s.decor[id]);
        return '<div class="atlas-card '+(ok?"rare":"locked")+'">'+icon(item.icon,"atlas-art")+'<div class="atlas-copy"><strong>'+item.name+'</strong><span>'+
          (ok?item.tip:"可在林间集市购置（"+item.cost+" 叶币）")+'</span></div></div>';
      }).join("");
      return tabs+'<div class="summary-strip"><span>作物图鉴 <strong>'+cropCount+'/6</strong></span><span>风物收藏 <strong>'+decorCount+'/4</strong></span><span>总收集 <strong>'+pct+'%</strong></span></div>'+
        '<div class="atlas-progress">'+track(pct)+'</div>'+
        '<span class="section-name">田园作物与稀有变种</span><div class="atlas-grid">'+cropCards+'</div>'+
        '<span class="section-name">小筑风物收藏</span><div class="atlas-grid">'+decorCards+'</div>';
    }

    if(journalTab==="habits"){
      const list=Farm.activeHabits(s), hs=Farm.habitSummary(s);
      const strip='<div class="summary-strip"><span>今日契约 <strong>'+hs.done+'/'+hs.total+'</strong></span><span>晨露 <strong>'+s.dew+'/'+Farm.MAX_DEW+'</strong></span><span>休假券 <strong>'+s.profile.restTickets+'/'+Farm.MAX_TICKETS+'</strong></span></div>';
      const rows=list.length?list.map(h=>{
        const done=s.daily.counts[h.id]||0, finished=done>=h.dailyCap;
        const dim=Farm.DIMS[h.dim], tier=Farm.TIERS[h.tier];
        const btn=finished
          ? action("noop","已完成","",true)
          : h.mode==="timer"
            ? action("habit-focus","去专注",'data-id="'+esc(h.id)+'"',false,"primary")
            : h.mode==="note"
              ? ""
              : action("habit-done","打卡",'data-id="'+esc(h.id)+'"',false,"primary");
        const noteRow=(!finished && h.mode==="note")
          ? '<div class="habit-note-row"><input type="text" class="field-input" data-note-for="'+esc(h.id)+'" placeholder="写一句今日收获或复盘…" maxlength="80">'+action("habit-done","打卡",'data-id="'+esc(h.id)+'"',false,"primary")+'</div>'
          : "";
        return '<div class="habit-card '+(finished?"done":"")+'"><div class="habit-top">'+
          '<div class="item-copy"><span class="item-name">'+esc(h.title)+'</span><div class="habit-meta">'+
          '<span class="pill-tag">'+dim.name+' · '+tier.name+'</span>'+
          (h.streak?'<span class="pill-tag streak">连击 '+h.streak+' 天</span>':'')+
          '<span class="pill-tag">'+done+'/'+h.dailyCap+'</span>'+
          '</div></div>'+btn+
          '<button type="button" class="habit-del" data-action="habit-del" data-id="'+esc(h.id)+'" title="归档此习惯" aria-label="归档'+esc(h.title)+'">×</button>'+
          '</div>'+noteRow+'</div>';
      }).join(""):'<p class="intro">还没有立下习惯契约，点击下方添加一条吧。</p>';

      const addForm=showAddHabit?`<form class="habit-form" id="habit-form">
        <label class="form-field"><span>习惯名称</span><input type="text" name="title" class="field-input" placeholder="例如：拉伸 10 分钟、背 20 个单词" maxlength="24" required></label>
        <div class="form-grid">
          <label class="form-field"><span>成长维度</span><select name="dim" class="field-select">${Farm.DIM_IDS.map(d=>'<option value="'+d+'">'+Farm.DIMS[d].name+'（'+Farm.DIMS[d].tip+'）</option>').join("")}</select></label>
          <label class="form-field"><span>投入档位</span><select name="tier" class="field-select">${Farm.TIER_IDS.map(t=>'<option value="'+t+'">'+Farm.TIERS[t].name+'</option>').join("")}</select></label>
          <label class="form-field"><span>完成方式</span><select name="mode" class="field-select"><option value="check">一键勾选</option><option value="timer">番茄专注</option><option value="note">写一句心得</option></select></label>
          <label class="form-field"><span>每日次数上限</span><select name="dailyCap" class="field-select"><option value="1">1 次</option><option value="2">2 次</option><option value="3">3 次</option><option value="5">5 次</option></select></label>
        </div>
        <div class="habit-note-row">${action("habit-save","保存契约","",false,"primary")}${action("habit-toggle-form","取消")}</div>
      </form>`:action("habit-toggle-form","+ 立下新契约","",list.length>=Farm.MAX_HABITS,"full");

      return tabs+strip+'<div class="item-list">'+rows+'</div>'+addForm+
        '<p class="footnote">完成习惯可收集晨露（按 5 催熟菜地 +35%）。连击满 7 天赠送细雨休假券，漏签自动保连击。</p>';
    }

    if(journalTab==="growth"){
      const xp=s.xp%24;
      const dimsHtml=Farm.DIM_IDS.map(id=>{
        const d=Farm.DIMS[id], p=Farm.dimProgress(s.profile.dims[id]);
        return '<div class="dim-card"><div class="dim-head"><strong>'+d.name+'</strong><span>Lv.'+p.level+'</span></div>'+
          track(p.pct)+'<div class="dim-sub"><span>'+d.tip+'</span><span>'+p.current+'/'+p.span+'</span></div></div>';
      }).join("");
      const histKeys=Object.keys(s.history).sort().reverse().slice(0,5);
      const histHtml=histKeys.length?histKeys.map(day=>{
        const item=s.history[day];
        const moodStr=item.mood?(" · "+Farm.MOODS[item.mood].name):"";
        return '<div class="history-row"><span class="history-date">'+day.slice(5)+'</span><span>打卡 '+item.done+' 次 · 专注 '+item.focusMin+'m'+moodStr+'</span><span class="history-note">'+esc(item.note||"")+'</span></div>';
      }).join(""):'<p class="intro">跨日后这里会记录你最近 28 天的林间足迹。</p>';
      return tabs+'<div class="stat-box">'+icon("sprout")+'<div class="item-copy"><span class="item-name">农场等级 '+Farm.level(s)+' · 今日专注 '+s.daily.focusMinutes+' 分钟</span>'+
        track(xp/24*100)+'</div><span class="counter">'+xp+' / 24</span></div>'+
        '<span class="section-name">四维个人成长</span><div class="dim-grid">'+dimsHtml+'</div>'+
        '<span class="section-name">近期足迹（保留 28 天）</span>'+histHtml+
        '<p class="footnote">今日田园习惯收益：'+s.daily.xpEarned+' / '+Farm.DAILY_XP_CAP+' XP（达上限后仍累计维度经验与连击）。</p>';
    }

    const xp=s.xp%24;
    return tabs+'<div class="stat-box">'+icon("sprout")+ '<div class="item-copy"><span class="item-name">农场等级 '+Farm.level(s)+'</span>'+track(xp/24*100)+'</div><span class="counter">'+xp+' / 24</span></div>'+
      Farm.QUESTS.map((q,i)=>{
        const done=i<s.chapters, active=i===s.chapters;
        return '<div class="chapter-row '+(done?"done":active?"current":"locked")+'">'+icon(done?"check":q.icon,"chapter-art")+
          details(q.title,active?q.tip:done?"已领取 "+q.reward+" 叶币":"奖励 "+q.reward+" 叶币")+
          '<span class="counter">'+(done?"✓":Farm.count(s,q)+"/"+q.count)+'</span></div>';
      }).join("");
  }
  function focusPanel(){
    if(s.focus.active){
      const rem=Farm.focusRemaining(s,Date.now());
      return '<div class="focus-live-box"><span class="pill-tag">'+esc(s.focus.label)+'</span>'+
        '<strong class="focus-live-time" id="focus-panel-time">'+fmtSec(rem)+'</strong>'+
        '<p class="intro">专注完成后自动收获晨露、叶币与专注维度经验。</p></div>'+
        action("focus-quiet","切入静赏风景专注","",false,"full primary")+
        action("focus-cancel","提前结束本次专注","",false,"full");
    }
    const timerHabits=Farm.activeHabits(s).filter(h=>h.mode==="timer");
    const habitOpts='<option value="">自由专注（独立结算）</option>'+timerHabits.map(h=>
      '<option value="'+esc(h.id)+'" '+(focusHabitId===h.id?"selected":"")+'>关联契约：'+esc(h.title)+'</option>'
    ).join("");
    return '<p class="intro">挑一段不被打扰的光阴，听着林间细雨完成现实中的专注任务。</p>'+
      '<div class="focus-presets">'+[15,25,45].map(m=>
        '<button type="button" class="focus-preset '+(focusMin===m?"active":"")+'" data-action="focus-preset" data-min="'+m+'"><strong>'+m+'m</strong><span>'+(m===15?"轻度热身":m===25?"标准番茄":"深度心流")+'</span></button>'
      ).join("")+'</div>'+
      '<div class="habit-form"><label class="form-field"><span>专注主题</span><input type="text" id="focus-title-input" class="field-input" value="'+esc(s.focus.label||"静心专注")+'" maxlength="20"></label>'+
      '<label class="form-field"><span>关联习惯契约</span><select id="focus-habit-select" class="field-select">'+habitOpts+'</select></label></div>'+
      action("focus-start","开启 "+focusMin+" 分钟专注并静赏","",false,"full primary")+
      '<p class="footnote">开启后会自动进入静赏风景，刷新或切换标签页也不会中断计时。</p>';
  }
  function formatWeatherParam(def, val){
    if(def.type==="wind"){
      if(val===0)return "无风 0";
      const prefix=Math.abs(val)>=60?(val<0?"强左风 ":"强右风 "):(val<0?"左风 ":"右风 ");
      return prefix+(val>0?"+":"")+val;
    }
    return val+"%";
  }
  function skyPanel(){
    const cal=Farm.calendar(s), w=weather();
    const mode=s.clockMode||(s.clockRuns?"auto":"manual");
    const minOfDay=Math.floor(((s.minute%1440)+1440)%1440);
    const modeTabs='<div class="bag-top"><div class="panel-tabs mode-tabs" aria-label="时间模式">'+
      [["realtime","现实时间"],["auto","昼夜流转"],["manual","手动调节"]].map(([m,lbl])=>
        '<button class="tab '+(mode===m?"active":"")+'" aria-pressed="'+(mode===m)+'" data-action="clock-mode" data-mode="'+m+'">'+lbl+'</button>'
      ).join("")+'</div></div>';
    const sliderBox='<div class="sky-slider-box"><div class="sky-slider-head"><span>天色与时间轴</span><strong id="sky-time-readout">'+
      cal.time+' · '+cal.phase.name+'</strong></div>'+
      '<input type="range" id="time-slider" class="time-slider" min="0" max="1439" step="5" value="'+minOfDay+'" aria-label="调节时间与渐进光影">'+
      '<div class="sky-slider-scale"><span>星夜 00:00</span><span>晨曦 06:20</span><span>白昼 11:00</span><span>黄昏 18:40</span></div></div>';
    function box(label,value,pic,act,extra){
      return '<div class="setting"><span class="setting-label">'+label+'</span><div class="sky-picture">'+icon(pic)+'</div>'+
        '<div class="setting-control"><button class="arrow-button prev" aria-label="上一个'+label+'" data-action="'+act+'" data-dir="-1"></button><strong>'+value+
        '</strong><button class="arrow-button" aria-label="下一个'+label+'" data-action="'+act+'" data-dir="1"></button></div>'+extra+'</div>';
    }
    const phaseNote='<div class="switch-row static-note"><span>'+(mode==="realtime"?"同步本地时钟":mode==="auto"?"24分钟一昼夜":"已定格时刻")+'</span></div>';
    const weatherAuto='<button class="switch-row" role="switch" aria-checked="'+s.weatherRuns+'" data-action="weather-auto"><span>天气轮换</span><i class="switch"></i></button>';
    const seasonBar='<div class="season-bar"><span>当前季节</span><div class="setting-control"><button class="arrow-button prev" aria-label="上一季节" data-action="season" data-dir="-1"></button><strong>'+
      cal.season+'季</strong><button class="arrow-button" aria-label="下一季节" data-action="season" data-dir="1"></button></div></div>';
    const weatherGrid='<div class="weather-grid" role="group" aria-label="选择天气">'+Farm.WEATHER.map(item=>
      '<button type="button" class="weather-chip '+(item.id===s.weather?"active":"")+'" aria-pressed="'+(item.id===s.weather)+'" data-action="pick-weather" data-weather="'+item.id+'">'+
      icon(item.icon)+'<span>'+item.name+'</span></button>'
    ).join("")+'</div>';
    const paramDefs=Farm.WEATHER_PARAMS[s.weather]||[], wp=Farm.weatherParams(s);
    const tuneBox=paramDefs.length?'<div class="weather-tune-box"><div class="weather-tune-head"><span>当前天气参数 · '+w.name+'</span>'+
      '<button type="button" class="weather-reset-btn" data-action="weather-reset">恢复默认</button></div>'+
      paramDefs.map(def=>{
        const val=wp[def.key];
        return '<div class="weather-slider-row"><div class="weather-slider-meta"><span>'+def.label+'</span><strong id="wp-val-'+def.key+'">'+formatWeatherParam(def,val)+'</strong></div>'+
          '<input type="range" class="weather-slider" data-weather-param="'+def.key+'" min="'+def.min+'" max="'+def.max+'" step="'+def.step+'" value="'+val+'" aria-label="'+w.name+def.label+'"></div>';
      }).join("")+'</div>':"";
    return modeTabs+sliderBox+'<div class="settings-grid">'+
      box("时段",cal.phase.name,cal.phase.icon,"phase",phaseNote)+
      box("天气",w.name,w.icon,"weather",weatherAuto)+
      '</div>'+weatherGrid+tuneBox+seasonBar+'<p class="setting-note">'+icon(w.icon)+w.detail+'</p>';
  }
  function mailPanel(){
    const unlocked=s.mail?.unlocked||["welcome"];
    const list=Farm.LETTER_IDS.map(id=>{
      const l=Farm.LETTERS[id], ok=unlocked.includes(id), isNew=newMailIds.includes(id);
      if(!ok){
        return '<div class="postcard locked">'+icon(l.icon,"item-art")+
          '<div class="postcard-body"><div class="postcard-head"><strong>未开启的信笺</strong><span>线索</span></div>'+
          '<p class="postcard-text">'+esc(l.tip)+'</p></div></div>';
      }
      return '<div class="postcard '+(isNew?"new":"")+'">'+icon(l.icon,"item-art")+
        '<div class="postcard-body"><div class="postcard-head"><strong>'+esc(l.title)+(isNew?'<em class="new-badge">新信</em>':"")+'</strong><span>'+esc(l.from)+'</span></div>'+
        '<p class="postcard-text">'+esc(l.body)+'</p></div></div>';
    }).join("");
    return '<p class="intro">林间风物与伙伴的来信，共收藏 '+unlocked.length+'/'+Farm.LETTER_IDS.length+' 封。</p><div class="item-list">'+list+'</div>';
  }
  function foxPanel(){
    if(!foxSpeech)foxSpeech=Farm.foxTalk(s,lastFoxLine);
    const exprIcon=foxExpr==="normal"?"fox":"fox_"+foxExpr;
    const moodBtns=Farm.MOOD_IDS.map(id=>{
      const m=Farm.MOODS[id], active=s.daily.mood===id;
      return '<button type="button" class="mood-btn '+(active?"active":"")+'" data-action="set-mood" data-mood="'+id+'" aria-pressed="'+active+'">'+m.name+'</button>';
    }).join("");
    const playBtns=Object.entries(FOX_PLAY).map(([k,cfg])=>
      '<button type="button" class="play-btn'+(foxPlayAct===k?" active":"")+'" data-action="fox-play" data-play="'+k+'" aria-pressed="'+(foxPlayAct===k)+'">'+cfg.label+'</button>'
    ).join("");
    return '<div class="friend-intro">'+icon(exprIcon,"friend-portrait"+(foxPlayAct?" react":""))+'<div class="item-copy"><span class="item-name">'+Farm.bond(s)+
      '</span><span class="item-detail">亲密度 '+s.affection+' / 100</span>'+track(s.affection)+'</div></div>'+
      '<div class="fox-bubble'+(foxSpeech.whisper?" whisper":"")+'"><div class="fox-bubble-head"><span class="fox-tag">'+esc(foxSpeech.tag)+'</span>'+
      '<button type="button" class="fox-refresh" data-action="fox-next">再说一句 ↻</button></div>'+
      '<span class="fox-prefix">'+esc(foxSpeech.prefix)+'</span><p class="fox-line">「'+esc(foxSpeech.line)+'」</p></div>'+
      '<span class="section-name">记录今日心情</span><div class="mood-row">'+moodBtns+'</div>'+
      '<span class="section-name">和栗栗玩耍</span><div class="play-row">'+playBtns+'</div>'+
      action("pet","摸摸栗栗","",false,"full primary")+'<span class="section-name">喂一份收成</span><div class="item-list">'+
      ["carrot","berry"].map(id=>'<div class="item-row">'+icon(crops[id].icon,"item-art")+details(crops[id].name,"行囊里有 "+s.goods[id]+" 份")+
        action("feed","喂食",'data-crop="'+id+'"',!s.goods[id]||s.affection>=100)+'</div>').join("")+'</div>';
  }
  function homePanel(){
    const d=Farm.calendar(s);
    return '<div class="stat-box">'+icon("lantern")+details("小筑的第 "+d.day+" 天","农场等级 "+Farm.level(s)+" · 累计收获 "+s.stats.harvested+" 份")+'</div>'+
      '<p class="intro">在小屋歇一晚。醒来时是次日清晨，菜地里的作物也会继续生长。每晚 18:00 至 '+s.profile.bedtime+' 间休息可触发「好梦晨露」打卡。</p>'+
      action("rest","休息到明早","",false,"full primary")+
      action("toggle-lights",s.lightsOn===false?"点亮小屋暖灯":"进入关灯模式","",false,"full")+
      '<p class="footnote">'+
      (storageOK?"进度已保存在此浏览器，离开期间作物与专注钟也会持续推进。":"此浏览器暂时无法保存，当前进度仅在本次游玩中有效。")+'</p>';
  }
  function helpPanel(){
    return [
      ["book","在「林间手记」立下现实习惯契约，完成打卡可积累四维成长、叶币与晨露。"],
      ["dew","按 2 切换「晨露」轻点菜地，可润湿土壤并立即推进 35% 生长进度。"],
      ["timer","点击顶部「专注」（快捷键 F）开启 15/25/45 分钟番茄钟，听着细雨完成专注任务。"],
      ["fox","点击小狐狸栗栗记录今日心情，它会根据你的情绪、专注和连击天数给出不同陪伴话语。"]
    ].map(([i,tip])=>'<div class="help-row">'+icon(i)+'<p class="help-text">'+tip+'</p></div>').join("")+
      '<p class="keys">1–2 切换工具　F 专注　B 行囊　S 集市<br>J 手记　T 天气　L 关灯　M 声音　V 静赏　H 指南</p>';
  }
  const panels={seeds:seedPanel,bag:bagPanel,shop:shopPanel,journal:journalPanel,sky:skyPanel,fox:foxPanel,home:homePanel,mail:mailPanel,help:helpPanel,focus:focusPanel};
  function paintPanel(){
    const focused=body.contains(document.activeElement)?{...document.activeElement.dataset}:null;
    const [title,symbol]=titles[panel];
    put("panel-title",title);$("panel-icon").dataset.icon=symbol;
    body.innerHTML=panels[panel]();Pixel.icons(dialog);
    if(focused?.action){
      const same=Array.from(body.querySelectorAll("[data-action]")).find(b=>Object.entries(focused).every(([k,v])=>b.dataset[k]===v));
      if(same&&!same.disabled)same.focus({preventScroll:true});
    }
  }
  body.addEventListener("click",e=>{
    const button=e.target.closest("button[data-action]");if(!button || button.disabled)return;
    sync();
    const {action:act,crop,tab,dir,id,mood,min}=button.dataset;
    switch(act){
      case "pick-seed": {
        const n=seedTarget;
        if(n==="all"){
          const result=Farm.plantAll(s,crop);
          if(result.ok){
            closePanel();
            if(scene)result.indices.forEach(idx=>scene.effect(idx,"plant"));
            finish(result,null,null,{sound:"plant",floatTarget:result.indices[0],float:"一键播下 "+result.indices.length+" 块",floatIcon:"sprout",floatTone:"green"});
          }else finish(result);
        }else if(n!==null){
          const result=Farm.plant(s,n,crop);
          if(result.ok)closePanel();
          finish(result,"plant",n,{float:"播下"+crops[crop].short,floatIcon:"sprout",floatTone:"green"});
        }else{
          s.chosen=crop;closePanel();if(tool!=="care")chooseTool("care");
          finish({ok:true,text:"已选"+crops[crop].name+"种子",icon:"seedbag"});
        }
        return;
      }
      case "open-shop": openPanel("shop");return;
      case "bag-tab": bagTab=tab;$("panel-message").hidden=true;if(s.sound)audio.chime("click");paintPanel();return;
      case "shop-tab": shopTab=tab;$("panel-message").hidden=true;if(s.sound)audio.chime("click");paintPanel();return;
      case "journal-tab": journalTab=tab;showAddHabit=false;$("panel-message").hidden=true;if(s.sound)audio.chime("click");paintPanel();return;
      case "habit-toggle-form": showAddHabit=!showAddHabit;paintPanel();return;
      case "habit-save": {
        const form=body.querySelector("#habit-form");if(!form)return;
        const fd=new FormData(form);
        const res=Farm.addHabit(s,{
          title:fd.get("title"), dim:fd.get("dim"), tier:fd.get("tier"),
          mode:fd.get("mode"), dailyCap:Number(fd.get("dailyCap")),
          targetMin:fd.get("mode")==="timer"?25:0
        });
        if(res.ok)showAddHabit=false;
        finish(res);return;
      }
      case "habit-done": {
        const noteEl=body.querySelector('[data-note-for="'+id+'"]');
        const note=noteEl?noteEl.value:"";
        finish(Farm.completeHabit(s,id,Date.now(),note),"heart","fox");return;
      }
      case "habit-del": finish(Farm.archiveHabit(s,id));return;
      case "habit-focus": {
        const h=Farm.activeHabits(s).find(x=>x.id===id);
        focusHabitId=id; focusMin=h?.targetMin||25; s.focus.label=h?.title||"静心专注";
        openPanel("focus");return;
      }
      case "focus-preset": focusMin=Number(min)||25;paintPanel();return;
      case "focus-start": {
        const titleInput=body.querySelector("#focus-title-input");
        const habitSel=body.querySelector("#focus-habit-select");
        const lbl=titleInput?titleInput.value:"静心专注";
        const hid=habitSel?habitSel.value||null:null;
        const res=Farm.startFocus(s,focusMin,hid,lbl,Date.now());
        if(res.ok){
          closePanel();
          if(!quiet)toggleQuiet();
        }
        finish(res);return;
      }
      case "focus-quiet": closePanel();if(!quiet)toggleQuiet();return;
      case "focus-cancel": {
        const res=Farm.cancelFocus(s);
        closePanel();finish(res);return;
      }
      case "set-mood": {
        const now=Date.now(), res=Farm.setMood(s,mood,now);
        if(res.ok){
          Farm.markFoxInteract(s,now);foxJustInteracted=true;foxPlayAct="";
          foxSpeech=Farm.foxTalk(s,lastFoxLine,now);
          lastFoxLine=foxSpeech.line;
          const moodMap={happy:["spin","happy","emote_music"],calm:["sit","happy","emote_music"],tired:["stretch","sleep","emote_sparkle"],anxious:["blush","blush","heart"]};
          const mAct=moodMap[mood]||["hop","happy","emote_sparkle"];
          foxExpr=mAct[1];
          if(scene)scene.foxAction(mAct[0],mAct[1],mAct[2],2.2);
        }
        finish(res,"heart","fox");return;
      }
      case "fox-next": {
        const now=Date.now();
        Farm.markFoxInteract(s,now);foxJustInteracted=true;foxPlayAct="";
        foxSpeech=Farm.foxTalk(s,lastFoxLine,now);
        lastFoxLine=foxSpeech.line;
        foxExpr=foxSpeech.whisper?"curious":(foxSpeech.tag==="丰收提醒"||foxSpeech.tag==="刚互动过")?"happy":"normal";
        if(s.sound)audio.chime(foxSpeech.whisper?"fox-curious":"fox-happy");
        paintPanel();write();return;
      }
      case "fox-play": {
        const cfg=FOX_PLAY[button.dataset.play];if(!cfg)return;
        const now=Date.now();
        foxPlayAct=button.dataset.play;foxExpr=cfg.expr;
        foxJustInteracted=true;Farm.markFoxInteract(s,now);
        foxSpeech={prefix:"栗栗朝你摇了摇尾巴：",line:cfg.line,tag:cfg.tag,whisper:cfg.whisper};
        lastFoxLine=cfg.line;
        if(scene)scene.foxAction(foxPlayAct,cfg.expr,cfg.emote,2.4);
        if(s.sound)audio.chime(foxPlayAct==="stretch"?"fox-sleep":foxPlayAct==="blush"?"heart":"fox-happy");
        paintPanel();write();return;
      }
      case "sell": case "buy": case "quick-buy": {
        const isSell=act==="sell", delta=isSell?crops[crop].sell:crops[crop].buy;
        const fromShop=act==="buy" && panel==="shop";
        const res=Farm.trade(s,crop,!isSell);
        finish(res,null,null,{
          sound:"coin", floatTarget:"wallet",
          float:(isSell?"+":"-")+delta+" 叶币", floatIcon:"coin", floatTone:isSell?"gold":"dim"
        });
        if(res.ok && fromShop)openShopConfirm(res);
        return;
      }
      case "cart-step": {
        const it=cartEntry(crop), d=Number(dir)||0;
        it.qty=Math.max(1,Math.min(99,it.qty+d));
        if(d>0)it.checked=true;
        if(s.sound)audio.chime("click");
        paintPanel();return;
      }
      case "cart-all": {
        const next=!cartSummary().allChecked;
        Farm.IDS.forEach(k=>{ cartEntry(k).checked=next; });
        if(s.sound)audio.chime("click");
        paintPanel();return;
      }
      case "cart-buy": {
        const items=Farm.IDS.filter(k=>cartEntry(k).checked).map(k=>({crop:k,qty:cartEntry(k).qty}));
        const res=Farm.buyBatch(s,items);
        if(res.ok){
          shopCart={};
          finish(res,null,null,{sound:"coin",floatTarget:"wallet",float:"-"+res.totalCost+" 叶币",floatIcon:"coin",floatTone:"dim"});
          openShopConfirm(res);
        }else finish(res);
        return;
      }
      case "sell-rare": {
        finish(Farm.sellRare(s,crop),null,null,{
          sound:"coin", floatTarget:"wallet",
          float:"+"+crops[crop].rareSell+" 叶币", floatIcon:"coin", floatTone:"gold"
        });
        return;
      }
      case "buy-decor": {
        const item=Farm.DECOR[id];
        finish(Farm.buyDecor(s,id),null,null,{
          sound:"coin", floatTarget:"wallet",
          float:"-"+(item?.cost||0)+" 叶币", floatIcon:"coin", floatTone:"dim"
        });
        return;
      }
      case "sell-all": {
        const {totalCoins}=goodsSummary();
        finish(Farm.sellAll(s),null,null,{sound:"coin",floatTarget:"wallet",float:"+"+totalCoins+" 叶币",floatIcon:"coin",floatTone:"gold"});
        return;
      }
      case "use-seed": {
        s.chosen=crop;closePanel();if(tool!=="care")chooseTool("care");
        finish({ok:true,text:"已切换为"+crops[crop].name+"种子",icon:"seedbag"});return;
      }
      case "pet": {
        const now=Date.now(), res=Farm.pet(s,now);
        foxJustInteracted=true;foxExpr="blush";foxPlayAct="blush";
        if(scene)scene.foxAction(res.ok?"hop":"blush","blush","heart",2.2);
        if(res.ok){foxSpeech=Farm.foxTalk(s,lastFoxLine,now);lastFoxLine=foxSpeech.line;}
        finish(res,"heart","fox",{float:"栗栗很开心",floatIcon:"heart",floatTone:"pink"});return;
      }
      case "feed": {
        const now=Date.now(), res=Farm.feed(s,crop,now);
        if(res.ok){
          foxJustInteracted=true;foxExpr="happy";foxPlayAct="hop";
          if(scene)scene.foxAction("hop","happy","emote_music",2.3);
          foxSpeech=Farm.foxTalk(s,lastFoxLine,now);lastFoxLine=foxSpeech.line;
        }
        finish(res,"heart","fox",{float:"栗栗吃得好香",floatIcon:"heart",floatTone:"pink"});return;
      }
      case "rest": {const r=Farm.sleep(s,Date.now());closePanel();finish(r,null,null,{sound:"dew"});return;}
      case "toggle-lights": toggleLights();return;
      case "phase": Farm.changePhase(s,Number(dir));if(s.sound)audio.chime("click");break;
      case "weather": Farm.changeWeather(s,Number(dir));if(s.sound)audio.chime("click");break;
      case "pick-weather": Farm.setWeather(s,button.dataset.weather);if(s.sound)audio.chime("click");break;
      case "clock-mode": Farm.setClockMode(s,button.dataset.mode,Date.now());if(s.sound)audio.chime("click");break;
      case "season": Farm.changeSeason(s,Number(dir));if(s.sound)audio.chime("click");break;
      case "weather-auto": s.weatherRuns=!s.weatherRuns;if(s.sound)audio.chime("click");break;
      case "weather-reset": Farm.resetWeatherParams(s,s.weather);if(s.sound)audio.chime("click");break;
      default:return;
    }
    paintPanel();renderHud();write();
  });
  body.addEventListener("pointerdown",e=>{
    if(e.target.id==="time-slider"){slidingTime=true;dialog.classList.add("peeking");}
    else if(e.target.matches(".weather-slider")){slidingWeather=true;dialog.classList.add("peeking");}
  });
  const endSlide=()=>{
    dialog.classList.remove("peeking");
    const wasTime=slidingTime;
    slidingTime=false;slidingWeather=false;
    if(wasTime&&panel==="sky")paintPanel();
  };
  window.addEventListener("pointerup",endSlide);
  window.addEventListener("pointercancel",endSlide);
  body.addEventListener("input",e=>{
    if(e.target.matches(".weather-slider")){
      const key=e.target.dataset.weatherParam, defs=Farm.WEATHER_PARAMS[s.weather]||[];
      const def=defs.find(d=>d.key===key);if(!def)return;
      Farm.setWeatherParam(s,s.weather,key,Number(e.target.value));
      const wp=Farm.weatherParams(s);
      put("wp-val-"+key,formatWeatherParam(def,wp[key]));
      audio.set(s.sound,s.weather,wp,{night:Farm.lightMix(s.minute).nightness>0.55,lightsOn:s.lightsOn!==false});
      audioState="";
      return;
    }
    if(e.target.id!=="time-slider")return;
    Farm.setManualMinute(s,Number(e.target.value));
    const cal=Farm.calendar(s);
    put("sky-time-readout",cal.time+" · "+cal.phase.name);
    renderHud();write();
  });
  body.addEventListener("change",e=>{
    if(e.target.matches('input[data-action="cart-toggle"]')){
      const crop=e.target.dataset.crop;
      if(crop){ cartEntry(crop).checked=e.target.checked; paintPanel(); }
      return;
    }
    if(e.target.matches(".weather-slider")){
      slidingWeather=false;dialog.classList.remove("peeking");
      Farm.setWeatherParam(s,s.weather,e.target.dataset.weatherParam,Number(e.target.value));
      renderHud();write();return;
    }
    if(e.target.id!=="time-slider")return;
    slidingTime=false;dialog.classList.remove("peeking");
    Farm.setManualMinute(s,Number(e.target.value));
    paintPanel();renderHud();write();
  });
  function toggleLights(){
    sync();
    finish(Farm.toggleLights(s),null,null,{sound:"lights"});
  }
  function toggleQuiet(){
    quiet=!quiet;
    $("game").classList.toggle("quiet",quiet);$("leave-view").hidden=!quiet;$("spots").inert=quiet;
    showTip("");if(scene)scene.hover="";$("notice").hidden=true;
    (quiet?$("leave-view"):$("view-mode")).focus({preventScroll:true});
  }
  $("toolbelt").addEventListener("click",e=>{const b=e.target.closest("[data-tool]");if(b)chooseTool(b.dataset.tool);});
  $("dew-pill").addEventListener("click",()=>chooseTool("dew"));
  $("focus-stop").addEventListener("click",()=>{
    sync();const res=Farm.cancelFocus(s);
    if(quiet)toggleQuiet();
    finish(res);
  });
  for(const [el,name,arg] of [
    ["clock-button","sky"],["sky-button","sky"],["journal","journal","habits"],["bag","bag"],["shop","shop"],["wallet","shop"],["help","help"],["seed-choice","seeds"],["focus-pill","focus"]
  ])$(el).addEventListener("click",()=>openPanel(name,arg));
  $("lights-toggle").addEventListener("click",toggleLights);
  $("plant-all").addEventListener("click",()=>openPanel("seeds","all"));
  $("water-all").addEventListener("click",()=>{
    sync();
    const res=Farm.waterAll(s);
    if(res.ok){
      if(scene)res.indices.forEach(idx=>scene.effect(idx,"water"));
      finish(res,null,null,{sound:"water",floatTarget:res.indices[0],float:"一键浇水 "+res.indices.length+" 块",floatIcon:"can",floatTone:"water"});
    }else finish(res);
  });
  $("view-mode").addEventListener("click",toggleQuiet);$("leave-view").addEventListener("click",toggleQuiet);
  $("close-panel").addEventListener("click",closePanel);
  dialog.addEventListener("cancel",e=>{e.preventDefault();closePanel();});
  dialog.addEventListener("click",e=>{
    if(e.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closePanel();
  });
  $("shop-confirm-stay")?.addEventListener("click",()=>{
    if(s.sound)audio.chime("click");
    if(shopConfirm?.open)shopConfirm.close();
  });
  $("shop-confirm-leave")?.addEventListener("click",()=>{
    if(shopConfirm?.open)shopConfirm.close();
    closePanel();
  });
  shopConfirm?.addEventListener("cancel",e=>{e.preventDefault();shopConfirm.close();});
  shopConfirm?.addEventListener("click",e=>{
    if(e.target!==shopConfirm)return;
    const r=shopConfirm.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)shopConfirm.close();
  });
  async function toggleSoundButton(){
    sync();
    if(!s.sound){
      if(!(await audio.unlock())){feedback({ok:false,text:"此浏览器暂时无法播放声音。"});return;}
      sync();s.sound=true;s.soundTouched=true;audioState="";renderHud();write();
      audio.chime("open");return;
    }
    if(!audio.ready()){
      if(!(await audio.unlock())){feedback({ok:false,text:"此浏览器暂时无法播放声音。"});return;}
      audioState="";renderHud();audio.chime("open");
      feedback({ok:true,icon:"sound",text:"已激活林间配乐与环境声。"});return;
    }
    s.sound=false;s.soundTouched=true;audioState="";renderHud();write();
  }
  $("sound").addEventListener("click",toggleSoundButton);
  function restoreSound(e){
    if(e?.target?.closest?.("#sound"))return;
    if(s.sound && !audio.ready()){
      audio.unlock().then(ok=>{if(ok){audioState="";renderHud();}});
    }
  }
  document.addEventListener("pointerdown",restoreSound);
  document.addEventListener("keydown",restoreSound);
  document.addEventListener("keydown",e=>{
    if(e.metaKey||e.ctrlKey||e.altKey||e.repeat||e.isComposing||panel)return;
    const key=e.key.toLowerCase();
    if(quiet){if(key==="v"||key==="escape"){e.preventDefault();toggleQuiet();}else if(key==="l"){e.preventDefault();toggleLights();}else if(key==="m"){e.preventDefault();toggleSoundButton();}return;}
    if("12".includes(key)&&key.length===1){e.preventDefault();chooseTool(toolNames[Number(key)-1]);return;}
    if(key==="l"){e.preventDefault();toggleLights();return;}
    if(key==="m"){e.preventDefault();toggleSoundButton();return;}
    if(key==="v"){toggleQuiet();return;}
    const target={b:"bag",s:"shop",j:"journal",t:"sky",h:"help",f:"focus"}[key];
    if(target){e.preventDefault();openPanel(target);}
  });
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
