/* K-전통놀이 아케이드 — 윷놀이 (29칸 윷판 / 지름길 / 잡기 / 업기 / AI) */
(function (global) {
  'use strict';
  var t = function (k, v) { return KG.t(k, v); };
  var say = function (k, o) { try { return KG.ui.say(k, o); } catch (e) { return ''; } };

  var NODES = {
    0: { x: 0, y: 100 }, 1: { x: 20, y: 100 }, 2: { x: 40, y: 100 }, 3: { x: 60, y: 100 }, 4: { x: 80, y: 100 },
    5: { x: 100, y: 100 }, 6: { x: 100, y: 80 }, 7: { x: 100, y: 60 }, 8: { x: 100, y: 40 }, 9: { x: 100, y: 20 },
    10: { x: 100, y: 0 }, 11: { x: 80, y: 0 }, 12: { x: 60, y: 0 }, 13: { x: 40, y: 0 }, 14: { x: 20, y: 0 },
    15: { x: 0, y: 0 }, 16: { x: 0, y: 20 }, 17: { x: 0, y: 40 }, 18: { x: 0, y: 60 }, 19: { x: 0, y: 80 },
    20: { x: 80, y: 80 }, 21: { x: 60, y: 60 }, 24: { x: 50, y: 50 }, 22: { x: 40, y: 40 }, 23: { x: 20, y: 20 },
    25: { x: 80, y: 20 }, 26: { x: 60, y: 40 }, 27: { x: 40, y: 60 }, 28: { x: 20, y: 80 }
  };
  var D1 = [5, 20, 21, 24, 22, 23, 15];
  var D2 = [10, 25, 26, 24, 27, 28, 0];

  /* ---- graph distance to finish ---- */
  var DIST = (function () {
    var edges = {};
    function add(a, b) { (edges[a] = edges[a] || []).push(b); }
    for (var i = 0; i < 20; i++) add(i, (i + 1) % 20);
    for (var a = 0; a < D1.length - 1; a++) add(D1[a], D1[a + 1]);
    for (var b = 0; b < D2.length - 1; b++) add(D2[b], D2[b + 1]);
    add(24, 21); add(24, 26);
    // BFS on reverse edges from 0
    var rev = {};
    Object.keys(edges).forEach(function (k) {
      edges[k].forEach(function (to) { (rev[to] = rev[to] || []).push(+k); });
    });
    var dist = { 0: 0 }, queue = [0];
    while (queue.length) {
      var cur = queue.shift();
      (rev[cur] || []).forEach(function (from) {
        if (dist[from] === undefined) { dist[from] = dist[cur] + 1; queue.push(from); }
      });
    }
    dist[0] = 20;
    return dist;
  })();

  function distOf(node) { return DIST[node] === undefined ? 20 : DIST[node]; }

  function nextPos(s) {
    var n = s.node, r = s.route, d = s.dir || 1;
    if (r === 'd1') {
      var i = D1.indexOf(n), ni = i + (d >= 0 ? 1 : -1);
      if (ni >= D1.length) return { node: 16, route: 'o', dir: 1 };
      if (ni < 0) return { node: 4, route: 'o', dir: 1 };
      return { node: D1[ni], route: 'd1', dir: d };
    }
    if (r === 'd2') {
      var j = D2.indexOf(n), nj = j + (d >= 0 ? 1 : -1);
      if (nj >= D2.length) return { node: 0, route: 'o', dir: 1, finish: true };
      if (nj < 0) return { node: 9, route: 'o', dir: 1 };
      return { node: D2[nj], route: 'd2', dir: d };
    }
    if (n >= 19) return { node: 0, route: 'o', dir: 1, finish: true };
    return { node: n + 1, route: 'o', dir: 1 };
  }

  function prevPos(s) {
    var n = s.node, r = s.route, d = s.dir || 1;
    if (r === 'd1') {
      var i = D1.indexOf(n), ni = i - 1;
      if (ni < 0) return { node: 4, route: 'o', dir: 1 };
      return { node: D1[ni], route: 'd1', dir: d };
    }
    if (r === 'd2') {
      var j = D2.indexOf(n), nj = j - 1;
      if (nj < 0) return { node: 9, route: 'o', dir: 1 };
      return { node: D2[nj], route: 'd2', dir: d };
    }
    if (n === 0) return null;
    return { node: n - 1, route: 'o', dir: 1 };
  }

  function computePath(u, steps, backward) {
    var out = [], cur = { node: u.node, route: u.route, dir: u.dir };
    for (var i = 0; i < steps; i++) {
      var nxt = backward ? prevPos(cur) : nextPos(cur);
      if (!nxt) break;
      out.push(nxt);
      if (nxt.finish) break;
      cur = { node: nxt.node, route: nxt.route, dir: nxt.dir };
    }
    return out;
  }

  /* ---- module state ---- */
  var S = null, R = {}, timers = [];

  function sleep(ms) { return new Promise(function (res) { var id = setTimeout(res, ms); timers.push(id); }); }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }

  function px(n) { return 7 + NODES[n].x * 0.86; }
  function py(n) { return 7 + NODES[n].y * 0.86; }
  function esc(s) { return KG.ui.escapeHtml(s); }

  function cur() { return S.players[S.turn]; }

  function piecesLeft(p) {
    var done = 0;
    S.units[p].forEach(function (u) { if (u.done) done += u.count; });
    return S.pieces - done;
  }

  function drawBoard() {
    var svg = [];
    function bx(x) { return 7 + x * 0.86; }
    function by(y) { return 7 + y * 0.86; }
    var ring = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19]
      .map(function (n) { return (n === 0 ? 'M' : 'L') + bx(NODES[n].x) + ' ' + by(NODES[n].y); }).join(' ') + ' Z';
    svg.push('<path d="' + ring + '" fill="none" stroke="#8a6a3c" stroke-width="4.6" stroke-linejoin="round" opacity=".28"/>');
    svg.push('<path d="' + ring + '" fill="none" stroke="#5c4323" stroke-width="1.4" stroke-linejoin="round" opacity=".85"/>');
    [[5, 15], [10, 0]].forEach(function (pair) {
      var a = NODES[pair[0]], b = NODES[pair[1]];
      svg.push('<line x1="' + bx(a.x) + '" y1="' + by(a.y) + '" x2="' + bx(b.x) + '" y2="' + by(b.y) + '" stroke="#8a6a3c" stroke-width="3.4" opacity=".22"/>');
      svg.push('<line x1="' + bx(a.x) + '" y1="' + by(a.y) + '" x2="' + bx(b.x) + '" y2="' + by(b.y) + '" stroke="#5c4323" stroke-width="1" opacity=".7"/>');
    });
    Object.keys(NODES).forEach(function (key) {
      var n = +key, p = NODES[n];
      var isCorner = (n === 0 || n === 5 || n === 10 || n === 15);
      if (n === 24) {
        svg.push('<rect x="' + (bx(50) - 4.6) + '" y="' + (by(50) - 4.6) + '" width="9.2" height="9.2" rx="1.4" fill="#fff7e4" stroke="#5c4323" stroke-width="1.2" transform="rotate(45 ' + bx(50) + ' ' + by(50) + ')"/>');
        svg.push('<rect x="' + (bx(50) - 2.4) + '" y="' + (by(50) - 2.4) + '" width="4.8" height="4.8" rx=".8" fill="#b3372f" opacity=".55" transform="rotate(45 ' + bx(50) + ' ' + by(50) + ')"/>');
      } else if (isCorner) {
        svg.push('<rect x="' + (bx(p.x) - 4.2) + '" y="' + (by(p.y) - 4.2) + '" width="8.4" height="8.4" rx="1.6" fill="#f6e7c6" stroke="#5c4323" stroke-width="1.2"/>');
      } else {
        svg.push('<circle cx="' + bx(p.x) + '" cy="' + by(p.y) + '" r="2.9" fill="#fbf2dd" stroke="#6b5130" stroke-width="1"/>');
      }
    });
    svg.push('<text x="' + (bx(50)) + '" y="' + (by(100) + 2.6) + '" text-anchor="middle" font-size="3.4" fill="#8f2822" font-weight="700" font-family="sans-serif">' + t('common.go') + '</text>');
    // direction arrow hints on ring
    svg.push('<path d="M ' + (bx(50)) + ' ' + (by(100) + 5.4) + ' l 1.6 1.6 l -1.6 1.6" fill="none" stroke="#8f2822" stroke-width="1" opacity=".8"/>');
    R.board.innerHTML = '<svg viewBox="0 0 100 100" aria-label="' + t('yut.board') + '" role="img">' + svg.join('') + '</svg>';
  }

  function ensureTokens() {
    S.units.forEach(function (list, pi) {
      list.forEach(function (u) {
        if (u.el) return;
        var d = document.createElement('div');
        d.className = 'yut-piece c' + (pi + 1);
        d.setAttribute('role', 'button');
        d.setAttribute('aria-label', (S.players[pi] ? S.players[pi].name : '') + ' ' + t('yut.pieceOne') + (u.count > 1 ? ' ×' + u.count : ''));
        d.innerHTML = '<div class="token"><span class="cnt" hidden></span></div>';
        d.addEventListener('click', function () { if (S.awaitPick && u.owner === S.turn) resolvePick(u); });
        R.board.appendChild(d);
        u.el = d;
      });
    });
  }

  function renderUnits() {
    if (!S || !R.board) return;
    ensureTokens();
    S.units.forEach(function (list, pi) {
      list.forEach(function (u) {
        if (u.done) { if (u.el) u.el.hidden = true; return; }
        if (u.node === 0) { if (u.el) u.el.hidden = true; return; }
        u.el.hidden = false;
        u.el.style.left = px(u.node) + '%';
        u.el.style.top = py(u.node) + '%';
        var cnt = u.el.querySelector('.cnt');
        if (u.count > 1) { cnt.hidden = false; cnt.textContent = u.count; } else { cnt.hidden = true; }
        u.el.classList.toggle('selectable', !!(S.awaitPick && u.owner === S.turn));
      });
    });
    renderTray();
  }

  function renderTray() {
    if (!R.tray) return;
    var chips = '';
    S.players.forEach(function (p, pi) {
      var n = S.units[pi].reduce(function (s, u) { return s + ((!u.done && u.node === 0) ? u.count : 0); }, 0);
      if (!n) return;
      var sel = !!(S.awaitPick && S.turn === pi);
      chips += '<' + (sel ? 'button' : 'span') + ' class="tray-chip' + (sel ? ' selectable' : '') + '" data-pi="' + pi + '">' +
        '<i class="dot p' + (pi + 1) + '"></i><b>×' + n + '</b></' + (sel ? 'button' : 'span') + '>';
    });
    R.tray.innerHTML = chips ? '<span class="tray-label">' + t('yut.start') + '</span>' + chips : '';
    R.tray.hidden = !chips;
    R.tray.querySelectorAll('.tray-chip.selectable').forEach(function (b) {
      b.addEventListener('click', function () {
        if (!S.awaitPick) return;
        var cand = S.units[S.turn].filter(function (x) { return !x.done && x.node === 0; })[0];
        if (cand) resolvePick(cand);
      });
    });
  }

  function updateHud() {
    if (!R.sb) return;
    R.sb.innerHTML = S.players.map(function (p, i) {
      var finished = piecesLeft(i) === 0;
      var fin = S.pieces - piecesLeft(i);
      var val = finished ? '🏁 ' + t('common.finish') : t('yut.home', { n: fin, total: S.pieces });
      return '<div class="sb-row' + (i === S.turn && !S.over ? ' is-turn' : '') + '">' +
        '<i class="dot p' + (i + 1) + '"></i>' +
        '<span class="nm">' + esc(p.name) + '</span>' +
        '<span class="val">' + val + '</span></div>';
    }).join('');
  }

  function setBanner(html) { if (R.banner) R.banner.innerHTML = html; }

  function announce(name, sub) {
    R.resName.textContent = name || '·';
    R.resSub.textContent = sub || '';
  }

  function enableThrow(on) {
    if (!R.throwBtn) return;
    R.throwBtn.disabled = !on;
    R.throwBtn.textContent = on ? '🎲 ' + t('yut.throw') : '…';
  }

  var STICK_COUNT = 4;
  function buildSticks() {
    R.sticks.innerHTML = '';
    for (var i = 0; i < STICK_COUNT; i++) {
      var s = document.createElement('div');
      s.className = 'stick';
      s.innerHTML = '<span class="mark">✕</span>';
      R.sticks.appendChild(s);
    }
  }

  function rollYut() {
    var backs = [];
    for (var i = 0; i < STICK_COUNT; i++) backs.push(Math.random() < 0.5);
    var backCount = backs.filter(Boolean).length;
    var backIdx = backs.indexOf(true);
    var key, steps, extra = false, backward = false;
    if (backCount === 0) { key = 'yut.mo'; steps = 5; extra = true; }
    else if (backCount === 1) {
      if (backIdx === 0) { key = 'yut.backdo'; steps = 1; backward = true; }
      else { key = 'yut.do'; steps = 1; }
    }
    else if (backCount === 2) { key = 'yut.gae'; steps = 2; }
    else if (backCount === 3) { key = 'yut.geol'; steps = 3; }
    else { key = 'yut.yut'; steps = 4; extra = true; }
    return { backs: backs, key: key, steps: steps, extra: extra, backward: backward };
  }

  function animateSticks(res) {
    var sticks = R.sticks.querySelectorAll('.stick');
    sticks.forEach(function (s, i) {
      s.classList.remove('is-back', 'tumble');
      void s.offsetWidth;
      s.classList.add('tumble');
      s.style.animationDelay = (i * 40) + 'ms';
    });
    setTimeout(function () {
      sticks.forEach(function (s, i) {
        s.classList.remove('tumble');
        s.style.animationDelay = '';
        s.classList.toggle('is-back', res.backs[i]);
      });
    }, 560);
  }

  /* ---- moves ---- */
  function movableUnits(res) {
    var out = [];
    S.units[S.turn].forEach(function (u) {
      if (u.done) return;
      if (computePath(u, res.steps || 1, res.backward).length === 0) return;
      out.push(u);
    });
    return out;
  }

  function opponentsAt(node, owner) {
    var found = [];
    S.units.forEach(function (list, pi) {
      if (pi === owner) return;
      list.forEach(function (u) { if (!u.done && u.node === node) found.push({ pi: pi, unit: u }); });
    });
    return found;
  }

  function ownAt(node, owner, except) {
    var found = [];
    S.units[owner].forEach(function (u) { if (!u.done && u.node === node && u !== except) found.push(u); });
    return found;
  }

  function resolvePick(u) {
    if (!S.awaitPick) return;
    S.awaitPick(u);
    S.awaitPick = null;
  }

  function waitPick(moves) {
    return new Promise(function (res) {
      S.awaitPick = function (u) { renderUnits(); res(u); };
      renderUnits();
    });
  }

  function askChoice(title, sub, options) {
    return new Promise(function (resolve) {
      var back = document.createElement('div');
      back.className = 'choice-modal';
      back.innerHTML = '<div class="choice-card"><h3>' + title + '</h3>' + (sub ? '<p>' + sub + '</p>' : '') +
        '<div class="choice-opts">' + options.map(function (o, i) {
          return '<button data-i="' + i + '">' + o.label + (o.sub ? '<small>' + o.sub + '</small>' : '') + '</button>';
        }).join('') + '</div></div>';
      back.querySelectorAll('button').forEach(function (b) {
        b.addEventListener('click', function () {
          var i = +b.getAttribute('data-i');
          KG.audio.play('select');
          if (back.parentNode) back.parentNode.removeChild(back);
          resolve(options[i]);
        });
      });
      document.body.appendChild(back);
    });
  }

  function aiDistanceOption(options) {
    var best = options[0], bestD = 1e9;
    options.forEach(function (o) {
      var d = distOf(o.node);
      if (d < bestD) { bestD = d; best = o; }
    });
    return best;
  }

  async function moveUnit(u, res) {
    var path = computePath(u, res.steps || 1, res.backward);
    if (!path.length) return;
    var pi = u.owner;
    var capturedAny = false;

    for (var i = 0; i < path.length; i++) {
      var step = path[i];
      u.node = step.node;
      u.route = step.route;
      u.dir = step.dir;
      if (S.destroyed) return;
      renderUnits();
      KG.audio.play('step', i);
      await sleep(165);
      if (step.finish) break;
    }

    var last = path[path.length - 1];
    var isFinish = !res.backward && (!!last.finish || last.node === 0);
    if (u.node === 15) u.route = 'o';

    if (isFinish) {
      u.done = true;
      if (u.el) u.el.hidden = true;
      announce(t('common.finish'), t('yut.finishOne', { name: S.players[pi].name }));
      KG.audio.play('finish');
      if (!S.players[pi].isAI) say('say.yutFinish', { delay: 240 });
      renderUnits();
      renderFinish();
    } else {
      // capture
      var foes = u.node === 0 ? [] : opponentsAt(u.node, pi);
      if (foes.length) {
        capturedAny = true;
        var names = [];
        foes.forEach(function (f) {
          f.unit.node = 0; f.unit.route = 'o'; f.unit.dir = 1;
          names.push(S.players[f.pi].name);
        });
        KG.audio.play('capture');
        announce(t('yut.captureShort'), t('yut.capture', { by: S.players[pi].name, name: names.join(', ') }) + ' · ' + t('yut.extra'));
        /* 낄낄 웃음 효과음이 먼저 들리고, 그 뒤에 약올리는 대사 */
        if (!S.players[pi].isAI) say('say.yutCapture', { delay: 420 });
        setBanner('<b>' + esc(t('yut.capture', { by: S.players[pi].name, name: names.join(', ') })) + '</b>');
        renderUnits();
        await sleep(700);
      }
      // merge own
      var mine = u.node === 0 ? [] : ownAt(u.node, pi, u);
      if (mine.length) {
        mine.forEach(function (m) { u.count += m.count; m.done = true; m.merged = true; if (m.el) m.el.remove(); });
        S.units[pi] = S.units[pi].filter(function (x) { return !x.merged; });
        KG.audio.play('select');
        announce(t('yut.stackShort'), t('yut.stack'));
        if (!S.players[pi].isAI) say('say.yutStack', { delay: 180 });
        renderUnits();
        await sleep(450);
      }
      // corner / centre choices
      if (u.node === 5 || u.node === 10 || u.node === 24) {
        await resolveStop(u, pi);
      }
    }

    renderUnits();
    renderFinish();
    updateHud();

    var extra = res.extra || capturedAny;
    if (checkWin()) return;
    await sleep(420);
    nextTurn(extra);
  }

  async function resolveStop(u, pi) {
    var options;
    if (u.node === 5) {
      options = [
        { route: 'd1', dir: 1, node: 20, label: '↗ ' + t('yut.shortcut'), sub: t('yut.shortcutSub') },
        { route: 'o', dir: 1, node: 6, label: '↻ ' + t('yut.outer'), sub: t('yut.outerSub') }
      ];
    } else if (u.node === 10) {
      options = [
        { route: 'd2', dir: 1, node: 25, label: '↙ ' + t('yut.shortcut'), sub: t('yut.shortcutSub') },
        { route: 'o', dir: 1, node: 11, label: '↻ ' + t('yut.outer'), sub: t('yut.outerSub') }
      ];
    } else {
      // centre: exclude the direction we came from
      var all = [
        { route: 'd1', dir: 1, node: 22, label: t('yut.dirTL') },
        { route: 'd1', dir: -1, node: 21, label: t('yut.dirBR') },
        { route: 'd2', dir: 1, node: 27, label: t('yut.dirBL') },
        { route: 'd2', dir: -1, node: 26, label: t('yut.dirTR') }
      ];
      var came = (u.dir === 1) ? { d1: 21, d2: 26 }[u.route] : { d1: 22, d2: 27 }[u.route];
      options = all.filter(function (o) { return o.node !== came; });
    }
    var chosen;
    if (S.players[pi].isAI) {
      chosen = aiDistanceOption(options);
      await sleep(450);
    } else {
      var title = u.node === 24 ? t('yut.centerQ') : t('yut.shortcutQ');
      chosen = await askChoice(title, '', options);
    }
    u.route = chosen.route;
    u.dir = chosen.dir;
    KG.audio.play('select');
    renderUnits();
    await sleep(200);
  }

  function checkWin() {
    var finishedPlayers = [];
    S.players.forEach(function (p, i) { if (piecesLeft(i) === 0) finishedPlayers.push(i); });
    finishedPlayers.forEach(function (pi) {
      if (S.finishOrder.indexOf(pi) === -1) {
        S.finishOrder.push(pi);
      }
    });
    if (S.over) return true;
    var remaining = S.players.length - S.finishOrder.length;
    if (remaining <= 1) {
      endGame();
      return true;
    }
    return false;
  }

  function endGame() {
    if (S.over) return;
    S.over = true;
    clearTimers();
    var ranking = S.finishOrder.map(function (pi, i) {
      return {
        idx: pi,
        name: S.players[pi].name,
        score: i + 1,
        scoreKind: 'place',
        note: ''
      };
    });
    S.players.forEach(function (p, i) {
      if (S.finishOrder.indexOf(i) === -1) {
        ranking.push({ idx: i, name: p.name, score: 0, scoreKind: 'place', note: '' });
      }
    });
    enableThrow(false);
    setTimeout(function () { S.ctx.finish(ranking, {}); }, 600);
  }

  function nextTurn(extra) {
    if (S.over || S.destroyed) return;
    updateHud();
    if (!extra) {
      var guard = 0;
      do {
        S.turn = (S.turn + 1) % S.players.length;
        guard++;
      } while (S.finishOrder.indexOf(S.turn) !== -1 && guard < 8);
    }
    beginTurn();
  }

  async function beginTurn() {
    if (S.over || S.destroyed) return;
    S.awaitPick = null;
    updateHud();
    renderUnits();
    var p = cur();
    if (p.isAI) {
      setBanner('<b>' + esc(p.name) + '</b> · ' + t('yut.aiThinking'));
      enableThrow(false);
      await sleep(750);
      if (!S.over && !S.destroyed) doThrow();
    } else {
      setBanner('<b>' + esc(p.name) + '</b> · ' + t('yut.turnHint'));
      enableThrow(true);
    }
  }

  async function doThrow() {
    if (S.busy || S.over) return;
    S.busy = true;
    enableThrow(false);
    var res = rollYut();
    S.lastRes = res;
    announce('·', t('yut.throwing'));
    KG.audio.play('yutThrow');
    animateSticks(res);
    await sleep(760);
    if (S.destroyed) return;
    KG.audio.play('yutLand');
    announce(t(res.key), res.extra ? t('yut.extra') : (res.backward ? '← 1' : '+' + res.steps));
    var mine = !cur().isAI;
    if (res.extra) {
      /* 윷·모 — 신나는 팡파레 + 랜덤 추임새 */
      setTimeout(function () { if (!S.destroyed) KG.audio.play('yutHigh'); }, 130);
      if (mine) say('say.yutHigh', { delay: 460 });
    } else if (res.backward) {
      setTimeout(function () { if (!S.destroyed) KG.audio.play('backdo'); }, 90);
      if (mine) say('say.yutBackdo', { delay: 380 });
    }
    var moves = movableUnits(res);
    await sleep(280);
    if (!moves.length) {
      setBanner('<b>' + esc(t('yut.noMove', { name: cur().name })) + '</b>');
      if (!cur().isAI) say('say.yutNoMove', { delay: 200 });
      await sleep(1100);
      S.busy = false;
      nextTurn(false);
      return;
    }
    if (moves.length === 1) {
      setBanner(t('yut.moveHint'));
      await moveUnit(moves[0], res);
    } else if (cur().isAI) {
      setBanner(t('yut.aiThinking'));
      await sleep(500);
      var pick = aiPick(moves, res);
      await moveUnit(pick, res);
    } else {
      setBanner('<b>' + esc(t('yut.choose')) + '</b>');
      var chosen = await waitPick(moves);
      if (S.destroyed) return;
      await moveUnit(chosen, res);
    }
    S.busy = false;
  }

  function aiPick(moves, res) {
    var best = moves[0], bestScore = -1e9;
    moves.forEach(function (u) {
      var path = computePath(u, res.steps || 1, res.backward);
      if (!path.length) return;
      var last = path[path.length - 1];
      var score = 0;
      if (last.finish && !res.backward) score += 120;
      else {
        score += (distOf(u.node) - distOf(last.node)) * 3;
        var foes = opponentsAt(last.node, u.owner);
        score += foes.reduce(function (s, f) { return s + f.unit.count * 90; }, 0);
        if (last.node === 24 || last.node === 5 || last.node === 10) score += 6;
      }
      score += (u.count - 1) * 5;
      if (score > bestScore) { bestScore = score; best = u; }
    });
    return best;
  }

  function renderFinish() {
    if (!R.finishRow) return;
    var done = S.players.map(function (p, i) {
      return '<span class="' + (piecesLeft(i) === 0 ? 'done' : '') + '">' + esc(p.name) + ' ' + (S.pieces - piecesLeft(i)) + '/' + S.pieces + '</span>';
    }).join('');
    R.finishRow.innerHTML = done;
  }

  /* ---- boot ---- */
  function mount(root, ctx) {
    S = {
      ctx: ctx,
      players: ctx.players,
      pieces: ctx.quick ? 2 : 4,
      units: [],
      turn: 0,
      finishOrder: [],
      over: false,
      busy: false,
      awaitPick: null,
      destroyed: false,
      uid: 0
    };
    S.players.forEach(function (p, pi) {
      S.units[pi] = [];
      for (var i = 0; i < S.pieces; i++) {
        S.units[pi].push({ id: pi + '_' + i, owner: pi, node: 0, route: 'o', dir: 1, count: 1, done: false });
      }
    });

    root.innerHTML =
      '<div class="game-wrap yut-wrap">' +
        '<div class="game-head">' +
          '<h2>🎲 ' + t('yut.name') + '</h2>' +
          '<div style="display:flex;gap:6px"><button class="round-chip" id="yut-rules">📖 ' + t('common.rules') + '</button>' +
          '<span class="round-chip" id="yut-pieces">' + t('setup.default25', { n: S.pieces }) + '</span></div>' +
        '</div>' +
        '<div class="scoreboard" id="yut-sb"></div>' +
        '<div class="turn-banner" id="yut-banner"></div>' +
        '<div class="yut-stage">' +
          '<div class="yut-board-wrap"><div class="yut-board" id="yut-board"></div></div>' +
          '<div class="yut-tray" id="yut-tray" hidden></div>' +
          '<div class="yut-panel">' +
            '<div class="sticks" id="yut-sticks" aria-hidden="true"></div>' +
            '<div class="yut-action">' +
              '<div class="yut-action-note"><b id="yut-resname">·</b><span id="yut-ressub"></span></div>' +
              '<button class="btn btn-primary btn-lg" id="yut-throw">🎲 ' + t('yut.throw') + '</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<p class="hint center mt8 yut-legend">' + t('yut.legend') + '</p>' +
      '</div>';

    R = {
      board: root.querySelector('#yut-board'),
      sb: root.querySelector('#yut-sb'),
      banner: root.querySelector('#yut-banner'),
      sticks: root.querySelector('#yut-sticks'),
      resName: root.querySelector('#yut-resname'),
      resSub: root.querySelector('#yut-ressub'),
      throwBtn: root.querySelector('#yut-throw'),
      finishRow: root.querySelector('#yut-finish'),
      tray: root.querySelector('#yut-tray'),
      root: root
    };

    drawBoard();
    buildSticks();
    renderUnits();
    updateHud();
    renderFinish();

    R.throwBtn.addEventListener('click', function () {
      KG.audio.unlock();
      KG.audio.play('tap');
      doThrow();
    });
    root.querySelector('#yut-rules').addEventListener('click', function () { KG.audio.play('tap'); KG.ui.openRules('yut'); });
    beginTurn();
  }

  KG.yutDebug = { nextPos: nextPos, prevPos: prevPos, computePath: computePath, distOf: distOf, NODES: NODES, D1: D1, D2: D2 };
  KG.games.yut = {
    id: 'yut',
    start: mount,
    relocalize: function () {
      if (!S || !R.root) return;
      drawBoard();
      updateHud();
      renderFinish();
      var rb = R.root.querySelector('#yut-rules');
      if (rb) rb.textContent = '📖 ' + t('common.rules');
      var legend = R.root.querySelector('.hint');
      if (legend) legend.textContent = t('yut.legend');
      var pc = R.root.querySelector('#yut-pieces');
      if (pc) pc.textContent = t('setup.default25', { n: S.pieces });
      renderUnits();
      if (S.lastRes) {
        announce(t(S.lastRes.key), S.lastRes.extra ? t('yut.extra') : (S.lastRes.backward ? '← 1' : '+' + S.lastRes.steps));
      }
      if (!S.busy && !S.over) {
        enableThrow(!cur().isAI);
        setBanner('<b>' + esc(cur().name) + '</b> · ' + t('yut.turnHint'));
      }
    },
    destroy: function () {
      if (S) S.destroyed = true;
      clearTimers();
      document.querySelectorAll('.choice-modal').forEach(function (n) { n.remove(); });
      S = null;
    }
  };
})(window);
