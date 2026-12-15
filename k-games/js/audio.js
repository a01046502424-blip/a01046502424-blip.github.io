/* K-전통놀이 아케이드 — Web Audio 효과음 (외부 파일 없음) */
(function (global) {
  'use strict';

  var ctx = null;
  var master = null;
  var noiseBuf = null;
  var muted = false;
  try { muted = localStorage.getItem('kg.muted') === '1'; } catch (e) {}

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
    var osc = c.createOscillator();
    var g = c.createGain();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(o.freq, t0);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t0 + (o.dur || 0.12));
    var peak = (o.gain === undefined ? 0.3 : o.gain);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(peak, t0 + Math.min(0.02, (o.dur || 0.1) * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + (o.dur || 0.12));
    osc.connect(g); g.connect(master);
    osc.start(t0); osc.stop(t0 + (o.dur || 0.12) + 0.03);
  }

  function noise(o) {
    if (muted) return;
    var c = ensure(); if (!c || !noiseBuf) return;
    var t0 = now() + (o.delay || 0);
    var src = c.createBufferSource();
    src.buffer = noiseBuf;
    var f = c.createBiquadFilter();
    f.type = o.filter || 'bandpass';
    f.frequency.setValueAtTime(o.freq || 1800, t0);
    if (o.to) f.frequency.exponentialRampToValueAtTime(Math.max(80, o.to), t0 + (o.dur || 0.1));
    f.Q.value = o.q === undefined ? 1.1 : o.q;
    var g = c.createGain();
    var peak = (o.gain === undefined ? 0.28 : o.gain);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(peak, t0 + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + (o.dur || 0.1));
    src.connect(f); f.connect(g); g.connect(master);
    src.start(t0); src.stop(t0 + (o.dur || 0.1) + 0.03);
  }

  var S = {
    tap: function () {
      tone({ freq: 720, type: 'triangle', dur: 0.06, gain: 0.18 });
      noise({ freq: 2600, dur: 0.04, gain: 0.06 });
    },
    select: function () {
      tone({ freq: 540, to: 780, type: 'sine', dur: 0.1, gain: 0.2 });
    },
    yutThrow: function () {
      for (var i = 0; i < 4; i++) {
        noise({ delay: i * 0.075, freq: 2400 - i * 260, to: 900, dur: 0.06, gain: 0.14 });
      }
      tone({ freq: 180, to: 90, type: 'sine', dur: 0.16, gain: 0.12, delay: 0.30 });
    },
    yutLand: function () {
      for (var i = 0; i < 3; i++) {
        noise({ delay: i * 0.055, freq: 1500 + i * 220, to: 700, dur: 0.07, gain: 0.16 });
      }
      tone({ freq: 210, to: 120, type: 'sine', dur: 0.1, gain: 0.14, delay: 0.03 });
    },
    step: function (i) {
      tone({ freq: 440 + (i || 0) * 40, type: 'square', dur: 0.045, gain: 0.07 });
    },
    capture: function () {
      noise({ freq: 900, to: 3000, dur: 0.18, gain: 0.2 });
      tone({ freq: 320, to: 180, type: 'sawtooth', dur: 0.18, gain: 0.12 });
      tone({ freq: 660, type: 'triangle', dur: 0.1, gain: 0.16, delay: 0.12 });
    },
    extra: function () {
      tone({ freq: 660, type: 'triangle', dur: 0.1, gain: 0.18 });
      tone({ freq: 880, type: 'triangle', dur: 0.12, gain: 0.18, delay: 0.09 });
      tone({ freq: 1180, type: 'triangle', dur: 0.16, gain: 0.14, delay: 0.19 });
    },
    finish: function () {
      [523, 659, 784, 1047].forEach(function (f, i) {
        tone({ freq: f, type: 'triangle', dur: 0.2, gain: 0.16, delay: i * 0.075 });
      });
    },
    ddakji: function () {
      noise({ freq: 3200, to: 400, dur: 0.14, gain: 0.34, q: 0.7 });
      tone({ freq: 140, to: 60, type: 'sine', dur: 0.2, gain: 0.3 });
      noise({ delay: 0.02, freq: 7000, dur: 0.05, gain: 0.12, filter: 'highpass' });
    },
    whoosh: function () {
      noise({ freq: 400, to: 2200, dur: 0.16, gain: 0.1, filter: 'bandpass', q: 0.8 });
    },
    gonggiToss: function () {
      tone({ freq: 1200, to: 1600, type: 'triangle', dur: 0.07, gain: 0.1 });
    },
    gonggiGrab: function () {
      noise({ freq: 3400, dur: 0.045, gain: 0.16, filter: 'highpass' });
      tone({ freq: 1500, to: 1100, type: 'square', dur: 0.05, gain: 0.06 });
    },
    gonggiCatch: function () {
      tone({ freq: 900, type: 'triangle', dur: 0.07, gain: 0.14 });
      tone({ freq: 1350, type: 'triangle', dur: 0.09, gain: 0.1, delay: 0.05 });
    },
    jegiKick: function () {
      noise({ freq: 500, to: 1800, dur: 0.12, gain: 0.12 });
      tone({ freq: 260, to: 520, type: 'triangle', dur: 0.1, gain: 0.16 });
      noise({ freq: 2600, dur: 0.05, gain: 0.1, delay: 0.04, filter: 'highpass' });
    },
    fail: function () {
      tone({ freq: 260, to: 150, type: 'sawtooth', dur: 0.22, gain: 0.14 });
      noise({ freq: 600, to: 200, dur: 0.2, gain: 0.08 });
    },
    tick: function () {
      tone({ freq: 1500, type: 'square', dur: 0.02, gain: 0.05 });
    },
    drumroll: function () {
      for (var i = 0; i < 6; i++) {
        noise({ delay: i * 0.06, freq: 1600, dur: 0.03, gain: 0.06 });
      }
    },
    win: function () {
      [523, 659, 784, 1047, 1319].forEach(function (f, i) {
        tone({ freq: f, type: 'triangle', dur: 0.26, gain: 0.15, delay: i * 0.1 });
      });
    },
    mission: function () {
      [784, 988, 1175, 1568].forEach(function (f, i) {
        tone({ freq: f, type: 'sine', dur: 0.3, gain: 0.14, delay: i * 0.11 });
      });
      noise({ freq: 6000, dur: 0.5, gain: 0.05, filter: 'highpass', delay: 0.2 });
    }
  };

  var audio = {
    isMuted: function () { return muted; },
    play: function (name, arg) {
      var fn = S[name];
      if (!fn) return;
      try { fn(arg); } catch (e) {}
    },
    unlock: function () { ensure(); },
    setMuted: function (m) {
      muted = !!m;
      try { localStorage.setItem('kg.muted', muted ? '1' : '0'); } catch (e) {}
      document.dispatchEvent(new CustomEvent('kg:muted', { detail: { muted: muted } }));
    },
    toggle: function () { this.setMuted(!muted); return muted; }
  };

  global.KG = global.KG || {};
  global.KG.audio = audio;
})(window);
