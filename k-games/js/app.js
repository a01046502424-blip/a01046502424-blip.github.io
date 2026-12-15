/* K-전통놀이 아케이드 — page behaviour */
(function () {
  'use strict';

  // Keep the viewport height accurate on mobile browsers with collapsing toolbars.
  function setVh() {
    var vh = window.innerHeight * 0.01;
    document.documentElement.style.setProperty('--vh', vh + 'px');
  }
  setVh();
  window.addEventListener('resize', setVh, { passive: true });
  window.addEventListener('orientationchange', function () { setTimeout(setVh, 200); }, { passive: true });

  // Long-press on game surfaces should not open the context menu / select text.
  function inGameSurface(target, sel) {
    return !!(target && target.closest && target.closest(sel));
  }
  document.addEventListener('contextmenu', function (e) {
    if (inGameSurface(e.target, '.yut-board-wrap,.ddk-arena,.gg-arena,.jg-arena,.sticks')) e.preventDefault();
  });
  document.addEventListener('selectstart', function (e) {
    if (inGameSurface(e.target, '.yut-board-wrap,.ddk-arena,.gg-arena,.jg-arena')) e.preventDefault();
  });

  // Prevent double-tap zoom on the big control surfaces only (keeps pinch-zoom available elsewhere).
  var lastTouch = 0;
  document.addEventListener('touchend', function (e) {
    var now = Date.now();
    if (now - lastTouch <= 320 && e.target && e.target.closest && e.target.closest('.btn,.game-card,.yut-piece,.stone,.stick')) {
      e.preventDefault();
    }
    lastTouch = now;
  }, { passive: false });
})();
