/* K-전통놀이 아케이드 — 딱지치기 (힘 게이지 + 타이밍) */
(function (global) {
  'use strict';
  var t = function (k, v) { return KG.t(k, v); };
  var esc = function (s) { return KG.ui.escapeHtml(s); };

  var S = null, R = {}, raf = null, timers = [];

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
    R.round.textContent = t('ddakji.roundInfo', { r: S.round });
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
      msg('<b>' + esc(cur().name) + '</b> ' + t('common.turn'));
      aiAttempt();
    } else {
      setPhase('idle');
      msg(t('ddakji.charge'));
      R.arena.classList.add('ready');
    }
  }

  function startCharge() {
    if (S.phase !== 'idle' || S.charging || S.over) return;
    S.charging = true;
    S.phase = 'charge';
    msg(t('ddakji.charging'));
    var t0 = performance.now();
    var step = function (now) {
      if (!S.charging) return;
      var p = Math.min(100, (now - t0) / 11);
      updatePower(p);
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
    R.hammer.classList.remove('swing');
    void R.hammer.offsetWidth;
    R.hammer.classList.add('swing');
    R.item.classList.add('is-hit');
    KG.audio.play('ddakji');

    setTimeout(function () {
      R.item.classList.remove('is-hit');
      if (flip) {
        R.item.classList.add('is-flipped');
        KG.audio.play('win');
        var praise = acc >= 85 ? t('ddakji.perfect') : t('ddakji.good');
        msg('<b>💥 ' + t('ddakji.flipped') + '</b> · ' + praise);
        S.scores[S.turn] += 1;
      } else {
        KG.audio.play('fail');
        var why = power < 45 ? t('ddakji.weak') : t('ddakji.off');
        msg('<b>' + t('ddakji.notFlipped') + '</b> · ' + why);
      }
      S.results[S.turn][S.attempt[S.turn]] = flip;
      hud();
      afterAttempt();
    }, 380);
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
    if (S.turn >= S.players.length) {
      S.turn = 0;
      S.round += 1;
      if (S.round > S.attempts) { finish(); return; }
      S.attempt = S.players.map(function () { return 0; });
      S.results = S.players.map(function () { return []; });
    }
    hud();
    beginAttempt();
  }

  function finish() {
    S.over = true;
    clearAll();
    var order = S.players.map(function (p, i) { return { idx: i, name: p.name, score: S.scores[i] }; })
      .sort(function (a, b) { return b.score - a.score; });
    var ranking = order.map(function (o) {
      return { idx: o.idx, name: o.name, score: o.score, scoreText: t('ddakji.flips', { n: o.score }) };
    });
    setTimeout(function () { if (S && S.ctx) S.ctx.finish(ranking, {}); }, 500);
  }

  /* ---------- AI ---------- */
  function aiAttempt() {
    var powerTarget = 52 + Math.random() * 45;
    var accTarget = 45 + Math.random() * 50;
    var t0 = performance.now();
    var step = function (now) {
      if (S.destroyed || S.over) return;
      var p = Math.min(powerTarget, (now - t0) / 9);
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
      round: 1,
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
            '<span class="round-chip" id="ddk-round">' + t('ddakji.roundInfo', { r: 1 }) + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="scoreboard" id="ddk-sb"></div>' +
        '<div class="ddk-stage">' +
          '<div class="ddk-arena" id="ddk-arena">' +
            '<div class="ddk-floor"></div>' +
            '<div class="ddk-item" id="ddk-item">' +
              '<div class="ddk-face front"><span class="stamp">딱지</span></div>' +
              '<div class="ddk-face back"><span class="stamp">뒤</span></div>' +
            '</div>' +
            '<div class="ddk-hammer" id="ddk-hammer"></div>' +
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
      hammer: root.querySelector('#ddk-hammer'),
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
      KG.audio.unlock();
      if (S.phase === 'idle') { e.preventDefault(); startCharge(); }
      else if (S.phase === 'timing' && cur().isAI === false) { e.preventDefault(); strike(); }
    };
    var up = function (e) {
      if (S.phase === 'charge' && S.charging) { e.preventDefault(); lockPower(); }
    };
    R.arena.addEventListener('pointerdown', down);
    R.arena.addEventListener('pointerup', up);
    R.arena.addEventListener('pointercancel', up);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    R.timing.addEventListener('pointerdown', function (e) {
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
      R.powerLabel.textContent = t('ddakji.power');
      R.accLabel.textContent = t('ddakji.accuracy');
      if (S.phase === 'idle') msg(t('ddakji.charge'));
    },
    destroy: function () {
      if (S) S.destroyed = true;
      clearAll();
      S = null;
    }
  };
})(window);
