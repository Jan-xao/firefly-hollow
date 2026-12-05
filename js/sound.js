(() => {
  "use strict";
  const MELODY_PHRASES = [
    [523.25, 0, 659.25, 783.99, 659.25, 587.33, 523.25, 0],
    [659.25, 783.99, 880.0, 0, 783.99, 659.25, 587.33, 0],
    [587.33, 659.25, 783.99, 0, 659.25, 523.25, 440.0, 0],
    [392.0, 523.25, 587.33, 659.25, 523.25, 0, 0, 0]
  ];
  const BASS_ROOTS = [261.63, 220.0, 174.61, 196.0];

  class WoodlandAudio {
    constructor() {
      this.enabled = true;
      this.weather = "rain";
      this.params = null;
      this.night = false;
      this.lightsOn = true;
      this.stepIdx = 0;
      this.phraseIdx = 0;
      this.nextNoteAt = 0;
      this.nextNatureAt = 0;
      this.timer = null;
    }
    ready() {
      return Boolean(this.ctx && this.ctx.state === "running");
    }
    async unlock() {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return false;
      try {
        if (!this.ctx) {
          this.ctx = new Context();
          const c = this.ctx;
          // 总线限幅器避免多路环境声与音乐叠加削波
          this.comp = c.createDynamicsCompressor();
          this.comp.threshold.value = -14;
          this.comp.ratio.value = 4;
          this.comp.connect(c.destination);

          this.output = c.createGain();
          this.output.gain.value = 0;
          this.output.connect(this.comp);

          this.sfxGain = c.createGain();
          this.sfxGain.gain.value = 0.85;
          this.sfxGain.connect(this.output);

          this.bgmGain = c.createGain();
          this.bgmGain.gain.value = 0.28;
          this.bgmGain.connect(this.output);

          this.weatherGain = c.createGain();
          this.weatherGain.connect(this.output);
          this.filter = c.createBiquadFilter();
          this.filter.type = "lowpass";
          this.filter.Q.value = 0.35;
          this.filter.connect(this.weatherGain);

          const buffer = c.createBuffer(1, c.sampleRate * 4, c.sampleRate);
          const samples = buffer.getChannelData(0);
          let prev = 0;
          for (let i = 0; i < samples.length; i++) {
            prev = (prev + 0.055 * (Math.random() * 2 - 1)) / 1.055;
            samples[i] = prev * 2.8 + (Math.random() * 2 - 1) * 0.18;
          }
          const noise = c.createBufferSource();
          noise.buffer = buffer;
          noise.loop = true;
          noise.connect(this.filter);

          // 清晰可辨的林间潺潺流水声
          this.streamGain = c.createGain();
          this.streamGain.gain.value = 0.14;
          this.streamGain.connect(this.output);
          this.streamFilter = c.createBiquadFilter();
          this.streamFilter.type = "bandpass";
          this.streamFilter.frequency.value = 680;
          this.streamFilter.Q.value = 0.65;
          noise.connect(this.streamFilter);
          this.streamFilter.connect(this.streamGain);

          // 随风速变化的风声哨音通道
          this.windGain = c.createGain();
          this.windGain.gain.value = 0.02;
          this.windGain.connect(this.output);
          this.windFilter = c.createBiquadFilter();
          this.windFilter.type = "bandpass";
          this.windFilter.frequency.value = 340;
          this.windFilter.Q.value = 2.2;
          noise.connect(this.windFilter);
          this.windFilter.connect(this.windGain);

          noise.start();

          // 播种土壤沙沙声缓冲
          const soil = c.createBuffer(1, Math.floor(c.sampleRate * 0.09), c.sampleRate);
          const sd = soil.getChannelData(0);
          for (let i = 0; i < sd.length; i++) sd[i] = (Math.random() * 2 - 1) * (1 - i / sd.length);
          this.soilBuffer = soil;

          // 轻柔草地脚步声缓冲
          const step = c.createBuffer(1, Math.floor(c.sampleRate * 0.045), c.sampleRate);
          const st = step.getChannelData(0);
          for (let i = 0; i < st.length; i++) st[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / st.length, 1.8);
          this.stepBuffer = step;

          // 雷声低通滚鸣缓冲
          const tb = c.createBuffer(1, Math.floor(c.sampleRate * 1.45), c.sampleRate);
          const td = tb.getChannelData(0);
          let tPrev = 0;
          for (let i = 0; i < td.length; i++) {
            tPrev = (tPrev + 0.12 * (Math.random() * 2 - 1)) / 1.12;
            const env = Math.pow(1 - i / td.length, 1.45);
            td[i] = (tPrev * 3.2 + (Math.random() * 2 - 1) * 0.25) * env;
          }
          this.thunderBuffer = tb;

          this.nextNoteAt = c.currentTime + 0.2;
          this.nextNatureAt = c.currentTime + 0.8;
          this.timer = setInterval(() => this.scheduler(), 220);
        }
        await this.ctx.resume();
        this.applyState();
        return this.ctx.state === "running";
      } catch {
        return false;
      }
    }
    set(on, weather, params = null, opts = null) {
      this.enabled = Boolean(on);
      this.weather = weather || "rain";
      this.params = params;
      if (opts) {
        this.night = Boolean(opts.night);
        this.lightsOn = opts.lightsOn !== false;
      }
      this.applyState();
    }
    applyState() {
      if (!this.ctx) return;
      const c = this.ctx, t = c.currentTime;
      const active = this.enabled && !document.hidden;
      this.output.gain.setTargetAtTime(active ? 0.62 : 0, t, 0.12);
      const profiles = {
        typhoon: [0.64, 2600], heavy_rain: [0.60, 4800], thunder: [0.62, 4400], hail: [0.54, 5200],
        blizzard: [0.46, 1850], rain: [0.44, 4100], snow: [0.16, 720], mist: [0.18, 820],
        overcast: [0.16, 900], cloudy: [0.14, 1020], clear: [0.12, 1180], rainbow: [0.13, 1220]
      };
      let [gain, freq] = profiles[this.weather] || [0.14, 1000];
      let wMag = 0.25;
      const params = this.params;
      if (params && typeof params === "object") {
        const amtRaw = params.intensity ?? params.density ?? params.gloom ?? params.sunshower ?? params.cloudCover;
        if (amtRaw !== undefined) {
          const amtScale = 0.48 + (amtRaw / 100) * 0.82;
          gain = Math.min(0.8, Math.max(0.08, gain * amtScale));
          freq = Math.min(6200, Math.max(460, freq * (0.75 + (amtRaw / 100) * 0.45)));
        }
        const windRaw = params.wind ?? params.breeze;
        if (windRaw !== undefined) {
          wMag = Math.abs(windRaw) / 100;
          gain = Math.min(0.84, gain + wMag * 0.14);
          freq = Math.min(6500, freq + wMag * 750);
        }
      }
      this.weatherGain.gain.setTargetAtTime(gain, t, 0.35);
      this.filter.frequency.setTargetAtTime(freq, t, 0.35);
      const windLevel = Math.max(0.015, wMag * (["typhoon", "blizzard"].includes(this.weather) ? 0.24 : 0.11));
      this.windGain.gain.setTargetAtTime(windLevel, t, 0.4);
      this.windFilter.frequency.setTargetAtTime(240 + wMag * 380, t, 0.4);
      this.streamGain.gain.setTargetAtTime(["rain", "heavy_rain", "thunder", "typhoon"].includes(this.weather) ? 0.17 : 0.13, t, 0.4);
      this.bgmGain.gain.setTargetAtTime(this.lightsOn === false ? 0.2 : 0.27, t, 0.4);
      if (active && this.nextNoteAt < t) this.nextNoteAt = t + 0.1;
      if (active && this.nextNatureAt < t) this.nextNatureAt = t + 0.4;
    }
    scheduler() {
      if (!this.ready() || !this.enabled || document.hidden) return;
      const c = this.ctx, now = c.currentTime;
      // 温和的五声调林间木琴/八音盒循环背景乐
      while (this.nextNoteAt < now + 0.45) {
        this.scheduleBgmBeat(this.nextNoteAt);
        this.nextNoteAt += 0.62;
      }
      // 随机自然点缀（鸟鸣、虫吟、水滴、风铃）
      if (now >= this.nextNatureAt) {
        this.playNatureAccent(now + 0.05);
        const fast = ["rain", "heavy_rain", "thunder", "hail"].includes(this.weather);
        this.nextNatureAt = now + (fast ? 0.8 + Math.random() * 1.4 : 2.2 + Math.random() * 3.4);
      }
      // 溪水滤频微微摆动，更显流水生机
      this.streamFilter.frequency.setTargetAtTime(610 + Math.sin(now * 0.7) * 140, now, 0.25);
    }
    scheduleBgmBeat(at) {
      const phrase = MELODY_PHRASES[this.phraseIdx];
      const hz = phrase[this.stepIdx];
      const warmMul = this.lightsOn === false ? 0.85 : 1;
      if (this.stepIdx === 0) {
        const root = BASS_ROOTS[this.phraseIdx];
        this.toneOn(this.bgmGain, root, at, 1.9, 0.075, "sine");
        this.toneOn(this.bgmGain, root * 1.5, at + 0.03, 1.5, 0.035, "sine");
      }
      if (hz > 0) {
        const pitch = this.night && !this.lightsOn ? hz * 0.5 : hz;
        this.toneOn(this.bgmGain, pitch, at, 0.92, 0.085 * warmMul, "triangle");
        this.toneOn(this.bgmGain, pitch * 2, at, 0.38, 0.018 * warmMul, "sine");
      }
      this.stepIdx++;
      if (this.stepIdx >= phrase.length) {
        this.stepIdx = 0;
        this.phraseIdx = (this.phraseIdx + 1) % MELODY_PHRASES.length;
      }
    }
    playNatureAccent(at) {
      const w = this.weather;
      if (w === "rain" || w === "heavy_rain" || w === "thunder") {
        const hz = 920 + Math.random() * 980;
        this.toneOn(this.weatherGain, hz, at, 0.075, 0.028, "sine", hz * 1.32);
        return;
      }
      if (w === "hail") {
        const hz = 1600 + Math.random() * 1100;
        this.toneOn(this.weatherGain, hz, at, 0.04, 0.032, "triangle", hz * 0.72);
        return;
      }
      if (this.night || this.lightsOn === false) {
        // 夜晚细碎温柔的草丛虫鸣
        for (let i = 0; i < 3; i++) {
          this.toneOn(this.sfxGain, 3700 + (i % 2) * 180, at + i * 0.06, 0.032, 0.012, "sine");
        }
        return;
      }
      if (w === "clear" || w === "cloudy" || w === "rainbow") {
        // 清晨/白昼林间鸟鸣
        const base = 1850 + Math.random() * 650;
        this.toneOn(this.sfxGain, base, at, 0.09, 0.03, "sine", base * 1.28);
        this.toneOn(this.sfxGain, base * 1.18, at + 0.13, 0.11, 0.028, "sine", base * 0.92);
      }
    }
    thunder() {
      if (!this.ready() || !this.thunderBuffer || !this.enabled || document.hidden) return;
      const c = this.ctx, at = c.currentTime;
      const src = c.createBufferSource(), lp = c.createBiquadFilter(), g = c.createGain();
      src.buffer = this.thunderBuffer;
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(340, at);
      lp.frequency.exponentialRampToValueAtTime(95, at + 1.35);
      g.gain.setValueAtTime(0.01, at);
      g.gain.linearRampToValueAtTime(0.45, at + 0.08);
      g.gain.exponentialRampToValueAtTime(0.001, at + 1.4);
      src.connect(lp); lp.connect(g); g.connect(this.sfxGain);
      src.start(at);
      src.onended = () => { src.disconnect(); lp.disconnect(); g.disconnect(); };
    }
    toneOn(bus, hz, at, dur, peak, type = "sine", slideTo = 0) {
      const c = this.ctx, osc = c.createOscillator(), env = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(40, hz), at);
      if (slideTo > 0) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), at + dur);
      env.gain.setValueAtTime(0.0001, at);
      env.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), at + 0.012);
      env.gain.exponentialRampToValueAtTime(0.0001, at + dur);
      osc.connect(env); env.connect(bus);
      osc.start(at); osc.stop(at + dur + 0.025);
      osc.onended = () => { osc.disconnect(); env.disconnect(); };
    }
    tone(hz, delay, dur, peak, type = "sine", slideTo = 0) {
      if (!this.ctx) return;
      this.toneOn(this.sfxGain, hz, this.ctx.currentTime + delay, dur, peak, type, slideTo);
    }
    chime(kind, meta = null) {
      if (!this.ready() || !this.enabled || document.hidden) return;
      const c = this.ctx, at = c.currentTime;
      if (kind === "walk") {
        if (!this.stepBuffer) return;
        const src = c.createBufferSource(), lp = c.createBiquadFilter(), g = c.createGain();
        src.buffer = this.stepBuffer; lp.type = "lowpass"; lp.frequency.value = 650; g.gain.value = 0.036;
        src.connect(lp); lp.connect(g); g.connect(this.sfxGain); src.start(at);
        src.onended = () => { src.disconnect(); lp.disconnect(); g.disconnect(); };
        return;
      }
      if (kind === "click") {
        this.tone(680, 0, 0.045, 0.036, "triangle", 520);
        return;
      }
      if (kind === "open") {
        this.tone(440, 0, 0.09, 0.045, "triangle", 587);
        this.tone(659, 0.04, 0.14, 0.045, "sine");
        return;
      }
      if (kind === "close") {
        this.tone(523, 0, 0.1, 0.04, "sine", 392);
        return;
      }
      if (kind === "lights") {
        this.tone(587, 0, 0.08, 0.05, "triangle", 440);
        this.tone(784, 0.05, 0.24, 0.055, "sine");
        return;
      }
      if (kind === "error") {
        this.tone(240, 0, 0.08, 0.06, "triangle", 190);
        this.tone(190, 0.075, 0.1, 0.055, "triangle", 160);
        return;
      }
      if (kind === "fox-happy") {
        this.tone(660, 0, 0.08, 0.06, "sine", 880);
        this.tone(880, 0.07, 0.13, 0.06, "sine", 1046);
        return;
      }
      if (kind === "fox-curious") {
        this.tone(580, 0, 0.14, 0.055, "sine", 860);
        return;
      }
      if (kind === "fox-sleep") {
        this.tone(460, 0, 0.18, 0.045, "sine", 340);
        return;
      }
      if (kind === "plant") {
        if (this.soilBuffer) {
          const src = c.createBufferSource(), lp = c.createBiquadFilter(), g = c.createGain();
          src.buffer = this.soilBuffer; lp.type = "lowpass"; lp.frequency.value = 920; g.gain.value = 0.11;
          src.connect(lp); lp.connect(g); g.connect(this.sfxGain); src.start(at);
          src.onended = () => { src.disconnect(); lp.disconnect(); g.disconnect(); };
        }
        this.tone(587, 0.02, 0.15, 0.075, "triangle", 440);
        return;
      }
      if (kind === "water") {
        this.tone(420, 0, 0.12, 0.095, "sine", 780);
        this.tone(580, 0.075, 0.15, 0.09, "sine", 980);
        return;
      }
      if (kind === "dew") {
        [659, 988, 1318, 1568].forEach((hz, i) => this.tone(hz, i * 0.065, 0.42, 0.08));
        return;
      }
      if (kind === "harvest") {
        this.tone(480, 0, 0.11, 0.08, "sine", 820);
        const notes = meta?.rare ? [659, 880, 1046, 1318, 1568] : [659, 880, 988, 1318];
        notes.forEach((hz, i) => this.tone(hz, 0.04 + i * 0.055, 0.36, 0.09));
        return;
      }
      if (kind === "quest") {
        [523, 659, 784, 1046].forEach((hz, i) => this.tone(hz, i * 0.08, 0.44, 0.09, "triangle"));
        return;
      }
      if (kind === "coin") {
        this.tone(988, 0, 0.12, 0.08, "triangle");
        this.tone(1319, 0.065, 0.24, 0.09, "triangle");
        return;
      }
      const notes = kind === "heart" ? [659, 784, 988] : [659];
      notes.forEach((hz, i) => this.tone(hz, i * 0.08, 0.32, 0.095));
    }
  }
  window.WoodlandAudio = WoodlandAudio;
})();
