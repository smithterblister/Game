(function () {
  'use strict';

  /**
   * Reusable PLC-style Function Block for the Overworld Island Map.
   * Lets players pick which story / world adventure to play (mouse/touch/keyboard/gamepad).
   */
  const MAP_IMG_SRC = 'assets/hd/world_map.jpg';
  let mapImg = null;

  const REGIONS = [
    {
      id: 'world1',
      name: '1. VILÁG — BÉLA MEGMENTÉSE',
      shortLabel: '1',
      subtitle: 'Rét • Őserdő • Kalóztenger • Gesztenye Vár',
      nx: 0.41,
      ny: 0.63,
      unlocked: true
    },
    {
      id: 'world2',
      name: '2. VILÁG — ŐSZI ERDŐ',
      shortLabel: '2',
      subtitle: 'Őszi Erdő • Arany Lombkorona • Felhőtenger',
      nx: 0.19,
      ny: 0.34,
      unlocked: true
    },
    {
      id: 'world3',
      name: '3. VILÁG — SIVATAGI PIRAMIS',
      shortLabel: '3',
      subtitle: 'HAMAROSAN!',
      nx: 0.78,
      ny: 0.61,
      unlocked: false
    },
    {
      id: 'world4',
      name: '4. VILÁG — JEGES HEGYCSÚCS',
      shortLabel: '4',
      subtitle: 'HAMAROSAN!',
      nx: 0.47,
      ny: 0.23,
      unlocked: false
    },
    {
      id: 'world5',
      name: '5. VILÁG — TŰZHÁNYÓ VÁR',
      shortLabel: '5',
      subtitle: 'HAMAROSAN!',
      nx: 0.77,
      ny: 0.25,
      unlocked: false
    }
  ];

  let cursor = 0;
  let navCooldown = 0;
  let openGuard = 0;
  let lockShake = 0;
  let playerLabel = '';
  let onSelect = null;
  let onBack = null;

  function loadMapImg() {
    if (typeof Image === 'undefined') return null;
    if (mapImg) return mapImg;
    mapImg = new Image();
    mapImg.src = MAP_IMG_SRC;
    return mapImg;
  }

  function preload() {
    loadMapImg();
  }

  function open(label, selectCb, backCb) {
    loadMapImg();
    playerLabel = label || '';
    onSelect = typeof selectCb === 'function' ? selectCb : null;
    onBack = typeof backCb === 'function' ? backCb : null;
    cursor = 0;
    navCooldown = 0.22;
    openGuard = 0.35;
    lockShake = 0;
  }

  function activateCurrent(sound) {
    const reg = REGIONS[cursor];
    if (!reg) return;
    if (reg.unlocked) {
      if (sound && sound.powerupCollect) sound.powerupCollect();
      else if (sound && sound.coin) sound.coin();
      const cb = onSelect;
      onSelect = null;
      if (cb) cb(reg);
    } else {
      lockShake = 0.36;
      if (sound && sound.bump) sound.bump();
    }
  }

  function update(dt, inp, sound) {
    if (navCooldown > 0) navCooldown = Math.max(0, navCooldown - dt);
    if (openGuard > 0) openGuard = Math.max(0, openGuard - dt);
    if (lockShake > 0) lockShake = Math.max(0, lockShake - dt);
    if (!inp) return;

    if ((inp.leftPressed || inp.upPressed) || ((inp.left || inp.up) && navCooldown <= 0)) {
      cursor = (cursor + REGIONS.length - 1) % REGIONS.length;
      navCooldown = 0.20;
      if (sound && sound.coin) sound.coin();
    } else if ((inp.rightPressed || inp.downPressed) || ((inp.right || inp.down) && navCooldown <= 0)) {
      cursor = (cursor + 1) % REGIONS.length;
      navCooldown = 0.20;
      if (sound && sound.coin) sound.coin();
    }

    if (openGuard <= 0) {
      if (inp.confirmPressed || inp.jumpPressed) {
        activateCurrent(sound);
      } else if (inp.backPressed) {
        if (sound && sound.coin) sound.coin();
        const cb = onBack;
        onBack = null;
        if (cb) cb();
      }
    }
  }

  function handleTap(normX, normY, sound) {
    if (openGuard > 0) return false;
    let bestIdx = -1;
    let bestDist = 0.11;
    for (let i = 0; i < REGIONS.length; i++) {
      const d = Math.hypot(normX - REGIONS[i].nx, normY - REGIONS[i].ny);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    if (bestIdx === -1) return false;
    if (bestIdx === cursor) {
      activateCurrent(sound);
    } else {
      cursor = bestIdx;
      if (REGIONS[bestIdx].unlocked) {
        if (sound && sound.coin) sound.coin();
      } else {
        lockShake = 0.32;
        if (sound && sound.bump) sound.bump();
      }
    }
    return true;
  }

  function drawPin(ctx, reg, idx, isSelected, viewW, viewH, time) {
    const px = reg.nx * viewW;
    const py = reg.ny * viewH;
    const wobble = (isSelected && lockShake > 0) ? Math.sin(lockShake * Math.PI * 16) * 4 : 0;
    const cx = px + wobble;
    const bob = isSelected ? Math.sin(time * 5.2) * 3 : 0;

    ctx.save();
    // Glowing aura on unlocked / selected pin
    if (reg.unlocked || isSelected) {
      const rGlow = isSelected ? 19 + Math.sin(time * 6) * 2.5 : 14;
      ctx.fillStyle = reg.unlocked
        ? (isSelected ? 'rgba(74, 222, 128, 0.45)' : 'rgba(250, 204, 21, 0.30)')
        : 'rgba(148, 163, 184, 0.35)';
      ctx.beginPath();
      ctx.arc(cx, py, rGlow, 0, Math.PI * 2);
      ctx.fill();
    }

    // Main circular world badge
    const r = isSelected ? 11.5 : 9.5;
    ctx.fillStyle = reg.unlocked ? '#16a34a' : '#334155';
    ctx.strokeStyle = isSelected ? '#fef08a' : (reg.unlocked ? '#fde047' : '#94a3b8');
    ctx.lineWidth = isSelected ? 2.6 : 1.8;
    ctx.beginPath();
    ctx.arc(cx, py, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner shine
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath();
    ctx.arc(cx - 2.5, py - 3, r * 0.45, 0, Math.PI * 2);
    ctx.fill();

    // Number or Lock glyph
    const spr = typeof window !== 'undefined' ? window.Sprites : null;
    if (reg.unlocked) {
      if (spr && spr.drawPixelText) {
        spr.drawPixelText(ctx, '★', cx, py + 0.5, {
          align: 'center',
          baseline: 'middle',
          scale: isSelected ? 1.15 : 0.95,
          color: '#fef08a',
          shadow: '#14532d'
        });
      }
    } else {
      // Crisp mini padlock icon
      ctx.fillStyle = '#cbd5e1';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1;
      ctx.fillRect(cx - 3.5, py - 1, 7, 5.5);
      ctx.beginPath();
      ctx.arc(cx, py - 1, 2.3, Math.PI, 0);
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Floating bouncing golden pointer triangle above selected pin
    if (isSelected) {
      const ay = py - r - 8 + bob;
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = '#2b1b17';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx, ay + 4);
      ctx.lineTo(cx - 5.5, ay - 4);
      ctx.lineTo(cx + 5.5, ay - 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  function draw(ctx, viewW, viewH, time) {
    const t = time || 0;
    const img = loadMapImg();

    ctx.save();
    ctx.fillStyle = '#1d6fb8';
    ctx.fillRect(0, 0, viewW, viewH);

    if (img && img.complete && img.naturalWidth > 0) {
      const scale = Math.max(viewW / img.naturalWidth, viewH / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      ctx.drawImage(img, (viewW - dw) / 2, (viewH - dh) / 2, dw, dh);
    }

    // Top storybook title banner
    const hd = (typeof window !== 'undefined' && window.SpritesHD) ? window.SpritesHD : null;
    if (hd && hd.drawBannerText) {
      hd.drawBannerText(ctx, 'VÁLASSZ KALANDOT!', viewW / 2, 18, {
        size: 19,
        align: 'center',
        baseline: 'middle',
        topColor: '#fff59d',
        botColor: '#f59e0b',
        outline: '#2b1b17'
      });
    } else if (window.Sprites && window.Sprites.drawPixelText) {
      window.Sprites.drawPixelText(ctx, 'VÁLASSZ KALANDOT!', viewW / 2, 18, {
        align: 'center',
        baseline: 'middle',
        scale: 1.5,
        color: '#fde047',
        shadow: '#2b1b17'
      });
    }

    // Draw all 5 world markers
    for (let i = 0; i < REGIONS.length; i++) {
      drawPin(ctx, REGIONS[i], i, i === cursor, viewW, viewH, t);
    }

    // Bottom info banner bar
    const sel = REGIONS[cursor] || REGIONS[0];
    const barH = 34;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
    ctx.fillRect(0, viewH - barH, viewW, barH);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(0, viewH - barH, viewW, 2);

    const spr = typeof window !== 'undefined' ? window.Sprites : null;
    if (spr && spr.drawPixelText) {
      spr.drawPixelText(ctx, sel.name, 12, viewH - barH + 10, {
        align: 'left',
        baseline: 'middle',
        scale: 1.05,
        color: sel.unlocked ? '#fef08a' : '#cbd5e1',
        shadow: '#090d1a'
      });
      spr.drawPixelText(ctx, sel.subtitle, 12, viewH - barH + 24, {
        align: 'left',
        baseline: 'middle',
        scale: 0.78,
        color: sel.unlocked ? '#86efac' : '#fca5a5',
        shadow: '#090d1a'
      });
      const rightHint = sel.unlocked ? 'A / SPACE: INDÍTÁS  •  ESC: VISSZA' : 'ESC: VISSZA';
      const hintCol = sel.unlocked && Math.floor(t * 2.5) % 2 === 0 ? '#4ade80' : '#e2e8f0';
      spr.drawPixelText(ctx, rightHint, viewW - 12, viewH - barH / 2, {
        align: 'right',
        baseline: 'middle',
        scale: 0.76,
        color: hintCol,
        shadow: '#090d1a'
      });
    }
    ctx.restore();
  }

  const root = typeof window !== 'undefined' ? window : globalThis;
  root.WorldMap = {
    REGIONS,
    preload,
    open,
    update,
    handleTap,
    draw,
    getCursor: () => cursor
  };
})();
