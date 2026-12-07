/**
 * Soft devotional + cute ambient music engine (Raag Bhupali / Swaminarayan Dhun mood).
 * Uses Web Audio API so audio starts reliably on guest tap with zero external dependencies.
 */
class DevotionalMusicEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.delayNode = null;
    this.droneNodes = [];
    this.isPlaying = false;
    this.stepIndex = 0;
    this.timerId = null;

    // Raag Bhupali (Sa Re Ga Pa Dha Sa) peaceful devotional motif (in Hz)
    this.phrases = [
      // Phrase 1: gentle ascending prayer
      [523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, null,
       659.25, 783.99, 880.0, 1046.5, 880.0, 783.99, 659.25, null],
      // Phrase 2: tender resolving cadence
      [880.0, 783.99, 659.25, 587.33, 659.25, 523.25, 440.0, 392.0,
       440.0, 523.25, 587.33, 659.25, 587.33, 523.25, 523.25, null]
    ];
    this.phraseIndex = 0;
  }

  initContext() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioCtx();

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
    this.masterGain.connect(this.ctx.destination);

    // Warm lowpass bus for soft, non-fatiguing tone
    this.warmFilter = this.ctx.createBiquadFilter();
    this.warmFilter.type = 'lowpass';
    this.warmFilter.frequency.setValueAtTime(1650, this.ctx.currentTime);
    this.warmFilter.Q.setValueAtTime(0.7, this.ctx.currentTime);
    this.warmFilter.connect(this.masterGain);

    // Subtle temple-hall echo
    this.delayNode = this.ctx.createDelay(1.0);
    this.delayNode.delayTime.setValueAtTime(0.38, this.ctx.currentTime);
    const feedback = this.ctx.createGain();
    feedback.gain.setValueAtTime(0.26, this.ctx.currentTime);
    const wetGain = this.ctx.createGain();
    wetGain.gain.setValueAtTime(0.32, this.ctx.currentTime);

    this.delayNode.connect(feedback);
    feedback.connect(this.delayNode);
    this.delayNode.connect(wetGain);
    wetGain.connect(this.warmFilter);
  }

  playTempleBell() {
    this.initContext();
    const now = this.ctx.currentTime;
    const partials = [
      { freq: 523.25, gain: 0.12, decay: 2.6 },
      { freq: 1046.5, gain: 0.06, decay: 2.0 },
      { freq: 1445.0, gain: 0.035, decay: 1.4 },
      { freq: 2110.0, gain: 0.015, decay: 0.9 }
    ];
    partials.forEach(({ freq, gain, decay }) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(gain, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + decay);
      osc.connect(g);
      g.connect(this.warmFilter);
      g.connect(this.delayNode);
      osc.start(now);
      osc.stop(now + decay + 0.05);
    });
  }

  startDrone() {
    if (this.droneNodes.length > 0) return;
    const now = this.ctx.currentTime;
    const droneFreqs = [
      { freq: 130.81, vol: 0.045 }, // C3 (Sa)
      { freq: 196.00, vol: 0.028 }, // G3 (Pa)
      { freq: 261.63, vol: 0.025 }  // C4 (Sa)
    ];

    droneFreqs.forEach(({ freq, vol }) => {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(420, now);

      g.gain.setValueAtTime(vol, now);
      osc.connect(filter);
      filter.connect(g);
      g.connect(this.warmFilter);
      osc.start(now);
      this.droneNodes.push({ osc, g });
    });
  }

  playNote(freq) {
    if (!freq || !this.ctx || !this.isPlaying) return;
    const now = this.ctx.currentTime;

    // Main cute kalimba/flute voice
    const osc1 = this.ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);

    // Subtle warm harmonic
    const osc2 = this.ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 0.5, now);

    const g1 = this.ctx.createGain();
    g1.gain.setValueAtTime(0.0001, now);
    g1.gain.linearRampToValueAtTime(0.085, now + 0.045);
    g1.gain.exponentialRampToValueAtTime(0.0001, now + 1.55);

    const g2 = this.ctx.createGain();
    g2.gain.setValueAtTime(0.0001, now);
    g2.gain.linearRampToValueAtTime(0.022, now + 0.06);
    g2.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);

    osc1.connect(g1);
    osc2.connect(g2);
    g1.connect(this.warmFilter);
    g1.connect(this.delayNode);
    g2.connect(this.warmFilter);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 1.65);
    osc2.stop(now + 1.3);
  }

  tick() {
    if (!this.isPlaying) return;
    const phrase = this.phrases[this.phraseIndex];
    const freq = phrase[this.stepIndex];
    if (freq) {
      this.playNote(freq);
    }

    this.stepIndex += 1;
    if (this.stepIndex >= phrase.length) {
      this.stepIndex = 0;
      this.phraseIndex = (this.phraseIndex + 1) % this.phrases.length;
    }
  }

  async start(withBell = false) {
    this.initContext();
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
    this.startDrone();
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now);
    this.masterGain.gain.exponentialRampToValueAtTime(0.85, now + 0.6);

    if (withBell) {
      this.playTempleBell();
    }

    if (!this.isPlaying) {
      this.isPlaying = true;
      this.tick();
      this.timerId = window.setInterval(() => this.tick(), 620);
    }
  }

  pause() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now);
    this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    this.isPlaying = false;
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  toggle() {
    if (this.isPlaying) {
      this.pause();
      return false;
    }
    this.start(false);
    return true;
  }
}

window.devotionalMusic = new DevotionalMusicEngine();
