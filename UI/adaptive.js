/* Shared adaptive runtime from bolt-core/shared-ui/adaptive.js.
 * Unifies platform detection (tv | tablet | phone) and native bridge hooks across
 * Android (TV, Tablet, Phone) and Apple (iOS, iPadOS).
 */
(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  function detectPlatform() {
    try {
      const param = new URLSearchParams(window.location.search).get('platform');
      if (param === 'tv' || param === 'tablet' || param === 'phone') return param;
    } catch {}
    const coarse = typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
    const w = window.innerWidth || 960;
    if (coarse) return w >= 600 ? 'tablet' : 'phone';
    if (w < 600) return 'phone';
    return 'tv';
  }

  const platform = detectPlatform();
  const isTouch = platform === 'phone' || platform === 'tablet';

  function applyClasses() {
    const body = document.body;
    if (!body || !body.classList) return;
    body.classList.remove('platform-tv', 'platform-tablet', 'platform-phone', 'platform-touch');
    body.classList.add('platform-' + platform);
    if (isTouch) body.classList.add('platform-touch');
  }

  function enhanceTouchUX() {
    if (!isTouch) return;

    // Enable native OS keyboard on Phone/Tablet search input (TV keeps readonly + on-screen D-pad keyboard).
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
      searchInput.removeAttribute('readonly');
      searchInput.removeAttribute('tabindex');
      searchInput.inputMode = 'search';
      searchInput.placeholder = 'Tìm kiếm phim…';
    }

    // Tap video surface to toggle player controls on touch devices.
    const player = document.getElementById('player');
    if (player) {
      player.addEventListener('click', function (e) {
        if (e.target.closest('button, input')) return;
        if (typeof showPlayerControls === 'function' && typeof hidePlayerControls === 'function') {
          if (player.classList.contains('ui-visible')) hidePlayerControls(true);
          else showPlayerControls();
        }
      });
    }
  }

  // Unified native bridge abstraction: works with Android JS interfaces and iOS WKScriptMessageHandler.
  window.BoltPlatform = {
    formFactor: platform,
    isTouch: isTouch,
    isIos: !!(window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.BoltBridge),
    postNative: function (action, payload) {
      try {
        if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.BoltBridge) {
          window.webkit.messageHandlers.BoltBridge.postMessage({ action: action, payload: payload || {} });
          return true;
        }
      } catch {}
      return false;
    }
  };

  applyClasses();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      applyClasses();
      enhanceTouchUX();
    });
  } else {
    enhanceTouchUX();
  }
})();
