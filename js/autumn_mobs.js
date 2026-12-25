/**
 * Reusable PLC-style Function Block for Autumn World Mushroom Mobs.
 *
 * Supports 5 unique animated mobs (50 baseline-aligned HD PNGs in assets/hd/autumn_mobs/):
 *   - 'red'    : Classic Goomba-style patroller (turns at edges, 6-frame waddle, 1-hit stomp/ability)
 *   - 'spiky'  : Spiked purple patroller (stomp hurts!, turns at edges, defeated by Punch/Dash/Ball/Ant/Star)
 *   - 'spring' : Living yellow pogo-springboard (bounces in place, side-touch hurts, top-stomp launches & stuns; never dies!)
 *   - 'stone'  : Slow 3-HP tank golem in a walled pen (windup -> charge -> wall bonk -> dizzy, progressive cracks -> shatter -> rubble)
 *   - 'puff'   : Stationary orange spore-puffer (turns to face player, puffs cheeks -> blows duckable floating spore cloud; 1-hit)
 *
 * Level definition example:
 *   autumnMobs: [
 *     { kind: 'red',    col: 18, row: 14 },
 *     { kind: 'spiky',  col: 32, row: 14 },
 *     { kind: 'spring', col: 44, row: 14, launchVy: -370 },
 *     { kind: 'stone',  col: 62, row: 14, penLeftCol: 55, penRightCol: 70 },
 *     { kind: 'puff',   col: 78, row: 14, fireInterval: 2.2 }
 *   ]
 */
