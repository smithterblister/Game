/**
 * Reusable Multi-Touch Mobile Controls Module ("Smith Bros")
 * -------------------------------------------------------------------------
 * Automatically activates on phones/tablets (or on the first touch event),
 * stays hidden on desktop PCs and whenever a Bluetooth Xbox controller is
 * connected, and exposes a clean state object consumed by InputManager.
 */
window.MobileControls = (function () {
  const held = {
    left: false,
    right: false,
    up: false,
    down: false,
    jump: false,
    ability: false,
    special: false
  };

  let runLocked = false;
  let pausePulse = false;
  let confirmPulse = false;
  let isTouchDevice = false;
  let lastCharId = '';
  let lastVisible = null;

  // Map active touch.identifier -> action string ('left'|'right'|'down'|'jump'|'ability'|'special')
  const activeTouches = new Map();

  let containerEl = null;
  let runBtnEl = null;
  let abilityBtnEl = null;
  let specialBtnEl = null;
  let pauseBtnEl = null;
  let rotateOverlayEl = null;
  let rotateDismissBtnEl = null;
  let btnEls = [];

  function enableTouchMode() {
    if (isTouchDevice) return;
    isTouchDevice = true;
    if (typeof document !== 'undefined' && document.body) {
      document.body.classList.add('is-touch');
    }
  }

  function recomputeHeld() {
    held.left = false;
    held.right = false;
    held.up = false;
    held.down = false;
    held.jump = false;
    held.ability = false;
    held.special = false;

    for (const action of activeTouches.values()) {
      if (action in held) held[action] = true;
    }

    for (let i = 0; i < btnEls.length; i++) {
      const el = btnEls[i];
      const act = el.dataset && el.dataset.touch;
      if (act && act !== 'run-toggle') {
        el.classList.toggle('pressed', Boolean(held[act]));
      }
    }
  }

  function clearAllTouches() {
    activeTouches.clear();
    recomputeHeld();
  }

  function findTouchActionAt(clientX, clientY) {
    if (typeof document === 'undefined' || !document.elementFromPoint) return null;
    const el = document.elementFromPoint(clientX, clientY);
    if (!el || !el.closest) return null;
    const btn = el.closest('[data-touch]');
    if (!btn) return null;
    const act = btn.dataset.touch;
    if (!act || act === 'run-toggle') return null;
    return act;
  }

  function handleTouchStart(e) {
    enableTouchMode();
    if (window.SoundFX && window.SoundFX.unlock) window.SoundFX.unlock();
    if (!containerEl || containerEl.classList.contains('hidden')) return;

    let handled = false;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      const el = document.elementFromPoint(t.clientX, t.clientY);
      const btn = el && el.closest ? el.closest('[data-touch]') : null;
      if (!btn) continue;

      const act = btn.dataset.touch;
      handled = true;
      if (act === 'run-toggle') {
        runLocked = !runLocked;
        if (runBtnEl) runBtnEl.classList.toggle('active', runLocked);
      } else if (act) {
        activeTouches.set(t.identifier, act);
      }
    }
    if (handled) {
      e.preventDefault();
      recomputeHeld();
    }
  }

  function handleTouchMove(e) {
    if (!activeTouches.size) return;
    let changed = false;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (!activeTouches.has(t.identifier)) continue;
      changed = true;
      const nextAct = findTouchActionAt(t.clientX, t.clientY);
      if (nextAct) activeTouches.set(t.identifier, nextAct);
      else activeTouches.delete(t.identifier);
    }
    if (changed) {
      e.preventDefault();
      recomputeHeld();
    }
  }

  function handleTouchEnd(e) {
    if (!activeTouches.size) return;
    let changed = false;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (activeTouches.delete(t.identifier)) changed = true;
    }
    if (changed) {
      e.preventDefault();
      recomputeHeld();
    }
  }

  function init() {
    if (typeof document === 'undefined' || typeof window === 'undefined') return;
    containerEl = document.getElementById('mobile-controls');
    runBtnEl = document.getElementById('touch-run-btn');
    abilityBtnEl = document.getElementById('touch-ability-btn');
    specialBtnEl = document.getElementById('touch-special-btn');
    pauseBtnEl = document.getElementById('btn-pause');
    rotateOverlayEl = document.getElementById('rotate-overlay');
    rotateDismissBtnEl = document.getElementById('rotate-dismiss-btn');

    if (containerEl) {
      btnEls = Array.prototype.slice.call(containerEl.querySelectorAll('[data-touch]'));
      containerEl.addEventListener('touchstart', handleTouchStart, { passive: false });
      containerEl.addEventListener('touchmove', handleTouchMove, { passive: false });
      containerEl.addEventListener('touchend', handleTouchEnd, { passive: false });
      containerEl.addEventListener('touchcancel', handleTouchEnd, { passive: false });
      containerEl.addEventListener('contextmenu', (e) => e.preventDefault());
    }

    if (pauseBtnEl) {
      pauseBtnEl.addEventListener('click', () => {
        if (window.SoundFX && window.SoundFX.unlock) window.SoundFX.unlock();
        pausePulse = true;
        pauseBtnEl.blur();
      });
    }

    if (rotateDismissBtnEl && rotateOverlayEl) {
      rotateDismissBtnEl.addEventListener('click', () => {
        rotateOverlayEl.classList.add('dismissed');
      });
    }

    // Detect touch hardware up front, plus activate on any first touchstart
    const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    if ('ontouchstart' in window || (navigator.maxTouchPoints || 0) > 0 || coarse) {
      enableTouchMode();
    }
    window.addEventListener('touchstart', enableTouchMode, { once: true, passive: true });
    window.addEventListener('blur', clearAllTouches);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) clearAllTouches();
    });
  }

  function sync(opts) {
    const o = opts || {};
    const visible = Boolean(isTouchDevice && o.mode === 'playing' && !o.hasGamepad);
    if (containerEl && visible !== lastVisible) {
      lastVisible = visible;
      containerEl.classList.toggle('hidden', !visible);
      if (!visible) clearAllTouches();
    }
    const charId = o.charId || 'broA';
    if (charId !== lastCharId) {
      lastCharId = charId;
      if (abilityBtnEl) {
        abilityBtnEl.innerHTML = charId === 'broB' ? '💨<span>DASH</span>' : '👊<span>PUNCH</span>';
      }
      if (specialBtnEl) {
        specialBtnEl.innerHTML = charId === 'broB' ? '🐜<span>ANT</span>' : '🏐<span>BALL</span>';
      }
    }
  }

  function pulseConfirm() {
    confirmPulse = true;
  }

  function pulsePause() {
    pausePulse = true;
  }

  function getState() {
    const p = pausePulse;
    const c = confirmPulse;
    pausePulse = false;
    confirmPulse = false;
    return {
      left: held.left,
      right: held.right,
      up: held.up,
      down: held.down,
      jump: held.jump,
      run: runLocked,
      ability: held.ability,
      special: held.special,
      pause: p,
      confirm: c
    };
  }

  // Test/debug helper (also safely callable anytime)
  function _setVirtualButton(action, pressed) {
    if (action === 'run-toggle') {
      if (pressed) runLocked = !runLocked;
      return;
    }
    if (action in held) held[action] = Boolean(pressed);
  }

  init();

  return {
    isTouch: () => isTouchDevice,
    sync,
    getState,
    pulseConfirm,
    pulsePause,
    clearAll: clearAllTouches,
    _setVirtualButton
  };
})();
