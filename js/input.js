/**
 * Unified Xbox Controller (Standard Gamepad API) + Keyboard Input Manager
 * Supports 2 separate Xbox controllers (Pad 0 -> Bro A, Pad 1 -> Bro B),
 * gracefully falling back to Pad 0 if only 1 controller is connected.
 */
window.InputManager = (function () {
  const keys = Object.create(null);
  let prev = {
    jump: false,
    dash: false,
    special: false,
    pause: false,
    confirm: false,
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
    dash: false,
    dashPressed: false,
    special: false,
    specialPressed: false,
    run: false,
    pausePressed: false,
    confirmPressed: false,
    leftPressed: false,
    rightPressed: false
  };

  let statusEl = null;
  let lastGamepadSummary = '';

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

  function poll(activePlayerSlot = 0) {
    const pads = getConnectedGamepads();
    updateStatusBadge(pads, activePlayerSlot);

    // Pick controller for the active brother (or shared Pad 0 if only 1 connected)
    const pad = pads.length >= 2 ? pads[activePlayerSlot % pads.length] : (pads[0] || null);
    const axisX = pad && pad.axes.length > 0 ? pad.axes[0] : 0;
    const axisY = pad && pad.axes.length > 1 ? pad.axes[1] : 0;

    // Any gamepad button wakes up Web Audio
    if (pad && pad.buttons.some((b) => b && b.pressed)) {
      window.SoundFX.unlock();
    }

    const left = !!(keys['ArrowLeft'] || keys['KeyA'] || btn(pad, 14) || axisX < -0.32);
    const right = !!(keys['ArrowRight'] || keys['KeyD'] || btn(pad, 15) || axisX > 0.32);
    const up = !!(keys['ArrowUp'] || keys['KeyW'] || btn(pad, 12) || axisY < -0.45);
    const down = !!(keys['ArrowDown'] || keys['KeyS'] || btn(pad, 13) || axisY > 0.45);

    // Jump: Space / Z / K / Xbox A(0) (keep W/Up separate so kids don't accidentally jump while pushing stick up-right!)
    const jump = !!(keys['Space'] || keys['KeyZ'] || keys['KeyK'] || btn(pad, 0));
    // Dash (Bro B) + Hold to Run: Shift / X / J / Xbox X(2)
    const dash = !!(keys['ShiftLeft'] || keys['ShiftRight'] || keys['KeyX'] || keys['KeyJ'] || btn(pad, 2));
    // Special Power-Up (Waterpolo Ball / Comic Ant): C / L / Xbox B(1)
    const special = !!(keys['KeyC'] || keys['KeyL'] || btn(pad, 1));
    const run = !!(dash || special);
    const pause = !!(keys['KeyP'] || keys['Escape'] || btn(pad, 9));
    const confirm = !!(keys['Enter'] || keys['Space'] || btn(pad, 0) || btn(pad, 9));

    state = {
      left,
      right,
      up,
      down,
      jump,
      jumpPressed: jump && !prev.jump,
      dash,
      dashPressed: dash && !prev.dash,
      special,
      specialPressed: special && !prev.special,
      run,
      pausePressed: pause && !prev.pause,
      confirmPressed: confirm && !prev.confirm,
      leftPressed: left && !prev.left,
      rightPressed: right && !prev.right
    };

    prev = { jump, dash, special, pause, confirm, left, right };
    return state;
  }

  return { poll };
})();
