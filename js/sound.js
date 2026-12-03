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
