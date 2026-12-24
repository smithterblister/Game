/**
 * Complete HD Illustrated 2D Renderer ("Smith Bros" Storybook Art Edition).
 * Uses all 83 hand-illustrated PNG/JPG assets in assets/hd/ on a 3x HD canvas
 * while keeping logical 480x272 coordinates, hitboxes, and gameplay identical.
 */
window.SpritesHD = (function () {
  function loadImg(src) {
    if (typeof Image === 'undefined') return null;
    const img = new Image();
    img.decoding = 'async';
    img.src = src;
    return img;
  }

  function ready(img) {
    return Boolean(img && img.complete && img.naturalWidth > 0);
  }

  function loadPoseSet(prefix, poses) {
    const out = {};
    for (const pose of poses) out[pose] = loadImg(`assets/hd/${prefix}_${pose}.png`);
    return out;
  }

  const MIKSA_POSES = ['idle', 'run1', 'run2', 'run3', 'run4', 'jump', 'fall', 'crouch', 'punch', 'throw', 'spin', 'hurt'];
  const MARCI_POSES = ['idle', 'run1', 'run2', 'run3', 'run4', 'jump', 'fall', 'crouch', 'dash', 'climb', 'summon', 'hurt'];

  const assets = {
    bgCastleInside: loadImg('assets/hd/bg_castle_inside.jpg'),
    bgCastleDungeon: loadImg('assets/hd/bg_castle_dungeon.jpg'),
    tiles: {
      G: loadImg('assets/hd/tile_grass.png'),
      D: loadImg('assets/hd/tile_dirt.png'),
      B: loadImg('assets/hd/tile_brick.png'),
      Q: loadImg('assets/hd/tile_q.png'),
      U: loadImg('assets/hd/tile_used.png'),
      H: loadImg('assets/hd/tile_stone.png'),
      C: loadImg('assets/hd/tile_crack1.png'),
      c: loadImg('assets/hd/tile_crack2.png'),
      '=': loadImg('assets/hd/tile_plat.png'),
      '^': loadImg('assets/hd/tile_spring.png'),
      K: loadImg('assets/hd/tile_gate.png'),
      T: loadImg('assets/hd/tile_canopy_top.png'),
      t: loadImg('assets/hd/tile_canopy_fill.png'),
      A: loadImg('assets/hd/tile_burrow_top.png'),
      a: loadImg('assets/hd/tile_burrow_fill.png'),
      W: loadImg('assets/hd/tile_water_top.png'),
      w: loadImg('assets/hd/tile_water_fill.png'),
      V: loadImg('assets/hd/tile_lava_top.png'),
      v: loadImg('assets/hd/tile_lava_fill.png'),
      O: loadImg('assets/hd/tile_cloud_top.png'),
      o: loadImg('assets/hd/tile_cloud_fill.png'),
      N: loadImg('assets/hd/tile_sand_top.png'),
      n: loadImg('assets/hd/tile_sand_fill.png'),
      X: loadImg('assets/hd/tile_plat.png'),
      b: loadImg('assets/hd/tile_castle_brick.png'),
      r: loadImg('assets/hd/tile_castle_top.png'),
      z: loadImg('assets/hd/tile_castle_beam.png'),
      d: loadImg('assets/hd/tile_dungeon_brick.png'),
      e: loadImg('assets/hd/tile_dungeon_top.png'),
      f: loadImg('assets/hd/tile_dungeon_beam.png'),
      j: loadImg('assets/hd/tile_castle_cobble.png'),
      m: loadImg('assets/hd/tile_castle_merlon.png'),
      u: loadImg('assets/hd/tile_castle_pedestal.png')
    },
    castleCorner: loadImg('assets/hd/tile_castle_corner.png'),
    canopyCorner: loadImg('assets/hd/tile_canopy_corner.png'),
    canopyStyles: [
      { left: loadImg('assets/hd/tile_canopy_g1_left.png'), mid: loadImg('assets/hd/tile_canopy_g1_mid.png') },
      { left: loadImg('assets/hd/tile_canopy_g2_left.png'), mid: loadImg('assets/hd/tile_canopy_g2_mid.png') },
      { left: loadImg('assets/hd/tile_canopy_g3_left.png'), mid: loadImg('assets/hd/tile_canopy_g3_mid.png') }
    ],
    canopyAutumnStyles: [
      { left: loadImg('assets/hd/tile_canopy_a1_left.png'), mid: loadImg('assets/hd/tile_canopy_a1_mid.png') },
      { left: loadImg('assets/hd/tile_canopy_a2_left.png'), mid: loadImg('assets/hd/tile_canopy_a2_mid.png') },
      { left: loadImg('assets/hd/tile_canopy_a3_left.png'), mid: loadImg('assets/hd/tile_canopy_a3_mid.png') }
    ],
    autumnGrass: loadImg('assets/hd/tile_autumn_grass.png'),
    autumnGrassCorner: loadImg('assets/hd/tile_autumn_grass_corner.png'),
    autumnDirt: loadImg('assets/hd/tile_autumn_dirt.png'),
    autumnCastle1: loadImg('assets/hd/castle_autumn_1.png'),
    waterSeaTop: loadImg('assets/hd/tile_water_sea_top.png'),
    waterSeaFill: loadImg('assets/hd/tile_water_sea_fill.png'),
    waterLakeTop: loadImg('assets/hd/tile_water_lake_top.png'),
    waterLakeFill: loadImg('assets/hd/tile_water_lake_fill.png'),
    dungeonCorner: loadImg('assets/hd/tile_dungeon_corner.png'),
    cloudLeft: loadImg('assets/hd/tile_cloud_left.png'),
    cloudMid: loadImg('assets/hd/tile_cloud_mid.png'),
    cloudRight: loadImg('assets/hd/tile_cloud_right.png'),
    cloudBlock: loadImg('assets/hd/tile_cloud_block.png'),
    sandShells: loadImg('assets/hd/tile_sand_shells.png'),
    sandCorner: loadImg('assets/hd/tile_sand_corner.png'),
    grassCorner: loadImg('assets/hd/tile_grass_corner.png'),
    decor: {
      palm1: loadImg('assets/hd/decor_palm_1.png'),
      palm2: loadImg('assets/hd/decor_palm_2.png'),
      palm3: loadImg('assets/hd/decor_palm_3.png'),
      palm4: loadImg('assets/hd/decor_palm_4.png'),
      palm5: loadImg('assets/hd/decor_palm_5.png'),
      mastPirate: loadImg('assets/hd/decor_mast_pirate.png'),
      mastSail: loadImg('assets/hd/decor_mast_sail.png'),
      wispyCloud: loadImg('assets/hd/decor_wispy_cloud.png'),
      pirateShip: loadImg('assets/hd/decor_pirate_ship.png'),
      treeOak: loadImg('assets/hd/decor_tree_oak.png'),
      treeBirch: loadImg('assets/hd/decor_tree_birch.png'),
      treeWide: loadImg('assets/hd/decor_tree_wide.png'),
      treeApple: loadImg('assets/hd/decor_tree_apple.png'),
      treeTwin: loadImg('assets/hd/decor_tree_twin.png'),
      canopyHolder1: loadImg('assets/hd/decor_canopy_holder_1.png'),
      canopyHolder2: loadImg('assets/hd/decor_canopy_holder_2.png'),
      canopyHolder3: loadImg('assets/hd/decor_canopy_holder_3.png'),
      autumnTree1: loadImg('assets/hd/decor_autumn_tree_1.png'),
      autumnTree2: loadImg('assets/hd/decor_autumn_tree_2.png'),
      autumnTree3: loadImg('assets/hd/decor_autumn_tree_3.png'),
      autumnTree4: loadImg('assets/hd/decor_autumn_tree_4.png'),
      autumnTree5: loadImg('assets/hd/decor_autumn_tree_5.png'),
      autumnTree6: loadImg('assets/hd/decor_autumn_tree_6.png'),
      autumnTrunk1: loadImg('assets/hd/decor_autumn_trunk_1.png'),
      autumnTrunk2: loadImg('assets/hd/decor_autumn_trunk_2.png'),
      autumnTrunk3: loadImg('assets/hd/decor_autumn_trunk_3.png'),
      armor1: loadImg('assets/hd/decor_armor_1.png'),
      armor2: loadImg('assets/hd/decor_armor_2.png'),
      armor3: loadImg('assets/hd/decor_armor_3.png'),
      window1: loadImg('assets/hd/decor_window_1.png'),
      window2: loadImg('assets/hd/decor_window_2.png'),
      window3: loadImg('assets/hd/decor_window_3.png'),
      castleDoor1: loadImg('assets/hd/decor_castle_door_1.png'),
      castleDoor2: loadImg('assets/hd/decor_castle_door_2.png'),
      castleDoor3: loadImg('assets/hd/decor_castle_door_3.png'),
      dungeonDoor1: loadImg('assets/hd/decor_dungeon_door_1.png'),
      dungeonDoor2: loadImg('assets/hd/decor_dungeon_door_2.png'),
      castleColumn: loadImg('assets/hd/decor_castle_column.png'),
      weapon1: loadImg('assets/hd/decor_weapon_1.png'),
      weapon2: loadImg('assets/hd/decor_weapon_2.png'),
      weapon3: loadImg('assets/hd/decor_weapon_3.png'),
      weapon4: loadImg('assets/hd/decor_weapon_4.png'),
      weapon5: loadImg('assets/hd/decor_weapon_5.png'),
      weapon6: loadImg('assets/hd/decor_weapon_6.png')
    },
    doors: {
      castle: loadImg('assets/hd/door_castle_open.png'),
      tower: loadImg('assets/hd/door_castle_tower.png'),
      dungeon: loadImg('assets/hd/door_dungeon_portcullis.png')
    },
    torches: [
      loadImg('assets/hd/decor_torch_1.png'),
      loadImg('assets/hd/decor_torch_2.png'),
      loadImg('assets/hd/decor_torch_3.png'),
      loadImg('assets/hd/decor_torch_4.png'),
      loadImg('assets/hd/decor_torch_5.png'),
      loadImg('assets/hd/decor_torch_6.png')
    ],
    hazardArrow: loadImg('assets/hd/hazard_arrow.png'),
    bela: {
      nervous1: loadImg('assets/hd/bela_nervous1.png'),
      nervous2: loadImg('assets/hd/bela_nervous2.png'),
      nervous3: loadImg('assets/hd/bela_nervous3.png'),
      happy: loadImg('assets/hd/bela_happy.png'),
      hug: loadImg('assets/hd/bela_hug.png'),
      wave: loadImg('assets/hd/bela_wave.png')
    },
    boss: {
      idle: loadImg('assets/hd/boss_idle.png'),
      walk1: loadImg('assets/hd/boss_walk1.png'),
      walk2: loadImg('assets/hd/boss_walk2.png'),
      windup: loadImg('assets/hd/boss_windup.png'),
      slam: loadImg('assets/hd/boss_slam.png'),
      jump: loadImg('assets/hd/boss_jump.png'),
      hurt: loadImg('assets/hd/boss_hurt.png'),
      dizzy: loadImg('assets/hd/boss_dizzy.png'),
      roar: loadImg('assets/hd/boss_roar.png'),
      charge: loadImg('assets/hd/boss_charge.png')
    },
    kraken: [
      loadImg('assets/hd/kraken_1.png'),
      loadImg('assets/hd/kraken_2.png'),
      loadImg('assets/hd/kraken_3.png'),
      loadImg('assets/hd/kraken_4.png'),
      loadImg('assets/hd/kraken_5.png'),
      loadImg('assets/hd/kraken_6.png')
    ],
    lock: loadImg('assets/hd/tile_lock.png'),
    springCompressed: loadImg('assets/hd/tile_spring_compressed.png'),
    springLaunch: loadImg('assets/hd/tile_spring_launch.png'),
    canopyCorner: loadImg('assets/hd/tile_canopy_corner.png'),
    burrowWall: loadImg('assets/hd/tile_burrow_wall.png'),
    pipeTop: loadImg('assets/hd/pipe_top.png'),
    pipeBody: loadImg('assets/hd/pipe_body.png'),
    castle: loadImg('assets/hd/castle.png'),
    bossCastle: loadImg('assets/hd/boss_castle.png'),
    flagpolePole: loadImg('assets/hd/flagpole_pole.png'),
    flagpoleFlag: loadImg('assets/hd/flagpole_flag.png'),
    checkpointRed: loadImg('assets/hd/checkpoint_red.png'),
    checkpointGreen: loadImg('assets/hd/checkpoint_green.png'),
    signWood: loadImg('assets/hd/sign_wood.png'),
    signSkull: loadImg('assets/hd/sign_skull.png'),
    puzzleSignposts: [
      loadImg('assets/hd/puzzle_signpost_0.png'),
      loadImg('assets/hd/puzzle_signpost_1.png'),
      loadImg('assets/hd/puzzle_signpost_2.png'),
      loadImg('assets/hd/puzzle_signpost_3.png')
    ],
    puzzleSignpostRed: loadImg('assets/hd/puzzle_signpost_red.png'),
    mathBlue: loadImg('assets/hd/math_blue.png'),
    mathGold: loadImg('assets/hd/math_gold.png'),
    mathRed: loadImg('assets/hd/math_red.png'),
    mathGreen: loadImg('assets/hd/math_green.png'),
    hazardHub: loadImg('assets/hd/hazard_hub.png'),
    hazardFireball: loadImg('assets/hd/hazard_fireball.png'),
    hazardSawblade: loadImg('assets/hd/hazard_sawblade.png'),
    miksa: loadPoseSet('miksa', MIKSA_POSES),
    miksaHelmet: loadPoseSet('miksa_helmet', MIKSA_POSES),
    miksaWpcap: loadPoseSet('miksa_wpcap', MIKSA_POSES),
    marci: loadPoseSet('marci', MARCI_POSES),
    marciHelmet: loadPoseSet('marci_helmet', MARCI_POSES),
    marciAnt: loadPoseSet('marci_ant', MARCI_POSES),
    goomba: {
      walk1: loadImg('assets/hd/goomba_walk1.png'),
      walk2: loadImg('assets/hd/goomba_walk2.png'),
      squished: loadImg('assets/hd/goomba_squished.png')
    },
    turtle: {
      walk1: loadImg('assets/hd/turtle_walk1.png'),
      walk2: loadImg('assets/hd/turtle_walk2.png'),
      walk3: loadImg('assets/hd/turtle_walk3.png'),
      shell: loadImg('assets/hd/turtle_shell.png')
    },
    hopper: {
      hop1: loadImg('assets/hd/hopper_hop1.png'),
      hop2: loadImg('assets/hd/hopper_hop2.png'),
      hop3: loadImg('assets/hd/hopper_hop3.png'),
      hop4: loadImg('assets/hd/hopper_hop4.png'),
      squished: loadImg('assets/hd/hopper_squished.png')
    },
    items: {
      mushroom: loadImg('assets/hd/item_mushroom.png'),
      coin1: loadImg('assets/hd/item_coin1.png'),
      coin2: loadImg('assets/hd/item_coin2.png'),
      coin3: loadImg('assets/hd/item_coin3.png'),
      star: loadImg('assets/hd/item_star.png'),
      pizza: loadImg('assets/hd/item_pizza.png'),
      comic: loadImg('assets/hd/item_comic.png'),
      ball: loadImg('assets/title/waterpolo_ball.png')
    },
    ant: {
      walk1: loadImg('assets/hd/ant_walk1.png'),
      walk2: loadImg('assets/hd/ant_walk2.png')
    },
    comic: {
      bang: loadImg('assets/hd/comic_bang.png'),
      crack: loadImg('assets/hd/comic_crack.png'),
      pow: loadImg('assets/hd/comic_pow.png'),
      bam: loadImg('assets/hd/comic_bam.png'),
      toot: loadImg('assets/hd/comic_toot.png'),
      proo: loadImg('assets/hd/comic_proo.png'),
      fart: loadImg('assets/hd/comic_fart.png')
    },
    fart: {
      big: loadImg('assets/hd/fart_big.png'),
      trail: loadImg('assets/hd/fart_trail.png'),
      blast: loadImg('assets/hd/fart_blast.png'),
      burst: loadImg('assets/hd/fart_burst.png'),
      puff: loadImg('assets/hd/fart_puff.png'),
      wisp: loadImg('assets/hd/fart_wisp.png')
    }
  };

  function getAsset(name) {
    if (name === 'sign_wood') return assets.signWood;
    if (name === 'sign_skull') return assets.signSkull;
    if (name === 'puzzle_sign_0') return assets.puzzleSignposts[0];
    if (name === 'puzzle_sign_1') return assets.puzzleSignposts[1];
    if (name === 'puzzle_sign_2') return assets.puzzleSignposts[2];
    if (name === 'puzzle_sign_3') return assets.puzzleSignposts[3];
    if (name === 'puzzle_sign_red') return assets.puzzleSignpostRed;
    if (name === 'math_blue') return assets.mathBlue;
    if (name === 'math_gold') return assets.mathGold;
    if (name === 'math_red') return assets.mathRed;
    if (name === 'math_green') return assets.mathGreen;
    if (name === 'hazard_hub') return assets.hazardHub;
    if (name === 'hazard_fireball') return assets.hazardFireball;
    if (name === 'hazard_sawblade') return assets.hazardSawblade;
    if (name === 'door_castle') return assets.doors.castle;
    if (name === 'door_tower') return assets.doors.tower;
    if (name === 'door_dungeon') return assets.doors.dungeon;
    if (name === 'hazard_arrow') return assets.hazardArrow;
    if (name === 'bela_teddy') return assets.bela.happy;
    if (name && name.startsWith('bela_')) return assets.bela[name.slice(5)] || null;
    if (name && name.startsWith('boss_')) return assets.boss[name.slice(5)] || null;
    return null;
  }

  let measureCtx = null;
  function getMeasureCtx() {
    if (measureCtx) return measureCtx;
    if (typeof document !== 'undefined' && document.createElement) {
      measureCtx = document.createElement('canvas').getContext('2d');
    }
    return measureCtx;
  }

  function roundedRectPath(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  // --- Smooth Outlined HD Typography ---

  function measurePixelText(text, scale = 1) {
    const str = String(text == null ? '' : text);
    if (!str.length) return 0;
    const mc = getMeasureCtx();
    const pxSize = Math.round(7.4 * scale);
    if (mc) {
      mc.font = `700 ${pxSize}px "Fredoka", "Trebuchet MS", "Segoe UI", system-ui, sans-serif`;
      return Math.ceil(mc.measureText(str).width);
    }
    return Math.ceil(str.length * 4.8 * scale);
  }

  function drawPixelText(ctx, text, x, y, opts) {
    const str = String(text == null ? '' : text);
    if (!str.length) return;
    const o = opts || {};
    const scale = o.scale || 1;
    const align = o.align || 'left';
    const baseline = o.baseline || 'top';
    const color = o.color || '#ffffff';
    const shadow = o.shadow || '#0b1020';
    const pxSize = Math.round(7.4 * scale);
    const fontFamily = o.display
      ? `"Lilita One", "Fredoka", "Trebuchet MS", sans-serif`
      : `"Fredoka", "Trebuchet MS", "Segoe UI", system-ui, sans-serif`;

    ctx.save();
    ctx.font = `${o.display ? '400' : '700'} ${pxSize}px ${fontFamily}`;
    ctx.textAlign = align;
    ctx.textBaseline = baseline;
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(1.6, scale * 1.6);
    ctx.strokeStyle = shadow;
    ctx.strokeText(str, x, y);
    ctx.fillStyle = color;
    ctx.fillText(str, x, y);
    ctx.restore();
  }

  function drawBannerText(ctx, text, x, y, opts) {
    const str = String(text == null ? '' : text);
    if (!str.length) return;
    const o = opts || {};
    const size = o.size || 30;
    const align = o.align || 'center';
    const baseline = o.baseline || 'middle';
    const topColor = o.topColor || '#fff59d';
    const botColor = o.botColor || '#f59e0b';
    const outline = o.outline || '#2b1b17';

    ctx.save();
    ctx.font = `400 ${size}px "Lilita One", "Fredoka", "Trebuchet MS", sans-serif`;
    ctx.textAlign = align;
    ctx.textBaseline = baseline;
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;

    // Hard 2D cel-shaded drop shadow
    ctx.fillStyle = outline;
    ctx.fillText(str, x + 2, y + 3);

    // Thick dark cartoon outline
    ctx.lineWidth = Math.max(3.5, size * 0.18);
    ctx.strokeStyle = outline;
    ctx.strokeText(str, x, y);

    // Top-to-bottom vertical gradient fill
    const grad = ctx.createLinearGradient(0, y - size * 0.55, 0, y + size * 0.55);
    grad.addColorStop(0, topColor);
    grad.addColorStop(1, botColor);
    ctx.fillStyle = grad;
    ctx.fillText(str, x, y);
    ctx.restore();
  }

  // --- Seamless Pre-Baked Mirrored 3-Floor Parallax Backgrounds (Zero Seam, Zero Overdraw!) ---

  const bgStripCache = {};

  function getMirroredBgStrip(img, viewH) {
    const key = `${img.src || ''}|${viewH}`;
    if (bgStripCache[key]) return bgStripCache[key];

    const trim = 6;
    const srcW = Math.max(16, img.naturalWidth - trim * 2);
    const srcH = img.naturalHeight;
    const spanW = Math.round(viewH * (srcW / srcH));
    const stripW = spanW * 2;

    if (typeof document === 'undefined' || !document.createElement) return null;
    const off = document.createElement('canvas');
    off.width = stripW;
    off.height = viewH;
    const octx = off.getContext('2d');
    // Left half: trimmed normal image (1px overlap across center join)
    octx.drawImage(img, trim, 0, srcW, srcH, 0, 0, spanW + 1, viewH);
    // Right half: trimmed horizontally mirrored image
    octx.save();
    octx.translate(stripW, 0);
    octx.scale(-1, 1);
    octx.drawImage(img, trim, 0, srcW, srcH, 0, 0, spanW + 1, viewH);
    octx.restore();

    bgStripCache[key] = off;
    return off;
  }

  function drawMirroredBg(ctx, img, parallaxSpeed, camX, viewW, viewH, fallbackTop, fallbackBot) {
    if (!ready(img)) {
      const g = ctx.createLinearGradient(0, 0, 0, viewH);
      g.addColorStop(0, fallbackTop);
      g.addColorStop(1, fallbackBot);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, viewW, viewH);
      return;
    }
    const strip = getMirroredBgStrip(img, viewH);
    if (strip) {
      const stripW = strip.width;
      const px = camX * parallaxSpeed;
      const offset = ((px % stripW) + stripW) % stripW;
      for (let dx = -offset; dx < viewW; dx += stripW) {
        ctx.drawImage(strip, Math.round(dx), 0, stripW + 1, viewH);
      }
      return;
    }
    const trim = 6;
    const srcW = Math.max(16, img.naturalWidth - trim * 2);
    const spanW = Math.round(viewH * (srcW / img.naturalHeight));
    const px = camX * parallaxSpeed;
    const first = Math.floor(px / spanW);
    const last = Math.ceil((px + viewW) / spanW);
    for (let idx = first; idx <= last; idx++) {
      const dx = Math.round(idx * spanW - px);
      if (Math.abs(idx) % 2 === 1) {
        ctx.save();
        ctx.translate(dx + spanW, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(img, trim, 0, srcW, img.naturalHeight, 0, 0, spanW + 1, viewH);
        ctx.restore();
      } else {
        ctx.drawImage(img, trim, 0, srcW, img.naturalHeight, dx, 0, spanW + 1, viewH);
      }
    }
  }

  const AUTUMN_BG_FILES = {
    forest1: 'assets/hd/autumn_bg/autumn_forest_1_far.jpg',
    forest2: 'assets/hd/autumn_bg/autumn_forest_2_mid.png',
    forest3: 'assets/hd/autumn_bg/autumn_forest_3_near.png',
    canopy1: 'assets/hd/autumn_bg/autumn_canopy_1_far.jpg',
    canopy2: 'assets/hd/autumn_bg/autumn_canopy_2_mid.png',
    canopy3: 'assets/hd/autumn_bg/autumn_canopy_3_near.png',
    cloud1:  'assets/hd/autumn_bg/autumn_cloud_1_far.jpg',
    cloud2:  'assets/hd/autumn_bg/autumn_cloud_2_mid.png',
    cloud3:  'assets/hd/autumn_bg/autumn_cloud_3_near.png'
  };
  const autumnBgCache = {};

  function getAutumnBg(key) {
    if (!AUTUMN_BG_FILES[key] || typeof Image === 'undefined') return null;
    if (!autumnBgCache[key]) {
      autumnBgCache[key] = loadImg(AUTUMN_BG_FILES[key]);
    }
    return autumnBgCache[key];
  }

  const W1_BG_FILES = {
    meadow1:     'assets/hd/w1_bg/w1_meadow_1_far.jpg',
    meadow2:     'assets/hd/w1_bg/w1_meadow_2_mid.png',
    meadow3:     'assets/hd/w1_bg/w1_meadow_3_near.png',
    canopy1:     'assets/hd/w1_bg/w1_canopy_1_far.jpg',
    canopy2:     'assets/hd/w1_bg/w1_canopy_2_mid.png',
    canopy3:     'assets/hd/w1_bg/w1_canopy_3_near.png',
    burrow1:     'assets/hd/w1_bg/w1_burrow_1_far.jpg',
    burrow2:     'assets/hd/w1_bg/w1_burrow_2_mid.png',
    burrow3:     'assets/hd/w1_bg/w1_burrow_3_near.png',
    sea1:        'assets/hd/w1_bg/w1_sea_1_far.jpg',
    sea2:        'assets/hd/w1_bg/w1_sea_2_mid.png',
    sea3:        'assets/hd/w1_bg/w1_sea_3_near.png',
    cloud1:      'assets/hd/w1_bg/w1_cloud_1_far.jpg',
    cloud2:      'assets/hd/w1_bg/w1_cloud_2_mid.png',
    cloud3:      'assets/hd/w1_bg/w1_cloud_3_near.png',
    castleDeck1: 'assets/hd/w1_bg/w1_castle_deck_1_far.jpg',
    castleDeck2: 'assets/hd/w1_bg/w1_castle_deck_2_mid.png',
    castleDeck3: 'assets/hd/w1_bg/w1_castle_deck_3_near.png'
  };
  const w1BgCache = {};

  function getW1Bg(key) {
    if (!W1_BG_FILES[key] || typeof Image === 'undefined') return null;
    if (!w1BgCache[key]) {
      w1BgCache[key] = loadImg(W1_BG_FILES[key]);
    }
    return w1BgCache[key];
  }

  function drawMirroredLayer(ctx, img, parallaxSpeed, camX, viewW, viewH, yOffsetFrac = 0, driftPx = 0) {
    if (!ready(img)) return;
    const dyBase = Math.round(viewH * yOffsetFrac);
    const px = camX * parallaxSpeed + driftPx;
    const strip = getMirroredBgStrip(img, viewH);
    if (strip) {
      const stripW = strip.width;
      const offset = ((px % stripW) + stripW) % stripW;
      for (let dx = -offset; dx < viewW; dx += stripW) {
        ctx.drawImage(strip, Math.round(dx), dyBase, stripW + 1, viewH);
      }
      return;
    }
    const trim = 6;
    const srcW = Math.max(16, img.naturalWidth - trim * 2);
    const spanW = Math.round(viewH * (srcW / img.naturalHeight));
    const first = Math.floor(px / spanW);
    const last = Math.ceil((px + viewW) / spanW);
    for (let idx = first; idx <= last; idx++) {
      const dx = Math.round(idx * spanW - px);
      if (Math.abs(idx) % 2 === 1) {
        ctx.save();
        ctx.translate(dx + spanW, dyBase);
        ctx.scale(-1, 1);
        ctx.drawImage(img, trim, 0, srcW, img.naturalHeight, 0, 0, spanW + 1, viewH);
        ctx.restore();
      } else {
        ctx.drawImage(img, trim, 0, srcW, img.naturalHeight, dx, dyBase, spanW + 1, viewH);
      }
    }
  }

  function drawPannedBackdrop(ctx, img, panSpeed, camX, viewW, viewH, zoom, yOffsetFrac, fallbackTop, fallbackBot) {
    if (!ready(img)) {
      const g = ctx.createLinearGradient(0, 0, 0, viewH);
      g.addColorStop(0, fallbackTop);
      g.addColorStop(1, fallbackBot);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, viewW, viewH);
      return;
    }
    const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
    let drawH = Math.round(viewH * zoom);
    let drawW = Math.round(drawH * aspect);
    if (drawW < viewW) {
      drawW = viewW;
      drawH = Math.round(drawW / aspect);
    }
    const maxPan = Math.max(0, drawW - viewW);
    const panX = Math.max(0, Math.min(maxPan, camX * panSpeed));
    let dy = Math.round(viewH * yOffsetFrac);
    if (dy + drawH < viewH) dy = viewH - drawH;
    if (dy > 0) dy = 0;
    ctx.drawImage(img, Math.round(-panX), dy, drawW, drawH);
  }

  const LEAF_COLORS = ['#f59e0b', '#ea580c', '#dc2626', '#fbbf24', '#d97706'];
  function drawAutumnLeaves(ctx, camX, viewW, viewH, time, count = 14) {
    const t = time || 0;
    ctx.save();
    for (let i = 0; i < count; i++) {
      const seed = i * 37.7 + 11.3;
      const speedY = 10 + (i % 5) * 3.2;
      const swayAmp = 8 + (i % 4) * 3;
      const speedX = 7 + (i % 3) * 4;
      const rawX = seed * 29 - t * speedX - camX * (0.28 + (i % 3) * 0.14);
      const x = ((rawX % (viewW + 40)) + (viewW + 40)) % (viewW + 40) - 20 + Math.sin(t * 1.4 + seed) * swayAmp;
      const y = ((seed * 19 + t * speedY) % (viewH + 24)) - 12;
      const rot = t * (1.2 + (i % 3) * 0.5) + seed;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.globalAlpha = 0.72;
      ctx.fillStyle = LEAF_COLORS[i % LEAF_COLORS.length];
      ctx.beginPath();
      ctx.ellipse(0, 0, 2.8, 1.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawThemeBg(ctx, theme, camX, viewW, viewH, time) {
    if (theme === 'autumn_forest') {
      drawMirroredBg(ctx, getAutumnBg('forest1'), 0.10, camX, viewW, viewH, '#f3d293', '#a66832');
      drawMirroredLayer(ctx, getAutumnBg('forest2'), 0.26, camX, viewW, viewH, 0, 0);
      drawMirroredLayer(ctx, getAutumnBg('forest3'), 0.48, camX, viewW, viewH, 0, 0);
      drawAutumnLeaves(ctx, camX, viewW, viewH, time, 14);
    } else if (theme === 'autumn_canopy') {
      drawPannedBackdrop(ctx, getAutumnBg('canopy1'), 0.04, camX, viewW, viewH, 1.18, -0.22, '#62a9e8', '#fbd69b');
      drawMirroredLayer(ctx, getAutumnBg('canopy2'), 0.22, camX, viewW, viewH, 0.18, 0);
      drawMirroredLayer(ctx, getAutumnBg('canopy3'), 0.44, camX, viewW, viewH, 0.14, 0);
      drawAutumnLeaves(ctx, camX, viewW, viewH, time, 10);
    } else if (theme === 'autumn_cloud') {
      drawMirroredBg(ctx, getAutumnBg('cloud1'), 0.06, camX, viewW, viewH, '#2579cb', '#fef5de');
      drawMirroredLayer(ctx, getAutumnBg('cloud2'), 0.20, camX, viewW, viewH, 0.02, (time || 0) * 3);
      drawMirroredLayer(ctx, getAutumnBg('cloud3'), 0.38, camX, viewW, viewH, 0.04, (time || 0) * 7);
    } else if (theme === 'castle_deck') {
      drawPannedBackdrop(ctx, getW1Bg('castleDeck1'), 0.04, camX, viewW, viewH, 1.34, -0.34, '#2d1c4d', '#e87836');
      drawMirroredLayer(ctx, getW1Bg('castleDeck2'), 0.22, camX, viewW, viewH, 0.08, 0);
      drawMirroredLayer(ctx, getW1Bg('castleDeck3'), 0.46, camX, viewW, viewH, 0.16, 0);
    } else if (theme === 'castle_inside') {
      drawMirroredBg(ctx, assets.bgCastleInside, 1.0, camX, viewW, viewH, '#5c2412', '#3a160c');
    } else if (theme === 'castle_dungeon') {
      drawMirroredBg(ctx, assets.bgCastleDungeon, 1.0, camX, viewW, viewH, '#1e2430', '#0f131a');
    } else if (theme === 'cloud') {
      drawPannedBackdrop(ctx, getW1Bg('cloud1'), 0.04, camX, viewW, viewH, 1.12, -0.06, '#298ee6', '#fdf9e6');
      drawMirroredLayer(ctx, getW1Bg('cloud2'), 0.20, camX, viewW, viewH, 0.02, (time || 0) * 3);
      drawMirroredLayer(ctx, getW1Bg('cloud3'), 0.38, camX, viewW, viewH, 0.04, (time || 0) * 7);
    } else if (theme === 'sea') {
      drawMirroredBg(ctx, getW1Bg('sea1'), 0.06, camX, viewW, viewH, '#2fa0e0', '#fef0c0');
      drawMirroredLayer(ctx, getW1Bg('sea2'), 0.22, camX, viewW, viewH, 0.14, 0);
      drawMirroredLayer(ctx, getW1Bg('sea3'), 0.44, camX, viewW, viewH, 0.04, (time || 0) * 6);
    } else if (theme === 'canopy') {
      drawPannedBackdrop(ctx, getW1Bg('canopy1'), 0.04, camX, viewW, viewH, 1.22, -0.22, '#3b9be8', '#fef0be');
      drawMirroredLayer(ctx, getW1Bg('canopy2'), 0.22, camX, viewW, viewH, 0.18, 0);
      drawMirroredLayer(ctx, getW1Bg('canopy3'), 0.44, camX, viewW, viewH, 0.12, 0);
    } else if (theme === 'burrow') {
      drawMirroredBg(ctx, getW1Bg('burrow1'), 0.10, camX, viewW, viewH, '#21120a', '#4f2812');
      drawMirroredLayer(ctx, getW1Bg('burrow2'), 0.26, camX, viewW, viewH, 0, 0);
      drawMirroredLayer(ctx, getW1Bg('burrow3'), 0.46, camX, viewW, viewH, 0, 0);
    } else {
      const m1 = getW1Bg('meadow1');
      const m2 = getW1Bg('meadow2');
      if (!ready(m1) || !ready(m2)) {
        const g = ctx.createLinearGradient(0, 0, 0, viewH);
        g.addColorStop(0, '#3896f5');
        g.addColorStop(1, '#cff2ff');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, viewW, viewH);
      }
      if (ready(m1)) drawMirroredLayer(ctx, m1, 0.08, camX, viewW, viewH, -0.18, 0);
      drawMirroredLayer(ctx, m2, 0.24, camX, viewW, viewH, 0.14, 0);
      drawMirroredLayer(ctx, getW1Bg('meadow3'), 0.46, camX, viewW, viewH, 0.02, 0);
    }
  }

  function drawBackground(ctx, camX, viewW, viewH, time, camY = 0, floorCount = 1, floorThemes = null) {
    const themes = Array.isArray(floorThemes) && floorThemes.length >= 3
      ? floorThemes
      : ['canopy', 'meadow', 'burrow'];
    if (floorCount <= 1) {
      drawThemeBg(ctx, themes[0] === 'canopy' && !floorThemes ? 'meadow' : themes[0], camX, viewW, viewH, time);
      return;
    }

    const floorPos = Math.max(0, Math.min(2, camY / viewH));
    if (floorPos <= 0.01) {
      drawThemeBg(ctx, themes[0], camX, viewW, viewH, time);
    } else if (floorPos < 0.99) {
      drawThemeBg(ctx, themes[0], camX, viewW, viewH, time);
      ctx.save();
      ctx.globalAlpha = floorPos;
      drawThemeBg(ctx, themes[1], camX, viewW, viewH, time);
      ctx.restore();
    } else if (floorPos <= 1.01) {
      drawThemeBg(ctx, themes[1], camX, viewW, viewH, time);
    } else if (floorPos < 1.99) {
      drawThemeBg(ctx, themes[1], camX, viewW, viewH, time);
      ctx.save();
      ctx.globalAlpha = floorPos - 1;
      drawThemeBg(ctx, themes[2], camX, viewW, viewH, time);
      ctx.restore();
    } else {
      drawThemeBg(ctx, themes[2], camX, viewW, viewH, time);
    }
  }

  // --- HD Tiles (16x16 logical cells rendered at 3x HD) ---

  function drawTile(ctx, type, x, y, time, bumpY = 0, meta = null) {
    const ty = y + bumpY;

    // Warp pipe halves: sleek overhanging lip (40px wide) over a flush 32px shaft
    if (type === '[' || type === ']') {
      const topImg = assets.pipeTop;
      const bodyImg = assets.pipeBody;
      if (ready(topImg)) {
        if (ready(bodyImg)) {
          const bhw = bodyImg.naturalWidth / 2;
          const bsx = type === '[' ? 0 : bhw;
          ctx.drawImage(bodyImg, bsx, 0, bhw, bodyImg.naturalHeight, x, ty + 10, 16, 6.4);
        }
        const hw = topImg.naturalWidth / 2;
        if (type === '[') {
          ctx.drawImage(topImg, 0, 0, hw, topImg.naturalHeight, x - 4, ty, 20.1, 11.5);
        } else {
          ctx.drawImage(topImg, hw, 0, hw, topImg.naturalHeight, x - 0.1, ty, 20.1, 11.5);
        }
        return;
      }
    } else if (type === 'L' || type === 'R') {
      const img = assets.pipeBody;
      if (ready(img)) {
        const hw = img.naturalWidth / 2;
        const sx = type === 'L' ? 0 : hw;
        const extraH = (meta && meta.tuckBottom) ? 5 : 0;
        ctx.drawImage(img, sx, 0, hw, img.naturalHeight, x, ty - 0.3, 16, 16.6 + extraH);
        return;
      }
    } else if (type === 'G') {
      const gy = ty - 1.75;
      const gh = 18.05;
      const isAutumn = Boolean(meta && meta.palette === 'autumn');
      const gCorner = (isAutumn && ready(assets.autumnGrassCorner)) ? assets.autumnGrassCorner : assets.grassCorner;
      const gMid = (isAutumn && ready(assets.autumnGrass)) ? assets.autumnGrass : assets.tiles.G;
      const leftOnly = Boolean(meta && meta.leftEdge && !meta.rightEdge);
      const rightOnly = Boolean(meta && meta.rightEdge && !meta.leftEdge);
      const isolated = Boolean(meta && meta.leftEdge && meta.rightEdge);
      if (isolated && ready(gCorner)) {
        const hw = Math.round(gCorner.naturalWidth * (90 / 154));
        ctx.drawImage(gCorner, 0, 0, hw, gCorner.naturalHeight, x - 3.7, gy, 11.7, gh);
        ctx.save();
        ctx.translate(x + 19.7, gy);
        ctx.scale(-1, 1);
        ctx.drawImage(gCorner, 0, 0, hw, gCorner.naturalHeight, 0, 0, 11.7, gh);
        ctx.restore();
        return;
      }
      if (leftOnly && ready(gCorner)) {
        ctx.drawImage(gCorner, x - 3.7, gy, 20.0, gh);
        return;
      }
      if (rightOnly && ready(gCorner)) {
        ctx.save();
        ctx.translate(x + 19.7, gy);
        ctx.scale(-1, 1);
        ctx.drawImage(gCorner, 0, 0, 20.0, gh);
        ctx.restore();
        return;
      }
      if (ready(gMid)) {
        ctx.drawImage(gMid, x - 0.3, gy, 16.6, gh);
        return;
      }
    } else if (type === '^') {
      const st = (meta && meta.springTimer) || 0;
      let img = assets.tiles['^'];
      let drawH = 16;
      if (st > 0.23 && ready(assets.springCompressed)) {
        img = assets.springCompressed;
        drawH = 12;
      } else if (st > 0.06 && ready(assets.springLaunch)) {
        img = assets.springLaunch;
        drawH = 24;
      }
      if (ready(img)) {
        const drawW = drawH * (img.naturalWidth / img.naturalHeight);
        ctx.drawImage(img, x + 8 - drawW / 2, ty + 16 - drawH, drawW, drawH);
        return;
      }
    } else if (type === 'a') {
      const img = (meta && meta.isBurrowWall && ready(assets.burrowWall))
        ? assets.burrowWall
        : assets.tiles.a;
      if (ready(img)) {
        ctx.drawImage(img, x - 0.3, ty - 0.3, 16.6, 16.6);
        return;
      }
    } else if (type === 'O') {
      if (meta && meta.belowCloud && ready(assets.tiles.O)) {
        ctx.drawImage(assets.tiles.O, x - 0.3, ty, 16.6, 16.4);
        return;
      }
      if (meta && meta.leftEmpty && meta.rightEmpty && ready(assets.cloudBlock)) {
        ctx.drawImage(assets.cloudBlock, x - 1, ty - 1, 18, 18);
        return;
      }
      if (meta && meta.leftEmpty && ready(assets.cloudLeft)) {
        ctx.drawImage(assets.cloudLeft, x - 1, ty - 0.5, 17.3, 17);
        return;
      }
      if (meta && meta.rightEmpty && ready(assets.cloudRight)) {
        ctx.drawImage(assets.cloudRight, x - 0.3, ty - 0.5, 17.3, 17);
        return;
      }
      if (ready(assets.cloudMid)) {
        ctx.drawImage(assets.cloudMid, x - 0.3, ty - 0.5, 16.6, 17);
        return;
      }
    } else if (type === 'N') {
      const sy = ty - 0.8;
      const sh = 17.2;
      if (meta && meta.leftEdge && !meta.rightEdge && ready(assets.sandCorner)) {
        ctx.drawImage(assets.sandCorner, x - 0.3, sy, 16.6, sh);
        return;
      }
      if (meta && meta.rightEdge && !meta.leftEdge && ready(assets.sandCorner)) {
        ctx.save();
        ctx.translate(x + 16.3, sy);
        ctx.scale(-1, 1);
        ctx.drawImage(assets.sandCorner, 0, 0, 16.6, sh);
        ctx.restore();
        return;
      }
      const useShells = meta && typeof meta.col === 'number' && ((meta.col * 7) % 5 === 0) && ready(assets.sandShells);
      const sandImg = useShells ? assets.sandShells : assets.tiles.N;
      if (ready(sandImg)) {
        ctx.drawImage(sandImg, x - 0.3, sy, 16.6, sh);
        return;
      }
    } else if (type === 'r' || type === 'e') {
      const cornerImg = type === 'r' ? assets.castleCorner : assets.dungeonCorner;
      if (meta && meta.leftEdge && !meta.rightEdge && ready(cornerImg)) {
        ctx.drawImage(cornerImg, x - 0.3, ty - 0.3, 16.6, 16.6);
        return;
      }
      if (meta && meta.rightEdge && !meta.leftEdge && ready(cornerImg)) {
        ctx.save();
        ctx.translate(x + 16.3, ty - 0.3);
        ctx.scale(-1, 1);
        ctx.drawImage(cornerImg, 0, 0, 16.6, 16.6);
        ctx.restore();
        return;
      }
      const img = assets.tiles[type];
      if (ready(img)) {
        ctx.drawImage(img, x - 0.3, ty - 0.3, 16.6, 16.6);
        return;
      }
    } else if (type === 'b' || type === 'z' || type === 'd' || type === 'f' || type === 'j' || type === 'm' || type === 'u') {
      const img = assets.tiles[type];
      if (ready(img)) {
        ctx.drawImage(img, x - 0.3, ty - 0.3, 16.6, 16.6);
        return;
      }
    } else if (type === 'o' || type === 'n') {
      const img = assets.tiles[type];
      if (ready(img)) {
        ctx.drawImage(img, x - 0.3, ty - 0.3, 16.6, 16.6);
        return;
      }
    } else if (type === 'x') {
      // Invisible walkable collision block over illustrated HD structures (e.g. Pirate Ship decks)
      return;
    } else if (type === 'X') {
      const img = assets.tiles.X;
      if (ready(img)) {
        ctx.drawImage(img, x - 0.2, ty - 0.2, 16.4, 16.4);
        return;
      }
    } else if (type === 'D' || type === 't' || type === 'v') {
      const img = (type === 'D' && meta && meta.palette === 'autumn' && ready(assets.autumnDirt))
        ? assets.autumnDirt
        : assets.tiles[type];
      if (ready(img)) {
        ctx.drawImage(img, x - 0.3, ty - 0.3, 16.6, 16.6);
        return;
      }
    } else if (type === 'T') {
      const styleIdx = (meta && typeof meta.style === 'number') ? ((meta.style % 3) + 3) % 3 : 0;
      const canopySet = (meta && meta.palette === 'autumn' && assets.canopyAutumnStyles)
        ? assets.canopyAutumnStyles
        : assets.canopyStyles;
      const pair = canopySet && canopySet[styleIdx];
      if (pair && ready(pair.left) && ready(pair.mid)) {
        const drawH = 21;
        const topY = ty - 2.2;
        const leftW = drawH * (pair.left.naturalWidth / pair.left.naturalHeight);
        const leftOnly = Boolean(meta && meta.leftEdge && !meta.rightEdge);
        const rightOnly = Boolean(meta && meta.rightEdge && !meta.leftEdge);
        const isolated = Boolean(meta && meta.leftEdge && meta.rightEdge);
        if (isolated) {
          const hw = pair.left.naturalWidth * 0.55;
          ctx.drawImage(pair.left, 0, 0, hw, pair.left.naturalHeight, x - 3, topY, 11.4, drawH);
          ctx.save();
          ctx.translate(x + 19, topY);
          ctx.scale(-1, 1);
          ctx.drawImage(pair.left, 0, 0, hw, pair.left.naturalHeight, 0, 0, 11.4, drawH);
          ctx.restore();
          return;
        }
        if (leftOnly) {
          ctx.drawImage(pair.left, x + 16.3 - leftW, topY, leftW, drawH);
          return;
        }
        if (rightOnly) {
          ctx.save();
          ctx.translate(x - 0.3 + leftW, topY);
          ctx.scale(-1, 1);
          ctx.drawImage(pair.left, 0, 0, leftW, drawH);
          ctx.restore();
          return;
        }
        const half = ((meta && meta.runOffset) || 0) % 2;
        const sw = pair.mid.naturalWidth / 2;
        const sx = half === 0 ? 0 : sw;
        ctx.drawImage(pair.mid, sx, 0, sw, pair.mid.naturalHeight, x - 0.3, topY, 16.6, drawH);
        return;
      }
      if (meta && meta.rightEdge && !meta.leftEdge && ready(assets.canopyCorner)) {
        ctx.drawImage(assets.canopyCorner, x - 0.3, ty, 16.6, 16.4);
        return;
      }
      if (meta && meta.leftEdge && !meta.rightEdge && ready(assets.canopyCorner)) {
        ctx.save();
        ctx.translate(x + 16.3, ty);
        ctx.scale(-1, 1);
        ctx.drawImage(assets.canopyCorner, 0, 0, 16.6, 16.4);
        ctx.restore();
        return;
      }
      const img = assets.tiles.T;
      if (ready(img)) {
        ctx.drawImage(img, x - 0.3, ty, 16.6, 16.4);
        return;
      }
    } else if (type === 'A') {
      const img = assets.tiles.A;
      if (ready(img)) {
        ctx.drawImage(img, x - 0.3, ty, 16.6, 16.4);
        return;
      }
    } else if (type === '=') {
      const img = assets.tiles['='];
      if (ready(img)) {
        ctx.drawImage(img, x, ty, 16, 8);
        return;
      }
    } else if (type === '?' || type === 'P' || type === 'S') {
      const img = assets.tiles.Q;
      if (ready(img)) {
        ctx.drawImage(img, x, ty, 16, 16);
        // Gentle animated gleam pulse on ? blocks
        const pulse = 0.08 + 0.12 * Math.max(0, Math.sin(time * 5 + x * 0.1));
        if (pulse > 0.11) {
          ctx.save();
          ctx.globalAlpha = pulse;
          ctx.fillStyle = '#fff9c4';
          roundedRectPath(ctx, x + 1, ty + 1, 14, 14, 2);
          ctx.fill();
          ctx.restore();
        }
        return;
      }
    } else if (type === 'W' || type === 'w') {
      const isSea = Boolean(meta && meta.theme === 'sea');
      const isTop = type === 'W';
      const img = isTop
        ? (isSea ? assets.waterSeaTop : assets.waterLakeTop)
        : (isSea ? assets.waterSeaFill : assets.waterLakeFill);
      const fallback = assets.tiles[type];
      const useImg = ready(img) ? img : fallback;
      if (ready(useImg)) {
        const iw = useImg.naturalWidth;
        const ih = useImg.naturalHeight;
        const speed = isTop ? (isSea ? 18 : 10) : (isSea ? 6 : 3.5);
        const shift = (((time || 0) * speed) % 16 + 16) % 16;
        const destY = isTop ? ty : ty - 0.3;
        const destH = isTop ? 16.5 : 16.6;
        if (shift < 0.15 || shift > 15.85) {
          ctx.drawImage(useImg, x - 0.3, destY, 16.6, destH);
        } else {
          const splitSrc = (shift / 16) * iw;
          const rightSrcW = iw - splitSrc;
          const leftDestW = 16 - shift;
          ctx.drawImage(useImg, splitSrc, 0, rightSrcW, ih, x - 0.25, destY, leftDestW + 0.55, destH);
          ctx.drawImage(useImg, 0, 0, splitSrc, ih, x + leftDestW - 0.15, destY, shift + 0.55, destH);
        }
        return;
      }
    } else if (type === 'V') {
      const img = assets.tiles[type];
      if (ready(img)) {
        const bob = Math.sin(time * 5 + x * 0.15) * 0.9;
        ctx.drawImage(img, x - 0.3, ty + bob, 16.6, 16.4 - bob * 0.4);
        return;
      }
    } else {
      const img = assets.tiles[type];
      if (ready(img)) {
        ctx.drawImage(img, x, ty, 16, 16);
        return;
      }
    }

    if (window.Sprites16Bit) {
      window.Sprites16Bit.drawTile(ctx, type, x, y, time, bumpY);
    }
  }

  // --- HD Wooden Gate Lock Headers & Pipe Signs ---

  function drawWoodenGateHeader(ctx, gate, isOpen, time) {
    const gx = Math.round(gate.col * 16);
    const ly = Math.round(gate.lockRow * 16);

    if (ready(assets.lock)) {
      ctx.drawImage(assets.lock, gx, ly, 16, 16);
      if (isOpen) {
        ctx.save();
        ctx.globalAlpha = 0.58;
        ctx.fillStyle = '#22c55e';
        roundedRectPath(ctx, gx + 1, ly + 1, 14, 14, 2);
        ctx.fill();
        ctx.restore();
      }
    } else if (window.Sprites16Bit) {
      window.Sprites16Bit.drawWoodenGateHeader(ctx, gate, isOpen, time);
      return;
    }

    const lbl = gate.label || gate.id || 'PZ';
    const tw = Math.max(24, measurePixelText(lbl, 1) + 8);
    const bx = Math.round(gx + 8 - tw / 2);
    const by = ly - 13;
    roundedRectPath(ctx, bx, by, tw, 11, 3);
    ctx.fillStyle = isOpen ? '#15803d' : '#7c2d12';
    ctx.fill();
    ctx.strokeStyle = isOpen ? '#86efac' : '#fde047';
    ctx.lineWidth = 1;
    ctx.stroke();
    drawPixelText(ctx, lbl, gx + 8, by + 5.5, {
      align: 'center',
      baseline: 'middle',
      scale: 0.95,
      color: isOpen ? '#dcfce7' : '#fef08a',
      shadow: '#090d1a'
    });
  }

  function drawPipeSign(ctx, sign, time) {
    const cx = Math.round(sign.col * 16 + 8);
    const groundY = Math.round((sign.row + 1) * 16);

    if (sign.icon === 'skullDown' && ready(assets.signSkull)) {
      const sw = 34;
      const sh = Math.round(sw * (assets.signSkull.naturalHeight / assets.signSkull.naturalWidth));
      const bx = Math.round(cx - sw / 2);
      const by = groundY - sh + 6;
      ctx.drawImage(assets.signSkull, bx, by, sw, sh);
      return;
    }

    if (ready(assets.signWood)) {
      const sw = sign.icon === 'twoWay' ? 28 : 30;
      const sh = Math.round(sw * (assets.signWood.naturalHeight / assets.signWood.naturalWidth));
      const bx = Math.round(cx - sw / 2);
      const by = groundY - sh + 5;
      ctx.drawImage(assets.signWood, bx, by, sw, sh);

      if (sign.icon === 'twoWay') {
        const pulse = 0.8 + 0.2 * Math.sin(time * 5);
        const arrowCy = by + sh * 0.36;
        ctx.save();
        ctx.fillStyle = `rgba(74, 222, 128, ${pulse.toFixed(2)})`;
        ctx.strokeStyle = '#0f2e18';
        ctx.lineWidth = 1;
        // Up arrow
        ctx.beginPath();
        ctx.moveTo(cx, arrowCy - 6.5);
        ctx.lineTo(cx - 4.5, arrowCy - 1.5);
        ctx.lineTo(cx - 1.6, arrowCy - 1.5);
        ctx.lineTo(cx - 1.6, arrowCy + 1.5);
        ctx.lineTo(cx - 4.5, arrowCy + 1.5);
        ctx.lineTo(cx, arrowCy + 6.5);
        ctx.lineTo(cx + 4.5, arrowCy + 1.5);
        ctx.lineTo(cx + 1.6, arrowCy + 1.5);
        ctx.lineTo(cx + 1.6, arrowCy - 1.5);
        ctx.lineTo(cx + 4.5, arrowCy - 1.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else {
        drawPixelText(ctx, String(sign.text || ''), cx, by + sh * 0.36, {
          align: 'center',
          baseline: 'middle',
          scale: 0.95,
          color: '#fef08a',
          shadow: '#3b1d08'
        });
      }
      return;
    }

    if (window.Sprites16Bit) {
      window.Sprites16Bit.drawPipeSign(ctx, sign, time);
    }
  }

  function drawRoadworksSign(ctx, x, y, label, direction, time) {
    if (window.Sprites16Bit) {
      window.Sprites16Bit.drawRoadworksSign(ctx, x, y, label, direction, time);
    }
  }

  // --- Miksa & Marci (Full 12-Pose Smooth HD Animations!) ---

  function drawPlayer(ctx, p, charCfg, time) {
    if (p.invulnTimer > 0 && Math.floor(time * 20) % 2 === 0 && p.invulnTimer <= 1.35) return;

    const isMiksa = charCfg.id === 'broA';
    const powerTier = p.power || 0;
    const baseSet = isMiksa ? assets.miksa : assets.marci;
    const set = isMiksa
      ? (powerTier >= 2 ? assets.miksaWpcap : (powerTier === 1 ? assets.miksaHelmet : assets.miksa))
      : (powerTier >= 2 ? assets.marciAnt : (powerTier === 1 ? assets.marciHelmet : assets.marci));
    const isBig = powerTier >= 1;
    const isStar = (p.starTimer || 0) > 0;
    const isHurt = (p.deadTimer || 0) > 0 || (p.invulnTimer || 0) > 1.30;
    const isClimbing = Boolean(p.climbState);
    const isDashing = (p.dashTimer || 0) > 0;
    const isPunching = (p.punchTimer || 0) > 0;
    const isSpinning = (p.doubleJumpSpin || 0) > 0;
    const crouching = Boolean(p.crouching);
    const vx = p.vx || 0;
    const vy = p.vy || 0;

    let poseKey = 'idle';
    if (isHurt) {
      poseKey = 'hurt';
    } else if (isMiksa && isSpinning) {
      poseKey = 'spin';
    } else if (isMiksa && isPunching) {
      poseKey = 'punch';
    } else if (isMiksa && (p.fireCooldown || 0) > 0.08) {
      poseKey = 'throw';
    } else if (!isMiksa && isDashing) {
      poseKey = 'dash';
    } else if (!isMiksa && isClimbing) {
      poseKey = 'climb';
    } else if (!isMiksa && (p.fireCooldown || 0) > 0.14) {
      poseKey = 'summon';
    } else if (crouching) {
      poseKey = 'crouch';
    } else if (!p.onGround || Math.abs(vy) > 25) {
      poseKey = vy < 25 ? 'jump' : 'fall';
    } else if (Math.abs(vx) > 10) {
      const fps = Math.abs(vx) > 140 ? 15 : 11;
      const runFrames = ['run1', 'run2', 'run3', 'run4'];
      poseKey = runFrames[Math.floor(time * fps) % 4];
    }

    const activeImg = set[poseKey] || set.idle;
    const img = ready(activeImg) ? activeImg : (baseSet[poseKey] || baseSet.idle);
    if (!ready(img)) {
      if (window.Sprites16Bit) window.Sprites16Bit.drawPlayer(ctx, p, charCfg, time);
      return;
    }

    ctx.save();
    const cx = Math.round(p.x + p.w / 2);
    const bottomY = Math.round(p.y + p.h);
    ctx.translate(cx, bottomY);
    if ((p.facing || 1) < 0) ctx.scale(-1, 1);

    if (isSpinning) {
      ctx.translate(0, -p.h / 2);
      ctx.rotate((1 - p.doubleJumpSpin / 0.25) * Math.PI * 2);
      ctx.translate(0, p.h / 2);
    }

    // Always use the bigger character size in HD mode; slight crown compensation for helmets & antennas
    let standH = 31;
    if (powerTier === 1) standH = 32;
    else if (powerTier >= 2) standH = isMiksa ? 31.5 : 34;
    let drawH = standH;
    if (poseKey === 'crouch') drawH = standH * 0.78;
    else if (poseKey === 'spin') drawH = standH * 0.74;
    else if (poseKey === 'climb') drawH = standH * 1.02;
    const drawW = drawH * (img.naturalWidth / img.naturalHeight);

    // Super Star rainbow aura behind character
    if (isStar) {
      const starColors = ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#b565f7'];
      const col = starColors[Math.floor(time * 16) % starColors.length];
      ctx.save();
      ctx.globalAlpha = 0.42;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(0, -drawH * 0.5, drawW * 0.72, drawH * 0.58, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.drawImage(img, -drawW / 2, -drawH, drawW, drawH);

    // Punch impact starburst on peak frame for Miksa
    if (isMiksa && isPunching) {
      const punchU = 1 - p.punchTimer / (p.punchDuration || 0.20);
      if (punchU >= 0.22 && punchU <= 0.72) {
        const fx = drawW * 0.56;
        const fy = -drawH * 0.34;
        ctx.fillStyle = '#ffe033';
        ctx.beginPath();
        ctx.arc(fx, fy, isBig ? 4.4 : 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(fx, fy, isBig ? 2.1 : 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  // --- HD Projectiles, Enemies, Pickups & Structures ---

  function drawWaterpoloBall(ctx, b, time) {
    ctx.save();
    ctx.translate(b.x + 4, b.y + 4);
    ctx.rotate(time * 12);
    if (ready(assets.items.ball)) {
      ctx.drawImage(assets.items.ball, -5.5, -5.5, 11, 11);
    } else if (window.Sprites16Bit) {
      ctx.restore();
      window.Sprites16Bit.drawWaterpoloBall(ctx, b, time);
      return;
    }
    ctx.restore();
  }

  function drawComicAnt(ctx, ant, time) {
    const img = Math.floor(time * 12) % 2 === 0 ? assets.ant.walk1 : assets.ant.walk2;
    if (!ready(img)) {
      if (window.Sprites16Bit) window.Sprites16Bit.drawComicAnt(ctx, ant, time);
      return;
    }
    ctx.save();
    const cx = ant.x + ant.w / 2;
    const by = ant.y + ant.h;
    ctx.translate(cx, by);
    if (ant.vx < 0) ctx.scale(-1, 1);
    const h = 16.5;
    const w = h * (img.naturalWidth / img.naturalHeight);
    ctx.drawImage(img, -w / 2, -h, w, h);
    ctx.restore();
  }

  function drawEnemy(ctx, e, time) {
    let img = null;
    let drawH = 19;

    if (e.kind === 'stomper') {
      if (e.squished) {
        img = assets.goomba.squished;
        drawH = 13;
      } else {
        img = Math.floor(time * 9) % 2 === 0 ? assets.goomba.walk1 : assets.goomba.walk2;
        drawH = 23;
      }
    } else if (e.kind === 'shell') {
      if (e.inShell) {
        img = assets.turtle.shell;
        drawH = 14;
      } else {
        const frames = [assets.turtle.walk1, assets.turtle.walk2, assets.turtle.walk3];
        img = frames[Math.floor(time * 10) % 3];
        drawH = 20;
      }
    } else {
      if (e.squished) {
        img = assets.hopper.squished;
        drawH = 10;
      } else if (!e.onGround && Math.abs(e.vy || 0) > 15) {
        img = (e.vy || 0) < -40 ? assets.hopper.hop3 : assets.hopper.hop2;
        drawH = 20;
      } else {
        const frames = [assets.hopper.hop1, assets.hopper.hop4];
        img = frames[Math.floor(time * 6) % 2];
        drawH = 18;
      }
    }

    if (!ready(img)) {
      if (window.Sprites16Bit) window.Sprites16Bit.drawEnemy(ctx, e, time);
      return;
    }

    ctx.save();
    const cx = e.x + e.w / 2;
    const by = e.y + e.h;
    ctx.translate(cx, by);
    if (e.kind === 'shell' && !e.inShell && (e.vx || 0) < 0) {
      ctx.scale(-1, 1);
    } else if (e.kind !== 'shell' && (e.vx || 0) < 0) {
      ctx.scale(-1, 1);
    }
    const drawW = drawH * (img.naturalWidth / img.naturalHeight);
    ctx.drawImage(img, -drawW / 2, -drawH, drawW, drawH);
    ctx.restore();
  }

  function drawPickup(ctx, item, time) {
    const bob = item.kind === 'mushroom' ? 0 : Math.sin(time * 7) * 1.4;
    let img = assets.items[item.kind === 'antHero' ? 'comic' : item.kind === 'waterpolo' ? 'ball' : item.kind];
    if (!ready(img)) {
      if (window.Sprites16Bit) window.Sprites16Bit.drawPickup(ctx, item, time);
      return;
    }
    const drawH = item.kind === 'star' ? 16 : 15;
    const drawW = drawH * (img.naturalWidth / img.naturalHeight);
    const cx = item.x + item.w / 2;
    const by = item.y + item.h + bob;
    ctx.drawImage(img, cx - drawW / 2, by - drawH, drawW, drawH);
  }

  function drawCoin(ctx, x, y, time) {
    const seq = [assets.items.coin1, assets.items.coin2, assets.items.coin3, assets.items.coin2];
    const img = seq[Math.floor(time * 8 + x * 0.08) % 4];
    if (!ready(img)) {
      if (window.Sprites16Bit) window.Sprites16Bit.drawCoin(ctx, x, y, time);
      return;
    }
    const drawH = 13;
    const drawW = drawH * (img.naturalWidth / img.naturalHeight);
    const bob = Math.sin(time * 4 + x * 0.1) * 1;
    ctx.drawImage(img, x + 8 - drawW / 2, y + 8 - drawH / 2 + bob, drawW, drawH);
  }

  function drawPizzaSlice(ctx, item, time) {
    const img = assets.items.pizza;
    if (!ready(img)) {
      if (window.Sprites16Bit) window.Sprites16Bit.drawPizzaSlice(ctx, item, time);
      return;
    }
    const bob = Math.sin(time * 5 + item.x * 0.1) * 2;
    const drawH = 18;
    const drawW = drawH * (img.naturalWidth / img.naturalHeight);
    ctx.drawImage(img, item.x + 8 - drawW / 2, item.y + 8 - drawH / 2 + bob, drawW, drawH);
  }

  function drawComicBubble(ctx, pp) {
    const key = pp && pp.spriteKey;
    const img = key ? assets.comic[key] : null;
    if (!ready(img)) return false;

    const maxLife = pp.maxLife || 0.65;
    const u = Math.max(0, Math.min(1, 1 - pp.life / maxLife));
    let scale = 1.0;
    if (u < 0.14) {
      scale = 0.55 + (u / 0.14) * 0.57; // snappy pop up to 1.12
    } else if (u < 0.25) {
      scale = 1.12 - ((u - 0.14) / 0.11) * 0.12; // settle to 1.0
    }
    const alpha = u > 0.7 ? Math.max(0, (1 - u) / 0.3) : 1;
    const isToot = key === 'toot' || key === 'proo' || key === 'fart';
    const drawH = isToot ? 21 : 24;
    const drawW = drawH * (img.naturalWidth / img.naturalHeight);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(Math.round(pp.x), Math.round(pp.y - 6));
    ctx.scale(scale, scale);
    ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();
    return true;
  }

  function drawFartCloud(ctx, cloud, time) {
    const u = Math.max(0, Math.min(1, 1 - cloud.life / cloud.maxLife));
    if (cloud.hdKind && ready(assets.fart[cloud.hdKind])) {
      const img = assets.fart[cloud.hdKind];
      const baseH = cloud.size || 26;
      const expand = 0.68 + Math.sin(Math.min(1, u * 1.4) * Math.PI * 0.5) * 0.52;
      const alpha = u > 0.65 ? Math.max(0, (1 - u) / 0.35) : 0.96;
      const drawH = baseH * expand;
      const drawW = drawH * (img.naturalWidth / img.naturalHeight);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(cloud.x, cloud.y);
      if (cloud.rot) ctx.rotate(cloud.rot);
      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();
      return;
    }

    const s = 0.55 + Math.sin(Math.min(1, u * 1.6) * Math.PI * 0.5) * 0.65;
    const alpha = u > 0.65 ? Math.max(0, (1 - u) / 0.35) : 0.92;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cloud.x, cloud.y);
    ctx.scale(s, s);
    ctx.fillStyle = '#7ae82e';
    ctx.strokeStyle = '#1d420c';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(-5, 0, 5.5, 0, Math.PI * 2);
    ctx.arc(5, -0.5, 5.5, 0, Math.PI * 2);
    ctx.arc(0, -3.5, 6.5, 0, Math.PI * 2);
    ctx.arc(0, 2, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#c8ff6b';
    ctx.beginPath();
    ctx.arc(-1, -4, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawCheckpoint(ctx, x, y, reached, time) {
    const img = reached ? assets.checkpointGreen : assets.checkpointRed;
    if (!ready(img)) {
      if (window.Sprites16Bit) window.Sprites16Bit.drawCheckpoint(ctx, x, y, reached, time);
      return;
    }
    const drawH = 54;
    const drawW = drawH * (img.naturalWidth / img.naturalHeight);
    ctx.drawImage(img, x + 2, y + 16 - drawH, drawW, drawH);
  }

  function drawFlagpoleAndCastle(ctx, poleX, groundY, flagDropY, castleStyle = 'normal') {
    if (ready(assets.flagpolePole)) {
      const poleH = 148;
      const poleW = poleH * (assets.flagpolePole.naturalWidth / assets.flagpolePole.naturalHeight);
      ctx.drawImage(assets.flagpolePole, poleX - poleW / 2 + 2, groundY - poleH + 2, poleW, poleH);
      if (ready(assets.flagpoleFlag)) {
        const fw = 22;
        const fh = fw * (assets.flagpoleFlag.naturalHeight / assets.flagpoleFlag.naturalWidth);
        ctx.drawImage(assets.flagpoleFlag, poleX - fw + 1, groundY - 134 + flagDropY, fw, fh);
      }
    } else if (window.Sprites16Bit) {
      window.Sprites16Bit.drawFlagpoleAndCastle(ctx, poleX, groundY, flagDropY, castleStyle);
      return;
    }

    if (castleStyle === 'boss' && ready(assets.bossCastle)) {
      const ch = 152;
      const cw = ch * (assets.bossCastle.naturalWidth / assets.bossCastle.naturalHeight);
      ctx.drawImage(assets.bossCastle, poleX + 36, groundY - ch + 3, cw, ch);
    } else if (castleStyle === 'autumn1' && ready(assets.autumnCastle1)) {
      const ch = 132;
      const cw = ch * (assets.autumnCastle1.naturalWidth / assets.autumnCastle1.naturalHeight);
      ctx.drawImage(assets.autumnCastle1, poleX + 34, groundY - ch + 5, cw, ch);
    } else if (ready(assets.castle)) {
      const ch = 104;
      const cw = ch * (assets.castle.naturalWidth / assets.castle.naturalHeight);
      ctx.drawImage(assets.castle, poleX + 42, groundY - ch + 2, cw, ch);
    }
  }

  // --- Decorative Props (Palms, Pirate Ship Masts, Wispy Clouds) & Kraken Tentacles ---

  function drawDecorProp(ctx, prop, time) {
    if (prop && prop.kind === 'torch') {
      const phase = prop.phase || 0;
      const idx = Math.floor(((time || 0) * 9 + phase) % 6 + 6) % 6;
      const tImg = assets.torches[idx];
      if (!ready(tImg)) {
        if (window.Sprites16Bit && window.Sprites16Bit.drawDecorProp) {
          window.Sprites16Bit.drawDecorProp(ctx, prop, time);
        }
        return;
      }
      const drawH = prop.height || 38;
      const drawW = drawH * (tImg.naturalWidth / tImg.naturalHeight);
      const glowPulse = 0.24 + 0.08 * Math.sin((time || 0) * 14 + phase);
      ctx.save();
      const grad = ctx.createRadialGradient(prop.x, prop.y - drawH * 0.72, 2, prop.x, prop.y - drawH * 0.72, drawH * 0.9);
      grad.addColorStop(0, `rgba(255, 190, 60, ${glowPulse.toFixed(2)})`);
      grad.addColorStop(1, 'rgba(255, 120, 20, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(prop.x, prop.y - drawH * 0.72, drawH * 0.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.drawImage(tImg, prop.x - drawW / 2, prop.y - drawH, drawW, drawH);
      ctx.restore();
      return;
    }

    const img = prop && assets.decor[prop.kind];
    if (!ready(img)) {
      if (window.Sprites16Bit && window.Sprites16Bit.drawDecorProp) {
        window.Sprites16Bit.drawDecorProp(ctx, prop, time);
      }
      return;
    }
    const drawH = prop.height || 64;
    const drawW = drawH * (img.naturalWidth / img.naturalHeight);
    const shouldSway = prop.kind.startsWith('palm') || prop.kind.startsWith('tree') || prop.kind.startsWith('autumnTree');
    const sway = shouldSway ? Math.sin(time * 1.4 + (prop.x || 0) * 0.03) * 0.02 : 0;

    ctx.save();
    if (typeof prop.clipMaxY === 'number') {
      const clipTop = prop.anchorTop ? (prop.y - 40) : (prop.y - drawH - 40);
      const clipH = Math.max(0, prop.clipMaxY - clipTop);
      ctx.beginPath();
      ctx.rect(prop.x - drawW, clipTop, drawW * 2, clipH);
      ctx.clip();
    }
    ctx.translate(prop.x, prop.y);
    if (prop.flipX) ctx.scale(-1, 1);
    if (sway) ctx.rotate(sway);
    const destY = prop.anchorTop ? 0 : -drawH;
    ctx.drawImage(img, -drawW / 2, destY, drawW, drawH);
    ctx.restore();
  }

  const KRAKEN_SEQ = [0, 4, 1, 3, 1, 2, 5, 2];
  function drawKraken(ctx, kraken, time) {
    const phase = (kraken && kraken.phase) || 0;
    const idx = KRAKEN_SEQ[Math.floor((time * 4.5 + phase) % KRAKEN_SEQ.length + KRAKEN_SEQ.length) % KRAKEN_SEQ.length];
    const img = assets.kraken[idx];
    if (!ready(img)) {
      if (window.Sprites16Bit && window.Sprites16Bit.drawKraken) {
        window.Sprites16Bit.drawKraken(ctx, kraken, time);
      }
      return;
    }
    const kScale = (kraken && kraken.scale) || 1;
    const bob = Math.sin(time * 2.4 + phase) * 2.5;
    // All 6 sliced frames share a uniform scale with tallest frame = 460px, bottom root centered!
    const drawH = 125 * kScale * (img.naturalHeight / 460);
    const drawW = drawH * (img.naturalWidth / img.naturalHeight);

    ctx.save();
    ctx.translate(kraken.x, kraken.y + bob);
    if (kraken.flipX) ctx.scale(-1, 1);
    ctx.drawImage(img, -drawW / 2, -drawH, drawW, drawH);
    ctx.restore();
  }

  return {
    getAsset,
    drawBackground,
    drawTile,
    drawDecorProp,
    drawKraken,
    drawWoodenGateHeader,
    drawPipeSign,
    drawRoadworksSign,
    drawPlayer,
    drawComicBubble,
    drawFartCloud,
    drawWaterpoloBall,
    drawComicAnt,
    drawEnemy,
    drawPickup,
    drawPizzaSlice,
    drawCoin,
    drawCheckpoint,
    drawFlagpoleAndCastle,
    drawPixelText,
    drawBannerText,
    measurePixelText
  };
})();
