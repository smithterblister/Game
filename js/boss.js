(function () {
  'use strict';

  const TILE = 16;

  /**
   * Reusable PLC-style Function Block for Boss Fights (King Chestnut & future bosses).
   * Features:
   *   - Arena lock-in gate when player steps onto the bridge
   *   - Attack loop: stalk -> windup -> mace slam (every 2 swings -> dizzy w/ crown off!)
   *   - Phase 2 roar at half HP (faster & fiercer!)
   *   - Damage rules:
   *       * Dizzy stomp -> hurts boss!
   *       * Miksa's Waterpolo Ball & Marci's Ant Hero -> hurt boss anytime!
   *       * Standing stomp / spiky crown / Miksa's punch / Marci's dash -> hurts player!
   *   - Victory unlocks exit gate revealing Béla the Teddy Bear to rescue!
   */
  function create(cfg, ctxApi) {
    const c = cfg || {};
    const api = ctxApi || {};
    const arenaLeftCol = c.arenaLeftCol || 170;
    const arenaRightCol = c.arenaRightCol || 196;
    const bridgeRow = c.bridgeRow || 47;
    const gateTopRow = c.gateTopRow || 35;
    const groundY = bridgeRow * TILE;
    const minX = (arenaLeftCol + 1.2) * TILE;
    const maxX = (arenaRightCol - 2.6) * TILE;
    const maxHp = c.maxHp || 6;
    const bossName = c.name || 'KING CHESTNUT';
    const rescueName = c.rescueName || 'BÉLA';

    const inst = {
      cfg: c,
      state: 'dormant', // dormant | roar | stalk | windup | slam | recover | dizzy | hurt | defeated
      stateTimer: 0,
      hp: maxHp,
      maxHp,
      phase2: false,
      swingsSinceDizzy: 0,
      hurtTimer: 0,
      arenaLocked: false,
      rescued: false,
      x: (c.bossStartCol || 188) * TILE,
      y: groundY - 40,
      w: 36,
      h: 40,
      vx: 0,
      vy: 0,
      facing: -1,
      walkPhase: 0,
      slamActive: false,
      belaX: (c.rescueCol || 202) * TILE,
      belaY: ((c.rescueRow || 46) + 1) * TILE,
      belaW: 30,
      belaH: 40,
      belaMinX: (arenaRightCol + 2.2) * TILE,
      belaMaxX: ((c.rescueCol || 202) + 3.0) * TILE,
      belaFacing: -1,
      belaPaceDir: -1,
      belaPauseTimer: 0,
      belaWalkPhase: 0,

      updateBela(dt) {
        if (inst.state === 'defeated') {
          inst.belaFacing = -1;
          inst.belaPauseTimer = 0;
          return;
        }
        if (inst.belaPauseTimer > 0) {
          inst.belaPauseTimer = Math.max(0, inst.belaPauseTimer - dt);
          return;
        }
        inst.belaX += inst.belaPaceDir * 22 * dt;
        inst.belaWalkPhase += dt * 5.2;
        inst.belaFacing = inst.belaPaceDir;
        if (inst.belaX <= inst.belaMinX) {
          inst.belaX = inst.belaMinX;
          inst.belaPaceDir = 1;
          inst.belaPauseTimer = 0.45;
        } else if (inst.belaX >= inst.belaMaxX) {
          inst.belaX = inst.belaMaxX;
          inst.belaPaceDir = -1;
          inst.belaPauseTimer = 0.45;
        }
      },

      setGateTiles(ch) {
        if (!api.setTileAt) return;
        for (let r = gateTopRow; r < bridgeRow; r++) {
          api.setTileAt(arenaLeftCol, r, ch);
        }
      },

      setExitGateTiles(ch) {
        if (!api.setTileAt) return;
        for (let r = gateTopRow; r < bridgeRow; r++) {
          api.setTileAt(arenaRightCol, r, ch);
        }
      },

      getSlamHitbox() {
        if (!inst.slamActive) return null;
        return {
          x: inst.facing > 0 ? inst.x + inst.w - 4 : inst.x - 20,
          y: inst.y + 10,
          w: 24,
          h: inst.h - 10
        };
      },

      damage(amount, sourceLabel, xPos, yPos) {
        if (inst.state === 'defeated' || inst.state === 'dormant' || inst.hurtTimer > 0) return false;
        inst.hp = Math.max(0, inst.hp - amount);
        inst.hurtTimer = 0.65;
        inst.slamActive = false;

        const fxX = xPos != null ? xPos : inst.x + inst.w / 2;
        const fxY = yPos != null ? yPos : inst.y + 12;
        api.spawnParticles?.(fxX, fxY, '#ffe033', 10, 115);
        api.spawnParticles?.(fxX, fxY, '#ff595e', 7, 95);
        api.addPopup?.(fxX, inst.y - 10, sourceLabel || 'BONK!', '#ffe033', true, '#d62839', api.pickActionBubble?.());
        api.sound?.comicBonk?.();

        if (inst.hp <= 0) {
          inst.state = 'defeated';
          inst.stateTimer = 0;
          inst.arenaLocked = false;
          inst.setGateTiles('.');
          inst.setExitGateTiles('.');
          api.grantScore?.(1500);
          api.addPopup?.(inst.x + inst.w / 2, inst.y - 20, `RESCUE ${rescueName}!`, '#4ade80', true, '#14532d');
          api.spawnParticles?.(inst.x + inst.w / 2, inst.y + 16, '#ffe033', 20, 140);
          api.spawnParticles?.(arenaRightCol * TILE + 8, groundY - 24, '#4ade80', 14, 110);
          api.sound?.puzzleSolved?.();
          return true;
        }

        if (!inst.phase2 && inst.hp <= Math.ceil(inst.maxHp / 2)) {
          inst.phase2 = true;
          inst.state = 'roar';
          inst.stateTimer = 0.85;
          inst.swingsSinceDizzy = 0;
          api.addPopup?.(inst.x + inst.w / 2, inst.y - 22, 'PHASE 2!', '#fb923c', true, '#7c2d12');
          api.sound?.wallCrack?.();
        } else {
          inst.state = 'hurt';
          inst.stateTimer = 0.50;
        }
        return true;
      },

      checkProjectile(pr) {
        if (!pr || !pr.alive) return false;
        if (inst.state === 'dormant' || inst.state === 'defeated' || inst.hurtTimer > 0) return false;
        if (pr.kind !== 'waterpolo' && pr.kind !== 'antHero') return false;
        if (
          pr.x < inst.x + inst.w &&
          pr.x + pr.w > inst.x &&
          pr.y < inst.y + inst.h &&
          pr.y + pr.h > inst.y
        ) {
          pr.alive = false;
          const label = pr.kind === 'waterpolo' ? 'SPLASH!' : 'POW!';
          return inst.damage(1, label, pr.x + pr.w / 2, pr.y + pr.h / 2);
        }
        return false;
      },

      checkPlayerContact(player, dt, hurtPlayerFn) {
        if (!player || inst.state === 'dormant' || inst.state === 'defeated') return;

        const bcx = inst.x + inst.w / 2;
        const pcx = player.x + player.w / 2;
        const pushDir = pcx < bcx ? -1 : 1;

        // 1. Miksa's Punch hurts King Chestnut anytime!
        if (player.punchTimer > 0 && inst.hurtTimer <= 0) {
          const punchX = player.facing > 0 ? player.x : player.x - 20;
          const punchW = player.w + 20;
          if (
            punchX < inst.x + inst.w &&
            punchX + punchW > inst.x &&
            player.y < inst.y + inst.h &&
            player.y + player.h > inst.y
          ) {
            player.invulnTimer = Math.max(player.invulnTimer || 0, 0.45);
            inst.damage(1, 'POW!', bcx, inst.y + 12);
            return;
          }
        }

        // 2. Marci's Turbo Dash hurts King Chestnut anytime!
        if (player.dashTimer > 0 && inst.hurtTimer <= 0) {
          const dashX = player.facing > 0 ? player.x : player.x - 6;
          const dashW = player.w + 6;
          if (
            dashX < inst.x + inst.w &&
            dashX + dashW > inst.x &&
            player.y < inst.y + inst.h &&
            player.y + player.h > inst.y
          ) {
            player.dashTimer = 0;
            player.vx = pushDir * 125;
            player.vy = -145;
            player.invulnTimer = Math.max(player.invulnTimer || 0, 0.55);
            inst.damage(1, 'WHAM!', bcx, inst.y + 14);
            return;
          }
        }

        // 3. Active mace slam hitbox (when boss is NOT dizzy)
        const slamBox = inst.state !== 'dizzy' ? inst.getSlamHitbox() : null;
        if (slamBox &&
          player.x < slamBox.x + slamBox.w &&
          player.x + player.w > slamBox.x &&
          player.y < slamBox.y + slamBox.h &&
          player.y + player.h > slamBox.y
        ) {
          player.vx = inst.facing * 120;
          hurtPlayerFn?.(false);
          return;
        }

        // 4. Boss body contact
        if (!(
          player.x < inst.x + inst.w - 3 &&
          player.x + player.w > inst.x + 3 &&
          player.y < inst.y + inst.h &&
          player.y + player.h > inst.y + 3
        )) {
          return;
        }

        // While DIZZY (crown off!), King Chestnut can NEVER hurt the player!
        // Any descending stomp deals 1 damage (generous for Marci's jump height).
        if (inst.state === 'dizzy') {
          if (player.vy > 0 && inst.hurtTimer <= 0) {
            player.vy = -275;
            player.doubleJumpAvailable = true;
            player.airDashAvailable = true;
            inst.damage(1, 'WHAM!', bcx, inst.y + 6);
          }
          return;
        }

        // Standing contact (no punch, no dash) hits spiky crown / armor -> HURTS PLAYER!
        if (inst.hurtTimer > 0) return;
        player.vx = pushDir * 130;
        player.vy = -170;
        api.addPopup?.(pcx, player.y - 8, 'SPIKY!', '#fca5a5', true, '#7f1d1d');
        hurtPlayerFn?.(false);
      },

      update(dt, player, hurtPlayerFn) {
        if (inst.hurtTimer > 0) inst.hurtTimer = Math.max(0, inst.hurtTimer - dt);
        inst.walkPhase += dt * (inst.phase2 ? 8.5 : 6.2);
        inst.updateBela(dt);

        if (inst.state === 'dormant') {
          if (!player) return;
          const onBridgeBand = player.y >= (gateTopRow - 2) * TILE && player.y + player.h <= (bridgeRow + 2) * TILE;
          if (onBridgeBand && player.x >= (arenaLeftCol + 2.5) * TILE) {
            inst.arenaLocked = true;
            inst.setGateTiles('K');
            inst.setExitGateTiles('K');
            inst.state = 'roar';
            inst.stateTimer = 0.8;
            api.sound?.wallCrack?.();
            api.spawnParticles?.(arenaLeftCol * TILE + 8, groundY - 24, '#cbd5e1', 12, 95);
            api.addPopup?.(inst.x + inst.w / 2, inst.y - 18, `${bossName}!`, '#fde047', true, '#7f1d1d');
          }
          return;
        }

        if (inst.state === 'defeated') {
          inst.stateTimer += dt;
          // Check rescuing Béla!
          if (!inst.rescued && player) {
            const bx = inst.belaX - inst.belaW / 2;
            const by = inst.belaY - inst.belaH;
            if (
              player.x < bx + inst.belaW + 6 &&
              player.x + player.w > bx - 6 &&
              player.y < by + inst.belaH &&
              player.y + player.h > by
            ) {
              inst.rescued = true;
              api.grantScore?.(2000);
              api.sound?.flagpole?.();
              api.spawnParticles?.(inst.belaX, inst.belaY - 16, '#ffe033', 20, 120);
              api.spawnParticles?.(inst.belaX, inst.belaY - 20, '#f472b6', 14, 100);
              api.onRescue?.();
            }
          }
          return;
        }

        inst.stateTimer += dt;
        const speed = inst.phase2 ? 58 : 42;
        const windupDur = inst.phase2 ? 0.42 : 0.55;
        const slamDur = 0.44;
        const recoverDur = inst.phase2 ? 0.34 : 0.48;
        const dizzyDur = 2.75;

        const pcx = player ? player.x + player.w / 2 : inst.x;
        const bcx = inst.x + inst.w / 2;
        const dx = pcx - bcx;

        // Simple gravity on boss
        if (inst.y + inst.h < groundY) {
          inst.vy += 680 * dt;
          inst.y = Math.min(groundY - inst.h, inst.y + inst.vy * dt);
          if (inst.y + inst.h >= groundY) inst.vy = 0;
        }

        inst.slamActive = false;

        if (inst.state === 'roar') {
          inst.facing = dx >= 0 ? 1 : -1;
          if (inst.stateTimer >= 0.85) {
            inst.state = 'stalk';
            inst.stateTimer = 0;
          }
        } else if (inst.state === 'hurt') {
          if (inst.stateTimer >= 0.50) {
            inst.state = 'stalk';
            inst.stateTimer = 0;
          }
        } else if (inst.state === 'stalk') {
          inst.facing = dx >= 0 ? 1 : -1;
          inst.vx = inst.facing * speed;
          inst.x = Math.max(minX, Math.min(maxX, inst.x + inst.vx * dt));
          if (Math.abs(dx) <= 46 || inst.stateTimer >= 2.2) {
            inst.state = 'windup';
            inst.stateTimer = 0;
            inst.vx = 0;
          }
        } else if (inst.state === 'windup') {
          inst.facing = dx >= 0 ? 1 : -1;
          if (inst.stateTimer >= windupDur) {
            inst.state = 'slam';
            inst.stateTimer = 0;
            api.sound?.bump?.();
            api.spawnParticles?.(bcx + inst.facing * 26, groundY - 4, '#fbbf24', 8, 85);
          }
        } else if (inst.state === 'slam') {
          inst.slamActive = inst.stateTimer <= 0.24;
          inst.x = Math.max(minX, Math.min(maxX, inst.x + inst.facing * 26 * dt));
          if (inst.stateTimer >= slamDur) {
            inst.swingsSinceDizzy += 1;
            if (inst.swingsSinceDizzy >= 2) {
              inst.swingsSinceDizzy = 0;
              inst.state = 'dizzy';
              inst.stateTimer = 0;
              api.addPopup?.(bcx, inst.y - 14, 'DIZZY! STOMP!', '#7dd3fc', true, '#0c4a6e');
            } else {
              inst.state = 'recover';
              inst.stateTimer = 0;
            }
          }
        } else if (inst.state === 'recover') {
          if (inst.stateTimer >= recoverDur) {
            inst.state = 'stalk';
            inst.stateTimer = 0;
          }
        } else if (inst.state === 'dizzy') {
          if (inst.stateTimer >= dizzyDur) {
            inst.state = 'stalk';
            inst.stateTimer = 0;
          }
        }

        if (player) inst.checkPlayerContact(player, dt, hurtPlayerFn);
      },

      pickPoseKey() {
        if (inst.state === 'defeated' || inst.state === 'dizzy') return 'dizzy';
        if (inst.state === 'hurt') return 'hurt';
        if (inst.state === 'roar') return 'roar';
        if (inst.state === 'windup') return 'windup';
        if (inst.state === 'slam') return 'slam';
        if (inst.y + inst.h < groundY - 2) return 'jump';
        if (inst.state === 'stalk') return Math.floor(inst.walkPhase) % 2 === 0 ? 'walk1' : 'walk2';
        return 'idle';
      },

      draw(ctx, time) {
        const t = time || 0;
        const isHd = Boolean(
          typeof window !== 'undefined' &&
          window.GameOptions &&
          window.GameOptions.graphics === 'hd' &&
          window.SpritesHD &&
          window.SpritesHD.getAsset
        );
        const hd = isHd ? window.SpritesHD : null;

        // Draw locked dungeon portcullis gate bars on entry & exit until defeated
        if (inst.arenaLocked) {
          drawGateBars(ctx, arenaLeftCol, gateTopRow, bridgeRow, '#94a3b8');
        }
        if (inst.state !== 'defeated') {
          drawGateBars(ctx, arenaRightCol, gateTopRow, bridgeRow, '#f59e0b');
        }

        // Draw Béla the Big Teddy Bear pacing nervously behind the right gate (or cheering on rescue!)
        drawBelaTeddy(ctx, inst, t, hd, rescueName, inst.state === 'defeated');

        // Draw King Chestnut Boss (fade slightly after defeat, blink when hurt)
        const blinkSkip = inst.hurtTimer > 0 && inst.state !== 'defeated' && Math.floor(t * 18) % 2 === 0;
        const alpha = inst.state === 'defeated'
          ? Math.max(0.28, 1 - inst.stateTimer * 0.35)
          : (blinkSkip ? 0.5 : 1);

        const poseKey = inst.pickPoseKey();
        const img = isHd ? window.SpritesHD.getAsset(`boss_${poseKey}`) : null;
        const bcx = inst.x + inst.w / 2;
        const footY = inst.y + inst.h;

        ctx.save();
        ctx.globalAlpha = alpha;

        // Golden windup gleam telegraph
        if (inst.state === 'windup') {
          ctx.fillStyle = `rgba(250, 204, 21, ${(0.22 + 0.2 * Math.sin(t * 22)).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(bcx, footY - 22, 26, 0, Math.PI * 2);
          ctx.fill();
        }

        if (img && img.complete && img.naturalWidth > 0) {
          // Uniform scale across all 10 poses (idle PNG height = 240 -> 46 logical px tall)
          const scale = 46 / 240;
          const dw = img.naturalWidth * scale;
          const dh = img.naturalHeight * scale;
          ctx.translate(Math.round(bcx), Math.round(footY + 2));
          if (inst.facing < 0) ctx.scale(-1, 1);
          ctx.drawImage(img, -dw / 2, -dh, dw, dh);
        } else {
          drawRetroBoss(ctx, bcx, footY, inst.facing, poseKey, t);
        }
        ctx.restore();

        // Orbiting cartoon stars while dizzy!
        if (inst.state === 'dizzy') {
          ctx.save();
          for (let i = 0; i < 3; i++) {
            const ang = t * 5.2 + (i * Math.PI * 2) / 3;
            const sx = bcx + Math.cos(ang) * 18;
            const sy = footY - 40 + Math.sin(ang) * 5;
            ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#ffffff';
            ctx.beginPath();
            ctx.arc(sx, sy, 2.8, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      },

      drawHud(ctx, viewW) {
        if (inst.state === 'dormant' || inst.state === 'defeated') return;
        const barW = 148;
        const barH = 10;
        const bx = Math.round(viewW / 2 - barW / 2);
        const by = 24;

        ctx.save();
        ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 1.5;
        ctx.fillRect(bx - 4, by - 11, barW + 8, barH + 16);
        ctx.strokeRect(bx - 4, by - 11, barW + 8, barH + 16);

        if (window.Sprites && window.Sprites.drawPixelText) {
          window.Sprites.drawPixelText(ctx, bossName, viewW / 2, by - 9, {
            align: 'center',
            baseline: 'top',
            scale: 0.72,
            color: '#fde047',
            shadow: '#090d1a'
          });
        }

        const gap = 2;
        const segW = (barW - gap * (inst.maxHp - 1)) / inst.maxHp;
        for (let i = 0; i < inst.maxHp; i++) {
          const sx = bx + i * (segW + gap);
          ctx.fillStyle = i < inst.hp ? (inst.phase2 ? '#f97316' : '#ef4444') : '#334155';
          ctx.fillRect(Math.round(sx), by, Math.ceil(segW), barH);
          if (i < inst.hp) {
            ctx.fillStyle = 'rgba(255,255,255,0.28)';
            ctx.fillRect(Math.round(sx), by, Math.ceil(segW), 3);
          }
        }
        ctx.restore();
      }
    };

    return inst;
  }

  function drawGateBars(ctx, col, topRow, botRow, color) {
    const x = col * TILE;
    const y = topRow * TILE;
    const h = (botRow - topRow) * TILE;
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
    ctx.fillRect(x + 2, y, 12, h);
    ctx.fillStyle = color;
    ctx.fillRect(x + 4, y, 2, h);
    ctx.fillRect(x + 10, y, 2, h);
    for (let ry = y + 8; ry < y + h; ry += 16) {
      ctx.fillRect(x + 1, ry, 14, 3);
    }
    ctx.restore();
  }

  function drawBelaTeddy(ctx, inst, time, hd, label, unlocked) {
    const cx = inst.belaX;
    const groundY = inst.belaY;
    const bob = unlocked ? Math.abs(Math.sin(time * 6)) * 4.5 : 0;

    let poseKey = 'bela_nervous2';
    if (unlocked) {
      poseKey = Math.floor(time * 1.8) % 2 === 0 ? 'bela_wave' : 'bela_hug';
    } else if (inst.belaPauseTimer <= 0) {
      const seq = ['bela_nervous1', 'bela_nervous2', 'bela_nervous3', 'bela_nervous2'];
      poseKey = seq[Math.floor(inst.belaWalkPhase) % seq.length];
    }
    const img = (hd && hd.getAsset) ? hd.getAsset(poseKey) : null;

    ctx.save();
    // Warm golden halo behind Béla
    const pulse = unlocked ? 0.45 + 0.25 * Math.sin(time * 6) : 0.20;
    ctx.fillStyle = `rgba(253, 224, 71, ${pulse.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(cx, groundY - 21 - bob, 22, 0, Math.PI * 2);
    ctx.fill();

    if (img && img.complete && img.naturalWidth > 0) {
      // Uniform big-bear scale: 220px PNG -> ~39 logical px tall (~1.5x Miksa/Marci!)
      const scale = 39 / 220;
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      ctx.save();
      ctx.translate(Math.round(cx), Math.round(groundY + 1 - bob));
      if (inst.belaFacing < 0) ctx.scale(-1, 1);
      ctx.drawImage(img, -dw / 2, -dh, dw, dh);
      ctx.restore();
    } else {
      // Friendly placeholder illustrated Teddy Bear ("Béla") until sprite is added!
      const y = groundY - bob;
      // Ears
      ctx.fillStyle = '#92400e';
      ctx.beginPath(); ctx.arc(cx - 8, y - 27, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + 8, y - 27, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fde68a';
      ctx.beginPath(); ctx.arc(cx - 8, y - 27, 2.3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + 8, y - 27, 2.3, 0, Math.PI * 2); ctx.fill();
      // Body
      ctx.fillStyle = '#a16207';
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(cx, y - 10, 9.5, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Tummy patch
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath(); ctx.ellipse(cx, y - 9, 5.5, 6, 0, 0, Math.PI * 2); ctx.fill();
      // Arms waving
      ctx.fillStyle = '#a16207';
      ctx.beginPath(); ctx.ellipse(cx - 10, y - 13 - (unlocked ? 3 : 0), 3.5, 5.5, -0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(cx + 10, y - 13 - (unlocked ? 3 : 0), 3.5, 5.5, 0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Head
      ctx.beginPath(); ctx.arc(cx, y - 22, 8.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Snout
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath(); ctx.ellipse(cx, y - 20, 4.2, 3.2, 0, 0, Math.PI * 2); ctx.fill();
      // Nose & eyes
      ctx.fillStyle = '#1c1917';
      ctx.beginPath(); ctx.arc(cx, y - 21.5, 1.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx - 3.2, y - 24, 1.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + 3.2, y - 24, 1.2, 0, Math.PI * 2); ctx.fill();
      // Red bow tie!
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(cx - 4, y - 14, 8, 3);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(cx - 1, y - 14, 2, 3);
    }

    if (window.Sprites && window.Sprites.drawPixelText) {
      window.Sprites.drawPixelText(ctx, unlocked ? `♥ ${label}!` : label, cx, groundY - 50 - bob, {
        align: 'center',
        baseline: 'top',
        scale: 0.78,
        color: unlocked ? '#f9a8d4' : '#fde047',
        shadow: '#090d1a'
      });
    }
    ctx.restore();
  }

  function drawRetroBoss(ctx, cx, footY, facing, poseKey) {
    ctx.save();
    ctx.translate(Math.round(cx), Math.round(footY));
    if (facing < 0) ctx.scale(-1, 1);
    const dizzy = poseKey === 'dizzy';
    // Red royal cape
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(-18, dizzy ? -16 : -26, 14, dizzy ? 14 : 22);
    // Body
    ctx.fillStyle = '#92400e';
    ctx.fillRect(-14, dizzy ? -22 : -34, 28, dizzy ? 20 : 28);
    // Belly
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(-9, dizzy ? -14 : -22, 18, dizzy ? 12 : 16);
    // Spiky green chestnut helmet
    ctx.fillStyle = '#4d7c0f';
    ctx.fillRect(-15, dizzy ? -28 : -38, 30, 10);
    // Crown (on ground when dizzy!)
    ctx.fillStyle = '#facc15';
    if (dizzy) {
      ctx.fillRect(14, -8, 10, 6);
    } else {
      ctx.fillRect(-8, -45, 16, 7);
    }
    // Eyes
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-6, dizzy ? -19 : -30, 5, 5);
    ctx.fillRect(3, dizzy ? -19 : -30, 5, 5);
    ctx.fillStyle = '#090d1a';
    ctx.fillRect(-4, dizzy ? -18 : -28, 2, 2);
    ctx.fillRect(5, dizzy ? -18 : -28, 2, 2);
    // Golden mace
    ctx.fillStyle = '#d97706';
    const mx = poseKey === 'windup' ? -18 : 14;
    const my = poseKey === 'windup' ? -36 : (poseKey === 'slam' ? -10 : -24);
    ctx.fillRect(mx, my, 10, 10);
    ctx.restore();
  }

  const root = typeof window !== 'undefined' ? window : globalThis;
  root.BossFight = {
    create
  };
})();
