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
