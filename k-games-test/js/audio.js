/* K-전통놀이 아케이드 — Web Audio 효과음 + Web Speech 추임새 (외부 파일·음원 없음) */
(function (global) {
  'use strict';

  var ctx = null;
  var master = null;
  var noiseBuf = null;
  var muted = false;
  try { muted = localStorage.getItem('kg.muted') === '1'; } catch (e) {}

  /* ---------------- Web Audio ---------------- */

  function ensure() {
    if (ctx) {
      if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
      return ctx;
    }
    var AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) return null;
    try {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
      var len = Math.floor(ctx.sampleRate * 1.2);
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      var d = noiseBuf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    } catch (e) { ctx = null; master = null; return null; }
    return ctx;
  }

  function now() { return ctx ? ctx.currentTime : 0; }

  function tone(o) {
    if (muted) return;
    var c = ensure(); if (!c) return;
    var t0 = now() + (o.delay || 0);
    var dur = o.dur || 0.12;
    var osc = c.createOscillator();
    var g = c.createGain();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(o.freq, t0);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t0 + dur);
    var peak = (o.gain === undefined ? 0.3 : o.gain);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(peak, t0 + Math.min(0.02, dur * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(master);
    osc.start(t0); osc.stop(t0 + dur + 0.03);
  }

  function noise(o) {
    if (muted) return;
    var c = ensure(); if (!c || !noiseBuf) return;
    var t0 = now() + (o.delay || 0);
    var dur = o.dur || 0.1;
    var src = c.createBufferSource();
    src.buffer = noiseBuf;
    var f = c.createBiquadFilter();
    f.type = o.filter || 'bandpass';
    f.frequency.setValueAtTime(o.freq || 1800, t0);
    if (o.to) f.frequency.exponentialRampToValueAtTime(Math.max(80, o.to), t0 + dur);
    f.Q.value = o.q === undefined ? 1.1 : o.q;
    var g = c.createGain();
    var peak = (o.gain === undefined ? 0.28 : o.gain);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(peak, t0 + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f); f.connect(g); g.connect(master);
    src.start(t0); src.stop(t0 + dur + 0.03);
  }

  function arp(notes, step, o) {
    o = o || {};
    notes.forEach(function (n, i) {
      tone({
        freq: n, type: o.type || 'triangle', dur: o.dur || 0.17,
        gain: o.gain === undefined ? 0.15 : o.gain,
        delay: (o.delay || 0) + i * step
      });
    });
  }

  var S = {
    tap: function () {
      tone({ freq: 720, type: 'triangle', dur: 0.06, gain: 0.18 });
      noise({ freq: 2600, dur: 0.04, gain: 0.06 });
    },
    select: function () {
      tone({ freq: 540, to: 780, type: 'sine', dur: 0.1, gain: 0.2 });
    },
    pop: function (n) {
      var f = 480 + (n || 0) * 60;
      tone({ freq: f, to: f * 1.9, type: 'sine', dur: 0.09, gain: 0.16 });
      noise({ freq: 3400, dur: 0.03, gain: 0.05, filter: 'highpass' });
    },
    coin: function () {
      tone({ freq: 1046, type: 'square', dur: 0.06, gain: 0.1 });
      tone({ freq: 1568, type: 'square', dur: 0.12, gain: 0.09, delay: 0.06 });
    },
    sparkle: function (o) {
      o = o || {};
      var base = o.freq || 1800;
      for (var i = 0; i < 4; i++) {
        tone({ freq: base * (1 + i * 0.34), type: 'sine', dur: 0.09, gain: 0.07, delay: (o.delay || 0) + i * 0.045 });
      }
    },
    /* --- 윷놀이 --- */
    yutThrow: function () {
      // 4자루가 손에서 튕겨 나가는 소리 (점점 작아지며)
      for (var i = 0; i < 4; i++) {
        noise({ delay: i * 0.075, freq: 2400 - i * 260, to: 900, dur: 0.06, gain: 0.14 });
      }
      noise({ delay: 0.02, freq: 700, to: 2600, dur: 0.26, gain: 0.07, q: 0.7 });
      tone({ freq: 180, to: 90, type: 'sine', dur: 0.16, gain: 0.12, delay: 0.30 });
    },
    yutLand: function () {
      for (var i = 0; i < 4; i++) {
        noise({ delay: i * 0.048, freq: 1500 + i * 220, to: 700, dur: 0.07, gain: 0.16 });
        tone({ freq: 220 - i * 12, to: 120, type: 'sine', dur: 0.09, gain: 0.1, delay: i * 0.048 });
      }
    },
    step: function (i) {
      tone({ freq: 440 + (i || 0) * 40, type: 'square', dur: 0.045, gain: 0.07 });
      noise({ freq: 2200, dur: 0.02, gain: 0.04, filter: 'highpass' });
    },
    /* 윷/모 — 신나는 팡파레 */
    yutHigh: function () {
      arp([523, 659, 784, 1047], 0.085, { gain: 0.16, dur: 0.2 });
      arp([1319, 1568], 0.085, { gain: 0.1, dur: 0.22, delay: 0.33 });
      tone({ freq: 2093, type: 'sine', dur: 0.4, gain: 0.06, delay: 0.4 });
      S.sparkle({ freq: 2200, delay: 0.42 });
      noise({ freq: 5200, dur: 0.45, gain: 0.05, filter: 'highpass', delay: 0.36 });
    },
    /* 낄낄/키득키득 약올리는 웃음 리듬 */
    giggle: function () {
      var base = 720 + Math.random() * 140;
      for (var i = 0; i < 5; i++) {
        var f = base * (1 + 0.05 * (i % 2));
        tone({ freq: f, to: f * 1.3, type: 'triangle', dur: 0.07, gain: 0.14, delay: i * 0.112 });
        tone({ freq: f * 0.5, to: f * 0.64, type: 'sine', dur: 0.08, gain: 0.07, delay: i * 0.112 });
        noise({ freq: 2300, dur: 0.045, gain: 0.05, filter: 'bandpass', q: 2.4, delay: i * 0.112 + 0.008 });
      }
      // 마지막 "낄낄"
      tone({ freq: base * 1.35, to: base * 1.1, type: 'triangle', dur: 0.13, gain: 0.1, delay: 0.6 });
      tone({ freq: base * 1.2, to: base * 1.0, type: 'sine', dur: 0.12, gain: 0.07, delay: 0.75 });
    },
    /* 빽도 — 실망 "뿌우웅" */
    backdo: function () {
      tone({ freq: 330, to: 200, type: 'sawtooth', dur: 0.24, gain: 0.13 });
      tone({ freq: 300, to: 150, type: 'square', dur: 0.3, gain: 0.09, delay: 0.16 });
      noise({ freq: 900, to: 220, dur: 0.4, gain: 0.06, delay: 0.05 });
      tone({ freq: 196, to: 120, type: 'triangle', dur: 0.34, gain: 0.1, delay: 0.3 });
    },
    extra: function () {
      arp([660, 880, 1180], 0.09, { gain: 0.15, dur: 0.14 });
    },
    capture: function () {
      // 잡았다! → 이어서 낄낄 웃음
      noise({ freq: 900, to: 3200, dur: 0.18, gain: 0.2 });
      tone({ freq: 320, to: 180, type: 'sawtooth', dur: 0.18, gain: 0.12 });
      tone({ freq: 660, type: 'triangle', dur: 0.1, gain: 0.16, delay: 0.12 });
      tone({ freq: 990, type: 'triangle', dur: 0.14, gain: 0.13, delay: 0.2 });
      setTimeout(function () { try { S.giggle(); } catch (e) {} }, 300);
    },
    finish: function () {
      arp([523, 659, 784, 1047], 0.075, { gain: 0.16, dur: 0.2 });
    },
    /* --- 딱지치기 --- */
    ddakjiCharge: function (lvl) {
      var f = 300 + (lvl || 0) * 22;
      tone({ freq: f, type: 'square', dur: 0.03, gain: 0.05 });
    },
    whoosh: function () {
      noise({ freq: 400, to: 2600, dur: 0.16, gain: 0.12, filter: 'bandpass', q: 0.8 });
      noise({ freq: 260, to: 900, dur: 0.14, gain: 0.06, q: 0.6, delay: 0.02 });
    },
    ddakji: function () {
      // 철썩 — 손바닥+딱지가 바닥을 때리는 소리
      noise({ freq: 3600, to: 380, dur: 0.13, gain: 0.36, q: 0.65 });
      tone({ freq: 150, to: 58, type: 'sine', dur: 0.22, gain: 0.32 });
      noise({ delay: 0.015, freq: 7200, dur: 0.05, gain: 0.14, filter: 'highpass' });
      noise({ delay: 0.05, freq: 1200, to: 420, dur: 0.12, gain: 0.08, q: 0.9 });
      tone({ freq: 96, to: 70, type: 'triangle', dur: 0.16, gain: 0.14, delay: 0.02 });
    },
    ddakjiFlip: function () {
      noise({ freq: 2600, to: 5200, dur: 0.1, gain: 0.1, filter: 'highpass' });
      tone({ freq: 660, to: 1180, type: 'triangle', dur: 0.12, gain: 0.12, delay: 0.02 });
    },
    /* --- 공기놀이 --- */
    gonggiToss: function () {
      tone({ freq: 1200, to: 1700, type: 'triangle', dur: 0.07, gain: 0.1 });
      noise({ freq: 4200, dur: 0.04, gain: 0.05, filter: 'highpass' });
    },
    gonggiGrab: function () {
      noise({ freq: 3400, dur: 0.045, gain: 0.16, filter: 'highpass' });
      tone({ freq: 1500, to: 1100, type: 'square', dur: 0.05, gain: 0.06 });
    },
    gonggiCatch: function () {
      tone({ freq: 900, type: 'triangle', dur: 0.07, gain: 0.14 });
      tone({ freq: 1350, type: 'triangle', dur: 0.09, gain: 0.1, delay: 0.05 });
      noise({ freq: 5200, dur: 0.05, gain: 0.05, filter: 'highpass', delay: 0.03 });
    },
    gonggiClear: function () {
      arp([784, 988, 1175], 0.07, { gain: 0.14, dur: 0.14 });
      S.sparkle({ freq: 1900, delay: 0.16 });
    },
    /* --- 제기차기 --- */
    jegiKick: function (combo) {
      noise({ freq: 500, to: 1800, dur: 0.12, gain: 0.12 });
      var f = 260 + Math.min(20, combo || 0) * 11;
      tone({ freq: f, to: f * 2, type: 'triangle', dur: 0.1, gain: 0.16 });
      noise({ freq: 2600, dur: 0.05, gain: 0.1, delay: 0.04, filter: 'highpass' });
    },
    combo: function (n) {
      var base = 700 + Math.min(14, n || 0) * 45;
      tone({ freq: base, to: base * 1.5, type: 'triangle', dur: 0.1, gain: 0.13 });
      tone({ freq: base * 1.5, type: 'sine', dur: 0.12, gain: 0.1, delay: 0.08 });
    },
    /* --- 공통 --- */
    fail: function () {
      tone({ freq: 280, to: 140, type: 'sawtooth', dur: 0.24, gain: 0.14 });
      tone({ freq: 210, to: 120, type: 'triangle', dur: 0.26, gain: 0.09, delay: 0.05 });
      noise({ freq: 600, to: 200, dur: 0.2, gain: 0.07 });
    },
    tick: function () {
      tone({ freq: 1500, type: 'square', dur: 0.02, gain: 0.05 });
    },
    drumroll: function () {
      for (var i = 0; i < 8; i++) {
        noise({ delay: i * 0.055, freq: 1500 + (i % 2) * 260, dur: 0.03, gain: 0.06 });
      }
    },
    win: function () {
      arp([523, 659, 784, 1047, 1319], 0.1, { gain: 0.15, dur: 0.26 });
      S.sparkle({ freq: 2400, delay: 0.34 });
      noise({ freq: 5600, dur: 0.5, gain: 0.05, filter: 'highpass', delay: 0.3 });
    },
    mission: function () {
      arp([784, 988, 1175, 1568], 0.11, { type: 'sine', gain: 0.14, dur: 0.3 });
      noise({ freq: 6000, dur: 0.5, gain: 0.05, filter: 'highpass', delay: 0.2 });
      S.sparkle({ freq: 2600, delay: 0.42 });
    },
    applause: function () {
      for (var i = 0; i < 14; i++) {
        noise({ delay: i * 0.045 + Math.random() * 0.03, freq: 2600 + Math.random() * 2200, dur: 0.04, gain: 0.05 + Math.random() * 0.03, filter: 'bandpass', q: 1.6 });
      }
    }
  };

  /* ---------------- Web Speech (추임새) ---------------- */

  var synth = null;
  try { synth = global.speechSynthesis || null; } catch (e) { synth = null; }
  var voices = [];
  var lastSpeak = 0;
  var recent = {};

  function refreshVoices() {
    if (!synth || !synth.getVoices) return;
    try { voices = synth.getVoices() || []; } catch (e) { voices = []; }
  }
  if (synth) {
    refreshVoices();
    try { synth.addEventListener('voiceschanged', refreshVoices); } catch (e) {
      try { synth.onvoiceschanged = refreshVoices; } catch (e2) {}
    }
  }

  function langTag() {
    try {
      return (global.KG && global.KG.i18n && global.KG.i18n.lang === 'en') ? 'en-US' : 'ko-KR';
    } catch (e) { return 'ko-KR'; }
  }

  function pickVoice(tag) {
    if (!voices.length) refreshVoices();
    if (!voices.length) return null;
    var exact = [], loose = [];
    for (var i = 0; i < voices.length; i++) {
      var v = voices[i];
      var l = String(v.lang || '').replace('_', '-').toLowerCase();
      if (l === tag.toLowerCase()) exact.push(v);
      else if (l.indexOf(tag.slice(0, 2).toLowerCase()) === 0) loose.push(v);
    }
    var list = exact.length ? exact : loose;
    if (!list.length) return null;
    for (var j = 0; j < list.length; j++) {
      if (list[j].localService) return list[j];
    }
    return list[0];
  }

  function speak(text, opts) {
    opts = opts || {};
    if (muted || !text || !synth) return false;
    var tag = opts.lang || langTag();
    try {
      synth.cancel();
      var u = new global.SpeechSynthesisUtterance(String(text));
      u.lang = tag;
      u.rate = opts.rate || (0.97 + Math.random() * 0.12);
      u.pitch = opts.pitch || (1.0 + Math.random() * 0.3);
      u.volume = opts.volume === undefined ? 1 : opts.volume;
      var v = pickVoice(tag);
      if (v) u.voice = v;
      synth.speak(u);
      lastSpeak = Date.now();
      return true;
    } catch (e) { return false; }
  }

  function pickLine(lines, key) {
    var arr = Array.isArray(lines) ? lines.filter(function (x) { return x != null && x !== ''; }) : [lines];
    if (!arr.length) return '';
    if (arr.length === 1) return String(arr[0]);
    var hist = recent[key || '_'] || (recent[key || '_'] = []);
    var keep = Math.min(2, arr.length - 1);
    for (var tries = 0; tries < 16; tries++) {
      var pick = arr[Math.floor(Math.random() * arr.length)];
      if (hist.indexOf(pick) === -1) {
        hist.push(pick);
        while (hist.length > keep) hist.shift();
        return pick;
      }
    }
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function say(lines, opts) {
    opts = opts || {};
    var text = pickLine(lines, opts.key);
    if (!text) return '';
    if (opts.delay) {
      setTimeout(function () { speak(text, opts); }, opts.delay);
    } else if (Date.now() - lastSpeak > 520) {
      speak(text, opts);
    }
    return text;
  }

  function cancelSpeech() {
    try { if (synth) synth.cancel(); } catch (e) {}
  }

  /* ---------------- public ---------------- */

  var audio = {
    isMuted: function () { return muted; },
    play: function (name, arg) {
      var fn = S[name];
      if (!fn) return;
      try { fn(arg); } catch (e) {}
    },
    unlock: function () { ensure(); },
    speak: speak,
    say: say,
    cancelSpeech: cancelSpeech,
    hasSpeech: function () { return !!synth; },
    setMuted: function (m) {
      muted = !!m;
      if (muted) cancelSpeech();
      try { localStorage.setItem('kg.muted', muted ? '1' : '0'); } catch (e) {}
      document.dispatchEvent(new CustomEvent('kg:muted', { detail: { muted: muted } }));
    },
    toggle: function () { this.setMuted(!muted); return muted; }
  };

  global.KG = global.KG || {};
  global.KG.audio = audio;
})(window);
