/* 강아지 음식 안전 1초 검색기 — app.js (외부 의존성 없음) */
(function () {
  'use strict';

  var DATA = window.DOG_FOOD_DATA;
  if (!DATA || !Array.isArray(DATA.foods)) return;

  var FOODS = DATA.foods;
  var META = DATA.meta;

  var VERDICT = {
    safe:    { label: '안전', rank: 2 },
    caution: { label: '주의', rank: 1 },
    danger:  { label: '위험', rank: 0 }
  };

  var CHO = ['ㄱ','ㄲ','ㄴ','ㄷ','ㄸ','ㄹ','ㅁ','ㅂ','ㅃ','ㅅ','ㅆ','ㅇ','ㅈ','ㅉ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];

  function chosungOf(str) {
    var out = '';
    for (var i = 0; i < str.length; i++) {
      var ch = str.charAt(i);
      var code = ch.charCodeAt(0);
      if (code >= 0xAC00 && code <= 0xD7A3) {
        out += CHO[Math.floor((code - 0xAC00) / 588)];
      } else if (ch >= 'ㄱ' && ch <= 'ㅎ') {
        out += ch;
      }
    }
    return out;
  }

  function norm(str) {
    return String(str || '').toLowerCase().replace(/[\s·\-_.,()/'"!?~]/g, '');
  }

  // 미리 계산해 두는 검색용 인덱스
  FOODS.forEach(function (f, i) {
    f._i = i;
    f._name = norm(f.n);
    f._cho = chosungOf(f.n);
    f._en = norm(f.en);
    f._cat = norm(f.c);
  });

  // ---------- 상태 ----------
  var state = { filter: 'all', query: '' };
  var lastFocus = null;

  // ---------- DOM ----------
  var $ = function (id) { return document.getElementById(id); };
  var input = $('searchInput');
  var clearBtn = $('clearBtn');
  var resultsEl = $('results');
  var metaEl = $('resultMeta');
  var emptyEl = $('emptyState');
  var filterBar = $('filterBar');
  var emergencyPanel = $('emergencyPanel');
  var commerceSection = $('commerceSection');
  var commerceSlots = $('commerceSlots');
  var modalOverlay = $('modalOverlay');
  var modalCard = $('modalCard');
  var modalClose = $('modalClose');

  var stats = { all: FOODS.length, safe: 0, caution: 0, danger: 0 };
  FOODS.forEach(function (f) { stats[f.v] += 1; });

  $('headerCount').textContent = stats.all;
  $('heroCount').textContent = stats.all;
  document.querySelectorAll('.fcount').forEach(function (el) {
    el.textContent = stats[el.getAttribute('data-count')];
  });

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // ---------- 검색 ----------
  function isInitials(q) { return /^[ㄱ-ㅎ]+$/.test(q); }

  function scoreFood(f, q) {
    if (!q) return 1;
    if (isInitials(q)) {
      if (f._cho === q) return 100;
      if (f._cho.indexOf(q) === 0) return 82;
      var words = f.n.split(/[\s()·]+/).filter(Boolean);
      for (var w = 0; w < words.length; w++) {
        if (chosungOf(words[w]).indexOf(q) === 0) return 70;
      }
      if (f._cho.indexOf(q) > -1) return 55;
      return 0;
    }
    if (f._name === q) return 100;
    if (f._name.indexOf(q) === 0) return 90;
    if (f._name.indexOf(q) > -1) return 74;
    if (f._en.indexOf(q) > -1) return 58;
    if (f._cat.indexOf(q) > -1) return 40;
    // 띄어쓰기로 여러 단어를 넣은 경우 (예: "삶은 닭")
    var terms = q.split(/\s+/).filter(Boolean);
    if (terms.length > 1) {
      var hay = f._name + ' ' + f._en + ' ' + f._cat;
      var all = terms.every(function (t) { return hay.indexOf(t) > -1; });
      if (all) return 45;
    }
    return 0;
  }

  function getVisible() {
    var q = norm(state.query);
    var qRaw = state.query.trim();
    var qInitial = isInitials(qRaw.replace(/\s+/g, ''));
    var key = qInitial ? qRaw.replace(/\s+/g, '') : q;

    var list = [];
    for (var i = 0; i < FOODS.length; i++) {
      var f = FOODS[i];
      if (state.filter !== 'all' && f.v !== state.filter) continue;
      var s = scoreFood(f, key);
      if (key && s <= 0) continue;
      list.push({ f: f, s: s });
    }
    if (key) {
      list.sort(function (a, b) {
        if (b.s !== a.s) return b.s - a.s;
        if (VERDICT[a.f.v].rank !== VERDICT[b.f.v].rank) return VERDICT[a.f.v].rank - VERDICT[b.f.v].rank;
        return a.f._i - b.f._i;
      });
    }
    return list.map(function (x) { return x.f; });
  }

  // ---------- 렌더 ----------
  function cardHTML(f) {
    var v = VERDICT[f.v] ? f.v : 'caution';
    var label = VERDICT[v].label;
    return '<button type="button" class="food-card v-' + v + '" data-id="' + esc(f.id) + '" aria-label="' + esc(f.n + ' ' + label + ' 상세 보기') + '">' +
      '<span class="food-emoji" aria-hidden="true">' + esc(f.e) + '</span>' +
      '<span class="food-main">' +
        '<span class="food-top"><span class="food-name">' + esc(f.n) + '</span>' +
        '<span class="badge ' + v + '">' + label + '</span></span>' +
        '<span class="food-sum">' + esc(f.s) + '</span>' +
      '</span>' +
    '</button>';
  }

  function render() {
    var visible = getVisible();
    resultsEl.innerHTML = visible.map(cardHTML).join('');
    emptyEl.hidden = visible.length > 0;

    var qLabel = state.query.trim();
    var meta = '';
    if (qLabel) {
      meta = '“' + qLabel + '” 검색 결과 ' + visible.length + '종';
    } else {
      meta = '전체 ' + stats.all + '종';
    }
    if (state.filter !== 'all') {
      meta += ' · ' + VERDICT[state.filter].label + ' ' +
        visible.filter(function (f) { return f.v === state.filter; }).length + '종';
    }
    metaEl.textContent = meta;
    clearBtn.hidden = !qLabel;

    filterBar.querySelectorAll('.filter-btn').forEach(function (b) {
      var on = b.getAttribute('data-filter') === state.filter;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });

    // 위험 전용 응급 패널: 위험 필터이거나, 검색 결과가 전부 위험이거나, 검색 첫 결과가 위험일 때 표시
    var allDanger = visible.length > 0 && visible.every(function (f) { return f.v === 'danger'; });
    var topDanger = !!qLabel && visible.length > 0 && visible[0].v === 'danger';
    var dangerContext = state.filter === 'danger' || allDanger || topDanger;
    emergencyPanel.hidden = !dangerContext;

    // 제휴 영역: 실제 링크가 설정된 경우에만, 안전/주의 맥락에서만 노출. 위험 필터·위험 검색 결과·위험 상세 모달에서는 숨김
    var hasNonDanger = visible.some(function (f) { return f.v !== 'danger'; });
    var showCommerce = state.filter !== 'danger' && hasNonDanger && !dangerContext;
    commerceSection.hidden = !commerceAvailable || !showCommerce || document.body.classList.contains('modal-open');

    return visible;
  }

  // ---------- 제휴 슬롯 (네이버 쇼핑 커넥트 · 실제 https 링크가 있는 슬롯만 표시, 링크가 없으면 섹션 전체 숨김) ----------
  // 상품명·가격·평점·리뷰 수는 네이버 상품 화면에서 확인한 값(2026.12 기준)이며, 가격은 변동될 수 있음.
  var commerceAvailable = false;
  function isReadyLink(link) {
    return /^https:\/\//i.test(link) && link.indexOf('[') === -1 && link.indexOf(']') === -1 && !/\s/.test(link);
  }
  function initCommerce() {
    var cfg = $('partnerConfig');
    var slots = [
      {
        key: 'snack', icon: '🦴',
        title: '뛰뛰앤까까 강아지 북어포 150g 무염 황태채 수제간식',
        desc: '일상 간식 참고용 · 무염 북어포 수제 간식',
        meta: '14,900원 · ★4.84 · 리뷰 1,742건 (2026.12 확인 기준, 가격 변동 가능)',
        link: cfg ? cfg.getAttribute('data-snack') : ''
      },
      {
        // 법적 안전선: 질병 예방·치료·기관지염/면역 치료 표현 금지 → 일상 관리용 보조 영양제로만 표기
        key: 'supplement', icon: '💚',
        title: '닥터바이 브레스 강아지 영양제 30포',
        desc: '일상 호흡기 관리용 보조 영양제 · 보호자 참고용',
        meta: '30,800원 · ★4.82 · 리뷰 94,932건 (2026.12 확인 기준, 가격 변동 가능)',
        link: cfg ? cfg.getAttribute('data-supplement') : ''
      },
      {
        // 법적 안전선: 치료·처방·눈물병 완치 단정 금지 → 상품명 그대로 + 일상 식사 참고용으로만 표기
        key: 'food', icon: '🥣',
        title: '마이펫닥터 강아지사료 시그니처 2.0 눈+눈물 1kg',
        desc: '일상 식사 참고용 사료 · 보호자 참고용',
        meta: '정가 36,300원 → 21,800원 (최대할인가 19,620원) · ★4.83 · 리뷰 87,479건 (2026.12 확인 기준, 가격 변동 가능)',
        link: cfg ? cfg.getAttribute('data-food') : ''
      }
    ].map(function (s) {
      s.link = (s.link || '').trim();
      return s;
    }).filter(function (s) { return isReadyLink(s.link); });
    commerceAvailable = slots.length > 0;
    commerceSlots.innerHTML = slots.map(function (s) {
      var inner = '<span class="shop-ico" aria-hidden="true">' + s.icon + '</span>' +
        '<span class="shop-txt"><strong>' + esc(s.title) + '</strong><span class="shop-desc">' + esc(s.desc) + '</span>' +
        (s.meta ? '<span class="shop-meta">' + esc(s.meta) + '</span>' : '') +
        '<span class="shop-cta">네이버에서 보기 →</span></span>';
      return '<a class="shop-card" data-slot="' + s.key + '" href="' + esc(s.link) + '" target="_blank" rel="noopener noreferrer sponsored nofollow" aria-label="' + esc(s.title + ' · 네이버에서 보기 (새 창)') + '">' + inner + '</a>';
    }).join('');
  }

  // ---------- 상세 모달 ----------
  function openModal(food) {
    var v = VERDICT[food.v] ? food.v : 'caution';
    lastFocus = document.activeElement;
    modalCard.className = 'modal v-' + v;
    $('modalEmoji').textContent = food.e;
    var badge = $('modalBadge');
    badge.className = 'badge ' + v;
    badge.textContent = VERDICT[v].label;
    $('modalTitle').textContent = food.n;
    $('modalCat').textContent = food.c + ' · ' + (food.en || '');
    $('modalSummary').textContent = food.s;

    var tipTitle = $('modalTipTitle');
    tipTitle.textContent = v === 'safe' ? '✅ 조리·급여 팁' : (v === 'caution' ? '⚠️ 조리·급여 팁' : '🚫 이렇게 하세요');
    $('modalTip').textContent = food.tip;

    var em = $('modalEmergency');
    var note = $('modalNote');
    if (v === 'danger') {
      em.hidden = false;
      note.hidden = true;
      $('modalEmergencyText').textContent = food.er || '증상을 기다리지 말고 바로 동물병원에 연락하세요.';
    } else {
      em.hidden = true;
      note.hidden = false;
    }

    modalOverlay.hidden = false;
    document.body.classList.add('modal-open');
    // 위험 상세에서는 제휴 영역을 즉시 숨김
    commerceSection.hidden = true;
    modalClose.focus();
  }

  function closeModal() {
    if (modalOverlay.hidden) return;
    modalOverlay.hidden = true;
    document.body.classList.remove('modal-open');
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
    render();
  }

  resultsEl.addEventListener('click', function (ev) {
    var card = ev.target.closest('.food-card');
    if (!card) return;
    var id = card.getAttribute('data-id');
    var food = FOODS.filter(function (f) { return f.id === id; })[0];
    if (food) openModal(food);
  });

  modalClose.addEventListener('click', closeModal);
  modalOverlay.addEventListener('click', function (ev) {
    if (ev.target === modalOverlay) closeModal();
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && !modalOverlay.hidden) closeModal();
  });

  // ---------- 검색/필터 이벤트 ----------
  function applyQuery(q) {
    state.query = q;
    input.value = q;
    render();
  }

  input.addEventListener('input', function () {
    state.query = input.value;
    render();
  });
  $('searchForm').addEventListener('submit', function (ev) {
    ev.preventDefault();
    render();
  });
  clearBtn.addEventListener('click', function () {
    applyQuery('');
    input.focus();
  });

  document.querySelectorAll('.hint-chip, .quick-chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      applyQuery(chip.getAttribute('data-q'));
      document.querySelector('.results-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  filterBar.addEventListener('click', function (ev) {
    var btn = ev.target.closest('.filter-btn');
    if (!btn) return;
    state.filter = btn.getAttribute('data-filter');
    render();
  });

  $('emptyReset').addEventListener('click', function () {
    state.filter = 'all';
    applyQuery('');
  });

  // ---------- 체중별 간식량 계산기 ----------
  var weightInput = $('weightInput');
  var factorSelect = $('factorSelect');
  var treatTable = $('treatTable');

  function fmtKcal(n) {
    return Math.round(n).toLocaleString('ko-KR') + ' kcal';
  }

  function calc() {
    var kg = parseFloat(weightInput.value);
    var valid = isFinite(kg) && kg >= 0.5 && kg <= 90;
    var outRer = $('outRer'), outDer = $('outDer'), outTreat = $('outTreat'), outMeal = $('outMeal');

    document.querySelectorAll('.weight-btn').forEach(function (b) {
      b.classList.toggle('is-active', Math.abs(parseFloat(b.getAttribute('data-kg')) - kg) < 0.001);
    });

    if (!valid) {
      outRer.textContent = '–'; outDer.textContent = '–'; outTreat.textContent = '–'; outMeal.textContent = '–';
      treatTable.innerHTML = '<li><span class="tt-name">몸무게를 0.5~90kg 사이로 입력해 주세요</span><span class="tt-amt">–</span></li>';
      return;
    }

    var factor = parseFloat(factorSelect.value) || 1.6;
    var rer = 70 * Math.pow(kg, 0.75);
    var der = rer * factor;
    var treat = der * 0.10;
    var meal = der * 0.90;

    outRer.textContent = fmtKcal(rer);
    outDer.textContent = fmtKcal(der);
    outTreat.textContent = fmtKcal(treat);
    outMeal.textContent = fmtKcal(meal);

    var rows = (META.treatKcalPer100g || []).map(function (t) {
      var grams = treat / t.kcal * 100;
      var amt = grams >= 10 ? Math.round(grams) + ' g' : (Math.round(grams * 10) / 10) + ' g';
      return '<li><span class="tt-name">' + esc(t.name) + '</span><span class="tt-amt">약 ' + amt + '</span></li>';
    });
    treatTable.innerHTML = rows.join('');
  }

  weightInput.addEventListener('input', calc);
  factorSelect.addEventListener('change', calc);
  document.querySelectorAll('.weight-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      weightInput.value = b.getAttribute('data-kg');
      calc();
    });
  });

  // ---------- 시작 ----------
  initCommerce();
  render();
  calc();

  // 테스트/디버그용 공개 (읽기 전용)
  window.DogFoodSafetyKR = {
    count: FOODS.length,
    stats: stats,
    chosung: chosungOf,
    getVisible: getVisible,
    calc: function (kg, factor) {
      var rer = 70 * Math.pow(kg, 0.75);
      var der = rer * (factor || 1.6);
      return { rer: rer, der: der, treat: der * 0.1, meal: der * 0.9 };
    }
  };
})();
