(() => {
  "use strict";

  const KEY = "firefly-hollow.farm.v1";
  const CROPS = {
    carrot: { name: "蜜心萝卜", short: "萝卜", seconds: 40, buy: 3, sell: 8, xp: 4, icon: "carrot", rareName: "星辉萝卜", rareSell: 20, rareTip: "沐浴晨露与微光长成的金辉萝卜" },
    bell:   { name: "月铃花", short: "铃花", seconds: 75, buy: 5, sell: 14, xp: 7, icon: "bell", rareName: "满月铃花", rareSell: 35, rareTip: "花瓣似满月澄澈微光的珍稀铃花" },
    berry:  { name: "灯笼莓", short: "莓果", seconds: 110, buy: 8, sell: 23, xp: 10, icon: "berry", rareName: "双生灯笼莓", rareSell: 58, rareTip: "一枝结出两颗剔透暖光莓果的罕见丰收" }
  };
  const IDS = Object.keys(CROPS);
  const DECOR = {
    windmill: { id: "windmill", name: "木制小风车", cost: 36, icon: "windmill", tip: "微风引水，所有菜地自动保持湿润" },
    lantern:  { id: "lantern", name: "溪畔石灯笼", cost: 48, icon: "stone_lantern", tip: "稀有作物概率 +15%，黄昏/星夜生长提速 +20%" },
    jar:      { id: "jar", name: "萤火玻璃瓶", cost: 60, icon: "firefly_jar", tip: "稀有作物概率 +15%，每次收获额外 +2 叶币" },
    table:    { id: "table", name: "溪边茶桌", cost: 78, icon: "tea_table", tip: "栗栗互动亲密度额外 +2，专注完成额外 +4 叶币" }
  };
  const DECOR_IDS = Object.keys(DECOR);
  const PHASES = [
    { id: "dawn", name: "晨曦", icon: "sunrise", minute: 380 },
    { id: "day", name: "白昼", icon: "sun", minute: 660 },
    { id: "dusk", name: "黄昏", icon: "sunset", minute: 1120 },
    { id: "night", name: "星夜", icon: "moon", minute: 1320 }
  ];
  const WEATHER = [
    { id: "clear",      name: "晴朗",   icon: "sun",        wet: false, wind: 0.6, detail: "晴朗明媚，记得常给幼苗浇水。" },
    { id: "cloudy",     name: "多云",   icon: "cloudy",     wet: false, wind: 0.8, detail: "云影缓缓掠过林间草地。" },
    { id: "overcast",   name: "阴天",   icon: "overcast",   wet: false, wind: 0.9, detail: "天色微沉，微风带有一丝凉意。" },
    { id: "mist",       name: "薄雾",   icon: "mist",       wet: false, wind: 0.4, detail: "薄雾沿着溪水慢慢散开。" },
    { id: "rain",       name: "细雨",   icon: "rain",       wet: true,  wind: 1.0, detail: "细雨轻落，会自动润湿菜地。" },
    { id: "heavy_rain", name: "大雨",   icon: "heavy_rain", wet: true,  wind: 1.6, detail: "雨势倾盆，菜地迅速被雨水浸透。" },
    { id: "thunder",    name: "雷阵雨", icon: "thunder",    wet: true,  wind: 2.1, detail: "电闪雷鸣，稀有作物出现概率 +8%。" },
    { id: "snow",       name: "小雪",   icon: "snow",       wet: false, wind: 0.7, detail: "细碎雪花在屋檐与田埂间飘落。" },
    { id: "blizzard",   name: "暴雪",   icon: "blizzard",   wet: false, wind: 2.4, detail: "寒风卷着大雪纷飞，记得多照看小屋。" },
    { id: "hail",       name: "冰雹",   icon: "hail",       wet: true,  wind: 2.0, detail: "罕见冰雹噼啪落下，融水也会润湿泥土。" },
    { id: "typhoon",    name: "台风",   icon: "typhoon",    wet: true,  wind: 3.6, detail: "狂风暴雨呼啸而过，风车飞速旋转！" },
    { id: "rainbow",    name: "彩虹",   icon: "rainbow",    wet: false, wind: 0.5, detail: "雨霁虹现，稀有作物出现概率 +10%。" }
  ];
  const isWetWeather = id => Boolean(WEATHER.find(w => w.id === id)?.wet);
  // 每类天气可由用户拖拽微调的物理/视觉参数配置
  const WEATHER_PARAMS = {
    clear: [
      { key: "sunbeams", label: "光束强度", min: 0, max: 100, step: 5, def: 55, type: "percent" },
      { key: "breeze",   label: "微风强度", min: 0, max: 100, step: 5, def: 30, type: "percent" },
      { key: "warmth",   label: "晴空暖度", min: 0, max: 100, step: 5, def: 45, type: "percent" }
    ],
    cloudy: [
      { key: "cloudCover", label: "云层覆盖", min: 10, max: 100, step: 5, def: 55, type: "percent" },
      { key: "cloudSpeed", label: "云行速度", min: 10, max: 100, step: 5, def: 40, type: "percent" },
      { key: "wind",       label: "微风强度", min: 0,  max: 100, step: 5, def: 35, type: "percent" }
    ],
    overcast: [
      { key: "gloom",      label: "阴沉浓度", min: 10, max: 100, step: 5, def: 55, type: "percent" },
      { key: "cloudDrift", label: "低云流动", min: 0,  max: 100, step: 5, def: 45, type: "percent" },
      { key: "wind",       label: "凉风强度", min: 0,  max: 100, step: 5, def: 40, type: "percent" }
    ],
    mist: [
      { key: "density",  label: "雾气浓度", min: 10, max: 100, step: 5, def: 60, type: "percent" },
      { key: "drift",    label: "雾气流动", min: 0,  max: 100, step: 5, def: 35, type: "percent" },
      { key: "humidity", label: "水汽微光", min: 0,  max: 100, step: 5, def: 50, type: "percent" }
    ],
    rain: [
      { key: "intensity", label: "雨量密度", min: 10,   max: 100, step: 5, def: 50,  type: "percent" },
      { key: "wind",      label: "风速倾角", min: -100, max: 100, step: 5, def: -25, type: "wind" },
      { key: "splash",    label: "水花涟漪", min: 0,    max: 100, step: 5, def: 55,  type: "percent" }
    ],
    heavy_rain: [
      { key: "intensity", label: "暴雨倾泻", min: 20,   max: 100, step: 5, def: 80,  type: "percent" },
      { key: "wind",      label: "阵风倾角", min: -100, max: 100, step: 5, def: -45, type: "wind" },
      { key: "splash",    label: "溅水雾汽", min: 0,    max: 100, step: 5, def: 80,  type: "percent" }
    ],
    thunder: [
      { key: "intensity", label: "雷雨强度", min: 20,   max: 100, step: 5, def: 80,  type: "percent" },
      { key: "wind",      label: "狂风倾角", min: -100, max: 100, step: 5, def: -50, type: "wind" },
      { key: "lightning", label: "闪电频率", min: 0,    max: 100, step: 5, def: 65,  type: "percent" }
    ],
    snow: [
      { key: "density",   label: "飘雪密度", min: 10,   max: 100, step: 5, def: 50,  type: "percent" },
      { key: "wind",      label: "侧风飘移", min: -100, max: 100, step: 5, def: -15, type: "wind" },
      { key: "flakeSize", label: "雪花蓬松", min: 20,   max: 100, step: 5, def: 50,  type: "percent" }
    ],
    blizzard: [
      { key: "density",  label: "暴雪浓度", min: 20,   max: 100, step: 5, def: 85,  type: "percent" },
      { key: "wind",     label: "凛风烈度", min: -100, max: 100, step: 5, def: -75, type: "wind" },
      { key: "whiteout", label: "风雪白雾", min: 0,    max: 100, step: 5, def: 55,  type: "percent" }
    ],
    hail: [
      { key: "intensity", label: "冰雹密度", min: 15,   max: 100, step: 5, def: 65,  type: "percent" },
      { key: "wind",      label: "风速倾角", min: -100, max: 100, step: 5, def: -35, type: "wind" },
      { key: "bounce",    label: "弹跳力度", min: 0,    max: 100, step: 5, def: 70,  type: "percent" }
    ],
    typhoon: [
      { key: "intensity", label: "暴风骤雨", min: 30,   max: 100, step: 5, def: 90,  type: "percent" },
      { key: "wind",      label: "台风风力", min: -100, max: 100, step: 5, def: -85, type: "wind" },
      { key: "debris",    label: "飞叶卷风", min: 0,    max: 100, step: 5, def: 80,  type: "percent" }
    ],
    rainbow: [
      { key: "vividness", label: "彩虹明度", min: 15, max: 100, step: 5, def: 75, type: "percent" },
      { key: "sunshower", label: "太阳雨滴", min: 0,  max: 100, step: 5, def: 25, type: "percent" },
      { key: "sunbeams",  label: "晴霁微光", min: 0,  max: 100, step: 5, def: 60, type: "percent" }
    ]
  };
  const QUESTS = [
    { title: "播下第一粒种子", key: "planted", count: 1, reward: 4, tip: "轻点空菜地，挑一包种子。", icon: "seedbag" },
    { title: "给作物浇一次水", key: "watered", count: 1, reward: 5, tip: "拿起水壶，给生长中的作物浇水。", icon: "can" },
    { title: "收获三份作物", key: "harvested", count: 3, reward: 8, tip: "有金色标记的作物已经成熟。", icon: "basket" },
    { title: "给栗栗送一份收成", key: "fed", count: 1, reward: 8, tip: "轻点小狐狸，从行囊里挑一份收成。", icon: "fox" },
    { title: "亲手收齐三种作物", key: "varieties", count: 3, reward: 16, tip: "种下每一种种子，各收获一次。", icon: "book" }
  ];
  const DIMS = {
    body:  { name: "体魄", tip: "饮水、运动与作息", icon: "sprout" },
    focus: { name: "专注", tip: "番茄钟与深度学习", icon: "timer" },
    order: { name: "秩序", tip: "整理、待办与复盘", icon: "book" },
    mind:  { name: "心境", tip: "阅读、冥想与觉察", icon: "lantern" }
  };
  const DIM_IDS = Object.keys(DIMS);
  const TIERS = {
    micro:   { name: "微习惯", dimXp: 5, farmXp: 4, coins: 2, dew: 0, halfDew: true, affection: 1 },
    regular: { name: "常规习惯", dimXp: 12, farmXp: 8, coins: 5, dew: 1, halfDew: false, affection: 3 },
    deep:    { name: "深度专注", dimXp: 24, farmXp: 14, coins: 10, dew: 2, halfDew: false, affection: 5 }
  };
  const TIER_IDS = Object.keys(TIERS);
  const MOODS = {
    calm:    { name: "平静", tag: "微风缓流" },
    happy:   { name: "开心", tag: "晴日生辉" },
    tired:   { name: "疲惫", tag: "歇脚听雨" },
    anxious: { name: "焦虑", tag: "慢下来吧" }
  };
  const MOOD_IDS = Object.keys(MOODS);
  const LETTERS = {
    welcome: {
      id: "welcome", title: "初见小筑", from: "小狐狸 · 栗栗", icon: "fox",
      tip: "来到萤溪小筑的第一天收到",
      body: "欢迎来到萤溪小筑！门口的几块菜地我已经替你松过土了。不用着急赶路，想种花就种花，想听雨就发会儿呆，我一直都在溪边陪你。",
      check: () => true
    },
    first_rare: {
      id: "first_rare", title: "星辉下的收成", from: "溪畔花匠", icon: "spark",
      tip: "首次收获任意稀有变异作物",
      body: "听说你在萤溪的土里种出了会发光的稀有作物！那是清晨的露水与夜晚的微光一同留下的礼物，记得把这份惊喜记进林间博物志里。",
      check: s => IDS.some(id => (s.rareCollected?.[id] || 0) > 0)
    },
    decor_collector: {
      id: "decor_collector", title: "风车与灯火", from: "猫头鹰邮差", icon: "lantern",
      tip: "在集市购置至少 2 件小筑风物",
      body: "昨晚飞过小筑屋顶时，看见木风车正吱呀呀地转动，石灯笼把溪边照得暖融融的。这里越来越像一个真正安稳的小家了。",
      check: s => DECOR_IDS.filter(id => s.decor?.[id]).length >= 2
    },
    focus_friend: {
      id: "focus_friend", title: "静水光阴", from: "小狐狸 · 栗栗", icon: "timer",
      tip: "累计专注达到 25 分钟",
      body: "你安静做事的时候，时间好像也跟着慢了下来。连溪里的萤火虫都喜欢趴在窗台外，陪着你一起把一段专注好好走完。",
      check: s => (s.daily?.focusMinutes || 0) >= 25 || Object.values(s.history || {}).some(h => (h.focusMin || 0) >= 25)
    },
    bond_deep: {
      id: "bond_deep", title: "溪畔的约定", from: "小狐狸 · 栗栗", icon: "heart",
      tip: "与栗栗的亲密度达到 30",
      body: "谢谢你每天都来看我、和我分享心情。不管是晴朗还是细雨，只要你在小筑点起那盏灯，我就永远不会孤单。",
      check: s => (s.affection || 0) >= 30
    }
  };
  const LETTER_IDS = Object.keys(LETTERS);
  const DEFAULT_HABITS = [
    { id: "h_water", title: "喝够一杯温水", dim: "body", tier: "micro", mode: "check", targetMin: 0, dailyCap: 3 },
    { id: "h_focus", title: "静心专注 25 分钟", dim: "focus", tier: "deep", mode: "timer", targetMin: 25, dailyCap: 3 },
    { id: "h_read",  title: "阅读或写一句今日复盘", dim: "mind", tier: "regular", mode: "note", targetMin: 0, dailyCap: 1 }
  ];
  const FOX_LINES = {
    event: {
      focusDone: [
        "这 {minutes} 分钟里，我一直趴在窗台边陪你。晨露已经替你接好了！",
        "叮——专注结束。刚才你静下心的时候，菜地里的嫩芽悄悄拔高了一截。"
      ],
      ticketUsed: [
        "昨天你大概很忙吧，我帮你用掉了一张细雨休假券，{streak} 天的连击还稳稳留着呢。",
        "偶尔停下来喘口气也是成长的一部分。雨伞我替你撑好了，今天接着慢慢走吧。"
      ],
      streakMilestone: [
        "已经连续 {streak} 天赴约啦！我偷偷藏了一份小礼物放进你的行囊里。",
        "整整 {streak} 天的坚持，连溪边的萤火虫都记住你的脚步声了。"
      ],
      sleepGood: [
        "昨晚按时回小屋歇息了呢，今早的菜地沾满了亮晶晶的好梦晨露。",
        "早睡早起的感觉真好，连我的尾巴都睡得蓬蓬松松的。"
      ]
    },
    mood: {
      calm: [
        "今天溪水流得很慢，和你现在的样子一样稳当。",
        "不需要每天都轰轰烈烈，平平安安地走过今天，菜地也在好好长大。"
      ],
      happy: [
        "尾巴不知不觉摇起来了！快告诉我，今天是不是遇到什么好事情了？",
        "你笑起来的时候，小筑就像刚下过雨的晴天。"
      ],
      tired: [
        "辛苦啦。今天什么习惯都可以先放一放，来溪边听会儿雨声吧。",
        "菜地就算慢一点长也没关系，你先把自己的电量充回来最重要。"
      ],
      anxious: [
        "雾太大时看不清远处的路很正常，我们先只管眼前这一步好不好？",
        "深呼吸一次，听三秒水声。哪怕今天只完成一件小事，也很了不起。"
      ]
    },
    focus: {
      high: [
        "哇，今天已经累计专注 {minutes} 分钟了！快站起来伸个懒腰，喝口温水吧。",
        "今天攒了好多光阴呀。眼睛累不累？要不要切去静赏模式看一会儿风景？"
      ],
      mid: [
        "今天已经沉下心专注了 {minutes} 分钟，节奏刚刚好，像细雨润进土里一样。",
        "刚才你认真做事的时候，我都把脚步放得轻轻的，怕打扰到你。"
      ],
      zero: [
        "如果一会儿打算做点需要静心的事，记得叫上我，我给你放雨声。"
      ]
    },
    streak: {
      long: [
        "连续 {streak} 天……这些微小的日常叠在一起，已经把你和小筑都变成了更笃定的样子。"
      ],
      mid: [
        "整整 {streak} 天了呀，连溪边的萤火虫都记住你每天来的时间了。"
      ],
      early: [
        "已经连续 {streak} 天赴约了！像蜜心萝卜冒出真叶，最难的开头你已经跨过去了。"
      ]
    },
    ambient: {
      clear: ["今天阳光很好，晒得尾巴暖烘烘的。"],
      cloudy: ["云朵慢慢飘过去的时候，很适合躺在草地上看天。"],
      overcast: ["天阴阴的，小筑屋里的灯看起来更暖和了。"],
      mist: ["薄雾漫过溪水的时候，总觉得会有好事发生。"],
      rain: ["听雨滴敲在木屋顶上的声音，心里会慢慢静下来。"],
      heavy_rain: ["雨下得好大呀，幸好我有大荷叶伞遮着脑袋。"],
      thunder: ["轰隆一声响，我吓得尾巴都竖起来了……不过有你在就不怕！"],
      snow: ["雪花落在鼻尖上凉凉的，一下就化掉了。"],
      blizzard: ["风雪好大！快进小屋烤烤火吧，我也想蹭蹭暖气。"],
      hail: ["噼里啪啦的冰雹落下来啦，我得把荷叶伞撑稳一点！"],
      typhoon: ["呼——台风天里木风车转得飞快，大家都要抓稳呀！"],
      rainbow: ["快看天边！雨停之后真的架起一道彩虹呢。"]
    },
    interact: {
      justNow: [
        "刚才被你揉了揉耳朵，现在尾巴尖都还在翘着呢。",
        "有你在旁边陪着说话，风吹过来都觉得暖洋洋的。",
        "再贴近一点好不好？我最喜欢听你回来摸摸我的头了。",
        "刚刚收到你的心意啦，今天的干劲一下子变得满满的！"
      ],
      recent: [
        "坐了有一会儿啦，要不要眨眨眼、喝口温水再接着忙？",
        "我一直在溪边守着呢，你想找我聊天随时点我就好。",
        "刚才那会儿过得好安静呀，我就趴在石阶上陪你。",
        "耳朵竖得高高的，只要你唤一声栗栗，我就立刻跑过去！"
      ],
      long: [
        "你隔了有一阵没来看我啦，快过来摸摸我的耳朵好不好？",
        "好久没一起聊天了，我把今天听到的溪水声都替你攒着呢。",
        "刚刚还在想你什么时候会来陪我玩，尾巴摇得都有点着急啦！",
        "只要有空，哪怕点一下我也是很开心的约会呀。"
      ]
    },
    crops: {
      ripe: [
        "菜地里有 {count} 块成熟的{crop}正亮晶晶的，快去收进篮子里吧！",
        "我嗅到{crop}熟透的甜香了，再不摘的话露水都要落下来啦！",
        "有 {count} 份{crop}已经长得圆滚滚的啦，收获时说不定会撞见稀有款！"
      ],
      dry: [
        "{count} 块地里的{crop}叶子有点渴啦，记得拎着水壶去润润土。",
        "干土里的{crop}长得很慢呢，浇一次水就能悄悄提速好多。",
        "快去看看{crop}吧，它正仰着叶子等你的清凉水珠呢！"
      ],
      soon: [
        "那几株{crop}就快熟了，再耐心地陪它们等一会儿就好。",
        "我刚才趴在田埂旁看，{crop}的叶子已经开始泛出好闻的香味啦。"
      ],
      empty: [
        "菜地现在空着好几块呢，要不要挑几包喜欢的种子一起种下？",
        "松软的泥土都晒好啦，集市里还有好多种子等着发芽呢！"
      ],
      growing: [
        "泥土湿润润的，{crop}正安心地在底下悄悄长高。",
        "看{crop}长得多精神呀，有风吹过时还会轻轻点头呢。"
      ]
    },
    whisper: [
      "（小声）其实……我把一颗好看的圆松果藏在小木桥下面了。",
      "（凑近耳朵）听人说，黄昏或关灯后收获，更容易长出会发光的稀有作物……",
      "（嘀咕）刚才数溪水里的小鱼，数到第七条就游走啦……嘘——",
      "（轻声）雷阵雨和彩虹天里，泥土好像也会偷偷藏一点幸运魔法进去。",
      "（悄悄话）你要是累了就只管发呆，小筑和我不会催你的。",
      "（俯身低语）你听，刚才土里的种子是不是轻轻喀哒响了一声，它在抽芽呢。",
      "（极轻）关了暖灯以后，连萤火虫飞起来的声音都听得更清楚了。",
      "（憋笑）昨天猫头鹰邮差飞过屋顶时，差点一头撞在风车叶上……别告诉它！",
      "（软软地）其实每天最期待的事，就是看见你的脚步停在我的菜地旁。"
    ]
  };

  const SEASONS = ["春", "夏", "秋", "冬"];
  const DAY = 1440;
  const MINUTE_MS = 1000;
  const WEATHER_MS = 120000;
  const MAX_DEW = 6;
  const DAILY_XP_CAP = 60;
  const MAX_TICKETS = 2;
  const MAX_HABITS = 8;

  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  const whole = (n, fallback = 0) => Number.isFinite(n) ? clamp(Math.floor(n), 0, 1000000000) : fallback;
  const indexOf = (list, id) => Math.max(0, list.findIndex(item => item.id === id));
  const emptyBag = () => ({ carrot: 0, bell: 0, berry: 0 });
  const emptyDims = () => ({ body: 0, focus: 0, order: 0, mind: 0 });
  const emptyDecor = () => ({ windmill: false, lantern: false, jar: false, table: false });

  function localDate(ts = Date.now()) {
    const d = new Date(ts);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }
  function dayDiff(a, b) {
    if (!a || !b) return Infinity;
    const pa = a.split("-").map(Number), pb = b.split("-").map(Number);
    if (pa.length !== 3 || pb.length !== 3) return Infinity;
    const ta = Date.UTC(pa[0], pa[1] - 1, pa[2]);
    const tb = Date.UTC(pb[0], pb[1] - 1, pb[2]);
    return Math.round((tb - ta) / 86400000);
  }
  function makeHabit(h) {
    return {
      id: String(h.id || "h_" + Math.random().toString(36).slice(2, 8)),
      title: String(h.title || "日常小事").trim().slice(0, 24),
      dim: DIM_IDS.includes(h.dim) ? h.dim : "mind",
      tier: TIER_IDS.includes(h.tier) ? h.tier : "regular",
      mode: ["check", "timer", "note"].includes(h.mode) ? h.mode : "check",
      targetMin: clamp(whole(h.targetMin, 0), 0, 120),
      dailyCap: clamp(whole(h.dailyCap, 1), 1, 10),
      streak: whole(h.streak, 0),
      bestStreak: whole(h.bestStreak, 0),
      lastDoneDate: typeof h.lastDoneDate === "string" ? h.lastDoneDate : "",
      archived: h.archived === true
    };
  }
  function freshDaily(dateStr) {
    return { date: dateStr, counts: {}, focusMinutes: 0, xpEarned: 0, microHalf: false, sleepChecked: false, mood: null, note: "" };
  }

  function start(now = Date.now()) {
    return {
      version: 2, at: now, minute: 1120, clockRuns: true, clockMode: "auto", weather: "rain", weatherAge: 0,
      weatherRuns: false, weatherParams: {}, sound: true, soundTouched: false, lightsOn: true, coins: 24, xp: 0, chosen: "carrot",
      seeds: { carrot: 5, bell: 3, berry: 2 }, goods: emptyBag(), collected: emptyBag(),
      rareGoods: emptyBag(), rareCollected: emptyBag(), decor: emptyDecor(),
      mail: { unlocked: ["welcome"], read: [] },
      plots: [
        { crop: "carrot", growth: 1, wet: true, tended: false, dewed: false }, null,
        { crop: "bell", growth: 0.73, wet: true, tended: false, dewed: false }, null,
        { crop: "berry", growth: 0.12, wet: false, tended: false, dewed: false }, null
      ],
      stats: { planted: 0, watered: 0, harvested: 0, fed: 0 }, chapters: 0,
      affection: 0, lastPet: 0, lastFoxInteract: 0,
      profile: { name: "小筑主人", bedtime: "23:30", restTickets: 1, dims: emptyDims() },
      habits: DEFAULT_HABITS.map(makeHabit),
      daily: freshDaily(localDate(now)),
      dew: 2,
      focus: { active: false, startedAt: 0, durationSec: 1500, habitId: "h_focus", label: "静心专注" },
      foxEvent: null,
      history: {}
    };
  }

  function snapshot() {
    try { return localStorage.getItem(KEY); }
    catch { return null; }
  }
  function read(now = Date.now(), snapshotText = snapshot()) {
    const base = start(now);
    try {
      const raw = JSON.parse(snapshotText);
      if (!raw || (raw.version !== 1 && raw.version !== 2) || !Array.isArray(raw.plots) || raw.plots.length !== 6) return base;
      for (const key of ["coins", "xp", "affection", "chapters"]) base[key] = whole(raw[key], base[key]);
      base.chapters = Math.min(base.chapters, QUESTS.length);
      base.affection = Math.min(100, base.affection);
      for (const key of ["minute", "lastPet", "lastFoxInteract", "at", "weatherAge"]) {
        if (Number.isFinite(raw[key]) && raw[key] >= 0) base[key] = raw[key];
      }
      for (const key of ["clockRuns", "weatherRuns", "lightsOn", "soundTouched"]) {
        if (typeof raw[key] === "boolean") base[key] = raw[key];
      }
      if (base.soundTouched && typeof raw.sound === "boolean") base.sound = raw.sound;
      base.clockMode = ["auto", "realtime", "manual"].includes(raw.clockMode) ? raw.clockMode : (base.clockRuns ? "auto" : "manual");
      base.clockRuns = base.clockMode === "auto";
      if (raw.mail && typeof raw.mail === "object") {
        const u = Array.isArray(raw.mail.unlocked) ? raw.mail.unlocked.filter(id => LETTER_IDS.includes(id)) : ["welcome"];
        const r = Array.isArray(raw.mail.read) ? raw.mail.read.filter(id => LETTER_IDS.includes(id)) : [];
        base.mail = { unlocked: u.includes("welcome") ? u : ["welcome", ...u], read: r };
      }
      base.weatherAge %= WEATHER_MS;
      base.weather = WEATHER[indexOf(WEATHER, raw.weather)].id;
      if (raw.weatherParams && typeof raw.weatherParams === "object") {
        for (const [wid, defs] of Object.entries(WEATHER_PARAMS)) {
          const src = raw.weatherParams[wid];
          if (!src || typeof src !== "object") continue;
          const clean = {};
          for (const def of defs) {
            const num = Number(src[def.key]);
            if (Number.isFinite(num)) clean[def.key] = clamp(Math.round(num), def.min, def.max);
          }
          if (Object.keys(clean).length) base.weatherParams[wid] = clean;
        }
      }
      if (IDS.includes(raw.chosen)) base.chosen = raw.chosen;
      for (const type of ["seeds", "goods", "collected", "rareGoods", "rareCollected"]) {
        for (const id of IDS) base[type][id] = whole(raw[type]?.[id], base[type][id]);
      }
      if (raw.decor && typeof raw.decor === "object") {
        for (const id of DECOR_IDS) base.decor[id] = raw.decor[id] === true;
      }
      for (const key of Object.keys(base.stats)) base.stats[key] = whole(raw.stats?.[key]);
      base.plots = raw.plots.map(p => p && IDS.includes(p.crop) ? {
        crop: p.crop, growth: clamp(Number(p.growth) || 0, 0, 1), wet: p.wet === true, tended: p.tended === true, dewed: p.dewed === true
      } : null);

      // v2 fields (with safe defaults when migrating from v1)
      if (raw.profile && typeof raw.profile === "object") {
        if (typeof raw.profile.name === "string" && raw.profile.name.trim()) base.profile.name = raw.profile.name.trim().slice(0, 16);
        if (typeof raw.profile.bedtime === "string" && /^\d{2}:\d{2}$/.test(raw.profile.bedtime)) base.profile.bedtime = raw.profile.bedtime;
        base.profile.restTickets = clamp(whole(raw.profile.restTickets, 1), 0, MAX_TICKETS);
        for (const d of DIM_IDS) base.profile.dims[d] = whole(raw.profile.dims?.[d], 0);
      }
      if (Array.isArray(raw.habits) && raw.habits.length) {
        base.habits = raw.habits.slice(0, 24).map(makeHabit);
      }
      if (raw.daily && typeof raw.daily === "object" && typeof raw.daily.date === "string") {
        base.daily = freshDaily(raw.daily.date);
        if (raw.daily.counts && typeof raw.daily.counts === "object") {
          for (const [k, v] of Object.entries(raw.daily.counts)) base.daily.counts[k] = whole(v, 0);
        }
        base.daily.focusMinutes = whole(raw.daily.focusMinutes, 0);
        base.daily.xpEarned = whole(raw.daily.xpEarned, 0);
        base.daily.microHalf = raw.daily.microHalf === true;
        base.daily.sleepChecked = raw.daily.sleepChecked === true;
        base.daily.mood = MOOD_IDS.includes(raw.daily.mood) ? raw.daily.mood : null;
        base.daily.note = typeof raw.daily.note === "string" ? raw.daily.note.slice(0, 80) : "";
      }
      if (Number.isFinite(raw.dew)) base.dew = clamp(whole(raw.dew, 2), 0, MAX_DEW);
      if (raw.focus && typeof raw.focus === "object") {
        base.focus = {
          active: raw.focus.active === true,
          startedAt: Number.isFinite(raw.focus.startedAt) ? raw.focus.startedAt : 0,
          durationSec: clamp(whole(raw.focus.durationSec, 1500), 60, 7200),
          habitId: typeof raw.focus.habitId === "string" ? raw.focus.habitId : null,
          label: typeof raw.focus.label === "string" && raw.focus.label.trim() ? raw.focus.label.trim().slice(0, 20) : "静心专注"
        };
      }
      if (typeof raw.foxEvent === "string" && FOX_LINES.event[raw.foxEvent]) base.foxEvent = raw.foxEvent;
      if (raw.history && typeof raw.history === "object") {
        const keys = Object.keys(raw.history).sort().slice(-28);
        for (const k of keys) {
          const item = raw.history[k];
          if (item && typeof item === "object") {
            base.history[k] = {
              done: whole(item.done, 0),
              focusMin: whole(item.focusMin, 0),
              mood: MOOD_IDS.includes(item.mood) ? item.mood : null,
              note: typeof item.note === "string" ? item.note.slice(0, 80) : ""
            };
          }
        }
      }
      base.version = 2;
      rollover(base, now);
      advance(base, now);
      checkMail(base);
    } catch { /* Storage can be unavailable in a private browsing session. */ }
    return base;
  }
  function save(s) {
    try { localStorage.setItem(KEY, JSON.stringify(s)); return true; }
    catch { return false; }
  }

  function rollover(s, now = Date.now()) {
    const today = localDate(now);
    if (s.daily.date === today) return false;
    const prevDate = s.daily.date;
    const totalDone = Object.values(s.daily.counts).reduce((a, b) => a + b, 0);
    if (prevDate && (totalDone > 0 || s.daily.focusMinutes > 0 || s.daily.mood || s.daily.note)) {
      s.history[prevDate] = {
        done: totalDone, focusMin: s.daily.focusMinutes, mood: s.daily.mood, note: s.daily.note
      };
      const keys = Object.keys(s.history).sort();
      while (keys.length > 28) delete s.history[keys.shift()];
    }
    let needTicket = false;
    for (const h of s.habits) {
      if (h.archived || !h.streak || !h.lastDoneDate) continue;
      const gap = dayDiff(h.lastDoneDate, today);
      if (gap === 2) needTicket = true;
      else if (gap > 2) h.streak = 0;
    }
    if (needTicket) {
      if (s.profile.restTickets > 0) {
        s.profile.restTickets--;
        s.foxEvent = "ticketUsed";
      } else {
        for (const h of s.habits) {
          if (!h.archived && h.lastDoneDate && dayDiff(h.lastDoneDate, today) >= 2) h.streak = 0;
        }
      }
    }
    s.daily = freshDaily(today);
    return true;
  }

  // Soil stays damp for the life of the crop. A dry crop grows at 40% speed.
  function grow(s, ms, rainStartsIn = Infinity) {
    const phase = calendar(s).phase.id;
    const speedMul = (s.decor?.lantern && (phase === "dusk" || phase === "night")) ? 1.2 : 1;
    for (const p of s.plots) {
      if (!p) continue;
      if (s.decor?.windmill) p.wet = true;
      if (p.growth >= 1) continue;
      const dryMs = p.wet ? 0 : Math.min(ms, rainStartsIn);
      p.growth = Math.min(1, p.growth + ((ms - dryMs * 0.6) * speedMul) / (1000 * CROPS[p.crop].seconds));
      if (rainStartsIn <= ms) p.wet = true;
    }
  }
  function advanceGarden(s, ms) {
    const wi = indexOf(WEATHER, s.weather);
    let rainIn = isWetWeather(s.weather) ? 0 : Infinity;
    if (s.weatherRuns) {
      if (!isWetWeather(s.weather)) {
        const nextWet = WEATHER.findIndex((w, idx) => idx > wi && w.wet);
        const steps = nextWet >= 0 ? nextWet - wi : WEATHER.length - wi + WEATHER.findIndex(w => w.wet);
        rainIn = steps * WEATHER_MS - s.weatherAge;
      }
      const age = s.weatherAge + ms;
      s.weather = WEATHER[(wi + Math.floor(age / WEATHER_MS)) % WEATHER.length].id;
      s.weatherAge = age % WEATHER_MS;
    }
    grow(s, ms, rainIn);
  }
  function advance(s, now = Date.now()) {
    rollover(s, now);
    const ms = Math.max(0, now - s.at);
    s.at = now;
    if (s.clockMode === "realtime") {
      const d = new Date(now);
      const day = Math.floor(s.minute / DAY);
      s.minute = day * DAY + d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60;
    } else if (s.clockMode === "auto" || (s.clockMode == null && s.clockRuns)) {
      s.minute += ms / MINUTE_MS;
    }
    advanceGarden(s, ms);
  }
  function calendar(s) {
    const day = Math.floor(s.minute / DAY);
    const minute = Math.floor(s.minute % DAY);
    const phase = minute < 300 || minute >= 1230 ? 3 : minute < 480 ? 0 : minute < 1020 ? 1 : 2;
    return {
      day: day + 1, season: SEASONS[Math.floor(day / 28) % 4],
      time: [Math.floor(minute / 60), minute % 60].map(n => String(n).padStart(2, "0")).join(":"),
      phase: PHASES[phase]
    };
  }
  function setClockMode(s, mode, now = Date.now()) {
    if (!["auto", "realtime", "manual"].includes(mode)) return;
    s.clockMode = mode;
    s.clockRuns = mode === "auto";
    if (mode === "realtime") {
      const d = new Date(now);
      s.minute = Math.floor(s.minute / DAY) * DAY + d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60;
    }
  }
  function setManualMinute(s, minOfDay) {
    const m = clamp(Math.round(minOfDay), 0, DAY - 1);
    s.minute = Math.floor(s.minute / DAY) * DAY + m;
    s.clockMode = "manual";
    s.clockRuns = false;
  }
  function changeSeason(s, delta) {
    const day = Math.floor(s.minute / DAY);
    const min = s.minute % DAY;
    const seasonIdx = Math.floor(day / 28) % 4;
    const nextIdx = (seasonIdx + delta + 4) % 4;
    const nextDay = nextIdx * 28 + (day % 28);
    s.minute = nextDay * DAY + min;
  }
  function lightMix(minuteOfDay) {
    const m = ((minuteOfDay % DAY) + DAY) % DAY;
    const smooth = x => { const k = clamp(x, 0, 1); return k * k * (3 - 2 * k); };
    const NIGHT = { dawn: 0.38, day: 0, dusk: 0.62, night: 1 };
    const LIGHT = { dawn: 0.65, day: 0.25, dusk: 1, night: 1.45 };
    let from = "night", to = "night", t = 0;
    if (m >= 260 && m < 380) { from = "night"; to = "dawn"; t = smooth((m - 260) / 120); }
    else if (m >= 380 && m < 440) { from = "dawn"; to = "dawn"; t = 0; }
    else if (m >= 440 && m < 560) { from = "dawn"; to = "day"; t = smooth((m - 440) / 120); }
    else if (m >= 560 && m < 980) { from = "day"; to = "day"; t = 0; }
    else if (m >= 980 && m < 1120) { from = "day"; to = "dusk"; t = smooth((m - 980) / 140); }
    else if (m >= 1120 && m < 1180) { from = "dusk"; to = "dusk"; t = 0; }
    else if (m >= 1180 && m < 1320) { from = "dusk"; to = "night"; t = smooth((m - 1180) / 140); }
    return {
      from, to, t,
      nightness: NIGHT[from] + (NIGHT[to] - NIGHT[from]) * t,
      light: LIGHT[from] + (LIGHT[to] - LIGHT[from]) * t
    };
  }
  function changePhase(s, delta) {
    const index = indexOf(PHASES, calendar(s).phase.id);
    const next = PHASES[(index + delta + PHASES.length) % PHASES.length];
    s.minute = Math.floor(s.minute / DAY) * DAY + next.minute;
    s.clockMode = "manual";
    s.clockRuns = false;
  }
  function setWeather(s, id) {
    if (!WEATHER.some(w => w.id === id)) return;
    s.weather = id;
    s.weatherAge = 0;
    s.weatherRuns = false;
    if (isWetWeather(s.weather)) grow(s, 0, 0);
  }
  // 获取指定天气的参数对象（默认值与用户自定义微调合并）
  function weatherParams(s, id = s.weather) {
    const wid = WEATHER_PARAMS[id] ? id : "rain";
    const out = {};
    const saved = s?.weatherParams?.[wid];
    for (const def of WEATHER_PARAMS[wid]) {
      const raw = saved && saved[def.key] !== undefined ? Number(saved[def.key]) : def.def;
      out[def.key] = Number.isFinite(raw) ? clamp(Math.round(raw), def.min, def.max) : def.def;
    }
    return out;
  }
  function setWeatherParam(s, weatherId, key, value) {
    const defs = WEATHER_PARAMS[weatherId];
    const def = defs?.find(d => d.key === key);
    if (!def) return;
    if (!s.weatherParams || typeof s.weatherParams !== "object") s.weatherParams = {};
    if (!s.weatherParams[weatherId] || typeof s.weatherParams[weatherId] !== "object") s.weatherParams[weatherId] = {};
    s.weatherParams[weatherId][key] = clamp(Math.round(Number(value)), def.min, def.max);
  }
  function resetWeatherParams(s, weatherId = s.weather) {
    if (s.weatherParams && typeof s.weatherParams === "object") {
      delete s.weatherParams[weatherId];
    }
  }
  // 根据当前天气及微调参数计算风力强度与有向风矢量
  function weatherWind(s) {
    const w = WEATHER.find(item => item.id === s.weather) || WEATHER[0];
    const defs = WEATHER_PARAMS[w.id] || [];
    const wp = weatherParams(s, w.id);
    const windDef = defs.find(d => d.type === "wind");
    if (windDef) {
      const v = wp[windDef.key];
      const mag = clamp(0.28 + (Math.abs(v) / 100) * 3.7, 0.2, 4.2);
      const vec = (v / 100) * 3.6;
      return { mag, vec };
    }
    const calmKey = defs.find(d => d.key === "wind" || d.key === "breeze")?.key;
    if (calmKey) {
      const val = wp[calmKey];
      const mag = clamp(0.24 + (val / 100) * 1.45, 0.2, 4.2);
      return { mag, vec: mag * 0.45 };
    }
    return { mag: clamp(w.wind || 0.6, 0.2, 4.2), vec: (w.wind || 0.6) * 0.35 };
  }
  function toggleLights(s) {
    s.lightsOn = s.lightsOn === false;
    return {
      ok: true,
      text: s.lightsOn ? "已点亮小筑的暖灯。" : "已进入关灯模式，萤火与夜色正温柔相伴。",
      icon: "lantern"
    };
  }
  function changeWeather(s, delta) {
    setWeather(s, WEATHER[(indexOf(WEATHER, s.weather) + delta + WEATHER.length) % WEATHER.length].id);
  }
  function sleep(s, now = Date.now()) {
    rollover(s, now);
    const next = (Math.floor(s.minute / DAY) + 1) * DAY + 390;
    advanceGarden(s, (next - s.minute) * MINUTE_MS);
    s.minute = next;
    const d = new Date(now);
    const [bh, bm] = s.profile.bedtime.split(":").map(Number);
    const nowMin = d.getHours() * 60 + d.getMinutes();
    const bedMin = bh * 60 + bm;
    if (!s.daily.sleepChecked && nowMin >= 18 * 60 && nowMin <= bedMin) {
      s.daily.sleepChecked = true;
      s.profile.dims.body += TIERS.regular.dimXp;
      if (s.dew < MAX_DEW) s.dew++;
      for (const p of s.plots) if (p) p.wet = true;
      s.foxEvent = "sleepGood";
      return { ok: true, text: "按时入睡打卡成功！晨露 +1，菜地已获好梦润土。", icon: "sunrise" };
    }
    return { ok: true, text: "天亮了，去菜地看看吧。", icon: "sunrise" };
  }
  const fail = text => ({ ok: false, text });
  function plant(s, n, crop) {
    if (!Number.isInteger(n) || n < 0 || n >= s.plots.length || !IDS.includes(crop)) return fail("请选择一块空菜地。");
    if (s.plots[n]) return fail("这块菜地已经种下了作物。");
    if (!s.seeds[crop]) return fail("这种种子用完了，可以在行囊里补给。");
    s.seeds[crop]--;
    s.chosen = crop;
    s.plots[n] = { crop, growth: 0, wet: isWetWeather(s.weather) || Boolean(s.decor?.windmill), tended: false, dewed: false };
    s.stats.planted++;
    return { ok: true, text: "种下了" + CROPS[crop].name, icon: "sprout" };
  }
  function plantAll(s, crop) {
    const empties = s.plots.map((p, i) => !p ? i : -1).filter(i => i >= 0);
    if (!empties.length) return fail("当前没有空菜地可以播种。");
    if (!IDS.includes(crop) || !s.seeds[crop]) return fail("这种种子用完了，先买几包吧。");
    const count = Math.min(empties.length, s.seeds[crop]);
    const indices = empties.slice(0, count);
    for (const idx of indices) plant(s, idx, crop);
    return {
      ok: true, indices, crop,
      text: "已一键播下 " + indices.length + " 块" + CROPS[crop].name + (indices.length < empties.length ? "（该种子已用完）" : ""),
      icon: "sprout"
    };
  }
  function water(s, n) {
    const p = s.plots[n];
    if (!p) return fail("这里还是空地，先播下一粒种子吧。");
    if (p.growth >= 1) return fail("作物已经成熟，可以收获了。");
    if (p.tended) return fail("土壤很湿润，让它再长一会儿。");
    p.tended = p.wet = true;
    p.growth = Math.min(1, p.growth + 0.25);
    s.stats.watered++;
    return { ok: true, text: "浇好水了，生长进度 +25%", icon: "can" };
  }
  function waterAll(s) {
    const targets = s.plots.map((p, i) => p && p.growth < 1 && !p.tended ? i : -1).filter(i => i >= 0);
    if (!targets.length) return fail("当前没有需要浇水的作物。");
    for (const idx of targets) water(s, idx);
    return { ok: true, indices: targets, text: "已一键为 " + targets.length + " 块菜地浇水，生长进度 +25%", icon: "can" };
  }
  function useDew(s, n) {
    const p = s.plots[n];
    if (!p) return fail("这里还是空地，先播下种子再用晨露吧。");
    if (p.growth >= 1) return fail("作物已经成熟，可以直接收获了。");
    if (s.dew <= 0) return fail("晨露用完了，完成日常习惯或专注就能收集晨露。");
    s.dew--;
    p.wet = true;
    p.dewed = true;
    p.growth = Math.min(1, p.growth + 0.35);
    return { ok: true, text: "滴下晨露，生长进度 +35%" + (p.growth >= 1 ? "，已成熟！" : ""), icon: "dew" };
  }
  function rareChance(s, p) {
    const phase = calendar(s).phase.id;
    let chance = 0.15;
    if (p?.dewed) chance += 0.25;
    if (phase === "dusk" || phase === "night") chance += 0.12;
    if (s.decor?.lantern) chance += 0.15;
    if (s.decor?.jar) chance += 0.15;
    if (s.weather === "thunder") chance += 0.08;
    if (s.weather === "rainbow") chance += 0.10;
    return clamp(chance, 0, 0.85);
  }
  function harvest(s, n) {
    const p = s.plots[n];
    if (!p) return fail("这里还没有种下作物。");
    const cropId = p.crop, c = CROPS[cropId];
    if (p.growth < 1) return fail(c.name + "还在生长，约 " + remaining(p) + " 秒成熟。");
    const isRare = Math.random() < rareChance(s, p);
    if (isRare) {
      s.rareGoods[cropId]++;
      s.rareCollected[cropId]++;
    } else {
      s.goods[cropId]++;
    }
    s.collected[cropId]++; s.stats.harvested++;
    const xpGain = isRare ? Math.round(c.xp * 1.5) : c.xp;
    s.xp += xpGain;
    const bonusCoins = s.decor?.jar ? 2 : 0;
    if (bonusCoins) s.coins += bonusCoins;
    s.plots[n] = null;
    const label = isRare ? "✨ 稀有·" + c.rareName : c.name;
    return {
      ok: true,
      text: label + " +1，已放入行囊" + (bonusCoins ? "（萤火瓶 +" + bonusCoins + " 叶币）" : ""),
      icon: c.icon, xp: xpGain, rare: isRare, crop: cropId, bonusCoins
    };
  }
  function remaining(p) {
    return Math.ceil((1 - p.growth) * CROPS[p.crop].seconds / (p.wet ? 1 : 0.4));
  }
  function trade(s, crop, buy) {
    if (!IDS.includes(crop)) return fail("请选择作物。");
    const c = CROPS[crop];
    if (buy) {
      if (s.coins < c.buy) return fail("叶币不足，出售一些收成吧。");
      s.coins -= c.buy; s.seeds[crop]++;
      return { ok: true, text: c.name + "种子 +1", icon: "seedbag" };
    }
    if (s.goods[crop] <= 0) return fail("行囊里还没有这份收成。");
    s.goods[crop]--; s.coins += c.sell;
    return { ok: true, text: "售出" + c.name + "，叶币 +" + c.sell, icon: "coin" };
  }

  // 批量购买多种种子，统一校验余额后扣款并入囊
  function buyBatch(s, items) {
    if (!Array.isArray(items) || !items.length) return fail("请先勾选要购买的种子。");
    const orders = [];
    let totalQty = 0, totalCost = 0;
    for (const item of items) {
      if (!item || !IDS.includes(item.crop)) continue;
      const raw = Math.floor(Number(item.qty) || 0);
      if (raw <= 0) continue;
      const qty = Math.min(99, raw);
      const c = CROPS[item.crop];
      orders.push({ crop: item.crop, qty, cost: c.buy * qty, name: c.name });
      totalQty += qty;
      totalCost += c.buy * qty;
    }
    if (!orders.length) return fail("请先勾选要购买的种子。");
    if (s.coins < totalCost) return fail("叶币不足，共需 " + totalCost + " 叶币。");
    s.coins -= totalCost;
    for (const o of orders) s.seeds[o.crop] += o.qty;
    const summary = orders.map(o => o.name + "×" + o.qty).join("、");
    return { ok: true, totalQty, totalCost, text: "购入种子：" + summary + "（-" + totalCost + " 叶币）", icon: "seedbag" };
  }
  function sellRare(s, crop) {
    if (!IDS.includes(crop)) return fail("请选择作物。");
    if (!s.rareGoods[crop]) return fail("行囊里还没有这份稀有收成。");
    const c = CROPS[crop];
    s.rareGoods[crop]--; s.coins += c.rareSell;
    return { ok: true, text: "售出稀有「" + c.rareName + "」，叶币 +" + c.rareSell, icon: "coin" };
  }
  function buyDecor(s, id) {
    const item = DECOR[id];
    if (!item) return fail("未找到这件风物。");
    if (s.decor[id]) return fail("「" + item.name + "」已经摆在小筑里了。");
    if (s.coins < item.cost) return fail("叶币不足，再种几茬收成吧。");
    s.coins -= item.cost;
    s.decor[id] = true;
    if (id === "windmill") {
      for (const p of s.plots) if (p) p.wet = true;
    }
    return { ok: true, text: "已购置「" + item.name + "」，已摆放到小筑中！", icon: item.icon };
  }
  function sellAll(s) {
    let totalQty = 0, totalCoins = 0;
    for (const id of IDS) {
      const qty = s.goods[id] || 0;
      const rQty = s.rareGoods[id] || 0;
      totalQty += qty + rQty;
      totalCoins += qty * CROPS[id].sell + rQty * CROPS[id].rareSell;
    }
    if (!totalQty) return fail("行囊里暂时没有可出售的收成。");
    for (const id of IDS) { s.goods[id] = 0; s.rareGoods[id] = 0; }
    s.coins += totalCoins;
    return { ok: true, text: "一键售出 " + totalQty + " 份收成，叶币 +" + totalCoins, icon: "coin" };
  }
  function pet(s, now) {
    s.lastFoxInteract = now;
    if (now - s.lastPet < 15000) return fail("栗栗正舒服地眯着眼睛。");
    if (s.affection >= 100) return fail("栗栗亲昵地蹭了蹭你的手。");
    const gain = Math.min(2 + (s.decor?.table ? 2 : 0), 100 - s.affection);
    s.lastPet = now; s.affection += gain;
    return { ok: true, text: "栗栗蹭了蹭你的手，亲密度 +" + gain, icon: "heart" };
  }
  function feed(s, crop, now = Date.now()) {
    if (!["carrot", "berry"].includes(crop) || !s.goods[crop]) return fail("先从菜地里收获一份萝卜或莓果吧。");
    if (s.affection >= 100) return fail("栗栗吃饱了，正依偎在你身边。");
    const gain = Math.min(8 + (s.decor?.table ? 2 : 0), 100 - s.affection);
    s.goods[crop]--; s.stats.fed++; s.affection += gain;
    s.lastFoxInteract = now;
    return { ok: true, text: "栗栗收下了" + CROPS[crop].name + "，亲密度 +" + gain, icon: "heart" };
  }
  function markFoxInteract(s, now = Date.now()) {
    s.lastFoxInteract = now;
  }

  // Habit & growth functions
  function dimLevel(xp) {
    return Math.floor(Math.sqrt(Math.max(0, xp) / 10 + 1));
  }
  function dimProgress(xp) {
    const lv = dimLevel(xp);
    const base = 10 * (lv * lv - 1);
    const next = 10 * ((lv + 1) * (lv + 1) - 1);
    const cur = Math.max(0, xp - base);
    const span = next - base;
    return { level: lv, current: cur, span, pct: Math.round((cur / span) * 100) };
  }
  function activeHabits(s) {
    return s.habits.filter(h => !h.archived);
  }
  function addHabit(s, cfg) {
    if (activeHabits(s).length >= MAX_HABITS) return fail("契约最多保留 " + MAX_HABITS + " 条，先专注做好眼前的吧。");
    const title = String(cfg?.title || "").trim().slice(0, 24);
    if (!title) return fail("请先写下习惯名称。");
    const h = makeHabit({ ...cfg, title, id: "h_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5) });
    s.habits.push(h);
    return { ok: true, text: "已立下契约「" + h.title + "」", icon: "book", habit: h };
  }
  function archiveHabit(s, id) {
    const h = s.habits.find(item => item.id === id && !item.archived);
    if (!h) return fail("未找到这条契约。");
    h.archived = true;
    return { ok: true, text: "已归档契约「" + h.title + "」", icon: "book" };
  }
  function grantTierReward(s, dim, tierKey) {
    const t = TIERS[tierKey] || TIERS.regular;
    s.profile.dims[dim] += t.dimXp;
    const room = Math.max(0, DAILY_XP_CAP - s.daily.xpEarned);
    const gainedFarmXp = Math.min(room, t.farmXp);
    let gainedCoins = 0, gainedDew = 0;
    if (gainedFarmXp > 0) {
      s.xp += gainedFarmXp;
      s.daily.xpEarned += gainedFarmXp;
      gainedCoins = t.coins;
      s.coins += gainedCoins;
      let dewToAdd = t.dew;
      if (t.halfDew) {
        if (s.daily.microHalf) { dewToAdd += 1; s.daily.microHalf = false; }
        else s.daily.microHalf = true;
      }
      if (dewToAdd > 0 && s.dew < MAX_DEW) {
        gainedDew = Math.min(dewToAdd, MAX_DEW - s.dew);
        s.dew += gainedDew;
      }
    }
    const affRoom = 100 - s.affection;
    if (affRoom > 0) {
      s.affection += Math.min(affRoom, t.affection);
    } else if (gainedFarmXp > 0) {
      s.coins += t.affection;
      gainedCoins += t.affection;
    }
    return { dimXp: t.dimXp, farmXp: gainedFarmXp, coins: gainedCoins, dew: gainedDew, capped: gainedFarmXp === 0 };
  }
  function completeHabit(s, id, now = Date.now(), note = "") {
    rollover(s, now);
    const h = s.habits.find(item => item.id === id && !item.archived);
    if (!h) return fail("未找到这条习惯契约。");
    const done = s.daily.counts[id] || 0;
    if (done >= h.dailyCap) return fail("今天已经完成这项契约了，明天继续吧。");
    const cleanNote = String(note || "").trim().slice(0, 80);
    if (h.mode === "note" && cleanNote.length < 2) return fail("请写下简短的一句收获或心得再打卡。");

    const today = s.daily.date;
    s.daily.counts[id] = done + 1;
    if (cleanNote) s.daily.note = cleanNote;

    let milestone = "";
    if (h.lastDoneDate !== today) {
      const gap = dayDiff(h.lastDoneDate, today);
      h.streak = (gap === 1 || (gap === 2 && h.streak > 0)) ? h.streak + 1 : 1;
      h.bestStreak = Math.max(h.bestStreak, h.streak);
      h.lastDoneDate = today;
      if (h.streak === 3) {
        const bonusCrop = IDS[Math.floor(Math.random() * IDS.length)];
        s.seeds[bonusCrop]++;
        s.foxEvent = "streakMilestone";
        milestone = " · 连击3天赠" + CROPS[bonusCrop].short + "种子";
      } else if (h.streak % 7 === 0) {
        if (s.profile.restTickets < MAX_TICKETS) {
          s.profile.restTickets++;
          milestone = " · 连击" + h.streak + "天赠休假券";
        } else {
          s.coins += 6;
          milestone = " · 连击" + h.streak + "天赠6叶币";
        }
        s.foxEvent = "streakMilestone";
      }
    }

    const r = grantTierReward(s, h.dim, h.tier);
    const parts = [DIMS[h.dim].name + " +" + r.dimXp];
    if (r.coins) parts.push("叶币 +" + r.coins);
    if (r.dew) parts.push("晨露 +" + r.dew);
    if (r.capped) parts.push("今日田园收益已达上限");
    return { ok: true, text: "已完成「" + h.title + "」：" + parts.join("，") + milestone, icon: r.dew ? "dew" : "check" };
  }

  // Focus timer (Pomodoro)
  function startFocus(s, minutes = 25, habitId = null, label = "静心专注", now = Date.now()) {
    rollover(s, now);
    if (s.focus.active) return fail("正在专注中，先完成当前时段吧。");
    const mins = clamp(whole(minutes, 25), 1, 90);
    s.focus = {
      active: true,
      startedAt: now,
      durationSec: mins * 60,
      habitId: habitId || null,
      label: String(label || "静心专注").trim().slice(0, 20) || "静心专注"
    };
    return { ok: true, text: "已开启 " + mins + " 分钟专注，小筑陪你静心片刻。", icon: "timer" };
  }
  function focusRemaining(s, now = Date.now()) {
    if (!s.focus.active) return 0;
    const elapsed = Math.max(0, Math.floor((now - s.focus.startedAt) / 1000));
    return Math.max(0, s.focus.durationSec - elapsed);
  }
  function finishFocus(s, now = Date.now()) {
    if (!s.focus.active) return fail("当前没有进行中的专注。");
    rollover(s, now);
    const mins = Math.max(1, Math.round(s.focus.durationSec / 60));
    const linkedId = s.focus.habitId;
    s.focus.active = false;
    s.focus.startedAt = 0;
    s.daily.focusMinutes += mins;
    s.foxEvent = "focusDone";
    if (s.weather === "rain") s.weather = "clear";

    if (linkedId) {
      const h = s.habits.find(item => item.id === linkedId && !item.archived);
      if (h && (s.daily.counts[linkedId] || 0) < h.dailyCap) {
        const res = completeHabit(s, linkedId, now);
        s.foxEvent = "focusDone";
        return { ok: true, text: "专注 " + mins + " 分钟完成！" + res.text, icon: "dew" };
      }
    }
    const tier = mins >= 25 ? "deep" : "regular";
    const r = grantTierReward(s, "focus", tier);
    const parts = ["专注 +" + r.dimXp];
    if (r.coins) parts.push("叶币 +" + r.coins);
    if (s.decor?.table) { s.coins += 4; parts.push("茶桌 +4 叶币"); }
    if (r.dew) parts.push("晨露 +" + r.dew);
    return { ok: true, text: "专注 " + mins + " 分钟完成！" + parts.join("，"), icon: "dew" };
  }
  function cancelFocus(s) {
    if (!s.focus.active) return fail("当前没有进行中的专注。");
    s.focus.active = false;
    s.focus.startedAt = 0;
    return { ok: true, text: "已提前结束本次专注，随时可以重新开始。", icon: "timer" };
  }
  function setMood(s, mood, now = Date.now()) {
    rollover(s, now);
    if (!MOOD_IDS.includes(mood)) return fail("请选择一种心情。");
    s.daily.mood = mood;
    return { ok: true, text: "已记录今日心情：" + MOODS[mood].name, icon: "heart" };
  }
  function inspectGarden(s) {
    const ripe = [], dry = [], soon = [], growing = [];
    let emptyCount = 0;
    for (const p of s.plots) {
      if (!p) { emptyCount++; continue; }
      const name = CROPS[p.crop].name;
      if (p.growth >= 1) ripe.push(name);
      else if (!p.wet) dry.push(name);
      else if (p.growth >= 0.72) soon.push(name);
      else growing.push(name);
    }
    return { ripe, dry, soon, growing, emptyCount };
  }
  function pickWeightedBucket(buckets) {
    const total = buckets.reduce((sum, b) => sum + b.weight, 0);
    let r = Math.random() * total;
    for (const b of buckets) {
      r -= b.weight;
      if (r <= 0) return b;
    }
    return buckets[0];
  }
  // 根据互动时间间隔、作物生长状况与昼夜氛围，随机生成栗栗的自言自语或窃窃私语
  function foxAmbientLine(s, now = Date.now(), lastLine = "") {
    const g = inspectGarden(s);
    const gapSec = s.lastFoxInteract ? Math.max(0, (now - s.lastFoxInteract) / 1000) : Infinity;
    const phase = calendar(s).phase.id;
    const isDim = phase === "dusk" || phase === "night" || s.lightsOn === false;
    const buckets = [];

    if (gapSec < 120) buckets.push({ kind: "interact", tag: "刚互动过", whisper: false, weight: 3, pool: FOX_LINES.interact.justNow, crop: "", count: 0 });
    else if (gapSec <= 1200) buckets.push({ kind: "interact", tag: "相伴时刻", whisper: false, weight: 2, pool: FOX_LINES.interact.recent, crop: "", count: 0 });
    else buckets.push({ kind: "interact", tag: "好久不见", whisper: false, weight: 3, pool: FOX_LINES.interact.long, crop: "", count: 0 });

    if (g.ripe.length) buckets.push({ kind: "crops", tag: "丰收提醒", whisper: false, weight: 4, pool: FOX_LINES.crops.ripe, crop: g.ripe[0], count: g.ripe.length });
    else if (g.dry.length) buckets.push({ kind: "crops", tag: "照看提醒", whisper: false, weight: 4, pool: FOX_LINES.crops.dry, crop: g.dry[0], count: g.dry.length });
    else if (g.soon.length) buckets.push({ kind: "crops", tag: "田间观察", whisper: false, weight: 2, pool: FOX_LINES.crops.soon, crop: g.soon[0], count: g.soon.length });
    else if (g.emptyCount === s.plots.length) buckets.push({ kind: "crops", tag: "田间邀约", whisper: false, weight: 2, pool: FOX_LINES.crops.empty, crop: "", count: 0 });
    else if (g.growing.length) buckets.push({ kind: "crops", tag: "田间观察", whisper: false, weight: 2, pool: FOX_LINES.crops.growing, crop: g.growing[0], count: g.growing.length });

    buckets.push({ kind: "whisper", tag: "窃窃私语", whisper: true, weight: isDim ? 4 : 3, pool: FOX_LINES.whisper, crop: "", count: 0 });
    buckets.push({ kind: "ambient", tag: "溪畔闲聊", whisper: false, weight: 2, pool: FOX_LINES.ambient[s.weather] || FOX_LINES.ambient.rain, crop: "", count: 0 });

    const chosen = pickWeightedBucket(buckets);
    const rendered = chosen.pool.map(raw => raw.replace("{crop}", chosen.crop).replace("{count}", String(chosen.count)));
    const candidates = rendered.length > 1 ? rendered.filter(t => t !== lastLine) : rendered;
    const line = candidates[Math.floor(Math.random() * candidates.length)];
    return { line, kind: chosen.kind, whisper: chosen.whisper, tag: chosen.tag };
  }
  function foxTalk(s, lastLine = "", now = Date.now()) {
    const active = activeHabits(s);
    const maxStreak = active.reduce((m, h) => Math.max(m, h.streak), 0);
    const mins = s.daily.focusMinutes;
    const prefix = s.affection >= 75 ? "栗栗安心地把下巴搁在你手心里："
      : s.affection >= 40 ? "栗栗晃着蓬松的尾巴靠在你身旁："
      : s.affection >= 10 ? "栗栗小跑过来蹭了蹭你的靴子："
      : "栗栗歪着脑袋看你：";

    if (s.foxEvent && FOX_LINES.event[s.foxEvent]) {
      const pool = FOX_LINES.event[s.foxEvent];
      const tag = s.foxEvent === "focusDone" ? "专注回响" : s.foxEvent === "ticketUsed" ? "细雨撑伞" : s.foxEvent === "sleepGood" ? "好梦晨露" : "连击纪念";
      const candidates = pool.length > 1 ? pool.filter(t => t !== lastLine) : pool;
      const raw = candidates[Math.floor(Math.random() * candidates.length)];
      return { prefix, line: raw.replace("{minutes}", String(mins || Math.round(s.focus.durationSec / 60))).replace("{streak}", String(maxStreak || 1)), tag, whisper: false };
    }
    if (s.daily.mood && FOX_LINES.mood[s.daily.mood] && Math.random() < 0.45) {
      const pool = FOX_LINES.mood[s.daily.mood];
      const candidates = pool.length > 1 ? pool.filter(t => t !== lastLine) : pool;
      return { prefix, line: candidates[Math.floor(Math.random() * candidates.length)], tag: "今日心情 · " + MOODS[s.daily.mood].name, whisper: false };
    }
    if (Math.random() < 0.65) {
      const amb = foxAmbientLine(s, now, lastLine);
      return { prefix: amb.whisper ? "栗栗凑近了些，压低声音：" : prefix, line: amb.line, tag: amb.tag, whisper: amb.whisper };
    }

    let pool = FOX_LINES.ambient[s.weather] || FOX_LINES.ambient.rain;
    let tag = "溪畔闲聊";
    if (mins >= 60) {
      pool = FOX_LINES.focus.high; tag = "今日专注";
    } else if (mins >= 25) {
      pool = FOX_LINES.focus.mid; tag = "今日专注";
    } else if (maxStreak >= 14) {
      pool = FOX_LINES.streak.long; tag = "长久相伴";
    } else if (maxStreak >= 7) {
      pool = FOX_LINES.streak.mid; tag = "习惯成林";
    } else if (maxStreak >= 3) {
      pool = FOX_LINES.streak.early; tag = "初露新芽";
    } else if (mins === 0) {
      pool = FOX_LINES.focus.zero; tag = "专注邀约";
    }

    const candidates = pool.length > 1 ? pool.filter(t => t !== lastLine) : pool;
    const raw = candidates[Math.floor(Math.random() * candidates.length)];
    const line = raw
      .replace("{minutes}", String(mins || Math.round(s.focus.durationSec / 60)))
      .replace("{streak}", String(maxStreak || 1));
    return { prefix, line, tag, whisper: false };
  }
  function habitSummary(s) {
    const list = activeHabits(s);
    const done = list.filter(h => (s.daily.counts[h.id] || 0) >= h.dailyCap).length;
    return { done, total: list.length };
  }

  const bond = s => s.affection >= 75 ? "形影不离" : s.affection >= 40 ? "溪畔伙伴" : s.affection >= 10 ? "渐渐熟悉" : "初次相识";
  const level = s => Math.floor(s.xp / 24) + 1;
  const count = (s, q) => Math.min(q.count, q.key === "varieties" ? IDS.filter(id => s.collected[id] > 0).length : s.stats[q.key]);
  function checkMail(s) {
    if (!s.mail) s.mail = { unlocked: ["welcome"], read: [] };
    let added = 0;
    for (const id of LETTER_IDS) {
      if (!s.mail.unlocked.includes(id) && LETTERS[id].check(s)) {
        s.mail.unlocked.push(id);
        added++;
      }
    }
    return added;
  }
  function unreadMailCount(s) {
    if (!s.mail) return 0;
    return s.mail.unlocked.filter(id => !s.mail.read.includes(id)).length;
  }
  function markMailRead(s) {
    if (!s.mail) return;
    for (const id of s.mail.unlocked) {
      if (!s.mail.read.includes(id)) s.mail.read.push(id);
    }
  }
  function award(s) {
    let reward = 0;
    while (s.chapters < QUESTS.length) {
      const q = QUESTS[s.chapters];
      if (count(s, q) < q.count) break;
      s.chapters++; s.coins += q.reward; reward += q.reward;
    }
    checkMail(s);
    return reward;
  }

  window.Farm = {
    KEY, CROPS, IDS, DECOR, DECOR_IDS, LETTERS, LETTER_IDS, PHASES, WEATHER, WEATHER_PARAMS, QUESTS, DIMS, DIM_IDS, TIERS, TIER_IDS, MOODS, MOOD_IDS,
    MAX_DEW, DAILY_XP_CAP, MAX_TICKETS, MAX_HABITS,
    localDate, dayDiff, start, snapshot, read, save, rollover, advance, calendar, setClockMode, setManualMinute, changeSeason, lightMix, changePhase,
    isWetWeather, setWeather, changeWeather, weatherParams, setWeatherParam, resetWeatherParams, weatherWind, toggleLights, sleep, plant, plantAll, water, waterAll, useDew, rareChance, harvest, remaining, trade, buyBatch, sellRare, buyDecor, sellAll, pet, feed, markFoxInteract,
    dimLevel, dimProgress, activeHabits, addHabit, archiveHabit, completeHabit, habitSummary,
    startFocus, focusRemaining, finishFocus, cancelFocus, setMood, foxTalk, foxAmbientLine,
    checkMail, unreadMailCount, markMailRead, bond, level, count, award
  };
})();
