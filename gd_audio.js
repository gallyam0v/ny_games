class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.bgmTimer = null;
    this.step = 0;

    // 10 уникальных музыкальных тем (по одной на каждый уровень)
    this.tracks = [
      // 1. Jingle Bells (8-bit)
      { tempo: 175, wave: 'triangle', notes: [329.6, 329.6, 329.6, 0, 329.6, 329.6, 329.6, 0, 329.6, 392.0, 261.6, 293.7, 329.6, 0, 0, 0] },
      // 2. В лесу родилась ёлочка
      { tempo: 195, wave: 'sine', notes: [261.6, 440.0, 440.0, 392.0, 440.0, 349.2, 261.6, 261.6, 261.6, 440.0, 440.0, 466.2, 392.0, 523.3, 0, 0] },
      // 3. We Wish You a Merry Christmas
      { tempo: 170, wave: 'triangle', notes: [261.6, 349.2, 349.2, 392.0, 349.2, 329.6, 293.7, 293.7, 293.7, 392.0, 392.0, 440.0, 392.0, 349.2, 329.6, 261.6] },
      // 4. Танец Феи Драже (Щелкунчик)
      { tempo: 155, wave: 'sine', notes: [392.0, 329.6, 392.0, 0, 369.9, 0, 311.1, 0, 329.6, 0, 293.7, 293.7, 293.7, 0, 261.6, 0] },
      // 5. Carol of the Bells (Драйвовый ритм)
      { tempo: 145, wave: 'sawtooth', notes: [392.0, 369.9, 392.0, 329.6, 392.0, 369.9, 392.0, 329.6, 392.0, 369.9, 392.0, 329.6, 293.7, 261.6, 246.9, 220.0] },
      // 6. Silent Night (Космический синт)
      { tempo: 210, wave: 'sine', notes: [392.0, 440.0, 392.0, 329.6, 0, 392.0, 440.0, 392.0, 329.6, 0, 587.3, 587.3, 493.9, 0, 523.3, 0] },
      // 7. Deck the Halls
      { tempo: 160, wave: 'triangle', notes: [392.0, 349.2, 329.6, 293.7, 261.6, 293.7, 329.6, 261.6, 293.7, 329.6, 349.2, 293.7, 329.6, 293.7, 261.6, 0] },
      // 8. Let It Snow (Джазовый грув)
      { tempo: 175, wave: 'triangle', notes: [261.6, 261.6, 523.3, 523.3, 466.2, 440.0, 392.0, 349.2, 261.6, 0, 261.6, 261.6, 440.0, 392.0, 349.2, 329.6] },
      // 9. Марш из Щелкунчика
      { tempo: 150, wave: 'square', notes: [392.0, 392.0, 392.0, 0, 329.6, 392.0, 523.3, 0, 493.9, 392.0, 493.9, 587.3, 523.3, 0, 0, 0] },
      // 10. Финальный Новогодний Хардкор (Бит 135ms)
      { tempo: 135, wave: 'sawtooth', notes: [220.0, 440.0, 329.6, 440.0, 261.6, 523.3, 392.0, 523.3, 293.7, 587.3, 440.0, 587.3, 329.6, 659.3, 493.9, 659.3] }
    ];
  }

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) this.stopMusic();
    return !this.muted;
  }

  playJump() {
    if (this.muted) return;
    this.init();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(280, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(620, this.ctx.currentTime + 0.11);
    gain.gain.setValueAtTime(0.14, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.11);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.11);
  }

  playPad() {
    if (this.muted) return;
    this.init();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(400, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1050, this.ctx.currentTime + 0.22);
    gain.gain.setValueAtTime(0.18, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.22);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.22);
  }

  playPortal() {
    if (this.muted) return;
    this.init();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(750, this.ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(300, this.ctx.currentTime + 0.15);
    osc.frequency.linearRampToValueAtTime(900, this.ctx.currentTime + 0.3);
    gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.3);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.3);
  }

  playCrash() {
    if (this.muted) return;
    this.init();
    const bufferSize = this.ctx.sampleRate * 0.25;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900, this.ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(70, this.ctx.currentTime + 0.25);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.25, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.25);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start();
  }

  playWin() {
    if (this.muted) return;
    this.init();
    const notes = [523.25, 659.25, 783.99, 1046.50, 1318.5];
    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime + idx * 0.09);
      gain.gain.setValueAtTime(0.16, this.ctx.currentTime + idx * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + idx * 0.09 + 0.3);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(this.ctx.currentTime + idx * 0.09);
      osc.stop(this.ctx.currentTime + idx * 0.09 + 0.3);
    });
  }

  startMusic(trackIndex = 0) {
    this.stopMusic();
    if (this.muted) return;
    this.init();
    const track = this.tracks[trackIndex % this.tracks.length];
    this.step = 0;

    this.bgmTimer = setInterval(() => {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const freq = track.notes[this.step % track.notes.length];

      // Мелодия
      if (freq > 0) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = track.wave;
        osc.frequency.setValueAtTime(freq, now);

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1200, now);

        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.004, now + (track.tempo / 1000) * 0.9);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + (track.tempo / 1000) * 0.9);
      }

      // Лёгкий бубенчик / перкуссия на слабую долю
      if (this.step % 2 === 1) {
        const bell = this.ctx.createOscillator();
        const bGain = this.ctx.createGain();
        bell.type = 'sine';
        bell.frequency.setValueAtTime(2400, now);
        bGain.gain.setValueAtTime(0.025, now);
        bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
        bell.connect(bGain);
        bGain.connect(this.ctx.destination);
        bell.start(now);
        bell.stop(now + 0.06);
      }

      this.step++;
    }, track.tempo);
  }

  stopMusic() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }
}

const sound = new SoundEngine();
