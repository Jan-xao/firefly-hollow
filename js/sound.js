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

