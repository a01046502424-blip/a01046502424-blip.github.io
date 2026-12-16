/* K-전통놀이 아케이드 — 제기차기 (타이밍 콤보) */
(function (global) {
  'use strict';
  var t = function (k, v) { return KG.t(k, v); };
  var esc = function (s) { return KG.ui.escapeHtml(s); };
  var say = function (k, o) { try { return KG.ui.say(k, o); } catch (e) { return ''; } };

  var S = null, R = {}, raf = null, timers = [], lastT = 0;

  function sleep(ms) { return new Promise(function (r) { timers.push(setTimeout(r, ms)); }); }
  function stopRaf() { if (raf) { cancelAnimationFrame(raf); raf = null; } }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }
  function cur() { return S.players[S.turn]; }

  function hud() {
    R.sb.innerHTML = S.players.map(function (p, i) {
      return '<div class="sb-row' + (i === S.turn && !S.over ? ' is-turn' : '') + '">' +
        '<i class="dot p' + (i + 1) + '"></i>' +
        '<span class="nm">' + esc(p.name) + '</span>' +
        '<span class="val">' + t('jegi.combo') + ' ' + S.best[i] + '</span></div>';
    }).join('');
  }

  function arenaSize() {
    return { w: R.arena.clientWidth, h: R.arena.clientHeight || 340 };
  }

  function zoneBounds() {
    var h = arenaSize().h;
    return { top: h - 152, bottom: h - 62 };
  }

  function place() {
    R.jegi.style.left = S.x + 'px';
    R.jegi.style.top = S.y + 'px';
    R.jegi.style.transform = 'translate(-50%,-50%) rotate(' + Math.max(-24, Math.min(24, S.vx / 6)) + 'deg)';
  }

  function setCombo(n) {
    R.combo.innerHTML = n + '<small>' + t('jegi.combo') + '</small>';
  }

  function msg(html) { R.msg.innerHTML = html; }

  function pop(text, cls) {
    var p = document.createElement('div');
    p.className = 'pop';
    p.textContent = text;
    p.style.color = cls || '';
    R.arena.appendChild(p);
    setTimeout(function () { p.remove(); }, 800);
  }

  function resetJegi(start) {
    var s = arenaSize();
    S.x = s.w / 2;
    S.y = start ? Math.max(56, s.h * 0.2) : s.h * 0.35;
    S.vx = 0;
    S.vy = start ? 60 : 220;
    place();
  }

  /* ---------- side (turn) ---------- */
  function beginTurn() {
    if (S.over || S.destroyed) return;
    S.combo = 0;
    S.best[S.turn] = S.best[S.turn] || 0;
    S.misses = 0;
    S.live = false;
    S.waiting = true;
    hud();
    setCombo(0);
    resetJegi(true);
    R.wind.textContent = '';
    R.wind.hidden = true;
    msg('<b>' + esc(cur().name) + '</b> · ' + (cur().isAI ? t('common.turn') : t('jegi.startMsg')));
    R.hint.hidden = cur().isAI;
    if (cur().isAI) aiTurn();
  }

  function startPlay() {
    if (!S.waiting) return;
    S.waiting = false;
    S.live = true;
    S.combo = 0;
    resetJegi(false);
    msg(t('jegi.kickMsg'));
    KG.audio.play('jegiKick');
    lastT = performance.now();
    step(lastT);
  }

  function step(now) {
    if (!S.live || S.destroyed || S.over) return;
    var dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    var size = arenaSize();
    var g = 980 + Math.min(S.combo, 24) * 22;
    S.vy += g * dt;
    S.y += S.vy * dt;
    S.x += S.vx * dt;
    if (S.x < 34) { S.x = 34; S.vx = Math.abs(S.vx) * 0.6; }
    if (S.x > size.w - 34) { S.x = size.w - 34; S.vx = -Math.abs(S.vx) * 0.6; }
    place();
    var z = zoneBounds();
    R.zone.classList.toggle('hot', S.y > z.top && S.y < z.bottom && S.vy > 0);
    if (S.y > size.h - 44) { miss(); return; }
    raf = requestAnimationFrame(step);
  }

  function kick() {
    S.vy = -(600 + Math.min(S.combo, 24) * 16);
    S.vx = (Math.random() - 0.5) * (60 + Math.min(S.combo, 20) * 5);
    S.combo += 1;
    if (S.combo > (S.best[S.turn] || 0)) S.best[S.turn] = S.combo;
    setCombo(S.combo);
    hud();
    KG.audio.play('jegiKick', S.combo);
    pop('+' + S.combo);
    if (S.combo % 5 === 0) {
      var dirs = ['→', '←'];
      R.wind.textContent = t('jegi.wind') + ' ' + dirs[Math.floor(Math.random() * 2)];
      R.wind.hidden = false;
      R.wind.style.opacity = '.95';
      KG.audio.play('combo', S.combo);
      if (!cur().isAI) say('say.jegiCombo', { delay: 90 });
    } else {
      R.wind.style.opacity = '.55';
    }
  }

  function tap() {
    if (!S.live) {
      if (S.waiting) { if (!cur().isAI) startPlay(); }
      return;
    }
    if (S.lockUntil && performance.now() < S.lockUntil) return;
    var z = zoneBounds();
    if (S.y > z.top && S.y < z.bottom && S.vy > 0) {
      kick();
    } else {
      S.lockUntil = performance.now() + 330;
      pop('!', 'rgba(43,106,143,.8)');
      KG.audio.play('tick');
    }
  }

  function miss() {
    S.live = false;
    stopRaf();
    S.misses += 1;
    R.zone.classList.remove('hot');
    KG.audio.play('fail');
    pop('✕', '#8f2822');
    if (!cur().isAI) say('say.jegiMiss', { delay: 110 });
    if (S.misses >= 3) {
      msg('<b>' + t('jegi.turnEnd', { name: esc(cur().name), n: S.best[S.turn] || 0 }) + '</b>');
      setTimeout(function () { if (!S.destroyed && !S.over) nextPlayer(); }, 1000);
    } else {
      msg(t('jegi.miss') + ' · ' + S.misses + '/3');
      S.waiting = true;
      setTimeout(function () {
        if (S.destroyed || S.over || S.live) return;
        S.waiting = false;
        S.live = true;
        resetJegi(false);
        lastT = performance.now();
        step(lastT);
      }, 700);
    }
  }

  function nextPlayer() {
    if (S.over) return;
    S.turn += 1;
    if (S.turn >= S.players.length) { finish(); return; }
    beginTurn();
  }

  function aiTurn() {
    S.live = false;
    S.waiting = false;
    var run = function () {
      if (S.destroyed || S.over) return;
      if (S.misses >= 3) {
        msg('<b>' + t('jegi.turnEnd', { name: esc(cur().name), n: S.best[S.turn] || 0 }) + '</b>');
        setTimeout(function () { if (!S.destroyed && !S.over) nextPlayer(); }, 900);
        return;
      }
      resetJegi(false);
      S.live = true;
      var startCombo = S.combo;
      var maxRally = 6 + Math.floor(Math.random() * 10);
      var rally = 0;
      var kickStep = function () {
        if (S.destroyed || S.over) return;
        rally += 1;
        S.combo += 1;
        if (S.combo > (S.best[S.turn] || 0)) S.best[S.turn] = S.combo;
        setCombo(S.combo);
        hud();
        KG.audio.play('jegiKick');
        resetJegi(false);
        if (rally >= maxRally) {
          S.misses += 1;
          S.live = false;
          KG.audio.play('fail');
          pop('✕', '#8f2822');
          msg(t('jegi.miss') + ' · ' + S.misses + '/3');
          setTimeout(run, 700);
        } else {
          setTimeout(kickStep, 520 + Math.random() * 240);
        }
      };
      setTimeout(kickStep, 600);
    };
    msg('<b>' + esc(cur().name) + '</b> ' + t('common.turn'));
    setTimeout(run, 700);
  }

  function finish() {
    S.over = true;
    stopRaf(); clearTimers();
    var order = S.players.map(function (p, i) { return { idx: i, name: p.name, score: S.best[i] || 0 }; })
      .sort(function (a, b) { return b.score - a.score; });
    var ranking = order.map(function (o) {
      return { idx: o.idx, name: o.name, score: o.score, scoreKind: 'combo' };
    });
    setTimeout(function () { if (S && S.ctx) S.ctx.finish(ranking, {}); }, 500);
  }

  /* ---------- mount ---------- */
  function mount(root, ctx) {
    S = {
      ctx: ctx,
      players: ctx.players,
      turn: 0,
      best: ctx.players.map(function () { return 0; }),
      combo: 0,
      misses: 0,
      x: 0,
      y: 40,
      vx: 0,
      vy: 0,
      live: false,
      waiting: true,
      over: false,
      destroyed: false
    };

    root.innerHTML =
      '<div class="game-wrap">' +
        '<div class="game-head">' +
          '<h2>🪶 ' + t('jegi.name') + '</h2>' +
          '<button class="round-chip" id="jg-rules">📖 ' + t('common.rules') + '</button>' +
        '</div>' +
        '<div class="scoreboard" id="jg-sb"></div>' +
        '<div class="jg-stage">' +
          '<div class="jg-arena" id="jg-arena">' +
            '<div class="jg-horizon"></div>' +
            '<div class="jg-zone" id="jg-zone" style="bottom:62px;height:90px"><span>' + t('jegi.tapHint') + '</span></div>' +
            '<div class="jg-foot"></div>' +
            '<div class="jg-jegi" id="jg-jegi">' +
              '<div class="feathers"><i></i><i></i><i></i></div>' +
              '<div class="coin"></div>' +
            '</div>' +
            '<div class="jg-combo" id="jg-combo">0<small>' + t('jegi.combo') + '</small></div>' +
            '<div class="jg-wind" id="jg-wind"></div>' +
            '<div class="jg-tap-hint" id="jg-hint">' + t('jegi.tapHint') + '</div>' +
          '</div>' +
          '<div class="gg-msg" id="jg-msg"></div>' +
        '</div>' +
        '<p class="hint center mt8">' + t('jegi.ruleNote') + '</p>' +
      '</div>';

    R = {
      sb: root.querySelector('#jg-sb'),
      arena: root.querySelector('#jg-arena'),
      jegi: root.querySelector('#jg-jegi'),
      zone: root.querySelector('#jg-zone'),
      combo: root.querySelector('#jg-combo'),
      wind: root.querySelector('#jg-wind'),
      hint: root.querySelector('#jg-hint'),
      msg: root.querySelector('#jg-msg'),
      root: root
    };

    R.arena.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      KG.audio.unlock();
      tap();
    });
    root.querySelector('#jg-rules').addEventListener('click', function () { KG.audio.play('tap'); KG.ui.openRules('jegi'); });

    hud();
    resetJegi(true);
    beginTurn();
  }

  KG.games.jegi = {
    id: 'jegi',
    start: mount,
    relocalize: function () {
      if (!S || !R.root) return;
      hud();
      setCombo(S.combo);
      var rb = R.root.querySelector('#jg-rules');
      if (rb) rb.textContent = '📖 ' + t('common.rules');
      var title = R.root.querySelector('.game-head h2');
      if (title) title.textContent = '🪶 ' + t('jegi.name');
      var note = R.root.querySelector('.hint');
      if (note) note.textContent = t('jegi.ruleNote');
      if (R.hint) R.hint.textContent = t('jegi.tapHint');
    },
    destroy: function () {
      if (S) S.destroyed = true;
      stopRaf(); clearTimers();
      S = null;
    }
  };
})(window);
