/* K-전통놀이 아케이드 — 앱 코어 (화면·로비·설정·결과·미션) */
(function (global) {
  'use strict';

  var t = function (k, v) { return KG.t(k, v); };
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var el = function (tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html !== undefined) n.innerHTML = html;
    return n;
  };

  KG.games = KG.games || {};

  var DEFAULT_NAMES = {
    ko: ['나', '친구 1', '친구 2', '친구 3'],
    en: ['Me', 'Friend 1', 'Friend 2', 'Friend 3']
  };

  function loadJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (e) { return fallback; }
  }

  var state = {
    players: [],
    count: (function () {
      try { var c = parseInt(localStorage.getItem('kg.count'), 10); return (c >= 1 && c <= 4) ? c : 2; } catch (e) { return 2; }
    })(),
    quickYut: false,
    preset: (function () {
      try { var p = localStorage.getItem('kg.preset'); return p === 'friends' ? 'friends' : 'family'; } catch (e) { return 'family'; }
    })(),
    currentGame: null,
    lastResult: null,
    savedNames: loadJSON('kg.names', null)
  };

  function defaultNames() {
    return (DEFAULT_NAMES[KG.i18n.lang] || DEFAULT_NAMES.ko).slice();
  }

  state.players = [0, 1, 2, 3].map(function (i) {
    var n = (state.savedNames && state.savedNames[i]) || defaultNames()[i];
    return { idx: i, name: n, isAI: false, color: 'p' + (i + 1) };
  });

  function saveNames() {
    try {
      localStorage.setItem('kg.names', JSON.stringify(state.players.map(function (p) { return p.name; })));
    } catch (e) {}
  }

  /* ---------------- screen + sheet + toast ---------------- */

  var activeScreen = 'lobby';

  function showScreen(name) {
    activeScreen = name;
    ['lobby', 'game', 'result'].forEach(function (s) {
      var sec = document.getElementById('screen-' + s);
      if (!sec) return;
      sec.classList.toggle('is-active', s === name);
    });
    var back = document.getElementById('btn-back');
    back.hidden = (name === 'lobby');
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
    try { window.scrollTo(0, 0); } catch (e) {}
  }

  var sheetEl = null;
  function closeSheet() {
    if (sheetEl && sheetEl.parentNode) sheetEl.parentNode.removeChild(sheetEl);
    sheetEl = null;
  }
  function sheet(opts) {
    closeSheet();
    var back = el('div', 'sheet-backdrop');
    var box = el('div', 'sheet');
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.innerHTML =
      '<div class="sheet-grip"></div>' +
      (opts.title ? '<h2>' + opts.title + '</h2>' : '') +
      (opts.sub ? '<p class="sub">' + opts.sub + '</p>' : '') +
      '<div class="sheet-body"></div>' +
      '<div class="sheet-actions"></div>';
    var body = $('.sheet-body', box);
    if (typeof opts.body === 'function') opts.body(body);
    else if (typeof opts.body === 'string') body.innerHTML = opts.body;
    var actions = $('.sheet-actions', box);
    (opts.actions || []).forEach(function (a) {
      var b = el('button', 'btn ' + (a.cls || 'btn-ghost'), a.label);
      b.addEventListener('click', function () {
        if (a.onClick) a.onClick(box);
      });
      actions.appendChild(b);
    });
    if (!opts.actions || !opts.actions.length) actions.remove();
    back.addEventListener('click', function (e) {
      if (e.target === back && opts.dismissible !== false) {
        closeSheet();
        if (opts.onClose) opts.onClose();
      }
    });
    back.appendChild(box);
    document.getElementById('sheet-root').appendChild(back);
    sheetEl = back;
    return box;
  }

  var toastTimer = null;
  function toast(msg) {
    var n = document.getElementById('toast');
    n.textContent = msg;
    n.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { n.classList.remove('is-on'); }, 2100);
  }

  /* ---------------- speech bubble (귀여운 말풍선) ---------------- */

  var bubbleEl = null, bubbleTimer = null, bubbleCleanTimer = null;
  function bubble(text, opts) {
    opts = opts || {};
    if (!text) return;
    var root = document.getElementById('bubble-root');
    if (!root) {
      root = el('div');
      root.id = 'bubble-root';
      root.setAttribute('aria-live', 'polite');
      document.body.appendChild(root);
    }
    if (bubbleEl && bubbleEl.parentNode) bubbleEl.parentNode.removeChild(bubbleEl);
    clearTimeout(bubbleCleanTimer);
    var b = el('div', 'bubble' + (opts.cls ? ' ' + opts.cls : ''));
    b.innerHTML = '<span>' + escapeHtml(text) + '</span>';
    root.appendChild(b);
    bubbleEl = b;
    void b.offsetWidth;
    b.classList.add('is-on');
    clearTimeout(bubbleTimer);
    var ttl = opts.ms || (1500 + Math.min(1500, String(text).length * 50));
    bubbleTimer = setTimeout(function () {
      if (!b.parentNode) return;
      b.classList.remove('is-on');
      b.classList.add('is-off');
      bubbleCleanTimer = setTimeout(function () {
        if (b.parentNode) b.parentNode.removeChild(b);
        if (bubbleEl === b) bubbleEl = null;
      }, 320);
    }, ttl);
  }

  /* 말풍선 + 음성(가능한 기기에서) 한 번에 */
  function say(key, opts) {
    var lines = [];
    try { lines = KG.i18n.list(key); } catch (e) { lines = []; }
    if (!lines.length) return '';
    var text = KG.audio.say(lines, opts);
    if (text) bubble(text, opts);
    return text;
  }

  /* ---------------- lobby ---------------- */

  var GAME_LIST = [
    { id: 'yut', emoji: '🎲', key: 'yut', art: '🥢' },
    { id: 'ddakji', emoji: '🟦', key: 'ddakji', art: '🟦' },
    { id: 'gonggi', emoji: '🪨', key: 'gonggi', art: '🪨' },
    { id: 'jegi', emoji: '🪶', key: 'jegi', art: '🪶' }
  ];

  function playerStrip() {
    return state.players.slice(0, state.count).map(function (p) {
      return '<span class="mini-player"><i class="dot ' + p.color + '"></i>' + escapeHtml(p.name) + '</span>';
    }).join('');
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  /* 로비 하단 "준비 중" 섹션 — 영문 모드에서는 비워서 깔끔하게 보여 준다 */
  function storeBlock() {
    if (KG.i18n.lang === 'en') return '';
    return (
      '<div class="section-title">' + t('lobby.storeTitle') + '<small>' + t('lobby.storeSub') + '</small></div>' +
      '<div class="store-card">' +
        '<span class="store-icon" aria-hidden="true">📘</span>' +
        '<div class="store-body"><h4>' + t('lobby.ebook') + ' <span class="soon">' + t('lobby.soon') + '</span></h4><p>' + t('lobby.ebookDesc') + '</p></div>' +
      '</div>' +
      '<div class="store-card">' +
        '<span class="store-icon" aria-hidden="true">🎁</span>' +
        '<div class="store-body"><h4>' + t('lobby.kit') + ' <span class="soon">' + t('lobby.soon') + '</span></h4><p>' + t('lobby.kitDesc') + '</p></div>' +
      '</div>' +
      '<div class="store-card">' +
        '<span class="store-icon" aria-hidden="true">🤝</span>' +
        '<div class="store-body"><h4>' + t('lobby.ad') + ' <span class="soon">' + t('lobby.soon') + '</span></h4><p>' + t('lobby.adDesc') + '</p></div>' +
      '</div>'
    );
  }

  function renderLobby() {
    var sec = document.getElementById('screen-lobby');
    var cards = GAME_LIST.map(function (g) {
      return (
        '<button class="game-card" data-game="' + g.id + '" aria-label="' + escapeHtml(t(g.key + '.name')) + '">' +
          '<span class="game-art" aria-hidden="true">' + g.art + '</span>' +
          '<span class="game-meta">' +
            '<h3>' + g.emoji + ' ' + t(g.key + '.name') + '</h3>' +
            '<p>' + t(g.key + '.desc') + '</p>' +
            '<span class="game-tags"><em class="tag">' + t(g.key + '.tag1') + '</em><em class="tag warm">' + t(g.key + '.tag2') + '</em></span>' +
          '</span>' +
          '<span class="game-arrow" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span>' +
        '</button>'
      );
    }).join('');

    sec.innerHTML =
      '<div class="wrap">' +
        '<div class="hero">' +
          '<span class="kicker">' + t('lobby.kicker') + '</span>' +
          '<h1>' + t('lobby.hero1') + '<br><span class="accent">' + t('lobby.hero2') + '</span></h1>' +
          '<div class="hero-brush"></div>' +
          '<p class="lead">' + t('lobby.lead').replace(/\n/g, '<br>') + '</p>' +
          '<div class="hero-marks" aria-hidden="true"><span>🎲</span><span>🟦</span><span>🪨</span><span>🪶</span></div>' +
        '</div>' +

        '<div class="section-title">' + t('lobby.players') + '<small>' + t('lobby.playersSub') + '</small></div>' +
        '<div class="players-row">' + playerStrip() +
          '<button class="btn btn-ghost btn-sm" id="edit-players">' + t('lobby.changePlayers') + '</button>' +
        '</div>' +

        '<div class="section-title">' + t('lobby.pickGame') + '<small>' + t('lobby.pickGameSub') + '</small></div>' +
        '<div class="game-grid">' + cards + '</div>' +

        '<div class="section-title">' + t('lobby.how') + '</div>' +
        '<ol class="how-strip">' +
          '<li><b>1</b>' + t('lobby.how1') + '</li>' +
          '<li><b>2</b>' + t('lobby.how2') + '</li>' +
          '<li><b>3</b>' + t('lobby.how3') + '</li>' +
        '</ol>' +

        storeBlock() +

        '<div class="btn-row mt16"><button class="btn btn-ghost btn-sm" id="open-missions">' + t('result.addOwn') + '</button></div>' +
        '<div class="site-foot"><b>' + t('lobby.foot') + '</b><br>' + t('lobby.foot2') + '</div>' +
      '</div>';

    sec.querySelectorAll('.game-card').forEach(function (c) {
      c.addEventListener('click', function () {
        KG.audio.play('tap');
        openSetup(c.getAttribute('data-game'));
      });
    });
    var ep = $('#edit-players', sec);
    if (ep) ep.addEventListener('click', function () { KG.audio.play('tap'); openPlayerSheet(); });
    var om = $('#open-missions', sec);
    if (om) om.addEventListener('click', function () { KG.audio.play('tap'); openMissionManager(); });
  }

  /* ---------------- player setup ---------------- */

  function openPlayerSheet() {
    openSetup(state.currentGame || 'yut', true);
  }

  function openSetup(gameId, playersOnly) {
    var game = KG.games[gameId];
    var isYut = gameId === 'yut' && !playersOnly;
    var count = state.count;
    var editing = state.players.slice();

    var box = sheet({
      title: playersOnly ? t('lobby.changePlayers') : t('setup.title'),
      sub: t('setup.sub'),
      body: function (body) {
        body.innerHTML =
          '<div class="count-picker" id="count-picker"></div>' +
          '<div class="name-list" id="name-list"></div>' +
          (isYut ? '<div class="opt-row"><div class="opt-label">' + t('setup.quick') + '<small>' + t('setup.quickDesc') + '</small></div><button class="switch' + (state.quickYut ? ' is-on' : '') + '" id="quick-sw" role="switch" aria-checked="' + (state.quickYut ? 'true' : 'false') + '"><span class="sr-only">' + t('setup.quick') + '</span></button></div>' : '') +
          (game ? '<p class="hint mt12">' + t(gameId + '.desc') + '</p>' : '');
      },
      actions: playersOnly ? [
        { label: t('common.ok'), cls: 'btn-primary', onClick: function () { applyNames(); closeSheet(); renderLobby(); } }
      ] : [
        { label: t('common.cancel'), cls: 'btn-ghost', onClick: function () { closeSheet(); } },
        { label: t('setup.start'), cls: 'btn-primary', onClick: function () { applyNames(); closeSheet(); startGame(gameId); } }
      ]
    });

    var picker = $('#count-picker', box);
    var list = $('#name-list', box);

    function applyNames(silent) {
      state.count = count;
      state.players = [0, 1, 2, 3].map(function (_, i) {
        var p = editing[i] || {};
        return {
          idx: i,
          name: (i < count ? ((p.name || '').trim() || defaultNames()[i]) : (p.name || defaultNames()[i])),
          isAI: false,
          color: 'p' + (i + 1)
        };
      });
      try { localStorage.setItem('kg.count', String(count)); } catch (e) {}
      saveNames();
      if (!silent) KG.audio.play('select');
      renderLobby();
    }

    function drawCount() {
      picker.innerHTML = '';
      [1, 2, 3, 4].forEach(function (n) {
        var b = el('button', n === count ? 'is-on' : '');
        b.innerHTML = (n === 1 ? t('setup.one') : t('setup.' + ['', 'one', 'two', 'three', 'four'][n])) +
          (isYut ? '<small>' + t('setup.default25', { n: state.quickYut ? 2 : 4 }) + '</small>' : (n === 1 ? '<small>' + t('setup.oneSub') + '</small>' : ''));
        b.addEventListener('click', function () {
          count = n;
          editing = editing.slice(0, 4);
          KG.audio.play('tap');
          drawCount();
          drawNames();
        });
        picker.appendChild(b);
      });
    }

    function drawNames() {
      list.innerHTML = '';
      for (var i = 0; i < count; i++) {
        if (!editing[i]) editing[i] = { name: defaultNames()[i], isAI: i === 1 && count === 1, color: 'p' + (i + 1) };
      }
      editing.forEach(function (p, i) { p.isAI = (count === 1 && i === 1); });
      for (var j = 0; j < count; j++) {
        (function (i) {
          var row = el('div', 'name-row');
          var dot = el('i', 'dot p' + (i + 1));
          var input = el('input');
          input.type = 'text';
          input.value = editing[i].name || '';
          input.maxLength = 12;
          input.placeholder = t('setup.namePh');
          input.setAttribute('aria-label', t('common.you') + ' ' + (i + 1));
          input.addEventListener('input', function () { editing[i].name = input.value; });
          row.appendChild(dot);
          row.appendChild(input);
          if (count === 1 && i === 0) {
            var y = el('span', 'ai-badge', t('common.ai'));
            y.style.visibility = 'hidden';
            row.appendChild(y);
          }
          if (editing[i].isAI) {
            input.value = t('common.ai');
            input.disabled = true;
            row.appendChild(el('span', 'ai-badge', t('common.ai')));
          }
          list.appendChild(row);
        })(j);
      }
      // AI row for solo play
      if (count === 1) {
        var row = el('div', 'name-row');
        row.innerHTML = '<i class="dot p2"></i><input type="text" value="' + t('common.ai') + '" disabled><span class="ai-badge">' + t('common.ai') + '</span>';
        list.appendChild(row);
      }
    }

    drawCount();
    drawNames();

    var qs = $('#quick-sw', box);
    if (qs) {
      qs.addEventListener('click', function () {
        state.quickYut = !state.quickYut;
        qs.classList.toggle('is-on', state.quickYut);
        qs.setAttribute('aria-checked', state.quickYut ? 'true' : 'false');
        KG.audio.play('tap');
        drawCount();
      });
    }
  }

  /* ---------------- game launch ---------------- */

  function startGame(gameId) {
    var game = KG.games[gameId];
    if (!game) { toast(t('common.notReady')); return; }
    state.currentGame = gameId;
    var root = document.getElementById('game-root');
    root.innerHTML = '';
    showScreen('game');
    var players = state.players.slice(0, state.count).map(function (p) { return Object.assign({}, p); });
    if (players.length === 1) {
      players.push({ idx: 1, name: t('common.ai'), isAI: true, color: 'p2' });
    }
    var ctx = {
      gameId: gameId,
      players: players,
      quick: state.quickYut,
      root: root,
      finish: function (ranking, meta) {
        finishGame(gameId, ranking, meta);
      },
      quit: quitGame,
      toast: toast,
      say: say,
      bubble: bubble,
      relocalize: function () {}
    };
    try {
      game.start(root, ctx);
    } catch (e) {
      console.error(e);
      toast(t('common.startFail'));
      showScreen('lobby');
    }
  }

  function quitGame() {
    try { KG.audio.cancelSpeech(); } catch (e) {}
    if (state.currentGame && KG.games[state.currentGame] && KG.games[state.currentGame].destroy) {
      try { KG.games[state.currentGame].destroy(); } catch (e) {}
    }
    document.getElementById('game-root').innerHTML = '';
    state.currentGame = null;
    renderLobby();
    showScreen('lobby');
  }

  function confirmQuit() {
    if (activeScreen === 'game') {
      sheet({
        title: t('common.quit'),
        sub: t('common.quitDesc'),
        actions: [
          { label: t('common.quitNo'), cls: 'btn-primary', onClick: function () { closeSheet(); } },
          { label: t('common.quitYes'), cls: 'btn-ghost', onClick: function () { closeSheet(); quitGame(); } }
        ]
      });
    } else if (activeScreen === 'result') {
      state.lastResult = null;
      renderLobby();
      showScreen('lobby');
    } else {
      renderLobby();
      showScreen('lobby');
    }
  }

  /* ---------------- result + missions ---------------- */

  function rankEntries(ranking) {
    return ranking.map(function (r, i) {
      var p = state.players[r.idx] || {};
      return {
        name: r.name || p.name || ('P' + (r.idx + 1)),
        color: 'p' + ((r.idx || 0) + 1),
        scoreNum: typeof r.score === 'number' ? r.score : null,
        scoreKind: r.scoreKind || '',
        scoreText: r.scoreText || '',
        note: r.note || '',
        pos: i
      };
    });
  }

  function scoreLabel(e) {
    var n = e.scoreNum;
    switch (e.scoreKind) {
      case 'flips': return t('ddakji.flips', { n: n });
      case 'points': return t('result.points', { n: n });
      case 'combo': return t('jegi.combo') + ' ' + n;
      case 'place': return n > 0 ? t('result.yutRank', { n: n }) : t('result.notFinished');
      default: return e.scoreText || (n !== null ? t('result.points', { n: n }) : '');
    }
  }

  function finishGame(gameId, ranking, meta) {
    state.currentGame = null;
    var entries = rankEntries(ranking);
    state.lastResult = { gameId: gameId, entries: entries, meta: meta || {} };
    renderResult();
    showScreen('result');
    setTimeout(function () { KG.audio.play('win'); }, 120);
    say('say.win', { delay: 700 });
  }

  function renderResult() {
    var res = state.lastResult;
    if (!res) { renderLobby(); showScreen('lobby'); return; }
    var entries = res.entries;
    var sec = document.getElementById('screen-result');
    var top = entries[0];
    var last = entries[entries.length - 1];
    var allSame = entries.length > 1 && entries.every(function (e) { return e.scoreNum === top.scoreNum; });
    var noLoser = entries.length < 2 || allSame;
    var loser = noLoser ? null : last;

    var rows = entries.map(function (e, i) {
      var cls = 'rank-row';
      if (i === 0 && entries.length > 1) cls += ' first';
      if (loser && i === entries.length - 1) cls += ' last';
      var badge = '';
      if (i === 0 && entries.length > 1) badge = '<span class="winner-badge">' + t('common.winner') + '</span>';
      if (loser && i === entries.length - 1) badge = '<span class="loser-badge">' + t('common.loser') + '</span>';
      return '<div class="' + cls + '" style="animation-delay:' + (i * 70) + 'ms">' +
        '<span class="pos">' + (i === 0 ? '🏆' : (i + 1)) + '</span>' +
        '<span class="dot ' + e.color + '"></span>' +
        '<span class="nm">' + escapeHtml(e.name) + (e.note ? '<small>' + escapeHtml(e.note) + '</small>' : '') + '</span>' +
        (e.scoreNum !== null ? '<span class="sc">' + escapeHtml(scoreLabel(e)) + '</span>' : '') +
        badge +
        '</div>';
    }).join('');

    sec.innerHTML =
      '<div class="wrap">' +
        '<div class="res-hero">' +
          '<div class="res-crown">' + (noLoser ? '🤝' : '🏆') + '</div>' +
          '<h2 class="res-title">' + (noLoser ? t('result.noLoser') : t('result.winnerIs', { name: escapeHtml(top.name) })) + '</h2>' +
          '<p class="res-sub">' + t('result.done') + (loser ? ' · ' + t('result.loserIs', { name: escapeHtml(loser.name) }) : '') + '</p>' +
        '</div>' +
        '<div class="rank-list">' + rows + '</div>' +
        (loser ? missionBoxHtml(loser) : '') +
        '<div class="btn-row mt16">' +
          '<button class="btn btn-ghost" id="res-replay">' + t('result.replay') + '</button>' +
          '<button class="btn btn-primary" id="res-lobby">' + t('common.lobby') + '</button>' +
        '</div>' +
      '</div>';

    var replay = $('#res-replay', sec);
    if (replay) replay.addEventListener('click', function () {
      KG.audio.play('tap');
      var gid = res.gameId;
      state.lastResult = null;
      startGame(gid);
    });
    var lobbyBtn = $('#res-lobby', sec);
    if (lobbyBtn) lobbyBtn.addEventListener('click', function () {
      KG.audio.play('tap');
      state.lastResult = null;
      renderLobby();
      showScreen('lobby');
    });
    if (loser) bindMissionBox(sec, loser);
  }

  function missionBoxHtml(loser) {
    var preset = state.preset;
    return '<div class="mission-box" id="mission-box">' +
      '<div class="mission-head">' +
        '<h3>🎯 ' + t('result.missionTitle') + '</h3>' +
        '<span class="who">' + escapeHtml(t('result.missionWho', { name: loser.name })) + '</span>' +
      '</div>' +
      '<div class="preset-tabs" id="preset-tabs">' +
        '<button data-preset="family" class="' + (preset === 'family' ? 'is-on' : '') + '">👨‍👩‍👧 ' + t('result.presetFamily') + '</button>' +
        '<button data-preset="friends" class="' + (preset === 'friends' ? 'is-on' : '') + '">🥂 ' + t('result.presetFriends') + '</button>' +
      '</div>' +
      '<div class="roulette" id="roulette">' +
        '<div><div class="r-text" id="roulette-text">' + t('result.missionHint') + '</div>' +
        '<div class="r-sub" id="roulette-sub"></div></div>' +
      '</div>' +
      '<div class="mission-actions">' +
        '<button class="btn btn-primary" id="draw-btn">🎲 ' + t('result.draw') + '</button>' +
        '<button class="btn btn-ghost" id="manage-btn">' + t('result.addOwn') + '</button>' +
      '</div>' +
    '</div>';
  }

  function bindMissionBox(sec, loser) {
    var drawBtn = $('#draw-btn', sec);
    var roulette = $('#roulette', sec);
    var text = $('#roulette-text', sec);
    var sub = $('#roulette-sub', sec);
    var drawing = false;

    sec.querySelectorAll('#preset-tabs button').forEach(function (b) {
      b.addEventListener('click', function () {
        state.preset = b.getAttribute('data-preset');
        try { localStorage.setItem('kg.preset', state.preset); } catch (e) {}
        KG.audio.play('tap');
        sec.querySelectorAll('#preset-tabs button').forEach(function (x) { x.classList.toggle('is-on', x === b); });
        roulette.classList.remove('is-done');
        text.textContent = t('result.missionHint');
        sub.textContent = '';
        drawBtn.innerHTML = '🎲 ' + t('result.draw');
      });
    });

    drawBtn.addEventListener('click', function () {
      if (drawing) return;
      drawing = true;
      var pool = KG.missions.pool(state.preset);
      if (!pool.length) pool = [t('result.missionHint')];
      roulette.classList.remove('is-done');
      roulette.classList.add('is-rolling');
      drawBtn.disabled = true;
      sub.textContent = t('result.drawing');
      KG.audio.play('drumroll');
      var ticks = 0;
      var timer = setInterval(function () {
        text.textContent = pool[Math.floor(Math.random() * pool.length)];
        ticks++;
        if (ticks % 3 === 0) KG.audio.play('tick');
      }, 70);
      setTimeout(function () {
        clearInterval(timer);
        var pick = KG.missions.random(state.preset, previousPick);
        previousPick = pick;
        roulette.classList.remove('is-rolling');
        roulette.classList.add('is-done');
        text.textContent = pick;
        sub.textContent = t('result.missionDone') + ' · ' + escapeHtml(loser.name);
        drawBtn.innerHTML = '🎲 ' + t('result.drawAgain');
        drawBtn.disabled = false;
        drawing = false;
        KG.audio.play('mission');
        setTimeout(function () { KG.audio.play('applause'); }, 380);
        say('say.missionWin', { delay: 260 });
      }, 1150);
    });
    var previousPick = null;

    var manage = $('#manage-btn', sec);
    if (manage) manage.addEventListener('click', function () { KG.audio.play('tap'); openMissionManager(); });
  }

  function openMissionManager() {
    var box = sheet({
      title: t('result.myMissions'),
      body: function (body) {
        body.innerHTML =
          '<div class="custom-list" id="custom-list"></div>' +
          '<div class="add-mission"><input type="text" id="mission-input" maxlength="60" placeholder="' + t('result.addPh') + '"><button class="btn btn-blue btn-sm" id="mission-add">' + t('result.add') + '</button></div>' +
          '<p class="hint mt12" id="mission-count"></p>';
        var list = $('#custom-list', body);
        var input = $('#mission-input', body);
        var countLabel = $('#mission-count', body);

        function draw() {
          var customs = KG.missions.custom;
          if (!customs.length) {
            list.innerHTML = '<p class="hint" style="text-align:center;padding:10px 0">' + t('result.noCustom') + '</p>';
          } else {
            list.innerHTML = customs.map(function (m) {
              return '<div class="custom-row" data-id="' + m.id + '"><span>' + escapeHtml(m.text) + '</span><button aria-label="' + t('result.delete') + '">×</button></div>';
            }).join('');
            list.querySelectorAll('.custom-row button').forEach(function (b) {
              b.addEventListener('click', function () {
                var id = b.parentNode.getAttribute('data-id');
                KG.missions.remove(id);
                KG.audio.play('fail');
                toast(t('result.deleted'));
                draw();
              });
            });
          }
          countLabel.textContent = (KG.i18n.lang === 'ko' ? '프리셋 ' + KG.missions.pool(state.preset).length + '개 · ' : KG.missions.pool(state.preset).length + ' missions in this preset · ') + (KG.i18n.lang === 'ko' ? '직접 추가 ' : 'custom ') + customs.length + (KG.i18n.lang === 'ko' ? '개' : '');
        }

        function add() {
          if (KG.missions.add(input.value)) {
            input.value = '';
            KG.audio.play('select');
            toast(t('result.added'));
            draw();
            if (state.lastResult) renderResult();
          }
        }
        $('#mission-add', body).addEventListener('click', add);
        input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); add(); } });
        draw();
      },
      actions: [{ label: t('common.close'), cls: 'btn-primary', onClick: function () { closeSheet(); if (state.lastResult) renderResult(); else renderLobby(); } }]
    });
    return box;
  }

  /* ---------------- rules ---------------- */

  function openRules(gameId) {
    var items = KG.i18n.list(gameId + '.rules').map(function (s, i) {
      return '<li><b>' + (i + 1) + '</b><span>' + s + '</span></li>';
    }).join('');
    sheet({
      title: '📖 ' + t(gameId + '.name') + ' · ' + t('common.rules'),
      sub: gameId === 'yut' ? t('yut.legend') : '',
      body: '<ul class="rule-list">' + items + '</ul><div class="rule-note">' + (KG.i18n.dict[KG.i18n.lang][gameId + '.ruleNote'] || '') + '</div>',
      actions: [{ label: t('common.ok'), cls: 'btn-primary', onClick: closeSheet }]
    });
  }

  /* ---------------- topbar wiring ---------------- */

  function initTopbar() {
    var langBtn = document.getElementById('btn-lang');
    var soundBtn = document.getElementById('btn-sound');

    function paintLang() {
      document.getElementById('lang-label').textContent = KG.i18n.lang === 'ko' ? 'KO' : 'EN';
      langBtn.setAttribute('aria-label', KG.i18n.lang === 'ko' ? 'Switch to English' : '한국어로 전환');
      var back = document.getElementById('btn-back');
      if (back) back.setAttribute('aria-label', t('common.back'));
    }
    function paintSound() {
      soundBtn.classList.toggle('is-muted', KG.audio.isMuted());
      soundBtn.setAttribute('aria-pressed', String(KG.audio.isMuted()));
      soundBtn.setAttribute('aria-label', KG.audio.isMuted() ? 'Sound off' : 'Sound on');
    }
    paintLang(); paintSound();

    langBtn.addEventListener('click', function () {
      KG.audio.play('tap');
      KG.i18n.setLang(KG.i18n.lang === 'ko' ? 'en' : 'ko');
      paintLang();
    });
    soundBtn.addEventListener('click', function () {
      var m = KG.audio.toggle();
      paintSound();
      if (!m) KG.audio.play('select');
    });
    document.getElementById('btn-back').addEventListener('click', confirmQuit);
    document.getElementById('brand-link').addEventListener('click', function (e) {
      e.preventDefault();
      if (activeScreen === 'lobby') return;
      confirmQuit();
    });

    document.addEventListener('kg:lang', function () {
      if (activeScreen === 'lobby') renderLobby();
      else if (activeScreen === 'result') renderResult();
      else if (activeScreen === 'game' && state.currentGame) {
        var g = KG.games[state.currentGame];
        if (g && g.relocalize) { try { g.relocalize(); } catch (err) { console.error(err); } }
      }
    });
  }

  /* ---------------- boot ---------------- */

  function boot() {
    KG.i18n.apply(document);   // 헤더 등 정적 마크업도 현재 언어로
    initTopbar();
    renderLobby();
    showScreen('lobby');
    // unlock audio on first interaction (iOS)
    var unlock = function () {
      KG.audio.unlock();
      document.removeEventListener('pointerdown', unlock);
      document.removeEventListener('touchstart', unlock);
    };
    document.addEventListener('pointerdown', unlock, { once: true, passive: true });
    document.addEventListener('touchstart', unlock, { once: true, passive: true });
  }

  global.KG = global.KG || {};
  Object.assign(global.KG, {
    state: state,
    ui: {
      showScreen: showScreen,
      sheet: sheet,
      closeSheet: closeSheet,
      toast: toast,
      bubble: bubble,
      say: say,
      openSetup: openSetup,
      openRules: openRules,
      openMissionManager: openMissionManager,
      escapeHtml: escapeHtml
    },
    renderLobby: renderLobby,
    say: say,
    bubble: bubble,
    startGame: startGame,
    showResult: finishGame,
    defaultNames: defaultNames,
    boot: boot
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(window);
