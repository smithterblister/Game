/**
 * Unified Xbox Controller (Standard Gamepad API) + Keyboard Input Manager
 * Supports 2 separate Xbox controllers (Pad 0 -> Bro A, Pad 1 -> Bro B),
 * gracefully falling back to Pad 0 if only 1 controller is connected.
 */
window.InputManager = (function () {
  const keys = Object.create(null);
  let prev = {
    jump: false,
    ability: false,
    special: false,
    pause: false,
    confirm: false,
    back: false,
    up: false,
    down: false,
    left: false,
    right: false
  };
  let state = {
    left: false,
    right: false,
    up: false,
    down: false,
    jump: false,
    jumpPressed: false,
    ability: false,
    abilityPressed: false,
    special: false,
    specialPressed: false,
    run: false,
    pausePressed: false,
    confirmPressed: false,
    backPressed: false,
    upPressed: false,
    downPressed: false,
    leftPressed: false,
    rightPressed: false
  };

  let statusEl = null;
  let lastGamepadSummary = '';
  let lastGamepadCount = 0;

  window.addEventListener('keydown', (e) => {
    const code = e.code;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
      e.preventDefault();
    }
    keys[code] = true;
    window.SoundFX.unlock();
  });

  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
  });

  window.addEventListener('blur', () => {
    for (const k in keys) keys[k] = false;
  });

  function getConnectedGamepads() {
    if (!navigator.getGamepads) return [];
    const raw = navigator.getGamepads();
    const list = [];
    for (let i = 0; i < raw.length; i++) {
      if (raw[i] && raw[i].connected) list.push(raw[i]);
    }
    return list;
  }

  function updateStatusBadge(pads, activeSlot) {
    if (!statusEl) statusEl = document.getElementById('gamepad-status');
    if (!statusEl) return;

    let text;
    let title;
    if (pads.length === 0) {
      text = '⌨️ KB';
      title = 'No Xbox/Gamepad detected — Keyboard Active';
    } else if (pads.length === 1) {
      text = '🎮 1 Pad';
      title = '1 Xbox/Gamepad Connected (Shared)';
    } else {
      text = `🎮 2 Pads (P${activeSlot + 1})`;
      title = `2 Controllers Connected (Player ${activeSlot + 1} Active)`;
    }

    if (text !== lastGamepadSummary) {
      lastGamepadSummary = text;
      statusEl.textContent = text;
      statusEl.title = title;
      statusEl.classList.toggle('connected', pads.length > 0);
    }
  }

  function btn(pad, idx) {
    return !!(pad && pad.buttons[idx] && pad.buttons[idx].pressed);
  }

  function trigger(pad, idx) {
    const b = pad && pad.buttons[idx];
    return !!(b && (b.pressed || b.value > 0.25));
  }

  function poll(activePlayerSlot = 0) {
    const pads = getConnectedGamepads();
    lastGamepadCount = pads.length;
    updateStatusBadge(pads, activePlayerSlot);

    // Pick controller for the active brother (or shared Pad 0 if only 1 connected)
    const pad = pads.length >= 2 ? pads[activePlayerSlot % pads.length] : (pads[0] || null);
    const axisX = pad && pad.axes.length > 0 ? pad.axes[0] : 0;
    const axisY = pad && pad.axes.length > 1 ? pad.axes[1] : 0;

    // Any gamepad button or trigger wakes up Web Audio
    if (pad && pad.buttons.some((b) => b && (b.pressed || b.value > 0.25))) {
      window.SoundFX.unlock();
    }

    const touch = (window.MobileControls && window.MobileControls.getState)
      ? window.MobileControls.getState()
      : null;

    const left = !!(keys['ArrowLeft'] || keys['KeyA'] || btn(pad, 14) || axisX < -0.32 || (touch && touch.left));
    const right = !!(keys['ArrowRight'] || keys['KeyD'] || btn(pad, 15) || axisX > 0.32 || (touch && touch.right));
    const up = !!(keys['ArrowUp'] || keys['KeyW'] || btn(pad, 12) || axisY < -0.45 || (touch && touch.up));
    const down = !!(keys['ArrowDown'] || keys['KeyS'] || btn(pad, 13) || axisY > 0.45 || (touch && touch.down));

    // Jump: Space / Z / K / Xbox A(0) / Touch A
    const jump = !!(keys['Space'] || keys['KeyZ'] || keys['KeyK'] || btn(pad, 0) || (touch && touch.jump));
    // Sprint (Run fast) for both players: Shift / Xbox LT(6) / RT(7) / Touch RUN toggle
    const run = !!(keys['ShiftLeft'] || keys['ShiftRight'] || trigger(pad, 6) || trigger(pad, 7) || (touch && touch.run));
    // Bro Ability (Bro A Punch / Bro B Dash): X / J / Xbox X(2) / Touch X
    const ability = !!(keys['KeyX'] || keys['KeyJ'] || btn(pad, 2) || (touch && touch.ability));
    // Special Power-Up (Waterpolo Ball / Comic Ant): C / L / Xbox B(1) / Touch B
    const special = !!(keys['KeyC'] || keys['KeyL'] || btn(pad, 1) || (touch && touch.special));
    const pause = !!(keys['KeyP'] || keys['Escape'] || btn(pad, 9) || (touch && touch.pause));
    const confirm = !!(keys['Enter'] || keys['Space'] || btn(pad, 0) || btn(pad, 9) || (touch && touch.confirm));
    const back = !!(keys['Escape'] || keys['Backspace'] || btn(pad, 1));

    state = {
      left,
      right,
      up,
      down,
      jump,
      jumpPressed: jump && !prev.jump,
      ability,
      abilityPressed: ability && !prev.ability,
      special,
      specialPressed: special && !prev.special,
      run,
      pausePressed: pause && !prev.pause,
      confirmPressed: confirm && !prev.confirm,
      backPressed: back && !prev.back,
      upPressed: up && !prev.up,
      downPressed: down && !prev.down,
      leftPressed: left && !prev.left,
      rightPressed: right && !prev.right
    };

    prev = { jump, ability, special, pause, confirm, back, up, down, left, right };
    return state;
  }

  return {
    poll,
    hasGamepad: () => lastGamepadCount > 0
  };
})();
