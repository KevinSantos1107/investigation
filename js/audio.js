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
  let pulseTimer = null;
  let masterGain = null;
  let bgmGain = null;
  let bgmFilter = null;
  let delayInput = null;
  let droneNodes = null;
  let unlocked = false;
  let chordIndex = 0;
  let pulseStep = 0;
  let lastClickTime = 0;
  let voiceEl = null;
  let voiceStateCb = null;
  let voiceProgressCb = null;
  let voiceActive = false;

  function duckBGM(duck) {
    voiceActive = Boolean(duck);
    if (!bgmGain || !ctx) return;
    const now = ctx.currentTime;
    const target = mode === 'idle' ? 0.0001 : voiceActive ? 0.14 : 0.72;
    bgmGain.gain.cancelScheduledValues(now);
    bgmGain.gain.setTargetAtTime(target, now, duck ? 0.12 : 0.65);
  }

  function ensureVoiceEl(src) {
    if (!voiceEl) {
      voiceEl = new window.Audio(src);
      voiceEl.preload = 'auto';
      voiceEl.addEventListener('play', function () {
        duckBGM(true);
        if (voiceStateCb) voiceStateCb(true);
      });
      voiceEl.addEventListener('pause', function () {
        duckBGM(false);
        if (voiceStateCb) voiceStateCb(false);
      });
      voiceEl.addEventListener('ended', function () {
        duckBGM(false);
        if (voiceProgressCb) voiceProgressCb(voiceEl.duration || 8.2, voiceEl.duration || 8.2);
        if (voiceStateCb) voiceStateCb(false);
      });
      voiceEl.addEventListener('timeupdate', function () {
        if (voiceProgressCb) {
          voiceProgressCb(voiceEl.currentTime || 0, voiceEl.duration || 8.2);
        }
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

  function playVoice(src, forceUnmute, onState, onProgress) {
    if (typeof window.Audio !== 'function') return false;
    voiceStateCb = onState || null;
    voiceProgressCb = onProgress || null;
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
      masterGain.gain.value = muted ? 0 : 0.48;
      masterGain.connect(ctx.destination);

      // Barramento exclusivo da trilha sonora (com ducking suave quando toca áudio de voz)
      bgmGain = ctx.createGain();
      bgmGain.gain.value = 0.0001;

      bgmFilter = ctx.createBiquadFilter();
      bgmFilter.type = 'lowpass';
      bgmFilter.frequency.value = 880;
      bgmFilter.Q.value = 0.8;
      bgmGain.connect(bgmFilter);
      bgmFilter.connect(masterGain);

      // Eco analógico suave para fundir as notas sem deixar emenda perceptível
      const delay = ctx.createDelay(1.2);
      delay.delayTime.value = 0.56;
      const delayFb = ctx.createGain();
      delayFb.gain.value = 0.42;
      const delayTone = ctx.createBiquadFilter();
      delayTone.type = 'lowpass';
      delayTone.frequency.value = 980;
      const delayWet = ctx.createGain();
      delayWet.gain.value = 0.38;

      delay.connect(delayTone);
      delayTone.connect(delayFb);
      delayFb.connect(delay);
      delayTone.connect(delayWet);
      delayWet.connect(bgmGain);
      delayInput = delay;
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
      masterGain.gain.setTargetAtTime(muted ? 0 : 0.48, now, 0.08);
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

  function stopDrone() {
    if (!droneNodes) return;
    const old = droneNodes;
    droneNodes = null;
    if (ctx && old.gain) {
      const now = ctx.currentTime;
      old.gain.gain.cancelScheduledValues(now);
      old.gain.gain.setTargetAtTime(0.0001, now, 0.35);
    }
    setTimeout(function () {
      old.oscs.forEach(function (o) {
        try { o.stop(); o.disconnect(); } catch (e) {}
      });
      try { old.gain.disconnect(); } catch (e) {}
    }, 1500);
  }

  function startDrone(rootFreq, fifthFreq) {
    stopDrone();
    const c = ensureContext();
    if (!c || !bgmGain) return;
    const dGain = c.createGain();
    dGain.gain.value = 0.0001;

    const dFilter = c.createBiquadFilter();
    dFilter.type = 'lowpass';
    dFilter.frequency.value = mode === 'romantic' ? 420 : 280;
    dFilter.Q.value = 1.2;

    // LFO muito lento que "respira" o filtro continuamente (zero sensação de loop curto)
    const lfo = c.createOscillator();
    const lfoGain = c.createGain();
    lfo.type = 'sine';
    lfo.frequency.value = 0.065;
    lfoGain.gain.value = 95;
    lfo.connect(lfoGain);
    lfoGain.connect(dFilter.frequency);

    const osc1 = c.createOscillator();
    osc1.type = 'sawtooth';
    osc1.frequency.value = rootFreq;
    osc1.detune.value = -5;

    const osc2 = c.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.value = fifthFreq;
    osc2.detune.value = 6;

    const oscSub = c.createOscillator();
    oscSub.type = 'sine';
    oscSub.frequency.value = rootFreq / 2;

    const g1 = c.createGain(); g1.gain.value = 0.045;
    const g2 = c.createGain(); g2.gain.value = 0.055;
    const g3 = c.createGain(); g3.gain.value = 0.09;

    osc1.connect(g1); g1.connect(dFilter);
    osc2.connect(g2); g2.connect(dFilter);
    oscSub.connect(g3); g3.connect(dFilter);
    dFilter.connect(dGain);
    dGain.connect(bgmGain);

    osc1.start();
    osc2.start();
    oscSub.start();
    lfo.start();

    const now = c.currentTime;
    dGain.gain.setTargetAtTime(mode === 'romantic' ? 0.34 : 0.48, now, 1.4);

    droneNodes = { oscs: [osc1, osc2, oscSub, lfo], gain: dGain };
  }

  function playBgmNote(freq, duration, type, volume, delay, sendEcho) {
    if (muted || mode === 'idle') return;
    const c = ensureContext();
    if (!c || !bgmGain) return;
    const now = c.currentTime + (delay || 0);
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(volume || 0.06, now + 0.09);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(g);
    g.connect(bgmGain);
    if (sendEcho !== false && delayInput) {
      g.connect(delayInput);
    }
    osc.start(now);
    osc.stop(now + duration + 0.08);
  }

  function stopAmbient() {
    if (ambientTimer) {
      clearTimeout(ambientTimer);
      ambientTimer = null;
    }
    if (pulseTimer) {
      clearInterval(pulseTimer);
      pulseTimer = null;
    }
    stopDrone();
    if (bgmGain && ctx) {
      bgmGain.gain.cancelScheduledValues(ctx.currentTime);
      bgmGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.35);
    }
  }

  /* Tom macio e aveludado (sem ondas ásperas/quadradas/serra) com envio opcional para eco */
  function playTone(freq, duration, type, volume, delay, endFreq, echoSend) {
    if (muted) return;
    const c = ensureContext();
    if (!c || !masterGain) return;
    const now = c.currentTime + (delay || 0);
    const osc = c.createOscillator();
    const lp = c.createBiquadFilter();
    const g = c.createGain();
    osc.type = type === 'triangle' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(24, endFreq), now + duration);
    }
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(type === 'triangle' ? 980 : 1850, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(volume || 0.08, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(lp);
    lp.connect(g);
    g.connect(masterGain);
    if (echoSend && delayInput) {
      const send = c.createGain();
      send.gain.value = echoSend;
      g.connect(send);
      send.connect(delayInput);
    }
    osc.start(now);
    osc.stop(now + duration + 0.04);
  }

  function playNoiseBurst(duration, freq, volume, q, echoSend) {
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
    filter.frequency.value = freq || 760;
    filter.Q.value = q || 1.1;

    const g = c.createGain();
    const now = c.currentTime;
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(volume || 0.025, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(g);
    g.connect(masterGain);
    if (echoSend && delayInput) {
      const send = c.createGain();
      send.gain.value = echoSend;
      g.connect(send);
      send.connect(delayInput);
    }
    src.start(now);
    src.stop(now + duration + 0.03);
  }

  function playKey() {
    playButton('key');
  }

  /* Design sonoro cinematográfico moderno — vidro escuro, feltro e eco sutil (zero som retrô!) */
  function playButton(kind) {
    if (muted) return;
    const nowMs = Date.now();
    if (nowMs - lastClickTime < 65) return;
    lastClickTime = nowMs;

    const k = kind || 'key';
    if (k === 'primary') {
      // Pulso cinematográfico grave + ressonância misteriosa em Ré menor (afinada com a trilha)
      playTone(96, 0.19, 'sine', 0.13, 0, 54, 0.12);
      playTone(293.66, 0.36, 'sine', 0.055, 0.012, 293.66, 0.42);
      playTone(440.0, 0.42, 'sine', 0.032, 0.032, 440.0, 0.52);
    } else if (k === 'nav') {
      // Deslize suave de vidro fosco / mudança de sala
      playNoiseBurst(0.075, 680, 0.022, 0.9, 0.18);
      playTone(175, 0.11, 'sine', 0.068, 0, 240, 0.25);
    } else if (k === 'toggle') {
      // Detent minimalista e limpo (estilo dial de estúdio)
      playTone(340, 0.055, 'sine', 0.058, 0, 185, 0.15);
    } else if (k === 'danger') {
      // Queda grave abafada de suspense
      playTone(104, 0.22, 'sine', 0.12, 0, 52, 0.15);
      playTone(155.56, 0.24, 'sine', 0.028, 0.015, 138.59, 0.25);
    } else if (k === 'card') {
      // Toque aveludado em dossiê + leve brilho misterioso com eco
      playNoiseBurst(0.065, 520, 0.024, 0.85, 0.2);
      playTone(132, 0.12, 'sine', 0.075, 0, 78, 0.16);
      playTone(587.33, 0.28, 'sine', 0.018, 0.018, 587.33, 0.45);
    } else {
      // Toque sutil em vidro escuro (micro-variação orgânica)
      const shift = 0.95 + Math.random() * 0.1;
      playTone(168 * shift, 0.068, 'sine', 0.062, 0, 96 * shift, 0.14);
      playTone(1174 * shift, 0.085, 'sine', 0.012, 0.005, 1174 * shift, 0.22);
    }
  }

  function playBoot() {
    playTone(73.42, 0.85, 'sine', 0.13, 0, 110, 0.2);
    playTone(293.66, 0.55, 'sine', 0.048, 0.18, 293.66, 0.5);
    playTone(440.0, 0.75, 'sine', 0.038, 0.36, 440.0, 0.6);
  }

  function playScan() {
    playNoiseBurst(0.18, 920, 0.018, 1.4, 0.35);
    playTone(293.66, 0.28, 'sine', 0.048, 0, 587.33, 0.45);
  }

  function playStamp() {
    // Carimbo físico pesado e seco sobre papel
    playTone(88, 0.18, 'sine', 0.22, 0, 38, 0.08);
    playNoiseBurst(0.085, 360, 0.065, 0.75, 0.1);
  }

  function playSuccess() {
    // Acorde cinematográfico quente e misterioso (Dm9 -> luz)
    playTone(293.66, 0.55, 'sine', 0.06, 0, 293.66, 0.55);
    playTone(349.23, 0.58, 'sine', 0.052, 0.09, 349.23, 0.55);
    playTone(440.0, 0.72, 'sine', 0.056, 0.18, 440.0, 0.62);
    playTone(587.33, 0.9, 'sine', 0.04, 0.28, 587.33, 0.7);
  }

  function playError() {
    // Pulso escuro e grave (sem buzina ou dente-de-serra irritante!)
    playTone(138.59, 0.24, 'sine', 0.11, 0, 110, 0.2);
    playTone(130.81, 0.32, 'sine', 0.08, 0.11, 98, 0.28);
  }

  function playConnect() {
    // Fio dourado tensionado — ressonância cristalina suave
    playTone(293.66, 0.26, 'sine', 0.058, 0, 440, 0.42);
    playTone(587.33, 0.48, 'sine', 0.036, 0.06, 587.33, 0.58);
  }

  function playRadioBlip() {
    // Chiado distante sutil de rádio
    playNoiseBurst(0.08, 1150, 0.014, 2.2, 0.22);
    playTone(660, 0.06, 'sine', 0.012, 0.018, 660, 0.3);
  }

  /* Efeito rápido de fita corrompida (Capítulo 3 — REC-301) */
  function playCorruptedTape(forcePlay) {
    if (muted && !forcePlay) return;
    const c = ensureContext();
    if (!c) return;
    // Pequenos cortes de estática simulando áudio embaralhado em fita
    [0, 0.26, 0.56, 0.88, 1.18, 1.52].forEach(function (t, i) {
      setTimeout(function () {
        if (muted && !forcePlay) return;
        playNoiseBurst(0.14 + (i % 2) * 0.08, 720 + (i * 210) % 900, 0.032, 2.2, 0.3);
        playTone(180 + ((i * 63) % 240), 0.16, 'sine', 0.025, 0, 140, 0.25);
      }, t * 1000);
    });
  }

  /* Toque discreto de linha chamando (Capítulo 4 — conectando) */
  function playDialing() {
    if (muted) return;
    playTone(425, 0.24, 'sine', 0.042, 0, 425, 0.2);
    playTone(425, 0.22, 'sine', 0.036, 0.36, 425, 0.2);
  }

  /* Trilha noir/suspense generativa contínua (sem início nem fim perceptíveis) */
  const NOIR_CHORDS = [
    { root: 73.42, fifth: 110.0, tones: [293.66, 329.63, 349.23, 440.0, 523.25] }, // Dm9
    { root: 58.27, fifth: 87.31, tones: [233.08, 293.66, 349.23, 440.0, 523.25] }, // Bbmaj7(#11)
    { root: 98.0,  fifth: 146.83, tones: [293.66, 349.23, 392.0, 440.0, 466.16] }, // Gm9
    { root: 110.0, fifth: 164.81, tones: [293.66, 329.63, 392.0, 440.0, 523.25] }, // A7sus4
    { root: 87.31, fifth: 130.81, tones: [261.63, 329.63, 349.23, 440.0, 523.25] }, // Fmaj7
    { root: 73.42, fifth: 110.0, tones: [261.63, 293.66, 349.23, 392.0, 440.0] }   // Dm11
  ];

  /* Acordes instrumentais calorosos para o Relatório Final & Final Emocional */
  const ROMANTIC_CHORDS = [
    [261.63, 329.63, 392.0, 493.88], // Cmaj7
    [220.0, 261.63, 329.63, 392.0],  // Am7
    [174.61, 220.0, 261.63, 329.63], // Fmaj7
    [196.0, 246.94, 293.66, 392.0]   // Gadd9
  ];

  let noirIdx = 0;

  function scheduleNextNoirPhrase() {
    if (muted || mode !== 'police') return;
    // Transição orgânica sem ordem rígida — evita qualquer sensação de loop fixo
    if (Math.random() < 0.72) {
      noirIdx = (noirIdx + 1) % NOIR_CHORDS.length;
    } else {
      noirIdx = (noirIdx + 2) % NOIR_CHORDS.length;
    }
    const ch = NOIR_CHORDS[noirIdx];

    // Nota grave suave do acorde
    playBgmNote(ch.root * 2, 4.6, 'triangle', 0.048, 0, true);

    // 2 a 3 notas esparsas e misteriosas flutuando com eco
    const pool = ch.tones.slice();
    const count = Math.random() < 0.5 ? 2 : 3;
    for (let i = 0; i < count; i++) {
      const pick = Math.floor(Math.random() * pool.length);
      const freq = pool.splice(pick, 1)[0];
      const delay = 0.55 + i * (0.95 + Math.random() * 0.55);
      const oct = Math.random() < 0.25 ? 2 : 1;
      playBgmNote(freq * oct, 2.8 + Math.random() * 1.4, i === 0 ? 'sine' : 'triangle', 0.036 / (oct === 2 ? 1.5 : 1), delay, true);
    }

    const nextWait = 3600 + Math.floor(Math.random() * 1600);
    ambientTimer = setTimeout(scheduleNextNoirPhrase, nextWait);
  }

  function scheduleNextRomanticPhrase() {
    if (muted || mode !== 'romantic') return;
    const chord = ROMANTIC_CHORDS[chordIndex % ROMANTIC_CHORDS.length];
    chordIndex++;
    chord.forEach(function (note, idx) {
      playBgmNote(note, 3.0, 'sine', 0.06, idx * 0.44, true);
      if (idx === 0) {
        playBgmNote(note / 2, 3.6, 'triangle', 0.04, 0, false);
      }
    });
    playBgmNote(chord[2] * 2, 2.4, 'sine', 0.024, 1.38, true);
    ambientTimer = setTimeout(scheduleNextRomanticPhrase, 3400);
  }

  function startAmbientLoop() {
    stopAmbient();
    if (muted || !unlocked || mode === 'idle') return;
    const c = ensureContext();
    if (!c || !bgmGain) return;

    const target = voiceActive ? 0.14 : 0.72;
    bgmGain.gain.cancelScheduledValues(c.currentTime);
    bgmGain.gain.setTargetAtTime(target, c.currentTime, 0.9);

    if (mode === 'romantic') {
      if (bgmFilter) bgmFilter.frequency.setTargetAtTime(1750, c.currentTime, 1.2);
      startDrone(130.81, 196.0); // C3 + G3 caloroso
      scheduleNextRomanticPhrase();
    } else if (mode === 'police') {
      if (bgmFilter) bgmFilter.frequency.setTargetAtTime(860, c.currentTime, 1.1);
      startDrone(73.42, 110.0); // D2 + A2 mistério noir
      scheduleNextNoirPhrase();
      // Pulso grave bem sutil de suspense (respiração contínua)
      pulseStep = 0;
      pulseTimer = setInterval(function () {
        if (muted || mode !== 'police') return;
        const ch = NOIR_CHORDS[noirIdx];
        if (pulseStep % 4 === 0) {
          playBgmNote(ch.root, 0.65, 'sine', 0.055, 0, false);
        } else if (pulseStep % 4 === 2) {
          playBgmNote(ch.root * 1.5, 0.42, 'sine', 0.026, 0, false);
        } else if (Math.random() < 0.16) {
          // Pequeno chiado distante de fita/sala de investigação
          playNoiseBurst(0.16, 980 + Math.random() * 480, 0.008, 3.4);
        }
        pulseStep++;
      }, 950);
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
    playCorruptedTape: playCorruptedTape,
    playDialing: playDialing,
    preloadVoice: preloadVoice,
    playVoice: playVoice,
    stopVoice: stopVoice,
    vibrate: vibrate
  };
})();
