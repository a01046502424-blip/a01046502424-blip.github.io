/* K-전통놀이 아케이드 — 패자 벌칙 미션 (프리셋 2종 + 사용자 추가) */
(function (global) {
  'use strict';

  var KEY = 'kg.missions.custom';

  var PRESETS = {
    family: [
      { ko: '물 한 잔씩 떠다 주기', en: 'Fetch a glass of water for everyone' },
      { ko: '어깨 안마 1분 해 주기', en: 'Give a one-minute shoulder massage' },
      { ko: '칭찬 한마디 진심으로 하기', en: 'Give one sincere compliment' },
      { ko: '박수 10번 크게 치기', en: 'Do ten big claps' },
      { ko: '동요 한 소절 부르기', en: 'Sing one line of a children’s song' },
      { ko: '10초 동안 개구리 점프', en: 'Frog-jump for ten seconds' },
      { ko: '오늘 고마웠던 일 한 가지 말하기', en: 'Say one thing you were thankful for today' },
      { ko: '10초 춤추기', en: 'Dance for ten seconds' },
      { ko: '옆 사람 흉내 내기', en: 'Imitate the person next to you' },
      { ko: '다음 판에서 한 번 양보하기', en: 'Give up one turn in the next round' },
      { ko: '가장 좋아하는 과자 이름 5개 대기', en: 'Name five favourite snacks' },
      { ko: '우리 가족 자랑 한 가지', en: 'Brag about your family once' }
    ],
    friends: [
      { ko: '간식이나 커피 쏘기', en: 'Buy snacks or coffee for everyone' },
      { ko: '10초 개인기 보여주기', en: 'Show a ten-second talent' },
      { ko: '오늘 설거지 당번', en: 'Do the dishes today' },
      { ko: '얼굴에 스티커 붙이고 다음 판 하기', en: 'Play the next round with a sticker on your face' },
      { ko: '옆 사람 이름으로 삼행시', en: 'Make a three-line poem with a friend’s name' },
      { ko: '최근에 본 드라마 명대사 따라 하기', en: 'Reenact a line from a drama you watched' },
      { ko: '단체 사진 찍어서 단톡방에 올리기', en: 'Take a group photo and post it in the chat' },
      { ko: '노래방 애창곡 1절 부르기', en: 'Sing one verse of your karaoke favourite' },
      { ko: '일주일 동안 물 담당 하기', en: 'Be in charge of water for a week' },
      { ko: '다음 모임 장소 예약하기', en: 'Book the place for the next meetup' },
      { ko: '가장 부끄러웠던 순간 하나 공개', en: 'Reveal your most embarrassing moment' },
      { ko: '모두에게 손편지 한 줄씩 쓰기', en: 'Write one line to everyone' }
    ]
  };

  function read() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return [];
      var arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr.filter(function (m) { return m && typeof m.text === 'string'; }) : [];
    } catch (e) { return []; }
  }

  var missions = {
    presets: PRESETS,
    custom: read(),
    presetKeys: ['family', 'friends'],

    label: function (preset) {
      return preset === 'friends' ? KG.t('result.presetFriends') : KG.t('result.presetFamily');
    },

    save: function () {
      try { localStorage.setItem(KEY, JSON.stringify(this.custom)); } catch (e) {}
    },

    add: function (text) {
      var t = (text || '').trim();
      if (!t) return false;
      if (t.length > 60) t = t.slice(0, 60);
      this.custom.push({ id: 'm' + Date.now() + Math.floor(Math.random() * 999), text: t, lang: KG.i18n.lang });
      this.save();
      return true;
    },

    remove: function (id) {
      var before = this.custom.length;
      this.custom = this.custom.filter(function (m) { return m.id !== id; });
      this.save();
      return this.custom.length !== before;
    },

    customTexts: function () {
      return this.custom.map(function (m) { return m.text; });
    },

    pool: function (preset) {
      var lang = KG.i18n.lang;
      var base = (PRESETS[preset] || PRESETS.family).map(function (m) { return m[lang] || m.ko; });
      return base.concat(this.customTexts());
    },

    random: function (preset, exclude) {
      var pool = this.pool(preset);
      if (exclude && pool.length > 1) {
        var filtered = pool.filter(function (p) { return p !== exclude; });
        if (filtered.length) pool = filtered;
      }
      return pool[Math.floor(Math.random() * pool.length)] || '';
    }
  };

  global.KG = global.KG || {};
  global.KG.missions = missions;
})(window);
