/* K-전통놀이 아케이드 — 공기놀이 (1단~5단 꺾기 타이밍) */
(function (global) {
  'use strict';
  var t = function (k, v) { return KG.t(k, v); };
  var esc = function (s) { return KG.ui.escapeHtml(s); };
  var say = function (k, o) { try { return KG.ui.say(k, o); } catch (e) { return ''; } };

  var STAGES = [
    { lv: 1, n: 1, dur: 2100 },
    { lv: 1, n: 1, dur: 2000 },
    { lv: 1, n: 1, dur: 1900 },
    { lv: 1, n: 1, dur: 1800 },
    { lv: 2, n: 2, dur: 1800 },
    { lv: 2, n: 2, dur: 1650 },
    { lv: 3, n: 3, dur: 1600 },
    { lv: 3, n: 1, dur: 1500 },
    { lv: 4, n: 4, dur: 1450 },
    { lv: 5, n: 0, dur: 0, flip: true }
  ];

  var S = null, R = {}, raf = null, stageApi = null, timers = [];

  function sleep(ms) { return new Promise(function (r) { timers.push(setTimeout(r, ms)); }); }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }
  function stopRaf() { if (raf) { cancelAnimationFrame(raf); raf = null; } }
  function cur() { return S.players[S.turn]; }

  function hud() {
    R.sb.innerHTML = S.players.map(function (p, i) {
      return '<div class="sb-row' + (i === S.turn && !S.over ? ' is-turn' : '') + '">' +
        '<i class="dot p' + (i + 1) + '"></i>' +
        '<span class="nm">' + esc(p.name) + '</span>' +
        '<span class="val">' + S.scores[i] + ' · ' + t('gonggi.s' + Math.min(5, Math.max(1, S.level[i]))) + '</span></div>';
    }).join('');
  }

  function msg(html) { R.msg.innerHTML = html; }

  function progress() {
    var chips = [1, 2, 3, 4, 5].map(function (lv) {
      var cls = '';
      if (S.turnDone) return '<span class="' + (S.level[S.turn] > lv ? 'done' : (S.level[S.turn] === lv ? 'on' : '')) + '">' + t('gonggi.s' + lv) + '</span>';
      if (S.level[S.turn] > lv) cls = 'done';
      else if (S.level[S.turn] === lv) cls = 'on';
      return '<span class="' + cls + '">' + t('gonggi.s' + lv) + '</span>';
    }).join('');
    R.progress.innerHTML = chips;
    var lives = '';
    for (var i = 0; i < 3; i++) lives += '<span class="' + (i < S.fouls ? 'off' : '') + '">❤</span>';
    R.hearts.innerHTML = lives;
  }

  function renderStones(n) {
    R.stones.innerHTML = '';
    for (var i = 0; i < n; i++) {
      var s = document.createElement('button');
      s.className = 'stone';
      s.type = 'button';
      s.setAttribute('aria-label', t('gonggi.tapHint'));
      s.innerHTML = '<span>' + (i + 1) + '</span>';
      s.addEventListener('click', function (e) {
        e.preventDefault();
        if (stageApi) stageApi.grab(this);
      });
      R.stones.appendChild(s);
    }
  }

  function resetArena() {
    R.stones.innerHTML = '';
    R.toss.classList.remove('live');
    R.timerBar.style.transform = 'scaleX(0)';
    R.flipWrap.hidden = true;
  }

  /* ---------- one toss ---------- */
  function runStage(st) {
    return new Promise(function (resolve) {
      var done = false, grabbed = 0, t0 = performance.now();
      var isFlip = !!st.flip;
      var autoT = 0, flipTimer = 0;

      renderStones(st.n);
      R.toss.style.setProperty('--toss-ms', (st.dur || 1500) + 'ms');
      R.toss.classList.remove('live');
      void R.toss.offsetWidth;
      R.toss.classList.add('live');
      KG.audio.play('gonggiToss');
      R.timerBar.style.transform = 'scaleX(1)';
      msg('<b>' + t('gonggi.tossMsg', { n: st.n }) + '</b>');

      var finish = function (ok) {
        if (done) return;
        done = true;
        stopRaf();
        stageApi = null;
        R.timerBar.style.transform = 'scaleX(0)';
        R.toss.classList.remove('live');
        clearTimeout(autoT);
        clearTimeout(flipTimer);
        resolve(ok);
      };

      if (isFlip) {
        R.flipWrap.hidden = false;
        msg('<b>' + t('gonggi.flipMsg') + '</b>');
        var period = 1150;
        var ft0 = performance.now();
        var flipStep = function (now) {
          if (done) return;
          var ph = ((now - ft0) % period) / period;
          R.flipNeedle.style.left = (ph * 100) + '%';
          raf = requestAnimationFrame(flipStep);
        };
        raf = requestAnimationFrame(flipStep);
        stageApi = {
          grab: function () {
            var pos = parseFloat(R.flipNeedle.style.left) || 0;
            var acc = Math.max(0, 100 - Math.abs(pos - 50) * 2);
            finish(acc >= 55);
          },
          auto: function (ok) { finish(ok); }
        };
        R.flipbar.onpointerdown = function (e) {
          e.preventDefault();
          if (stageApi) stageApi.grab();
        };
        R.arena.onpointerdown = function (e) {
          if (isFlip && stageApi) { e.preventDefault(); stageApi.grab(); }
        };
        flipTimer = setTimeout(function () { finish(false); }, 3200);
        if (cur().isAI) {
          setTimeout(function () {
            if (stageApi) stageApi.auto(Math.random() < 0.6);
          }, 900 + Math.random() * 600);
        }
        return;
      }

      var tick = function (now) {
        if (done) return;
        var left = 1 - (now - t0) / st.dur;
        R.timerBar.style.transform = 'scaleX(' + Math.max(0, left) + ')';
        if (left <= 0) { finish(false); return; }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);

      stageApi = {
        grab: function (btn) {
          if (done || btn.classList.contains('picked') || btn.classList.contains('gone')) return;
          btn.classList.add('picked');
          grabbed += 1;
          KG.audio.play('gonggiGrab');
          if (grabbed >= st.n) {
            KG.audio.play('gonggiCatch');
            setTimeout(function () { finish(true); }, 120);
          }
        },
        auto: function (ok) { finish(ok); }
      };

      if (cur().isAI) {
        var needMs = st.dur * (0.55 + Math.random() * 0.3);
        var btns = function () { return Array.prototype.slice.call(R.stones.querySelectorAll('.stone')); };
        var grabNext = function () {
          if (done) return;
          var list = btns().filter(function (b) { return !b.classList.contains('picked'); });
          if (!list.length) return;
          if (Math.random() < 0.06) { /* AI misses this stage */ autoT = setTimeout(function () { finish(false); }, 260); return; }
          list[0].classList.add('picked');
          KG.audio.play('gonggiGrab');
          grabbed++;
          if (grabbed >= st.n) {
            KG.audio.play('gonggiCatch');
            setTimeout(function () { finish(true); }, 120);
          } else {
            autoT = setTimeout(grabNext, 220);
          }
        };
        autoT = setTimeout(grabNext, needMs * 0.35);
      }
    });
  }

  /* ---------- turn ---------- */
  async function turnLoop() {
    S.fouls = 0;
    S.stageIdx = 0;
    S.score = 0;
    S.cleared = 0;
    S.level[S.turn] = 1;
    hud(); progress();
    msg('<b>' + esc(cur().name) + '</b> · ' + (cur().isAI ? t('common.turn') : t('gonggi.startMsg')));
    if (!cur().isAI) await sleep(700);
    while (!S.over && S.fouls < 3) {
      var st = STAGES[S.stageIdx];
      if (!st) break;
      S.level[S.turn] = st.lv;
      hud(); progress();
      var ok = await runStage(st);
      if (S.destroyed) return;
      resetArena();
      if (ok) {
        S.score += 10;
        S.cleared++;
        S.scores[S.turn] = S.score;
        hud();
        msg('<b>✋ ' + t('gonggi.success') + '</b> · ' + t('gonggi.stageClear', { s: t('gonggi.s' + st.lv) }));
        KG.audio.play('select');
        if (!cur().isAI) {
          if (st.flip) KG.audio.play('gonggiClear');
          say('say.ggSuccess', { delay: 120 });
        }
        S.stageIdx += 1;
        await sleep(420);
        if (S.stageIdx >= STAGES.length) {
          msg('<b>🎉 ' + t('gonggi.success') + '</b>');
          KG.audio.play('applause');
          if (!cur().isAI) say('say.ggAll', { delay: 150 });
          break;
        }
      } else {
        S.fouls += 1;
        hud(); progress();
        msg('<b>' + t('gonggi.foul') + '</b> · ' + t('gonggi.lives') + ' ' + (3 - S.fouls));
        KG.audio.play('fail');
        if (!cur().isAI) say('say.ggMiss', { delay: 120 });
        await sleep(700);
      }
    }
    await sleep(300);
    if (S.over || S.destroyed) return;
    msg(t('gonggi.turnEnd', { name: esc(cur().name) }));
    await sleep(800);
    nextPlayer();
  }

  function nextPlayer() {
    if (S.over) return;
    S.turn += 1;
    if (S.turn >= S.players.length) { finish(); return; }
    turnLoop();
  }

  function finish() {
    S.over = true;
    stopRaf(); clearTimers();
    var order = S.players.map(function (p, i) { return { idx: i, name: p.name, score: S.scores[i] }; })
      .sort(function (a, b) { return b.score - a.score; });
    var ranking = order.map(function (o) {
      return { idx: o.idx, name: o.name, score: o.score, scoreKind: 'points' };
    });
    setTimeout(function () { if (S && S.ctx) S.ctx.finish(ranking, {}); }, 500);
  }

  /* ---------- mount ---------- */
  function mount(root, ctx) {
    S = {
      ctx: ctx,
      players: ctx.players,
      turn: 0,
      scores: ctx.players.map(function () { return 0; }),
      level: ctx.players.map(function () { return 1; }),
      score: 0,
      cleared: 0,
      fouls: 0,
      stageIdx: 0,
      turnDone: false,
      over: false,
      destroyed: false
    };

    root.innerHTML =
      '<div class="game-wrap">' +
        '<div class="game-head">' +
          '<h2>🪨 ' + t('gonggi.name') + '</h2>' +
          '<button class="round-chip" id="gg-rules">📖 ' + t('common.rules') + '</button>' +
        '</div>' +
        '<div class="scoreboard" id="gg-sb"></div>' +
        '<div class="gg-stage">' +
          '<div class="gg-arena" id="gg-arena">' +
            '<div class="gg-timer"><i id="gg-timerbar"></i></div>' +
            '<div class="gg-toss" id="gg-toss"></div>' +
            '<div class="gg-hand"></div>' +
            '<div class="gg-stones" id="gg-stones"></div>' +
          '</div>' +
          '<div class="gg-msg" id="gg-msg"></div>' +
          '<div id="gg-flipwrap" hidden>' +
            '<div class="meter-label"><span>' + t('gonggi.s5') + '</span><span>' + t('common.tap') + '</span></div>' +
            '<div class="timing" id="gg-flipbar"><div class="timing-zone" style="left:40%;width:20%"></div><div class="timing-needle" id="gg-flipneedle"></div></div>' +
          '</div>' +
          '<div class="gg-progress" id="gg-progress"></div>' +
          '<div class="hearts" id="gg-hearts"></div>' +
        '</div>' +
        '<p class="hint center mt8">' + t('gonggi.ruleNote') + '</p>' +
      '</div>';

    R = {
      sb: root.querySelector('#gg-sb'),
      arena: root.querySelector('#gg-arena'),
      stones: root.querySelector('#gg-stones'),
      toss: root.querySelector('#gg-toss'),
      timerBar: root.querySelector('#gg-timerbar'),
      msg: root.querySelector('#gg-msg'),
      progress: root.querySelector('#gg-progress'),
      hearts: root.querySelector('#gg-hearts'),
      flipWrap: root.querySelector('#gg-flipwrap'),
      flipbar: root.querySelector('#gg-flipbar'),
      flipNeedle: root.querySelector('#gg-flipneedle'),
      root: root
    };
    R.arena.onpointerdown = null;

    root.querySelector('#gg-rules').addEventListener('click', function () { KG.audio.play('tap'); KG.ui.openRules('gonggi'); });

    hud(); progress();
    turnLoop();
  }

  KG.games.gonggi = {
    id: 'gonggi',
    start: mount,
    relocalize: function () {
      if (!S || !R.root) return;
      hud(); progress();
      var rb = R.root.querySelector('#gg-rules');
      if (rb) rb.textContent = '📖 ' + t('common.rules');
      var title = R.root.querySelector('.game-head h2');
      if (title) title.textContent = '🪨 ' + t('gonggi.name');
      var note = R.root.querySelector('.hint');
      if (note) note.textContent = t('gonggi.ruleNote');
    },
    destroy: function () {
      if (S) S.destroyed = true;
      stopRaf(); clearTimers();
      stageApi = null;
      S = null;
    }
  };
})(window);
