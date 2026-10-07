(() => {
  "use strict";

  const KEY = "firefly-hollow.farm.v1";
  const CROPS = {
    carrot: { name: "蜜心萝卜", short: "萝卜", seconds: 40, buy: 3, sell: 8, xp: 4, icon: "carrot", rareName: "星辉萝卜", rareSell: 20, rareTip: "沐浴晨露与微光长成的金辉萝卜" },
    bell:   { name: "月铃花", short: "铃花", seconds: 75, buy: 5, sell: 14, xp: 7, icon: "bell", rareName: "满月铃花", rareSell: 35, rareTip: "花瓣似满月澄澈微光的珍稀铃花" },
    berry:  { name: "灯笼莓", short: "莓果", seconds: 110, buy: 8, sell: 23, xp: 10, icon: "berry", rareName: "双生灯笼莓", rareSell: 58, rareTip: "一枝结出两颗剔透暖光莓果的罕见丰收" }
  };
  const IDS = Object.keys(CROPS);
  const PHASES = [
    { id: "dawn", name: "晨曦", icon: "sunrise", minute: 380 },
    { id: "day", name: "白昼", icon: "sun", minute: 660 },
    { id: "dusk", name: "黄昏", icon: "sunset", minute: 1120 },
    { id: "night", name: "星夜", icon: "moon", minute: 1320 }
  ];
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
