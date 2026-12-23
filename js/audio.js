// ============================================================
// Motor de Audio Retro 64-bits (Web Audio API sin dependencias)
// ============================================================

const SoundFX = (() => {
  let ctx = null;
  let muted = false;
  let bgmTimer = null;
  let bgmStep = 0;
  let currentBaseFreq = 261.63;
  let currentTheme = "city";
  let isPlayingBgm = false;

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration, type = "triangle", volume = 0.09, delay = 0, slideTo = null) {
    if (muted) return;
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playNoise(duration, volume = 0.06, filterFreq = 900, delay = 0) {
    if (muted) return;
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const bufferSize = Math.floor(c.sampleRate * duration);
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const src = c.createBufferSource();
    src.buffer = buffer;
    const filter = c.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(filterFreq, now);
    const gain = c.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  // Escalas retro N64 por bioma
  const BGM_PATTERNS = {
    city:       [0, 4, 7, 12, 7, 4, 9, 7, 5, 9, 12, 16, 12, 9, 7, 4],
    forest:     [0, 3, 7, 10, 7, 3, 5, 8, 12, 8, 5, 3, 0, 7, 10, 7],
    beach:      [0, 4, 7, 11, 12, 11, 7, 4, 2, 5, 9, 14, 12, 9, 7, 5],
    metropolis: [0, 4, 7, 12, 11, 7, 4, 2, 0, 7, 12, 16, 14, 11, 7, 4],
    cave:       [0, 3, 6, 10, 7, 3, 0, -2, 0, 3, 7, 6, 3, 0, -5, -2],
    cemetery:   [0, 3, 7, 6, 3, 0, -1, 3, 7, 10, 6, 3, 0, -4, -1, 3],
    mountain:   [0, 5, 7, 12, 10, 7, 5, 3, 0, 7, 12, 15, 12, 10, 7, 5]
  };

  function tickBgm() {
    if (muted || !isPlayingBgm) return;
    const pat = BGM_PATTERNS[currentTheme] || BGM_PATTERNS.city;
    const semi = pat[bgmStep % pat.length];
    const freq = currentBaseFreq * Math.pow(2, semi / 12);
    playTone(freq, 0.22, "triangle", 0.032);
    if (bgmStep % 4 === 0) {
      playTone(freq * 0.5, 0.34, "sine", 0.04);
    }
    if (bgmStep % 8 === 6) {
      playTone(freq * 1.5, 0.16, "square", 0.012);
    }
    bgmStep++;
  }

  return {
    init() {
      ensureCtx();
    },
    isMuted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    setBiome(habitat) {
      if (!habitat) return;
      currentBaseFreq = habitat.musicBase || 261.63;
      currentTheme = habitat.theme || "city";
    },
    startBgm() {
      if (isPlayingBgm) return;
      isPlayingBgm = true;
      ensureCtx();
      bgmTimer = setInterval(tickBgm, 240);
    },
    stopBgm() {
      isPlayingBgm = false;
      if (bgmTimer) {
        clearInterval(bgmTimer);
        bgmTimer = null;
      }
    },
    click() {
      playTone(580, 0.06, "square", 0.04, 0, 740);
    },
    step() {
      playNoise(0.04, 0.025, 420);
    },
    jump() {
      playTone(230, 0.16, "triangle", 0.075, 0, 520);
    },
    land() {
      playTone(130, 0.08, "sine", 0.06, 0, 70);
    },
    bump() {
      playTone(160, 0.18, "sawtooth", 0.07, 0, 75);
      playNoise(0.1, 0.05, 300);
    },
    search(spotType) {
      if (spotType === "charco") {
        playNoise(0.24, 0.08, 1200);
        playTone(400, 0.1, "sine", 0.05, 0.02, 780);
      } else if (spotType === "roca" || spotType === "lapida") {
        playNoise(0.15, 0.07, 500);
        playTone(190, 0.1, "square", 0.04, 0, 120);
      } else {
        playNoise(0.22, 0.08, 1600);
        playNoise(0.18, 0.06, 2200, 0.09);
      }
    },
    encounter() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => playTone(n, 0.12, "square", 0.05, i * 0.07));
      playTone(1318.5, 0.28, "triangle", 0.07, 0.3);
    },
    correct() {
      playTone(587.33, 0.1, "triangle", 0.08, 0);
      playTone(880, 0.22, "triangle", 0.09, 0.09);
      playTone(1174.66, 0.24, "sine", 0.07, 0.16);
    },
    wrong() {
      playTone(240, 0.14, "sawtooth", 0.065, 0, 180);
      playTone(185, 0.22, "sawtooth", 0.065, 0.11, 130);
    },
    capture() {
      const melody = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5, 1318.5];
      const times = [0, 0.08, 0.16, 0.24, 0.38, 0.46, 0.56];
      melody.forEach((n, i) => {
        playTone(n, i === melody.length - 1 ? 0.42 : 0.12, "triangle", 0.085, times[i]);
      });
    },
    zoneChange() {
      playTone(392.0, 0.14, "triangle", 0.06, 0);
      playTone(523.25, 0.18, "triangle", 0.06, 0.1);
      playTone(659.25, 0.28, "triangle", 0.06, 0.2);
    },
    victory() {
      const fanfare = [523.25, 523.25, 523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5];
      const delays =  [0, 0.12, 0.24, 0.38, 0.52, 0.68, 0.90, 1.04, 1.20];
      fanfare.forEach((n, i) => playTone(n, i >= 8 ? 0.7 : 0.14, "triangle", 0.09, delays[i]));
    }
  };
})();
