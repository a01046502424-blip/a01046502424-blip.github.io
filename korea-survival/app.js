/* ==========================================================================
   Korea First-Timer Survival Hub — app.js
   Depends on config.js (loaded first), which defines:
     const AFFILIATE_LINKS = { AIRALO_ESIM: '', KLOOK_AREX: '', KLOOK_TOURS: '' };
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     AFFILIATE LINKS — read from config.js (never hard-coded here)
     ------------------------------------------------------------------------ */
  var LINKS = (typeof AFFILIATE_LINKS === 'object' && AFFILIATE_LINKS) ? AFFILIATE_LINKS : {};
  var PENDING_TEXT = 'Affiliate link pending — coming soon.';

  function isSafeHttpUrl(value) {
    return typeof value === 'string' && /^https?:\/\/[^\s"'<>]+$/i.test(value.trim());
  }

  /* ------------------------------------------------------------------------
     Toast
     ------------------------------------------------------------------------ */
  var toastTimer = null;
  function showToast(message) {
    var toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove('is-show');
    }, 3200);
  }

  /* ------------------------------------------------------------------------
     Affiliate buttons: safe when empty, fully live when a URL is present
     ------------------------------------------------------------------------ */
  function applyAffiliates() {
    var buttons = document.querySelectorAll('[data-aff]');
    Array.prototype.forEach.call(buttons, function (el) {
      var key = el.getAttribute('data-aff');
      var url = (LINKS && typeof LINKS[key] === 'string') ? LINKS[key].trim() : '';
      var live = isSafeHttpUrl(url);

      if (live) {
        el.setAttribute('href', url);
        el.setAttribute('target', '_blank');
        el.setAttribute('rel', 'noopener noreferrer sponsored');
        el.classList.add('is-live');
        el.classList.remove('is-pending');
        el.removeAttribute('aria-disabled');
        el.removeAttribute('role');
        el.removeAttribute('tabindex');
        var soon = el.querySelector('.aff-soon');
        if (soon) soon.parentNode.removeChild(soon);
        var label = el.getAttribute('data-label') || 'Open partner link';
        el.setAttribute('aria-label', label + ' (opens in a new tab)');
      } else {
        el.removeAttribute('href');
        el.removeAttribute('target');
        el.removeAttribute('rel');
        el.classList.add('is-pending');
        el.classList.remove('is-live');
        if (!el.hasAttribute('role')) el.setAttribute('role', 'button');
        el.setAttribute('tabindex', '0');
        el.setAttribute('aria-label', (el.getAttribute('data-label') || 'Partner link') + ' — coming soon. Activating shows a notice.');
      }
    });

    var notes = document.querySelectorAll('[data-aff-status]');
    Array.prototype.forEach.call(notes, function (note) {
      var key = note.getAttribute('data-aff-status');
      var url = (LINKS && typeof LINKS[key] === 'string') ? LINKS[key].trim() : '';
      var live = isSafeHttpUrl(url);
      if (live) {
        note.textContent = '';
        note.classList.remove('is-pending');
      } else {
        note.textContent = PENDING_TEXT;
        note.classList.add('is-pending');
      }
    });
  }

  document.addEventListener('click', function (event) {
    var btn = event.target.closest ? event.target.closest('.aff-btn') : null;
    if (!btn) return;
    if (btn.classList.contains('is-pending') || !btn.hasAttribute('href')) {
      event.preventDefault();
      showToast(PENDING_TEXT + ' No partner link has been added yet — nothing was opened.');
    }
  });

  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    var t = event.target;
    if (t && t.classList && t.classList.contains('aff-btn') && t.classList.contains('is-pending')) {
      event.preventDefault();
      showToast(PENDING_TEXT + ' No partner link has been added yet — nothing was opened.');
    }
  });

  /* ------------------------------------------------------------------------
     Section 1 — 5-step arrival checklist (localStorage persisted)
     ------------------------------------------------------------------------ */
  var STORAGE_KEY = 'korea-survival-hub.checklist.v1';
  var boxes = Array.prototype.slice.call(document.querySelectorAll('.step-box'));
  var TOTAL = boxes.length;
  var progressCount = document.getElementById('progressCount');
  var progressFill = document.getElementById('progressFill');
  var progressBar = document.getElementById('progressBar');
  var progressMsg = document.getElementById('progressMsg');
  var resetBtn = document.getElementById('resetChecklist');

  var PROGRESS_MESSAGES = [
    'Start with Step 1 — it takes five minutes before you fly.',
    'Online sorted. Next: a transit card (Step 2).',
    'Transit sorted. Now pick your ride into Seoul (Step 3).',
    'Ride picked. Money next — cash, card and prepaid cards (Step 4).',
    'Almost there — hotel, check-in and your first evening (Step 5).',
    'All five done — you are ready to land running. Have a great trip!'
  ];

  function readChecklist() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(parsed)) return [];
      return parsed.map(String);
    } catch (err) {
      return [];
    }
  }

  function writeChecklist() {
    try {
      var done = boxes.filter(function (b) { return b.checked; }).map(function (b) {
        return b.getAttribute('data-step');
      });
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(done));
    } catch (err) { /* storage unavailable: page still works, just not persisted */ }
  }

  function renderChecklist() {
    if (!boxes.length || !progressCount) return;
    var doneCount = boxes.filter(function (b) { return b.checked; }).length;
    var pct = Math.round((doneCount / TOTAL) * 100);

    progressCount.textContent = String(doneCount);
    progressFill.style.width = pct + '%';
    progressBar.setAttribute('aria-valuenow', String(doneCount));
    progressBar.setAttribute('aria-valuetext', doneCount + ' of ' + TOTAL + ' steps done');
    progressMsg.textContent = PROGRESS_MESSAGES[Math.min(doneCount, PROGRESS_MESSAGES.length - 1)];

    document.body.setAttribute('data-checklist-progress', doneCount + '/' + TOTAL);
    boxes.forEach(function (b) {
      var step = b.closest('.step');
      if (step) step.classList.toggle('is-done', b.checked);
    });
  }

  function initChecklist() {
    if (!boxes.length) return;
    var saved = readChecklist();
    boxes.forEach(function (b) {
      b.checked = saved.indexOf(String(b.getAttribute('data-step'))) !== -1;
      b.addEventListener('change', function () {
        writeChecklist();
        renderChecklist();
      });
    });
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        boxes.forEach(function (b) { b.checked = false; });
        try { window.localStorage.removeItem(STORAGE_KEY); } catch (err) { /* ignore */ }
        renderChecklist();
        var first = document.getElementById('step1');
        if (first) first.focus();
      });
    }
    renderChecklist();
  }

  /* ------------------------------------------------------------------------
     Section 2 — survival phrases: render, category filter, one-tap copy
     ------------------------------------------------------------------------ */
  var CAT_LABELS = {
    transport: 'Airport & Transport',
    food: 'Restaurant & Cafe',
    store: 'Convenience Store',
    emergency: 'Shopping & Emergency'
  };

  var PHRASES = [
    /* Airport & Transport (7) */
    { cat: 'transport', kr: '공항철도 타는 곳이 어디예요?', ro: 'Gonghang-cheoldo taneun gosi eodi-yeyo?', en: 'Where do I catch the airport train?' },
    { cat: 'transport', kr: '서울역으로 가주세요.', ro: 'Seoul-yeog-euro gajuseyo.', en: 'Please take me to Seoul Station.' },
    { cat: 'transport', kr: '이거 여기서 내려요?', ro: 'Igeo yeogiseo naeryeoyo?', en: 'Do I get off at this stop?' },
    { cat: 'transport', kr: '공항까지 얼마나 걸려요?', ro: 'Gonghang-kkaji eolmana geollyeoyo?', en: 'How long does it take to the airport?' },
    { cat: 'transport', kr: '카드로 결제할 수 있어요?', ro: 'Kadeu-ro gyeoljehal su isseoyo?', en: 'Can I pay by card?' },
    { cat: 'transport', kr: '여기 짐 맡길 수 있어요?', ro: 'Yeogi jim matgil su isseoyo?', en: 'Can I leave my luggage here?' },
    { cat: 'transport', kr: '택시 불러 주세요.', ro: 'Taeksi bulleo juseyo.', en: 'Please call me a taxi.' },

    /* Restaurant & Cafe (7) */
    { cat: 'food', kr: '이거 주세요.', ro: 'Igeo juseyo.', en: 'This one, please. (point at the menu)' },
    { cat: 'food', kr: '덜 맵게 해주세요.', ro: 'Deol maepge haejuseyo.', en: 'Please make it less spicy.' },
    { cat: 'food', kr: '매워요?', ro: 'Maewoyo?', en: 'Is it spicy?' },
    { cat: 'food', kr: '물 좀 주세요.', ro: 'Mul jom juseyo.', en: 'Some water, please.' },
    { cat: 'food', kr: '계산서 주세요.', ro: 'Gyesanseo juseyo.', en: 'The bill, please.' },
    { cat: 'food', kr: '포장해 주세요.', ro: 'Pojanghae juseyo.', en: 'To go, please.' },
    { cat: 'food', kr: '돼지고기 빼주세요.', ro: 'Dwaeji-gogi ppaejuseyo.', en: 'Please leave out the pork.' },

    /* Convenience Store (7) */
    { cat: 'store', kr: '이거 데워 주세요.', ro: 'Igeo dewo juseyo.', en: 'Please heat this up.' },
    { cat: 'store', kr: '봉지 하나 주세요.', ro: 'Bongji hana juseyo.', en: 'One bag, please.' },
    { cat: 'store', kr: '이거 원플러스원이에요?', ro: 'Igeo won-peulleoseu-won-ieyo?', en: 'Is this buy-one-get-one (1+1)?' },
    { cat: 'store', kr: '라면 끓이는 곳이 어디예요?', ro: 'Ramyeon kkeurineun gosi eodi-yeyo?', en: 'Where is the ramyeon cooker?' },
    { cat: 'store', kr: '티머니 충전해 주세요.', ro: 'Timoney chungjeonhae juseyo.', en: 'Please top up my T-money card.' },
    { cat: 'store', kr: '영수증 주세요.', ro: 'Yeongsujeung juseyo.', en: 'Receipt, please.' },
    { cat: 'store', kr: 'ATM이 어디예요?', ro: 'ATM-i eodi-yeyo?', en: 'Where is the ATM?' },

    /* Shopping & Emergency (7) */
    { cat: 'emergency', kr: '얼마예요?', ro: 'Eolmayeyo?', en: 'How much is it?' },
    { cat: 'emergency', kr: '사진 찍어도 돼요?', ro: 'Sajin chigeodo dwaeyo?', en: 'Can I take a photo?' },
    { cat: 'emergency', kr: '다른 색 있어요?', ro: 'Dareun saek isseoyo?', en: 'Do you have another colour?' },
    { cat: 'emergency', kr: '영어 할 수 있어요?', ro: 'Yeong-eo hal su isseoyo?', en: 'Can you speak English?' },
    { cat: 'emergency', kr: '도와주세요!', ro: 'Dowajuseyo!', en: 'Help me!' },
    { cat: 'emergency', kr: '경찰을 불러 주세요.', ro: 'Gyeongchal-eul bulleo juseyo.', en: 'Please call the police.' },
    { cat: 'emergency', kr: '병원이 어디예요?', ro: 'Byeongwon-i eodi-yeyo?', en: 'Where is the hospital?' }
  ];

  var COPY_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>';

  var phraseGrid = document.getElementById('phraseGrid');
  var phraseCount = document.getElementById('phraseCount');
  var copyLive = document.getElementById('copyLive');
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip[data-cat]'));
  var activeCat = 'all';

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function renderPhrases() {
    if (!phraseGrid) return;
    var html = PHRASES.map(function (p, i) {
      var catLabel = CAT_LABELS[p.cat] || p.cat;
      return (
        '<li class="phrase-card" data-cat="' + p.cat + '" data-index="' + i + '">' +
          '<span class="phrase-cat">' + escapeHtml(catLabel) + '</span>' +
          '<p class="phrase-kr" lang="ko">' + escapeHtml(p.kr) + '</p>' +
          '<p class="phrase-roman">' + escapeHtml(p.ro) + '</p>' +
          '<p class="phrase-en">' + escapeHtml(p.en) + '</p>' +
          '<button type="button" class="copy-btn" data-copy="' + escapeHtml(p.kr) + '" aria-label="Copy the Korean phrase: ' + escapeHtml(p.kr) + '">' +
            COPY_ICON + '<span class="copy-label">Copy</span>' +
          '</button>' +
        '</li>'
      );
    }).join('');
    phraseGrid.innerHTML = html;
  }

  function applyPhraseFilter(cat) {
    activeCat = cat;
    var cards = phraseGrid ? phraseGrid.querySelectorAll('.phrase-card') : [];
    var shown = 0;
    Array.prototype.forEach.call(cards, function (card) {
      var match = (cat === 'all') || (card.getAttribute('data-cat') === cat);
      card.hidden = !match;
      if (match) shown += 1;
    });
    chips.forEach(function (c) {
      var on = c.getAttribute('data-cat') === cat;
      c.classList.toggle('is-on', on);
      c.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if (phraseCount) {
      if (cat === 'all') {
        phraseCount.textContent = 'Showing all ' + PHRASES.length + ' phrases';
      } else {
        phraseCount.textContent = 'Showing ' + shown + ' ' + (CAT_LABELS[cat] || cat) + ' phrases (of ' + PHRASES.length + ')';
      }
    }
    if (phraseGrid) phraseGrid.setAttribute('data-active-cat', cat);
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }

  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    var ok = false;
    try {
      ta.select();
      ta.setSelectionRange(0, ta.value.length);
      ok = document.execCommand('copy');
    } catch (err) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  function initPhrases() {
    if (!phraseGrid) return;
    renderPhrases();
    applyPhraseFilter('all');

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        applyPhraseFilter(chip.getAttribute('data-cat') || 'all');
      });
    });

    phraseGrid.addEventListener('click', function (event) {
      var btn = event.target.closest ? event.target.closest('.copy-btn') : null;
      if (!btn) return;
      var text = btn.getAttribute('data-copy') || '';
      copyText(text).then(function (ok) {
        var label = btn.querySelector('.copy-label');
        if (ok) {
          btn.classList.add('is-copied');
          if (label) label.textContent = 'Copied!';
          if (copyLive) copyLive.textContent = 'Copied: ' + text;
          window.setTimeout(function () {
            btn.classList.remove('is-copied');
            if (label) label.textContent = 'Copy';
          }, 1600);
        } else {
          showToast('Copy was blocked by this browser. Press and hold the Korean text to select it instead.');
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  function boot() {
    applyAffiliates();
    initChecklist();
    initPhrases();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  /* Expose a tiny read-only namespace for QA / debugging */
  window.KoreaSurvivalHub = {
    phraseCount: PHRASES.length,
    getAffiliateLinks: function () { return Object.assign({}, LINKS); },
    isSafeHttpUrl: isSafeHttpUrl
  };
})();
