/* Daily Reset & Focus — free 15-minute focus timer.
 *
 * Everything runs in this file: no framework, no network, no tracking. The sprint
 * count lives in localStorage on the reader's own device.
 *
 * window.FT is exposed only so the automated test can check the pure parts
 * (clock formatting, link parsing, the reset picker) without a DOM.
 */
(function () {
  "use strict";

  var KEY = "adhd-focus-timer-v1";
  var MODES = [15, 25];

  var RESETS = [
    ["Cold water on your face", "about 2 minutes"],
    ["One song, standing up, no phone", "about 4 minutes"],
    ["Step outside for sixty seconds of cold air", "about 2 minutes"],
    ["Ten push-ups against the counter", "about 3 minutes"],
    ["Wash the one dish in the sink", "about 3 minutes"],
    ["Tidy one square metre of desk", "about 5 minutes"],
    ["Stretch your arms overhead, slowly, ten times", "about 3 minutes"],
    ["Drink a full glass of water, standing at the window", "about 2 minutes"],
    ["Put on shoes and walk to the end of the street", "about 6 minutes"],
    ["Open the window and take ten slow breaths", "about 2 minutes"],
    ["Clear the notifications you can answer in one word", "about 4 minutes"],
    ["Make the bed you have been ignoring", "about 4 minutes"]
  ];

  /* ------------------------------------------------------------ pure */
  function pad2(n) {
    n = Math.floor(Math.abs(n));
    return (n < 10 ? "0" : "") + n;
  }

  function fmtClock(seconds) {
    var s = Math.max(0, Math.round(Number(seconds) || 0));
    return pad2(Math.floor(s / 60)) + ":" + pad2(s % 60);
  }

  function isMode(v) {
    return MODES.indexOf(Number(v)) !== -1;
  }

  /* "?s=<start ms>&m=<minutes>" -> the shared sprint, or null. */
  function parseLink(search, now) {
    var q = String(search || "").replace(/^\?/, "");
    if (!q) return null;
    var parts = q.split("&");
    var vals = {};
    for (var i = 0; i < parts.length; i++) {
      var kv = parts[i].split("=");
      if (kv.length === 2) vals[decodeURIComponent(kv[0])] = decodeURIComponent(kv[1]);
    }
    var start = parseInt(vals.s, 10);
    var m = parseInt(vals.m, 10);
    if (!isFinite(start) || !isMode(m)) return null;
    var endMs = start + m * 60000;
    var left = Math.round((endMs - (now || Date.now())) / 1000);
    return { start: start, minutes: m, remaining: Math.max(0, left), over: left <= -60 };
  }

  function buildLink(base, startMs, minutes) {
    var b = String(base || "").split("?")[0].split("#")[0];
    return b + "?s=" + Math.round(startMs) + "&m=" + Number(minutes);
  }

  function pickReset(rng) {
    var r = rng ? rng() : Math.random();
    var i = Math.floor(r * RESETS.length) % RESETS.length;
    return RESETS[i];
  }

  function clampCount(n) {
    n = Number(n);
    if (!isFinite(n)) return 0;
    return Math.max(0, Math.min(99, Math.floor(n)));
  }

  function readCount() {
    try {
      var raw = JSON.parse(localStorage.getItem(KEY) || "null");
      if (raw && typeof raw === "object") {
        var day = raw.day === new Date().toDateString();
        return day ? clampCount(raw.count) : 0;
      }
    } catch (e) { /* blocked storage */ }
    return 0;
  }

  function writeCount(n) {
    try {
      localStorage.setItem(KEY, JSON.stringify({ day: new Date().toDateString(), count: clampCount(n) }));
    } catch (e) { /* blocked storage */ }
  }

  window.FT = {
    KEY: KEY, MODES: MODES, RESETS: RESETS,
    pad2: pad2, fmtClock: fmtClock, isMode: isMode, parseLink: parseLink,
    buildLink: buildLink, pickReset: pickReset, clampCount: clampCount
  };

  /* ------------------------------------------------------------ dom */
  if (typeof document === "undefined") return;

  var $ = function (id) { return document.getElementById(id); };
  var el = {
    task: $("task"), clock: $("clock"), status: $("status"),
    start: $("start"), pause: $("pause"), reset: $("reset"),
    count: $("count"), sync: $("sync"), syncNote: $("sync-note"),
    pick: $("pick"), resetCourse: $("reset-course"), resetItem: $("reset-item"),
    resetMeta: $("reset-meta"), year: $("year")
  };

  var minutes = 15;
  var remainingMs = 15 * 60000;
  var endsAt = 0;
  var running = false;
  var interval = null;
  var count = readCount();

  function renderClock() {
    el.clock.textContent = fmtClock(remainingMs / 1000);
    el.clock.classList.toggle("is-done", remainingMs <= 0 && !running);
    el.start.disabled = running;
    el.pause.disabled = !running;
  }

  function renderCount() {
    el.count.textContent = String(count);
  }

  function tick() {
    var left = endsAt - Date.now();
    if (left <= 0) { finish(); return; }
    remainingMs = left;
    renderClock();
  }

  function start() {
    if (running) return;
    if (remainingMs <= 0) remainingMs = minutes * 60000;
    endsAt = Date.now() + remainingMs;
    running = true;
    el.status.textContent = "running — one action, nothing else";
    renderClock();
    interval = setInterval(tick, 250);
  }

  function pause() {
    if (!running) return;
    remainingMs = Math.max(0, endsAt - Date.now());
    running = false;
    clearInterval(interval);
    interval = null;
    el.status.textContent = remainingMs > 0 ? "paused" : "ready when you are";
    renderClock();
  }

  function reset() {
    running = false;
    clearInterval(interval);
    interval = null;
    remainingMs = minutes * 60000;
    el.status.textContent = "ready when you are";
    renderClock();
  }

  function finish() {
    running = false;
    clearInterval(interval);
    interval = null;
    remainingMs = 0;
    count = clampCount(count + 1);
    writeCount(count);
    renderClock();
    renderCount();
    el.status.textContent = "sprint finished — write the next step";
  }

  function chooseMode(m) {
    if (!isMode(m)) return;
    minutes = Number(m);
    var btns = document.querySelectorAll(".mode");
    for (var i = 0; i < btns.length; i++) {
      var on = Number(btns[i].getAttribute("data-min")) === minutes;
      btns[i].classList.toggle("is-on", on);
      btns[i].setAttribute("aria-pressed", on ? "true" : "false");
    }
    reset();
  }

  /* ------------------------------------------------------------ wiring */
  el.start.addEventListener("click", start);
  el.pause.addEventListener("click", pause);
  el.reset.addEventListener("click", reset);

  var modes = document.querySelectorAll(".mode");
  for (var i = 0; i < modes.length; i++) {
    (function (btn) {
      btn.addEventListener("click", function () { chooseMode(btn.getAttribute("data-min")); });
    })(modes[i]);
  }

  el.pick.addEventListener("click", function () {
    var r = pickReset(Math.random);
    el.resetCourse.textContent = "reset";
    el.resetItem.textContent = r[0];
    el.resetMeta.textContent = r[1] + " · then come back to the timer";
  });

  el.sync.addEventListener("click", function () {
    var url = buildLink(location.href, Date.now(), minutes);
    var done = function () {
      el.syncNote.hidden = false;
      el.syncNote.textContent = "Link copied — " + url;
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done, function () {
        el.syncNote.hidden = false;
        el.syncNote.textContent = "Copy this link: " + url;
      });
    } else {
      el.syncNote.hidden = false;
      el.syncNote.textContent = "Copy this link: " + url;
    }
  });

  el.task.addEventListener("blur", function () {
    if (el.task.value.trim()) el.status.textContent = "starting: " + el.task.value.trim().slice(0, 60);
  });

  if (el.year) el.year.textContent = String(new Date().getFullYear());

  /* A shared link turns this page into the same sprint the sender is running. */
  var shared = parseLink(location.search, Date.now());
  if (shared) {
    minutes = shared.minutes;
    remainingMs = shared.remaining * 1000;
    chooseMode(minutes);
    remainingMs = shared.remaining * 1000;
    el.syncNote.hidden = false;
    if (shared.over) {
      el.syncNote.textContent = "That shared sprint has already finished. Start your own fifteen.";
      remainingMs = minutes * 60000;
      el.status.textContent = "ready when you are";
    } else {
      el.syncNote.textContent = "Shared sprint: " + fmtClock(shared.remaining) + " left on the same clock.";
      el.status.textContent = "linked — press start";
    }
    renderClock();
  }

  renderClock();
  renderCount();
})();
