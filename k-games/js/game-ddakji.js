/* K-전통놀이 아케이드 — 딱지치기 (힘 게이지 + 타이밍) */
(function (global) {
  'use strict';
  var t = function (k, v) { return KG.t(k, v); };
  var esc = function (s) { return KG.ui.escapeHtml(s); };
  var say = function (k, o) { try { return KG.ui.say(k, o); } catch (e) { return ''; } };

  /* 딱지를 손에 쥐고 내려치는 손 그림 (SVG) */
  var HAND_SVG =
    '<svg class="ddk-hand-svg" viewBox="0 0 260 260" xmlns="http://www.w3.org/2000/svg">' +
      '<defs>' +
        '<linearGradient id="ddkSkin" x1="0" y1="0" x2="0.35" y2="1">' +
          '<stop offset="0" stop-color="#fcdcbd"/><stop offset="1" stop-color="#eeb98f"/>' +
        '</linearGradient>' +
        '<linearGradient id="ddkPaper" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="#3f88b0"/><stop offset="1" stop-color="#1e5670"/>' +
        '</linearGradient>' +
      '</defs>' +
      '<g stroke-linecap="round">' +
        '<line x1="188" y1="112" x2="272" y2="4" stroke="#c98f66" stroke-width="56"/>' +
        '<line x1="188" y1="112" x2="272" y2="4" stroke="url(#ddkSkin)" stroke-width="50"/>' +
        '<line x1="236" y1="62" x2="258" y2="38" stroke="#1d4a66" stroke-width="62"/>' +
        '<line x1="236" y1="62" x2="258" y2="38" stroke="#2f6f96" stroke-width="54"/>' +
      '</g>' +
      '<rect x="116" y="88" width="86" height="74" rx="30" fill="url(#ddkSkin)" stroke="#c98f66" stroke-width="3"/>' +
      '<g transform="rotate(-14 128 186)">' +
        '<rect x="78" y="136" width="100" height="100" rx="6" fill="url(#ddkPaper)" stroke="#163d52" stroke-width="3.5"/>' +
        '<path d="M80 138 L176 234 M176 138 L80 234" stroke="#9fd0e6" stroke-width="2.6" opacity=".5" fill="none"/>' +
        '<rect x="86" y="144" width="84" height="84" rx="4" fill="none" stroke="#ffffff" stroke-width="1.2" opacity=".28"/>' +
      '</g>' +
      '<g fill="url(#ddkSkin)" stroke="#c98f66" stroke-width="3">' +
        '<rect x="84" y="130" width="23" height="44" rx="11.5" transform="rotate(10 95.5 152)"/>' +
        '<rect x="108" y="133" width="23" height="48" rx="11.5" transform="rotate(5 119.5 157)"/>' +
        '<rect x="132" y="132" width="23" height="46" rx="11.5" transform="rotate(-2 143.5 155)"/>' +
        '<rect x="156" y="127" width="22" height="40" rx="11" transform="rotate(-11 167 147)"/>' +
      '</g>' +
      '<g fill="#fde6d2" opacity=".8">' +
        '<rect x="92" y="158" width="11" height="8" rx="4" transform="rotate(10 97 162)"/>' +
        '<rect x="116" y="162" width="11" height="8" rx="4" transform="rotate(5 121 166)"/>' +
        '<rect x="140" y="161" width="11" height="8" rx="4" transform="rotate(-2 145 165)"/>' +
        '<rect x="161" y="150" width="10" height="7" rx="3.5" transform="rotate(-11 166 153)"/>' +
      '</g>' +
      '<path d="M120 156 C96 160 88 184 96 202 C103 216 121 213 126 199" fill="url(#ddkSkin)" stroke="#c98f66" stroke-width="3.2" stroke-linejoin="round"/>' +
      '<path d="M112 163 C104 172 102 186 106 194" fill="none" stroke="#dda87f" stroke-width="2.2" opacity=".65"/>' +
      '<path d="M150 96 C158 104 162 114 162 124" fill="none" stroke="#dda87f" stroke-width="2.2" opacity=".5"/>' +
    '</svg>';

  var S = null, R = {}, raf = null, timers = [], winUp = null;

  function sleep(ms) { return new Promise(function (r) { timers.push(setTimeout(r, ms)); }); }
  function stopRaf() { if (raf) { cancelAnimationFrame(raf); raf = null; } }
  function clearAll() { stopRaf(); timers.forEach(clearTimeout); timers = []; }

  function cur() { return S.players[S.turn]; }

  function hud() {
    R.sb.innerHTML = S.players.map(function (p, i) {
      var dots = '';
      for (var a = 0; a < S.attempts; a++) {
        var cls = '';
        if (a < S.attempt[i]) cls = S.results[i][a] ? 'ok' : 'no';
        else if (i === S.turn && a === S.attempt[i] && !S.over) cls = 'on';
        dots += '<i class="' + cls + '"></i>';
      }
      return '<div class="sb-row' + (i === S.turn && !S.over ? ' is-turn' : '') + '">' +
        '<i class="dot p' + (i + 1) + '"></i>' +
        '<span class="nm">' + esc(p.name) + '</span>' +
        '<span class="ddk-attempts" style="margin-right:8px">' + dots + '</span>' +
        '<span class="val">' + S.scores[i] + '</span></div>';
    }).join('');
    if (R.round) R.round.textContent = t('ddakji.tries', { n: S.attempts });
  }

  function msg(html) { R.msg.innerHTML = html; }

  function setPhase(p) {
    S.phase = p;
    R.powerLabel.textContent = t('ddakji.power');
    R.accLabel.textContent = t('ddakji.accuracy');
  }

  function updatePower(v) {
    S.power = v;
    R.fill.style.width = v + '%';
    R.powerVal.textContent = Math.round(v);
  }

  function updateNeedle(pos) {
    S.pos = pos;
    R.needle.style.left = pos + '%';
  }

  /* ---------- attempt flow ---------- */
  function setRaise(v) {
    S.raise = v;
    if (R.hand) R.hand.style.setProperty('--raise', String(Math.max(0, Math.min(100, v))));
  }

  function handReset(show) {
    if (!R.hand) return;
    R.hand.classList.remove('is-strike', 'is-charge');
    setRaise(0);
    R.hand.classList.toggle('is-on', !!show);
    R.hand.classList.toggle('is-ready', !!show);
  }

  function beginAttempt() {
    if (S.over || S.destroyed) return;
    S.charging = false;
    S.power = 0;
    S.pos = 0;
    updatePower(0);
    updateNeedle(0);
    R.accVal.textContent = '–';
    R.item.classList.remove('is-flipped', 'is-hit');
    hud();
    if (cur().isAI) {
      setPhase('ai');
      handReset(false);
      msg('<b>' + esc(cur().name) + '</b> ' + t('common.turn'));
      aiAttempt();
    } else {
      setPhase('idle');
      handReset(true);
      msg(t('ddakji.charge'));
      R.arena.classList.add('ready');
      say('say.ddkReady', { delay: 260 });
    }
  }

  function startCharge() {
    if (S.phase !== 'idle' || S.charging || S.over) return;
    S.charging = true;
    S.phase = 'charge';
    S.lastChargeTick = -1;
    msg(t('ddakji.charging'));
    if (R.hand) { R.hand.classList.remove('is-ready'); R.hand.classList.add('is-on', 'is-charge'); }
    if (Math.random() < 0.55) say('say.ddkCharge');
    var t0 = performance.now();
    var step = function (now) {
      if (!S.charging) return;
      var p = Math.min(100, (now - t0) / 11);
      updatePower(p);
      /* 힘을 모을수록 손이 크게 들린다 */
      setRaise(p);
      var tick = Math.floor(p / 11);
      if (tick !== S.lastChargeTick) { S.lastChargeTick = tick; KG.audio.play('ddakjiCharge', tick); }
      if (p >= 100) { lockPower(); return; }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }

  function lockPower() {
    if (!S.charging) return;
    S.charging = false;
    stopRaf();
    var p = Math.max(4, Math.round(S.power));
    updatePower(p);
    KG.audio.play('select');
    startTiming();
  }

  function startTiming() {
    S.phase = 'timing';
    msg('<b>' + t('ddakji.strike') + '</b>');
    var period = 1500 - S.power * 7; // faster with more power
    var t0 = performance.now();
    var step = function (now) {
      if (S.phase !== 'timing') return;
      var phase = ((now - t0) % period) / period;
      var pos = phase < 0.5 ? phase * 200 : (1 - phase) * 200;
      updateNeedle(pos);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }

  function strike() {
    if (S.phase !== 'timing') return;
    S.phase = 'result';
    stopRaf();
    var acc = Math.max(0, Math.round(100 - Math.abs(S.pos - 50) * 2));
    R.accVal.textContent = acc + '%';
    var power = S.power;
    var flip = (power >= 45 && acc >= 50) || acc >= 85;

    R.arena.classList.remove('ready');
    /* 손이 힘차게 내려찍는 애니메이션 */
    if (R.hand) {
      R.hand.classList.remove('is-ready', 'is-charge', 'is-strike');
      R.hand.classList.add('is-on');
      void R.hand.offsetWidth;
      R.hand.classList.add('is-strike');
    }
    KG.audio.play('whoosh');
    say('say.ddkStrike');

    /* 손이 닿는 순간 철썩 — 그다음 결과 */
    setTimeout(function () {
      if (S.destroyed) return;
      KG.audio.play('ddakji');
      R.item.classList.add('is-hit');
    }, 105);

    setTimeout(function () {
      R.item.classList.remove('is-hit');
      if (S.destroyed) return;
      if (flip) {
        R.item.classList.add('is-flipped');
        KG.audio.play('ddakjiFlip');
        setTimeout(function () { if (!S.destroyed) KG.audio.play('win'); }, 90);
        var praise = acc >= 85 ? t('ddakji.perfect') : t('ddakji.good');
        msg('<b>💥 ' + t('ddakji.flipped') + '</b> · ' + praise);
        S.scores[S.turn] += 1;
        if (!cur().isAI) say('say.ddkWin', { delay: 120 });
      } else {
        KG.audio.play('fail');
        var why = power < 45 ? t('ddakji.weak') : t('ddakji.off');
        msg('<b>' + t('ddakji.notFlipped') + '</b> · ' + why);
        if (!cur().isAI) say('say.ddkFail', { delay: 120 });
      }
      S.results[S.turn][S.attempt[S.turn]] = flip;
      hud();
      afterAttempt();
    }, 400);
  }

  async function afterAttempt() {
    await sleep(900);
    if (S.destroyed || S.over) return;
    S.attempt[S.turn] += 1;
    if (S.attempt[S.turn] < S.attempts) {
      beginAttempt();
    } else {
      nextPlayer();
    }
  }

  function nextPlayer() {
    if (S.over) return;
    S.turn += 1;
    if (S.turn >= S.players.length) { finish(); return; }
    hud();
    beginAttempt();
  }

  function finish() {
    S.over = true;
    clearAll();
    var order = S.players.map(function (p, i) { return { idx: i, name: p.name, score: S.scores[i] }; })
      .sort(function (a, b) { return b.score - a.score; });
    var ranking = order.map(function (o) {
      return { idx: o.idx, name: o.name, score: o.score, scoreKind: 'flips' };
    });
    setTimeout(function () { if (S && S.ctx) S.ctx.finish(ranking, {}); }, 500);
  }

  /* ---------- AI ---------- */
  function aiAttempt() {
    var powerTarget = 52 + Math.random() * 45;
    var accTarget = 45 + Math.random() * 50;
    if (R.hand) { R.hand.classList.add('is-on', 'is-charge'); R.hand.classList.remove('is-ready'); }
    var t0 = performance.now();
    var step = function (now) {
      if (S.destroyed || S.over) return;
      var p = Math.min(powerTarget, (now - t0) / 9);
      setRaise(p / powerTarget * 100);
      updatePower(p);
      if (p >= powerTarget) {
        updatePower(Math.round(powerTarget));
        S.power = powerTarget;
        KG.audio.play('select');
        startAiNeedle(accTarget);
        return;
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }

  function startAiNeedle(accTarget) {
    S.phase = 'timing';
    msg('<b>' + t('ddakji.strike') + '</b>');
    var period = 1500 - S.power * 7;
    var targetPos = 50 + (Math.random() < 0.5 ? -1 : 1) * ((100 - accTarget) / 2);
    var t0 = performance.now();
    timers.push(setTimeout(function () {
      if (S.destroyed || S.over) return;
      S.pos = targetPos;
      updateNeedle(targetPos);
      strike();
    }, 620 + Math.random() * 380));
    var step = function (now) {
      if (S.phase !== 'timing' || S.destroyed) return;
      var phase = ((now - t0) % period) / period;
      var pos = phase < 0.5 ? phase * 200 : (1 - phase) * 200;
      updateNeedle(pos);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }

  /* ---------- mount ---------- */
  function mount(root, ctx) {
    S = {
      ctx: ctx,
      players: ctx.players,
      attempts: 3,
      turn: 0,
      scores: ctx.players.map(function () { return 0; }),
      results: ctx.players.map(function () { return []; }),
      attempt: ctx.players.map(function () { return 0; }),
      phase: 'idle',
      power: 0,
      pos: 0,
      charging: false,
      over: false,
      destroyed: false
    };

    root.innerHTML =
      '<div class="game-wrap">' +
        '<div class="game-head">' +
          '<h2>🟦 ' + t('ddakji.name') + '</h2>' +
          '<div style="display:flex;gap:6px">' +
            '<button class="round-chip" id="ddk-rules">📖 ' + t('common.rules') + '</button>' +
            '<span class="round-chip" id="ddk-round">' + t('ddakji.tries', { n: 3 }) + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="scoreboard" id="ddk-sb"></div>' +
        '<div class="ddk-stage">' +
          '<div class="ddk-arena" id="ddk-arena">' +
            '<div class="ddk-floor"></div>' +
            '<div class="ddk-item" id="ddk-item">' +
              '<div class="ddk-face front"><span class="stamp">' + t('ddakji.stampFront') + '</span></div>' +
              '<div class="ddk-face back"><span class="stamp">' + t('ddakji.stampBack') + '</span></div>' +
            '</div>' +
            '<div class="ddk-hand" id="ddk-hand" aria-hidden="true">' + HAND_SVG + '</div>' +
          '</div>' +
          '<div class="ddk-msg" id="ddk-msg"></div>' +
          '<div>' +
            '<div class="meter-label"><span id="ddk-power-label">' + t('ddakji.power') + '</span><span id="ddk-power-val">0</span></div>' +
            '<div class="meter"><div class="meter-fill" id="ddk-fill"></div><div class="meter-zone" style="left:45%;width:55%"></div></div>' +
          '</div>' +
          '<div>' +
            '<div class="meter-label"><span id="ddk-acc-label">' + t('ddakji.accuracy') + '</span><span id="ddk-acc-val">–</span></div>' +
            '<div class="timing" id="ddk-timing"><div class="timing-zone perfect" style="left:45%;width:10%"></div><div class="timing-zone" style="left:38%;width:24%"></div><div class="timing-needle" id="ddk-needle"></div></div>' +
          '</div>' +
        '</div>' +
        '<p class="hint center mt8">' + t('ddakji.ruleNote') + '</p>' +
      '</div>';

    R = {
      sb: root.querySelector('#ddk-sb'),
      arena: root.querySelector('#ddk-arena'),
      item: root.querySelector('#ddk-item'),
      hand: root.querySelector('#ddk-hand'),
      msg: root.querySelector('#ddk-msg'),
      fill: root.querySelector('#ddk-fill'),
      powerVal: root.querySelector('#ddk-power-val'),
      accVal: root.querySelector('#ddk-acc-val'),
      needle: root.querySelector('#ddk-needle'),
      powerLabel: root.querySelector('#ddk-power-label'),
      accLabel: root.querySelector('#ddk-acc-label'),
      round: root.querySelector('#ddk-round'),
      timing: root.querySelector('#ddk-timing'),
      root: root
    };

    var down = function (e) {
      if (!S || S.destroyed) return;
      KG.audio.unlock();
      if (S.phase === 'idle') { e.preventDefault(); startCharge(); }
      else if (S.phase === 'timing' && cur().isAI === false) { e.preventDefault(); strike(); }
    };
    var up = function (e) {
      if (!S || S.destroyed) return;
      if (S.phase === 'charge' && S.charging) { e.preventDefault(); lockPower(); }
    };
    winUp = up;
    R.arena.addEventListener('pointerdown', down);
    R.arena.addEventListener('pointerup', up);
    R.arena.addEventListener('pointercancel', up);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    R.timing.addEventListener('pointerdown', function (e) {
      if (!S || S.destroyed) return;
      if (S.phase === 'timing' && !cur().isAI) { e.preventDefault(); strike(); }
    });
    root.querySelector('#ddk-rules').addEventListener('click', function () { KG.audio.play('tap'); KG.ui.openRules('ddakji'); });

    hud();
    beginAttempt();
  }

  KG.games.ddakji = {
    id: 'ddakji',
    start: mount,
    relocalize: function () {
      if (!S || !R.root) return;
      hud();
      var rb = R.root.querySelector('#ddk-rules');
      if (rb) rb.textContent = '📖 ' + t('common.rules');
      var title = R.root.querySelector('.game-head h2');
      if (title) title.textContent = '🟦 ' + t('ddakji.name');
      var note = R.root.querySelector('.hint');
      if (note) note.textContent = t('ddakji.ruleNote');
      R.powerLabel.textContent = t('ddakji.power');
      R.accLabel.textContent = t('ddakji.accuracy');
      if (S.phase === 'idle') msg(t('ddakji.charge'));
      var stamps = R.root.querySelectorAll('.ddk-face .stamp');
      if (stamps.length >= 2) {
        stamps[0].textContent = t('ddakji.stampFront');
        stamps[1].textContent = t('ddakji.stampBack');
      }
    },
    destroy: function () {
      if (S) S.destroyed = true;
      clearAll();
      try { KG.audio.cancelSpeech(); } catch (e) {}
      if (winUp) {
        window.removeEventListener('pointerup', winUp);
        window.removeEventListener('pointercancel', winUp);
        winUp = null;
      }
      S = null;
    }
  };
})(window);
