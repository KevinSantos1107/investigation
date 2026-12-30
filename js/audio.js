/* ==========================================================================
   OPERAÇÃO PONTO FARMA — CASO 2210
   Motor de áudio procedural (Web Audio API — zero dependências externas).
   Suporta efeitos discretos, rádio da central e música instrumental suave
   para o final emocional. Mute persistente.
   ========================================================================== */

window.OP2210 = window.OP2210 || {};

window.OP2210.Audio = (function () {
  let ctx = null;
  let muted = false;
  let mode = 'idle'; // 'idle' | 'police' | 'romantic'
  let ambientTimer = null;
  let masterGain = null;
  let unlocked = false;
  let chordIndex = 0;
  let lastClickTime = 0;
  let voiceEl = null;
  let voiceStateCb = null;

  function ensureVoiceEl(src) {
    if (!voiceEl) {
      voiceEl = new window.Audio(src);
      voiceEl.preload = 'auto';
      voiceEl.addEventListener('play', function () {
        if (voiceStateCb) voiceStateCb(true);
      });
      voiceEl.addEventListener('pause', function () {
        if (voiceStateCb) voiceStateCb(false);
      });
      voiceEl.addEventListener('ended', function () {
        if (voiceStateCb) voiceStateCb(false);
      });
    } else if (src && voiceEl.getAttribute('src') !== src) {
      voiceEl.src = src;
    }
    return voiceEl;
  }

  function preloadVoice(src) {
    if (!src || typeof window.Audio !== 'function') return;
    ensureVoiceEl(src);
  }

  function playVoice(src, forceUnmute, onState) {
    if (typeof window.Audio !== 'function') return false;
    voiceStateCb = onState || null;
    const el = ensureVoiceEl(src);
    if (muted && !forceUnmute) {
      if (voiceStateCb) voiceStateCb(false);
      return false;
    }
    try {
      el.currentTime = 0;
      el.volume = 0.92;
      const p = el.play();
      if (p && typeof p.catch === 'function') {
        p.catch(function () {
          if (voiceStateCb) voiceStateCb(false);
        });
      }
      return true;
    } catch (e) {
      if (voiceStateCb) voiceStateCb(false);
      return false;
    }
  }

  function stopVoice() {
    if (voiceEl) {
      try {
        voiceEl.pause();
        voiceEl.currentTime = 0;
      } catch (e) {}
    }
  }

  function vibrate(pattern) {
    try {
      if (navigator && typeof navigator.vibrate === 'function') {
        navigator.vibrate(pattern);
      }
    } catch (e) {}
  }

  function ensureContext() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      masterGain = ctx.createGain();
      masterGain.gain.value = muted ? 0 : 0.42;
      masterGain.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
    unlocked = true;
    return ctx;
  }

  function setMuted(nextMuted) {
    muted = Boolean(nextMuted);
    if (masterGain && ctx) {
      const now = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setTargetAtTime(muted ? 0 : 0.42, now, 0.08);
    }
    if (muted) {
      stopAmbient();
      stopVoice();
    } else if (mode !== 'idle' && unlocked) {
      startAmbientLoop();
    }
  }

  function isMuted() {
    return muted;
  }

  function stopAmbient() {
    if (ambientTimer) {
      clearInterval(ambientTimer);
      ambientTimer = null;
    }
  }

  function playTone(freq, duration, type, volume, delay, endFreq) {
    if (muted) return;
    const c = ensureContext();
    if (!c || !masterGain) return;
    const now = c.currentTime + (delay || 0);
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(volume || 0.14, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  function playNoiseBurst(duration, freq, volume, q) {
    if (muted) return;
    const c = ensureContext();
    if (!c || !masterGain) return;
    const bufSize = Math.floor(c.sampleRate * duration);
    const buf = c.createBuffer(1, bufSize, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.5;
    }
    const src = c.createBufferSource();
    src.buffer = buf;

    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq || 1400;
    filter.Q.value = q || 2.5;

    const g = c.createGain();
    const now = c.currentTime;
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(volume || 0.05, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(g);
    g.connect(masterGain);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  function playKey() {
    playButton('key');
  }

  /* Sons mecânicos/táteis estilo terminal de investigação */
  function playButton(kind) {
    if (muted) return;
    const nowMs = Date.now();
    // Evita duplo clique caso o handler global e o local disparem juntos
    if (nowMs - lastClickTime < 55) return;
    lastClickTime = nowMs;

    const k = kind || 'key';
    if (k === 'primary') {
      // Fecho metálico pesado + bip curto de confirmação do terminal
      playNoiseBurst(0.032, 1650, 0.085, 2.2);
      playTone(175, 0.055, 'triangle', 0.11, 0, 95);
      playTone(620, 0.048, 'square', 0.022, 0.022, 820);
      playTone(940, 0.055, 'sine', 0.042, 0.048);
    } else if (k === 'nav') {
      // Clique duplo seco estilo troca de pasta / seletor tático
      playNoiseBurst(0.024, 2400, 0.06, 3.0);
      playTone(320, 0.035, 'triangle', 0.07, 0, 210);
      playTone(540, 0.035, 'sine', 0.036, 0.036, 610);
    } else if (k === 'toggle') {
      // Chave metálica de painel policial
      playNoiseBurst(0.022, 3100, 0.07, 3.6);
      playTone(480, 0.028, 'triangle', 0.075, 0, 310);
      playTone(860, 0.024, 'square', 0.018, 0.015);
    } else if (k === 'danger') {
      // Alerta grave curto de ação crítica
      playNoiseBurst(0.04, 980, 0.075, 1.8);
      playTone(190, 0.09, 'sawtooth', 0.045, 0, 140);
    } else if (k === 'card') {
      // Alfinete / ficha de evidência sendo manuseada
      playNoiseBurst(0.038, 1900 + Math.random() * 350, 0.065, 2.4);
      playTone(260 + Math.random() * 45, 0.048, 'triangle', 0.075, 0, 165);
      playTone(720, 0.032, 'sine', 0.028, 0.02);
    } else {
      // Tecla mecânica de terminal de inteligência
      const jitter = Math.random() * 340;
      playNoiseBurst(0.026, 2500 + jitter, 0.068, 3.2);
      playTone(390 + Math.random() * 65, 0.032, 'triangle', 0.062, 0, 190);
      playTone(1180 + Math.random() * 140, 0.018, 'square', 0.014, 0.004);
    }
  }

  function playBoot() {
    playTone(110, 0.5, 'sine', 0.12, 0, 220);
    playTone(330, 0.16, 'triangle', 0.08, 0.18);
    playTone(440, 0.22, 'triangle', 0.08, 0.34);
  }

  function playScan() {
    playTone(620, 0.14, 'sine', 0.08, 0, 880);
    playNoiseBurst(0.08, 2800, 0.025, 4);
  }

  function playStamp() {
    playTone(125, 0.15, 'triangle', 0.22, 0, 48);
    playNoiseBurst(0.075, 480, 0.09, 1.2);
  }

  function playSuccess() {
    playTone(440, 0.22, 'triangle', 0.09, 0);
    playTone(554.37, 0.22, 'triangle', 0.09, 0.09);
    playTone(659.25, 0.36, 'sine', 0.11, 0.18);
  }

  function playError() {
    playTone(210, 0.14, 'sawtooth', 0.06, 0, 175);
    playTone(170, 0.2, 'sawtooth', 0.06, 0.14, 145);
  }

  function playConnect() {
    playTone(520, 0.09, 'triangle', 0.09, 0, 760);
    playTone(780, 0.18, 'sine', 0.07, 0.05);
  }

  function playRadioBlip() {
    playNoiseBurst(0.06, 1900, 0.022, 4.5);
    playTone(1280, 0.045, 'sine', 0.018, 0.02);
  }

  /* Gentle instrumental piano-like chords for Emotional Finale */
  const ROMANTIC_CHORDS = [
    [261.63, 329.63, 392.0, 493.88], // Cmaj7
    [220.0, 261.63, 329.63, 392.0],  // Am7
    [174.61, 220.0, 261.63, 329.63], // Fmaj7
    [196.0, 246.94, 293.66, 392.0]   // Gadd9
  ];

  function playRomanticArp() {
    if (muted || mode !== 'romantic') return;
    const chord = ROMANTIC_CHORDS[chordIndex % ROMANTIC_CHORDS.length];
    chordIndex++;
    chord.forEach(function (note, idx) {
      playTone(note, 2.2, 'sine', 0.055, idx * 0.42);
      if (idx === 0) {
        playTone(note / 2, 2.8, 'triangle', 0.035, 0);
      }
    });
    // Occasional gentle high sparkle note
    playTone(chord[2] * 2, 1.9, 'sine', 0.022, 1.28);
  }

  function startAmbientLoop() {
    stopAmbient();
    if (muted || !unlocked) return;
    if (mode === 'romantic') {
      playRomanticArp();
      ambientTimer = setInterval(playRomanticArp, 3200);
    } else if (mode === 'police') {
      ambientTimer = setInterval(function () {
        if (!muted && mode === 'police') {
          playNoiseBurst(0.14, 1050 + Math.random() * 500, 0.012, 3.2);
        }
      }, 6500);
    }
  }

  function setMode(nextMode) {
    if (mode === nextMode && ambientTimer) return;
    mode = nextMode;
    if (nextMode === 'idle') {
      stopAmbient();
    } else if (!muted && unlocked) {
      startAmbientLoop();
    }
  }

  function unlock() {
    ensureContext();
    if (!muted && mode !== 'idle' && !ambientTimer) {
      startAmbientLoop();
    }
  }

  return {
    unlock: unlock,
    setMuted: setMuted,
    isMuted: isMuted,
    setMode: setMode,
    playKey: playKey,
    playButton: playButton,
    playBoot: playBoot,
    playScan: playScan,
    playStamp: playStamp,
    playSuccess: playSuccess,
    playError: playError,
    playConnect: playConnect,
    playRadioBlip: playRadioBlip,
    preloadVoice: preloadVoice,
    playVoice: playVoice,
    stopVoice: stopVoice,
    vibrate: vibrate
  };
})();