(function () {
  'use strict';

  const TILE = 16;
  const SPRITE_DIR = 'assets/hd/autumn_mobs/';

  const ALL_SPRITE_NAMES = [
    // Red spotted mushroom (8)
    'red_walk1', 'red_walk2', 'red_walk3', 'red_walk4', 'red_walk5', 'red_walk6',
    'red_squished', 'red_ko',
    // Purple spiky mushroom (8)
    'spiky_walk1', 'spiky_walk2', 'spiky_walk3', 'spiky_walk4', 'spiky_walk5', 'spiky_walk6',
    'spiky_hit', 'spiky_ko',
    // Yellow spring-tail mushroom (8)
    'spring_bounce1', 'spring_bounce2', 'spring_bounce3', 'spring_bounce4', 'spring_bounce5', 'spring_bounce6',
    'spring_launch', 'spring_stunned',
    // Gray stone mushroom golem (14)
    'stone_walk1', 'stone_walk2', 'stone_walk3', 'stone_walk4',
    'stone_windup', 'stone_charge1', 'stone_charge2', 'stone_bonk',
    'stone_dizzy1', 'stone_dizzy2', 'stone_crack1', 'stone_crack2',
    'stone_shatter', 'stone_rubble',
    // Orange puff-cheek mushroom (8)
    'puff_idle1', 'puff_idle2', 'puff_idle3', 'puff_inhale',
    'puff_max', 'puff_blow', 'puff_squished', 'puff_ko',
    // Floating spore cloud projectile (4)
    'spore_1', 'spore_2', 'spore_3', 'spore_4'
  ];

  // Lazy image cache so World 1 loads zero extra images
  const spriteCache = new Map();
  let spritesWarmed = false;

  function warmSprites() {
    if (spritesWarmed || typeof Image === 'undefined') return;
    spritesWarmed = true;
    for (const name of ALL_SPRITE_NAMES) {
      const img = new Image();
      img.decoding = 'async';
      img.src = SPRITE_DIR + name + '.png';
      spriteCache.set(name, img);
    }
  }

  function getSprite(name) {
    if (!name || typeof Image === 'undefined') return null;
    if (!spriteCache.has(name)) {
      const img = new Image();
      img.decoding = 'async';
      img.src = SPRITE_DIR + name + '.png';
      spriteCache.set(name, img);
    }
    const img = spriteCache.get(name);
    return (img && img.complete && img.naturalWidth > 0) ? img : null;
  }

  function isHdMode() {
    return Boolean(
      typeof window !== 'undefined' &&
      window.GameOptions &&
      window.GameOptions.graphics === 'hd'
    );
  }

  function aabb(a, b) {
    return (
      a.x < b.x + b.w &&
      a.x + a.w > b.x &&
      a.y < b.y + b.h &&
      a.y + a.h > b.y
    );
  }

  function isPlayerProtected(player) {
    return Boolean(player.pipeState || player.pizzaRocket || player.climbState || player.doorState);
  }

  function getPunchBox(player) {
    const px = player.facing > 0 ? player.x : player.x - 20;
    return {
      x: px,
      y: player.y,
      w: player.w + 20,
      h: player.h
    };
  }

  function getDashBox(player) {
    const dx = player.facing > 0 ? player.x : player.x - 6;
    return {
      x: dx,
      y: player.y,
      w: player.w + 6,
      h: player.h
    };
  }

  function spawnMob(spec) {
    const kind = spec.kind || 'red';
    const baseFacing = spec.facing === 1 ? 1 : -1;
    const baseCol = Number(spec.col) || 0;
    const baseRow = Number(spec.row) || 0;
    const footY = (baseRow + 1) * TILE;

    if (kind === 'spiky') {
      return {
        kind,
        x: baseCol * TILE,
        y: footY - 16,
        w: 16,
        h: 16,
        drawW: 30,
        drawH: 30,
        vx: baseFacing * 34,
        vy: 0,
        facing: baseFacing,
        speed: 34,
        state: 'walk', // walk | hit | ko
        stateTimer: 0,
        animTime: Math.random() * 1.2,
        alive: true
      };
    }

    if (kind === 'spring') {
      return {
        kind,
        x: baseCol * TILE,
        y: footY - 20,
        w: 16,
        h: 20,
        drawW: 30,
        drawH: 37.5,
        vx: 0,
        vy: 0,
        facing: baseFacing,
        launchVy: Number(spec.launchVy) || -455,
        state: 'bounce', // bounce | launch | stunned
        stateTimer: 0,
        animTime: Math.random() * 0.8,
        alive: true
      };
    }

    if (kind === 'stone') {
      const penLeftCol = (typeof spec.penLeftCol === 'number') ? spec.penLeftCol : null;
      const penRightCol = (typeof spec.penRightCol === 'number') ? spec.penRightCol : null;
      return {
        kind,
        x: baseCol * TILE,
        y: footY - 26,
        w: 24,
        h: 26,
        drawW: 46,
        drawH: 46,
        vx: baseFacing * 22,
        vy: 0,
        facing: baseFacing,
        walkSpeed: 22,
        chargeSpeed: 132,
        hp: 3,
        maxHp: 3,
        hurtTimer: 0,
        chargeCooldown: 0.4,
        penLeftX: penLeftCol !== null ? penLeftCol * TILE : null,
        penRightX: penRightCol !== null ? (penRightCol + 1) * TILE : null,
        state: 'walk', // walk | windup | charge | bonk | dizzy | stagger | shatter | rubble
        stateTimer: 0,
        animTime: Math.random() * 0.9,
        alive: true
      };
    }

    if (kind === 'puff') {
      return {
        kind,
        x: baseCol * TILE,
        y: footY - 18,
        w: 16,
        h: 18,
        drawW: 28,
        drawH: 28,
        vx: 0,
        vy: 0,
        facing: baseFacing,
        fireInterval: Math.max(1.2, Number(spec.fireInterval) || 1.7),
        state: 'idle', // idle | inhale | max | blow | squished | ko
        stateTimer: Math.random() * 0.6,
        animTime: Math.random() * 1.1,
        alive: true
      };
    }

    // Default: 'red' (classic Goomba-style patroller turning at platform edges)
    return {
      kind: 'red',
      x: baseCol * TILE,
      y: footY - 16,
      w: 16,
      h: 16,
      drawW: 28,
      drawH: 28,
      vx: baseFacing * 36,
      vy: 0,
      facing: baseFacing,
      speed: 36,
      state: 'walk', // walk | squished | ko
      stateTimer: 0,
      animTime: Math.random() * 1.2,
      alive: true
    };
  }

  function createManager(defs, ctxApi) {
    const api = ctxApi || {};
    const list = Array.isArray(defs) ? defs : [];
    const mobs = list.map(spawnMob);
    const spores = [];

    if (mobs.length > 0 && isHdMode()) {
      warmSprites();
    }

    function tileAt(col, row) {
      return api.tileAt ? api.tileAt(col, row) : '.';
    }
    function isSolid(ch) {
      return api.isSolidTile ? Boolean(api.isSolidTile(ch)) : false;
    }
    function isOneWay(ch) {
      return api.isOneWayTile ? Boolean(api.isOneWayTile(ch)) : false;
    }
    function score(pts) {
      if (api.grantScore) api.grantScore(pts);
    }
    function particles(x, y, color, count, speed) {
      if (api.spawnParticles) api.spawnParticles(x, y, color, count, speed);
    }
    function popup(x, y, text, color, comic, accent, bubble) {
      if (api.addPopup) api.addPopup(x, y, text, color, comic, accent, bubble);
    }
    function shake(t) {
      if (api.triggerShake) api.triggerShake(t);
    }
    function bubble() {
      return api.pickActionBubble ? api.pickActionBubble() : null;
    }
    function sfx(name) {
      if (api.sound && typeof api.sound[name] === 'function') {
        api.sound[name]();
      }
    }

    function checkHazardDeath(m) {
      const hazRow = Math.floor((m.y + m.h - 3) / TILE);
      const hazCol = Math.floor((m.x + m.w / 2) / TILE);
      const hch = tileAt(hazCol, hazRow);
      if (hch === 'W' || hch === 'w') {
        m.alive = false;
        particles(m.x + m.w / 2, m.y + m.h / 2, '#72d8ff', 8, 95);
        return true;
      }
      if (hch === 'V' || hch === 'v') {
        m.alive = false;
        particles(m.x + m.w / 2, m.y + m.h / 2, '#ff7b1c', 8, 105);
        particles(m.x + m.w / 2, m.y + m.h / 2, '#ffe047', 4, 80);
        return true;
      }
      const maxY = (api.levelRows || 60) * TILE + 48;
      if (m.y > maxY) {
        m.alive = false;
        return true;
      }
      return false;
    }

    function hasClearSight(fromX, toX, row) {
      const step = toX >= fromX ? 1 : -1;
      const cStart = Math.floor(fromX / TILE);
      const cEnd = Math.floor(toX / TILE);
      for (let c = cStart + step; step > 0 ? c < cEnd : c > cEnd; c += step) {
        if (isSolid(tileAt(c, row))) return false;
      }
      return true;
    }

    function stepGravityAndFloor(m, dt, turnAtEdge) {
      m.vy = Math.min(440, m.vy + 820 * dt);
      m.x += m.vx * dt;

      // Wall collision & turn-around
      let hitWall = false;
      if (m.vx !== 0) {
        const frontCol = m.vx > 0 ? Math.floor((m.x + m.w) / TILE) : Math.floor(m.x / TILE);
        const midRow = Math.floor((m.y + m.h * 0.5) / TILE);
        if (isSolid(tileAt(frontCol, midRow))) {
          if (m.vx > 0) m.x = frontCol * TILE - m.w;
          else m.x = (frontCol + 1) * TILE;
          hitWall = true;
        }
      }

      // Optional pen bounds (for stone golem)
      if (m.penLeftX !== null && m.penLeftX !== undefined && m.x < m.penLeftX) {
        m.x = m.penLeftX;
        hitWall = true;
      }
      if (m.penRightX !== null && m.penRightX !== undefined && m.x + m.w > m.penRightX) {
        m.x = m.penRightX - m.w;
        hitWall = true;
      }

      m.y += m.vy * dt;
      const botRow = Math.floor((m.y + m.h) / TILE);
      const midCol = Math.floor((m.x + m.w / 2) / TILE);
      let onFloor = false;
      if (m.vy >= 0 && (isSolid(tileAt(midCol, botRow)) || isOneWay(tileAt(midCol, botRow)))) {
        m.y = botRow * TILE - m.h;
        m.vy = 0;
        onFloor = true;
        if (turnAtEdge && m.vx !== 0) {
          const aheadCol = m.vx > 0 ? Math.floor((m.x + m.w + 2) / TILE) : Math.floor((m.x - 2) / TILE);
          if (!isSolid(tileAt(aheadCol, botRow)) && !isOneWay(tileAt(aheadCol, botRow))) {
            m.vx = -m.vx;
            m.facing = m.vx >= 0 ? 1 : -1;
          }
        }
      }

      return { hitWall, onFloor };
    }

    function launchKo(m, pushDir, pts, label, color) {
      m.vx = pushDir * 85;
      m.vy = -190;
      m.facing = pushDir > 0 ? -1 : 1;
      if (m.kind === 'spiky') {
        m.state = 'hit';
        m.stateTimer = 0.12;
      } else {
        m.state = 'ko';
        m.stateTimer = 0.95;
      }
      score(pts);
      sfx('comicBonk');
      particles(m.x + m.w / 2, m.y + m.h / 2, '#ffe033', 9, 110);
      popup(m.x + m.w / 2, m.y - 6, label || 'POW!', color || '#ffe033', true, '#e63946', bubble());
    }

    function damageStone(m, pushDir, label) {
      if (m.hurtTimer > 0 || m.state === 'shatter' || m.state === 'rubble') return false;
      m.hp -= 1;
      m.hurtTimer = 0.55;
      m.vx = 0;
      const cx = m.x + m.w / 2;
      const cy = m.y + m.h / 2;
      sfx('wallCrack');
      shake(0.11);
      particles(cx, cy - 4, '#94a3b8', 10, 105);

      if (m.hp <= 0) {
        m.hp = 0;
        m.state = 'shatter';
        m.stateTimer = 0.38;
        score(500);
        sfx('blockBreak');
        shake(0.18);
        particles(cx, cy, '#cbd5e1', 16, 135);
        particles(cx, cy, '#ffe033', 8, 100);
        popup(cx, m.y - 8, 'CRUMBLE!', '#ffe033', true, '#e63946', bubble());
      } else {
        m.state = 'stagger';
        m.stateTimer = 0.45;
        m.chargeCooldown = 0.8;
        score(150);
        popup(cx, m.y - 6, label || 'CRACK!', '#ffe066', true, '#64748b', 'crack');
      }
      return true;
    }

    function stunSpring(m, label, launchPlayer, player) {
      const cx = m.x + m.w / 2;
      if (launchPlayer && player) {
        player.vy = m.launchVy;
        player.onGround = false;
        player.springLaunch = true;
        player.doubleJumpAvailable = true;
        player.airDashAvailable = true;
        m.state = 'launch';
        m.stateTimer = 0.18;
      } else {
        m.state = 'stunned';
        m.stateTimer = 1.2;
      }
      if (api.sound && typeof api.sound.spring === 'function') api.sound.spring();
      else sfx('stomp');
      particles(cx, m.y + 4, '#fde047', 10, 105);
      popup(cx, m.y - 8, label || 'BOING!', '#fde047', true, '#d97706');
    }

    function spawnSpore(m) {
      const dir = m.facing >= 0 ? 1 : -1;
      const sx = dir > 0 ? m.x + m.w + 1 : m.x - 13;
      const sy = m.y + 3; // Standing chest/head height: crouching player (h=15) ducks cleanly under!
      spores.push({
        x: sx,
        y: sy,
        baseY: sy,
        w: 12,
        h: 10,
        drawW: 18,
        drawH: 18,
        vx: dir * 72,
        life: 2.5,
        maxLife: 2.5,
        animTime: 0,
        alive: true
      });
      particles(dir > 0 ? m.x + m.w + 2 : m.x - 2, sy + 5, '#fef08a', 5, 55);
    }

    const mgr = {
      mobs,
      spores,

      checkProjectile(pr) {
        if (!pr || !pr.alive) return false;
        const label = pr.kind === 'waterpolo' ? 'SPLASH!' : 'POW!';
        const pushDir = pr.vx >= 0 ? 1 : -1;

        // Spore clouds can also be popped? Keep them pure obstacles unless hit by player projectiles:
        for (const m of mobs) {
          if (!m.alive) continue;
          if (m.state === 'squished' || m.state === 'ko' || m.state === 'hit' || m.state === 'shatter' || m.state === 'rubble') {
            continue;
          }
          if (!aabb(pr, m)) continue;

          pr.alive = false;
          if (m.kind === 'spring') {
            stunSpring(m, 'BOING!', false, null);
          } else if (m.kind === 'stone') {
            damageStone(m, pushDir, label);
          } else if (m.kind === 'spiky') {
            launchKo(m, pushDir, 250, label, pr.kind === 'waterpolo' ? '#72d8ff' : '#ffe033');
          } else {
            launchKo(m, pushDir, 200, label, pr.kind === 'waterpolo' ? '#72d8ff' : '#ffe033');
          }
          return true;
        }
        return false;
      },

      update(dt, player, hurtPlayerFn) {
        if (isHdMode() && mobs.length > 0 && !spritesWarmed) {
          warmSprites();
        }

        const safeDt = Math.min(0.05, Math.max(0, dt || 0));

        // Update floating spore clouds
        for (let i = spores.length - 1; i >= 0; i--) {
          const sp = spores[i];
          sp.life -= safeDt;
          sp.animTime += safeDt;
          if (sp.life <= 0) {
            spores.splice(i, 1);
            continue;
          }
          sp.x += sp.vx * safeDt;
          sp.y = sp.baseY + Math.sin(sp.animTime * 5.2) * 1.4;

          const frontCol = sp.vx > 0 ? Math.floor((sp.x + sp.w) / TILE) : Math.floor(sp.x / TILE);
          const midRow = Math.floor((sp.y + sp.h / 2) / TILE);
          if (isSolid(tileAt(frontCol, midRow))) {
            particles(sp.x + sp.w / 2, sp.y + sp.h / 2, '#fde68a', 4, 45);
            spores.splice(i, 1);
            continue;
          }

          if (player && !isPlayerProtected(player) && !player.crouching) {
            if (aabb(player, sp)) {
              if (player.starTimer > 0 || player.dashTimer > 0) {
                particles(sp.x + sp.w / 2, sp.y + sp.h / 2, '#fde68a', 6, 70);
                spores.splice(i, 1);
                continue;
              }
              particles(sp.x + sp.w / 2, sp.y + sp.h / 2, '#fde68a', 6, 65);
              spores.splice(i, 1);
              if (hurtPlayerFn) hurtPlayerFn(false);
            }
          }
        }

        // Update all mobs
        for (let i = mobs.length - 1; i >= 0; i--) {
          const m = mobs[i];
          if (!m.alive) {
            mobs.splice(i, 1);
            continue;
          }

          m.animTime += safeDt;
          if (m.hurtTimer > 0) m.hurtTimer = Math.max(0, m.hurtTimer - safeDt);
          if (m.chargeCooldown > 0) m.chargeCooldown = Math.max(0, m.chargeCooldown - safeDt);

          // Handle terminal / defeat animations even if player moved slightly away
          if (m.state === 'squished') {
            m.stateTimer -= safeDt;
            if (m.stateTimer <= 0) m.alive = false;
            continue;
          }
          if (m.state === 'hit') {
            m.stateTimer -= safeDt;
            if (m.stateTimer <= 0) {
              m.state = 'ko';
              m.stateTimer = 0.95;
            }
            continue;
          }
          if (m.state === 'ko') {
            m.stateTimer -= safeDt;
            m.vy = Math.min(480, m.vy + 760 * safeDt);
            m.x += m.vx * safeDt;
            m.y += m.vy * safeDt;
            if (m.stateTimer <= 0) m.alive = false;
            continue;
          }
          if (m.state === 'shatter') {
            m.stateTimer -= safeDt;
            if (m.stateTimer <= 0) {
              m.state = 'rubble';
              m.stateTimer = 2.0;
            }
            continue;
          }
          if (m.state === 'rubble') {
            m.stateTimer -= safeDt;
            if (m.stateTimer <= 0) m.alive = false;
            continue;
          }

          // Only wake active AI near the player/camera
          if (player && Math.abs(m.x - player.x) > 400) continue;

          // --- KIND-SPECIFIC STATE UPDATES ---
          if (m.kind === 'red' || m.kind === 'spiky') {
            const { hitWall } = stepGravityAndFloor(m, safeDt, true);
            if (hitWall) {
              m.vx = -m.vx;
              m.facing = m.vx >= 0 ? 1 : -1;
            } else if (m.vx !== 0) {
              m.facing = m.vx >= 0 ? 1 : -1;
            }
            if (checkHazardDeath(m)) continue;
          } else if (m.kind === 'spring') {
            stepGravityAndFloor(m, safeDt, false);
            if (checkHazardDeath(m)) continue;
            if (m.state === 'launch') {
              m.stateTimer -= safeDt;
              if (m.stateTimer <= 0) {
                m.state = 'stunned';
                m.stateTimer = 1.6;
              }
            } else if (m.state === 'stunned') {
              m.stateTimer -= safeDt;
              if (m.stateTimer <= 0) {
                m.state = 'bounce';
                m.animTime = 0;
              }
            }
            if (player) {
              m.facing = (player.x + player.w / 2 >= m.x + m.w / 2) ? 1 : -1;
            }
          } else if (m.kind === 'stone') {
            if (m.state === 'walk') {
              m.vx = m.facing * m.walkSpeed;
              const { hitWall } = stepGravityAndFloor(m, safeDt, true);
              if (hitWall) {
                m.vx = -m.vx;
                m.facing = m.vx >= 0 ? 1 : -1;
              }
              if (player && m.chargeCooldown <= 0) {
                const mcx = m.x + m.w / 2;
                const pcx = player.x + player.w / 2;
                const sameLevel = Math.abs((player.y + player.h) - (m.y + m.h)) < 36;
                const dist = Math.abs(pcx - mcx);
                const row = Math.floor((m.y + m.h * 0.5) / TILE);
                if (sameLevel && dist <= 155 && hasClearSight(mcx, pcx, row)) {
                  m.facing = pcx >= mcx ? 1 : -1;
                  m.vx = 0;
                  m.state = 'windup';
                  m.stateTimer = 0.55;
                  m.animTime = 0;
                }
              }
            } else if (m.state === 'windup') {
              m.vx = 0;
              stepGravityAndFloor(m, safeDt, false);
              m.stateTimer -= safeDt;
              if (m.stateTimer <= 0) {
                m.state = 'charge';
                m.vx = m.facing * m.chargeSpeed;
                m.animTime = 0;
              }
            } else if (m.state === 'charge') {
              m.vx = m.facing * m.chargeSpeed;
              const { hitWall } = stepGravityAndFloor(m, safeDt, false);
              if (hitWall) {
                m.vx = 0;
                m.state = 'bonk';
                m.stateTimer = 0.26;
                shake(0.14);
                const wallX = m.facing > 0 ? m.x + m.w : m.x;
                particles(wallX, m.y + m.h * 0.4, '#cbd5e1', 10, 95);
                popup(wallX, m.y - 6, 'BONK!', '#ffe066', true, '#475569');
              }
            } else if (m.state === 'bonk') {
              m.vx = 0;
              stepGravityAndFloor(m, safeDt, false);
              m.stateTimer -= safeDt;
              if (m.stateTimer <= 0) {
                m.state = 'dizzy';
                m.stateTimer = 2.6;
                m.animTime = 0;
              }
            } else if (m.state === 'dizzy') {
              m.vx = 0;
              stepGravityAndFloor(m, safeDt, false);
              m.stateTimer -= safeDt;
              if (m.stateTimer <= 0) {
                m.state = 'walk';
                m.facing = -m.facing;
                m.vx = m.facing * m.walkSpeed;
                m.chargeCooldown = 0.9;
              }
            } else if (m.state === 'stagger') {
              m.vx = 0;
              stepGravityAndFloor(m, safeDt, false);
              m.stateTimer -= safeDt;
              if (m.stateTimer <= 0) {
                m.state = 'walk';
                m.vx = m.facing * m.walkSpeed;
              }
            }
            if (checkHazardDeath(m)) continue;
          } else if (m.kind === 'puff') {
            m.vx = 0;
            stepGravityAndFloor(m, safeDt, false);
            if (checkHazardDeath(m)) continue;

            if (player) {
              const mcx = m.x + m.w / 2;
              const pcx = player.x + player.w / 2;
              m.facing = pcx >= mcx ? 1 : -1;
              const dist = Math.abs(pcx - mcx);

              if (m.state === 'idle') {
                m.stateTimer -= safeDt;
                if (m.stateTimer <= 0 && dist <= 240) {
                  m.state = 'inhale';
                  m.stateTimer = 0.35;
                }
              } else if (m.state === 'inhale') {
                m.stateTimer -= safeDt;
                if (m.stateTimer <= 0) {
                  m.state = 'max';
                  m.stateTimer = 0.55;
                }
              } else if (m.state === 'max') {
                m.stateTimer -= safeDt;
                if (m.stateTimer <= 0) {
                  m.state = 'blow';
                  m.stateTimer = 0.35;
                  spawnSpore(m);
                }
              } else if (m.state === 'blow') {
                m.stateTimer -= safeDt;
                if (m.stateTimer <= 0) {
                  m.state = 'idle';
                  m.stateTimer = m.fireInterval;
                }
              }
            }
          }

          // --- PLAYER INTERACTIONS ---
          if (!player || isPlayerProtected(player)) continue;

          const pcx = player.x + player.w / 2;
          const mcx = m.x + m.w / 2;
          const pushDir = pcx >= mcx ? -1 : 1; // direction away from player for mob knockback

          // 1. Miksa's Punch check (reaches slightly forward)
          if (player.punchTimer > 0 && aabb(getPunchBox(player), m)) {
            if (m.kind === 'spring') {
              if (m.state === 'bounce') stunSpring(m, 'BOING!', false, null);
              continue;
            }
            if (m.kind === 'stone') {
              if (damageStone(m, pushDir, 'POW!')) {
                player.invulnTimer = Math.max(player.invulnTimer || 0, 0.45);
              }
              continue;
            }
            launchKo(m, pushDir, m.kind === 'spiky' ? 250 : 200, 'POW!', '#ffe033');
            continue;
          }

          // 2. Marci's Turbo Dash check
          if (player.dashTimer > 0 && aabb(getDashBox(player), m)) {
            if (m.kind === 'spring') {
              if (m.state === 'bounce') stunSpring(m, 'BOING!', false, null);
              continue;
            }
            if (m.kind === 'stone') {
              if (damageStone(m, pushDir, 'WHAM!')) {
                player.dashTimer = 0;
                player.vx = -pushDir * 120;
                player.vy = -140;
                player.invulnTimer = Math.max(player.invulnTimer || 0, 0.55);
              }
              continue;
            }
            launchKo(m, pushDir, m.kind === 'spiky' ? 250 : 200, 'DASH!', '#ffe033');
            continue;
          }

          // 3. Direct body / stomp / Super Star contact
          if (!aabb(player, m)) continue;

          if (player.starTimer > 0) {
            if (m.kind === 'spring') {
              if (m.state === 'bounce') stunSpring(m, 'BOING!', false, null);
            } else if (m.kind === 'stone') {
              damageStone(m, pushDir, 'STAR!');
            } else {
              launchKo(m, pushDir, m.kind === 'spiky' ? 250 : 200, 'STAR!', '#ffe033');
            }
            continue;
          }

          const playerBottom = player.y + player.h;
          const prevBottom = playerBottom - (player.vy || 0) * safeDt;
          const isStomp = (player.vy || 0) > -10 && prevBottom <= m.y + m.h * 0.65;

          if (m.kind === 'spring') {
            if (isStomp) {
              stunSpring(m, 'BOING!', true, player);
            } else if (m.state === 'bounce') {
              if (hurtPlayerFn) hurtPlayerFn(false);
            }
            continue;
          }

          if (m.kind === 'spiky') {
            // Spikes ALWAYS hurt on direct body or stomp contact!
            if (hurtPlayerFn) hurtPlayerFn(false);
            continue;
          }

          if (m.kind === 'stone') {
            if (m.state === 'dizzy') {
              // Completely safe to touch while dizzy; stomping hurts him!
              if (isStomp) {
                player.vy = -255;
                player.doubleJumpAvailable = true;
                player.airDashAvailable = true;
                player.invulnTimer = Math.max(player.invulnTimer || 0, 0.45);
                damageStone(m, pushDir, 'CRACK!');
              }
            } else if (m.state === 'stagger' || m.state === 'bonk') {
              // Safe brief recovery grace
              if (isStomp) {
                player.vy = -220;
              }
            } else if (isStomp && m.state !== 'charge') {
              // Hard rock cap bounces player safely off with a rocky CLANK!
              player.vy = -245;
              player.doubleJumpAvailable = true;
              player.airDashAvailable = true;
              sfx('wallCrack');
              particles(m.x + m.w / 2, m.y + 2, '#cbd5e1', 5, 70);
              popup(m.x + m.w / 2, m.y - 6, 'CLANK!', '#e2e8f0', true, '#475569');
            } else {
              if (hurtPlayerFn) hurtPlayerFn(false);
            }
            continue;
          }

          // 'red' and 'puff': 1-hit stomp defeats them
          if (isStomp) {
            player.vy = -255;
            player.doubleJumpAvailable = true;
            player.airDashAvailable = true;
            m.state = 'squished';
            m.stateTimer = 0.38;
            m.vx = 0;
            score(200);
            sfx('stomp');
            particles(m.x + m.w / 2, m.y + m.h / 2, '#ffffff', 6, 75);
            popup(m.x + m.w / 2, m.y - 6, '200', '#ffffff');
          } else {
            if (hurtPlayerFn) hurtPlayerFn(false);
          }
        }
      },

      draw(ctx, time) {
        const hd = isHdMode();

        // Draw mobs
        for (const m of mobs) {
          if (!m.alive) continue;
          const cx = m.x + m.w / 2;
          const footY = m.y + m.h;
          const alpha = (m.state === 'rubble' && m.stateTimer < 0.6)
            ? Math.max(0, m.stateTimer / 0.6)
            : 1;

          ctx.save();
          ctx.globalAlpha = alpha;

          let spriteName = null;
          if (m.kind === 'red') {
            if (m.state === 'squished') spriteName = 'red_squished';
            else if (m.state === 'ko') spriteName = 'red_ko';
            else spriteName = 'red_walk' + (1 + (Math.floor(m.animTime * 10) % 6));
          } else if (m.kind === 'spiky') {
            if (m.state === 'hit') spriteName = 'spiky_hit';
            else if (m.state === 'ko') spriteName = 'spiky_ko';
            else spriteName = 'spiky_walk' + (1 + (Math.floor(m.animTime * 10) % 6));
          } else if (m.kind === 'spring') {
            if (m.state === 'launch') spriteName = 'spring_launch';
            else if (m.state === 'stunned') spriteName = 'spring_stunned';
            else spriteName = 'spring_bounce' + (1 + (Math.floor(m.animTime * 9) % 6));
          } else if (m.kind === 'stone') {
            if (m.state === 'walk') spriteName = 'stone_walk' + (1 + (Math.floor(m.animTime * 6) % 4));
            else if (m.state === 'windup') spriteName = 'stone_windup';
            else if (m.state === 'charge') spriteName = 'stone_charge' + (1 + (Math.floor(m.animTime * 12) % 2));
            else if (m.state === 'bonk') spriteName = 'stone_bonk';
            else if (m.state === 'dizzy') spriteName = 'stone_dizzy' + (1 + (Math.floor(m.animTime * 5) % 2));
            else if (m.state === 'stagger') spriteName = m.hp <= 1 ? 'stone_crack2' : 'stone_crack1';
            else if (m.state === 'shatter') spriteName = 'stone_shatter';
            else if (m.state === 'rubble') spriteName = 'stone_rubble';
          } else if (m.kind === 'puff') {
            if (m.state === 'squished') spriteName = 'puff_squished';
            else if (m.state === 'ko') spriteName = 'puff_ko';
            else if (m.state === 'inhale') spriteName = 'puff_inhale';
            else if (m.state === 'max') spriteName = 'puff_max';
            else if (m.state === 'blow') spriteName = 'puff_blow';
            else {
              const idleSeq = ['puff_idle1', 'puff_idle2', 'puff_idle3', 'puff_idle2'];
              spriteName = idleSeq[Math.floor(m.animTime * 3.5) % idleSeq.length];
            }
          }

          const img = hd ? getSprite(spriteName) : null;
          if (img) {
            ctx.save();
            ctx.translate(Math.round(cx), Math.round(footY));
            if (m.facing < 0) ctx.scale(-1, 1);

            // Subtle white hurt flash on stone stagger
            if (m.kind === 'stone' && m.hurtTimer > 0.35 && Math.floor(m.hurtTimer * 25) % 2 === 0) {
              ctx.globalAlpha = alpha * 0.72;
            }

            // Slight vertical offset compensates for 4px bottom baseline padding in sliced PNGs
            const drawY = -m.drawH + Math.round(m.drawH * (4 / Math.max(1, img.naturalHeight)));
            ctx.drawImage(img, -m.drawW / 2, drawY, m.drawW, m.drawH);

            // Subtle dizzy stars orbiting above stunned stone golem (and spring when stunned)
            if (m.state === 'dizzy' || (m.kind === 'spring' && m.state === 'stunned')) {
              const starY = -m.drawH + (m.kind === 'stone' ? 14 : 6);
              for (let s = 0; s < 3; s++) {
                const ang = (time || 0) * 5.2 + s * (Math.PI * 2 / 3);
                const sx = Math.cos(ang) * (m.kind === 'stone' ? 12 : 8);
                const sy = starY + Math.sin(ang) * 2.5;
                ctx.fillStyle = '#fde047';
                ctx.beginPath();
                ctx.arc(sx, sy, 2, 0, Math.PI * 2);
                ctx.fill();
              }
            }
            ctx.restore();
          } else {
            // Crisp fallback shapes for 16-Bit Plus / Original modes
            const bx = Math.round(m.x);
            const by = Math.round(m.y);
            if (m.kind === 'red') {
              ctx.fillStyle = m.state === 'squished' ? '#991b1b' : '#dc2626';
              ctx.fillRect(bx, by + (m.state === 'squished' ? 9 : 0), m.w, m.state === 'squished' ? 7 : 10);
              ctx.fillStyle = '#fef3c7';
              if (m.state !== 'squished') ctx.fillRect(bx + 3, by + 10, m.w - 6, 6);
            } else if (m.kind === 'spiky') {
              ctx.fillStyle = '#7e22ce';
              ctx.fillRect(bx, by + 3, m.w, 9);
              ctx.fillStyle = '#fef08a';
              ctx.fillRect(bx + 2, by, 3, 3);
              ctx.fillRect(bx + 7, by - 1, 3, 4);
              ctx.fillRect(bx + 12, by, 3, 3);
              ctx.fillStyle = '#e5e7eb';
              ctx.fillRect(bx + 3, by + 12, m.w - 6, 4);
            } else if (m.kind === 'spring') {
              const comp = (m.state === 'launch' || m.state === 'stunned') ? 6 : Math.round(Math.sin(m.animTime * 9) * 2);
              ctx.fillStyle = '#facc15';
              ctx.fillRect(bx, by + comp, m.w, 9);
              ctx.fillStyle = '#fef3c7';
              ctx.fillRect(bx + 4, by + 9 + comp, 8, Math.max(3, 6 - comp));
              ctx.fillStyle = '#a16207';
              ctx.fillRect(bx + 4, by + 15, 8, 5);
            } else if (m.kind === 'stone') {
              ctx.fillStyle = m.state === 'dizzy' ? '#64748b' : '#475569';
              ctx.fillRect(bx, by, m.w, m.h - 4);
              ctx.fillStyle = '#94a3b8';
              ctx.fillRect(bx - 2, by, m.w + 4, 10);
              ctx.fillStyle = '#1e293b';
              ctx.fillRect(bx + 4, by + m.h - 4, 6, 4);
              ctx.fillRect(bx + m.w - 10, by + m.h - 4, 6, 4);
            } else if (m.kind === 'puff') {
              ctx.fillStyle = '#ea580c';
              ctx.fillRect(bx, by, m.w, 9);
              ctx.fillStyle = m.state === 'max' ? '#fda4af' : '#fed7aa';
              ctx.fillRect(bx + 2, by + 9, m.w - 4, 9);
            }
          }

          // Clean 3-dot HP indicator above damaged stone mushroom (unflipped world coords)
          if (m.kind === 'stone' && m.hp < m.maxHp && m.hp > 0 && m.state !== 'shatter' && m.state !== 'rubble') {
            const pillW = 24;
            const pillH = 8;
            const pillX = Math.round(cx) - pillW / 2;
            const pillY = Math.round(footY - m.drawH - 5) - pillH / 2;
            const r = 4;
            ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(pillX + r, pillY);
            ctx.lineTo(pillX + pillW - r, pillY);
            ctx.quadraticCurveTo(pillX + pillW, pillY, pillX + pillW, pillY + r);
            ctx.lineTo(pillX + pillW, pillY + pillH - r);
            ctx.quadraticCurveTo(pillX + pillW, pillY + pillH, pillX + pillW - r, pillY + pillH);
            ctx.lineTo(pillX + r, pillY + pillH);
            ctx.quadraticCurveTo(pillX, pillY + pillH, pillX, pillY + pillH - r);
            ctx.lineTo(pillX, pillY + r);
            ctx.quadraticCurveTo(pillX, pillY, pillX + r, pillY);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            const dotCy = pillY + pillH / 2;
            for (let i = 0; i < m.maxHp; i++) {
              const dotCx = Math.round(cx) + (i - 1) * 7;
              ctx.fillStyle = i < m.hp ? '#fbbf24' : '#475569';
              ctx.beginPath();
              ctx.arc(dotCx, dotCy, 2.3, 0, Math.PI * 2);
              ctx.fill();
              if (i < m.hp) {
                ctx.fillStyle = '#fef9c3';
                ctx.beginPath();
                ctx.arc(dotCx - 0.6, dotCy - 0.6, 0.8, 0, Math.PI * 2);
                ctx.fill();
              }
            }
          }

          ctx.restore();
        }

        // Draw floating spore cloud projectiles
        for (const sp of spores) {
          if (!sp.alive) continue;
          const cx = sp.x + sp.w / 2;
          const cy = sp.y + sp.h / 2;
          const fade = sp.life < 0.45 ? Math.max(0, sp.life / 0.45) : 1;
          ctx.save();
          ctx.globalAlpha = fade;
          const img = hd ? getSprite('spore_' + (1 + (Math.floor(sp.animTime * 8) % 4))) : null;
          if (img) {
            ctx.drawImage(img, Math.round(cx - sp.drawW / 2), Math.round(cy - sp.drawH / 2), sp.drawW, sp.drawH);
          } else {
            ctx.fillStyle = '#fde68a';
            ctx.beginPath();
            ctx.arc(cx, cy, 5.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#92400e';
            ctx.lineWidth = 1;
            ctx.stroke();
          }
          ctx.restore();
        }
      }
    };

    return mgr;
  }

  const root = typeof window !== 'undefined' ? window : globalThis;
  root.AutumnMobs = {
    createManager,
    ALL_SPRITE_NAMES
  };
})();
