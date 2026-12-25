/**
 * Level 2-1 (WORLD 2-1 — Autumn Forest, Golden Canopy & Cloud Sea)
 * Stacked 3-floor grid: 51 rows (3 x 17 tiles), 210 cols wide.
 *
 * Flow from concept sketch (E:\Antigravity_offline\Assets\08_Concepts\Levels\autumn_lvl1.png):
 * - Floor 0 (rows 34..50, ground row 49 'G'/'D'): Autumn Forest with water pools, stone Mob Pen,
 *   multi-tier Spewing/Spiky arena (+ Super Star!), Warp Pipe #1 <-> Floor 1, Impossible PZ0 gap -> Autumn Castle #1!
 * - Floor 1 (rows 17..33, ground row 32 'T'): Autumn Canopy (Gold/Crimson/Orange), second Mob Pen,
 *   Pizza #1 -> RIGHT side of Floor 2, locked PZ1 Gate guarding German puzzle PZ0 (unlocks Floor 0's final gap!)
 * - Floor 2 (rows  0..16, ground row 15 'O'): Above the Clouds (run RIGHT -> LEFT!), Pizza #2 arc across sky gap,
 *   Math puzzle PZ1 (unlocks Floor 1 Gate!), stairs up to Moving Cloud + 24-coin express + Bonus 1-UP!
 */
(function () {
  'use strict';

  const ROWS = 51;
  const COLS = 210;
  const FLOOR_H = 17;

  function build() {
    const grid = Array.from({ length: ROWS }, () => Array(COLS).fill('.'));

    function setTile(c, r, ch) {
      if (r >= 0 && r < ROWS && c >= 0 && c < COLS) grid[r][c] = ch;
    }

    function fillRect(c1, r1, c2, r2, ch) {
      for (let r = r1; r <= r2; r++) {
        for (let c = c1; c <= c2; c++) setTile(c, r, ch);
      }
    }

    function addPipe(c, topRow, baseBottomRow) {
      setTile(c, topRow, '[');
      setTile(c + 1, topRow, ']');
      for (let r = topRow + 1; r <= baseBottomRow; r++) {
        setTile(c, r, 'L');
        setTile(c + 1, r, 'R');
      }
      // Extend pipe body down through solid ground tiles (skip 'O'/'T' so clouds/canopies stay fluffy!)
      const floorEnd = Math.min(ROWS - 1, Math.floor(baseBottomRow / FLOOR_H) * FLOOR_H + FLOOR_H - 1);
      const groundChars = 'GD';
      for (let r = baseBottomRow + 1; r <= floorEnd; r++) {
        if (groundChars.includes(grid[r][c]) && groundChars.includes(grid[r][c + 1])) {
          setTile(c, r, 'L');
          setTile(c + 1, r, 'R');
        } else {
          break;
        }
      }
    }

    function addStairsUpRight(startCol, bottomRow, steps) {
      for (let s = 0; s < steps; s++) {
        const c = startCol + s;
        for (let r = bottomRow - s; r <= bottomRow; r++) {
          setTile(c, r, 'H');
        }
      }
    }

    function addStairsUpLeft(startCol, bottomRow, steps) {
      for (let s = 0; s < steps; s++) {
        const c = startCol - s;
        for (let r = bottomRow - s; r <= bottomRow; r++) {
          setTile(c, r, 'H');
        }
      }
    }

    // =========================================================
    // FLOOR 2 — ABOVE THE CLOUDS (rows 0..16, ground row 15='O')
    // Player arrives on the RIGHT via Floor 1 Pizza #1 and runs LEFT!
    // =========================================================
    // Platform 4 — Far-Right Cloud (Pizza #1 landing + Checkpoint #3 + drop-down edge!)
    fillRect(136, 15, 162, 15, 'O');

    // Platform 3 — Mid-Right Cloud (5-tile jump left from Platform 4; Pizza #2 arc left!)
    fillRect(102, 15, 131, 15, 'O');
    setTile(120, 11, '?');
    setTile(121, 11, 'P');
    setTile(122, 11, '?');

    // Platform 2 — Mid-Left Cloud (landing pad from Pizza #2 arc)
    fillRect(46, 15, 69, 15, 'O');

    // Platform 1 — Far-Left Cloud (Math Puzzle PZ1 + stairs up to Moving Cloud!)
    fillRect(4, 15, 41, 15, 'O');
    // Far-left staircase going UP-LEFT (cols 15..10, rows 14..9) backed by solid stone top
    addStairsUpLeft(15, 14, 6);
    fillRect(4, 9, 9, 14, 'H');

    // Far-Right Bonus Cloud (end of Moving Cloud coin express + 1-UP!)
    fillRect(148, 9, 162, 9, 'O');
    fillRect(166, 2, 167, 16, 'H'); // Right sky boundary

    // =========================================================
    // FLOOR 1 — AUTUMN CANOPY (rows 17..33, ground row 32='T')
    // Jump-through autumn canopies (Gold / Crimson / Orange!)
    // =========================================================
    // Left Canopy (Pipe #1 <-> Floor 0 + Checkpoint #2 + Upper Canopy)
    fillRect(10, 32, 42, 32, 'T');
    addPipe(14, 30, 31);
    fillRect(24, 27, 46, 27, 'T'); // Upper canopy shelf
    setTile(33, 23, '?');
    setTile(34, 23, 'P');
    setTile(35, 23, '?');

    // Stairs Canopy
    fillRect(47, 32, 74, 32, 'T');
    addStairsUpRight(66, 31, 5);
    fillRect(71, 27, 73, 31, 'H');

    // Center Canopy + Mid & High floating shelves
    fillRect(79, 32, 110, 32, 'T');
    fillRect(84, 27, 100, 27, 'T');
    setTile(91, 23, '?');
    setTile(93, 23, '?');
    fillRect(102, 23, 116, 23, 'T');
    setTile(109, 19, 'P');

    // Right-Center Mob Pen Canopy (Stone Golem #2!)
    fillRect(120, 32, 154, 32, 'T');
    fillRect(124, 30, 124, 31, 'H'); // Pen left wall
    fillRect(150, 30, 150, 31, 'H'); // Pen right wall
    fillRect(119, 26, 129, 26, 'T'); // Above-left escape canopy

    // Pizza #1 / Gate Approach Platform (launches UP to RIGHT side of Floor 2!)
    fillRect(158, 28, 169, 28, 'T');

    // Locked PZ1 Gate Barrier (col 172: solid 'H' ceiling block + lock row 24 + 'K' gate rows 25..31)
    fillRect(172, 18, 172, 23, 'H');
    fillRect(172, 25, 172, 31, 'K');

    // Far-Right PZ0 Chamber (German "der / die / das" puzzle!)
    fillRect(171, 32, 203, 32, 'T');
    fillRect(204, 18, 205, 33, 'H'); // Right boundary wall

    // =========================================================
    // FLOOR 0 — AUTUMN FOREST (rows 34..50, ground row 49='G'/'D')
    // =========================================================
    // 1. Start Stretch (cols 0..27)
    fillRect(0, 49, 27, 49, 'G');
    fillRect(0, 50, 27, 50, 'D');
    fillRect(10, 45, 16, 45, '=');
    fillRect(20, 42, 26, 42, '=');
    setTile(12, 41, '?');
    setTile(13, 41, 'P');
    setTile(14, 41, '?');

    // 2. Water Pool #1 (cols 28..49) with 4 single-tile stone stepping posts
    fillRect(28, 49, 49, 49, 'W');
    fillRect(28, 50, 49, 50, 'w');
    fillRect(32, 48, 32, 50, 'H');
    fillRect(37, 48, 37, 50, 'H');
    fillRect(42, 48, 42, 50, 'H');
    fillRect(47, 48, 47, 50, 'H');

    // 3. Pipe + Stairs Island (cols 50..72)
    fillRect(50, 49, 72, 49, 'G');
    fillRect(50, 50, 72, 50, 'D');
    addPipe(56, 47, 48);
    addStairsUpRight(65, 48, 5);
    fillRect(70, 44, 72, 48, 'H');

    // 4. Water Pool #2 (cols 73..79)
    fillRect(73, 49, 79, 49, 'W');
    fillRect(73, 50, 79, 50, 'w');

    // 5. Center Multi-Tier Mob Arena (cols 80..118)
    fillRect(80, 49, 118, 49, 'G');
    fillRect(80, 50, 118, 50, 'D');
    fillRect(85, 47, 85, 48, 'H');   // Mob Pen left wall
    fillRect(113, 47, 113, 48, 'H'); // Mob Pen right wall
    // Mid tier: Spewing Mob (Orange Puff-Cheek Mushroom)
    fillRect(90, 43, 108, 43, '=');
    setTile(95, 39, '?');
    setTile(103, 39, '?');
    // Top tier: Spiky Mob (Purple Spiky Mushroom) + SUPER STAR BLOCK!
    fillRect(92, 39, 106, 39, '=');
    setTile(99, 36, 'S'); // Super Star!

    // 6. Water Pool #3 (cols 119..142) with 3 stone stepping posts + high bypass platforms
    fillRect(119, 49, 142, 49, 'W');
    fillRect(119, 50, 142, 50, 'w');
    fillRect(123, 48, 124, 50, 'H');
    fillRect(129, 48, 130, 50, 'H');
    fillRect(135, 48, 136, 50, 'H');
    fillRect(121, 41, 131, 41, '=');
    setTile(125, 37, '?');
    setTile(126, 37, 'P');
    setTile(127, 37, '?');
    fillRect(136, 44, 142, 44, '=');

    // 7. Pre-End Island (cols 143..167)
    fillRect(143, 49, 167, 49, 'G');
    fillRect(143, 50, 167, 50, 'D');
    fillRect(151, 44, 159, 44, '=');

    // 8. IMPOSSIBLE FINAL GAP (cols 168..183 — 16 tiles wide! Solved by PZ0!)
    fillRect(168, 49, 183, 49, 'W');
    fillRect(168, 50, 183, 50, 'w');

    // 9. END Island (cols 184..209) + Final Stairs + Flagpole + Autumn Castle #1
    fillRect(184, 49, 209, 49, 'G');
    fillRect(184, 50, 209, 50, 'D');
    addStairsUpRight(187, 48, 5);
    fillRect(192, 44, 193, 48, 'H');
    fillRect(208, 34, 209, 50, 'H'); // Far right edge wall

    // =========================================================
    // COINS (guiding arcs, bonuses & Moving Cloud express!)
    // =========================================================
    const coins = [
      // Floor 0 — Start & Water Pool #1
      [11, 43], [13, 43], [15, 43],
      [21, 40], [23, 40], [25, 40],
      [32, 45], [34, 44], [37, 44], [39, 44], [42, 45], [44, 44], [47, 44],
      // Floor 0 — Mob Arena & Water Pool #3 & Pre-End
      [92, 41], [94, 41], [96, 41], [98, 41],
      [94, 37], [96, 37], [102, 37], [104, 37],
      [123, 45], [129, 45], [135, 45],
      [153, 42], [155, 42], [157, 42],
      // Floor 1 — Canopy runs
      [26, 25], [28, 25], [30, 25], [38, 25],
      [86, 25], [88, 25], [96, 25], [98, 25],
      [104, 21], [106, 21], [112, 21], [114, 21],
      [121, 24], [123, 24], [125, 24],
      // Floor 2 — Cloud runs
      [50, 13], [52, 13], [60, 13], [62, 13],
      [110, 13], [112, 13], [114, 13],
      [140, 13], [142, 13], [144, 13],
      // Floor 2 — Top Moving Cloud 24-Coin Express!
      [26, 6], [31, 6], [36, 6], [41, 6], [46, 6], [51, 6],
      [56, 6], [61, 6], [66, 6], [71, 6], [76, 6], [81, 6],
      [86, 6], [91, 6], [96, 6], [101, 6], [106, 6], [111, 6],
      [116, 6], [121, 6], [126, 6], [131, 6], [136, 6], [141, 6]
    ];

    // =========================================================
    // WARP PIPES (Two-way Floor 0 <-> Floor 1)
    // =========================================================
    const warpPipes = [
      { srcCol: 56, srcTopRow: 47, dstCol: 14, dstTopRow: 30 },
      { srcCol: 14, srcTopRow: 30, dstCol: 56, dstTopRow: 47 }
    ];

    // =========================================================
    // PIZZA LAUNCHERS
    // 1) Floor 1 right (before PZ1 gate) -> rockets UP to RIGHT side of Floor 2!
    // 2) Floor 2 mid-right -> arc launch LEFT across the wide sky gap!
    // =========================================================
    const pizzaLaunchers = [
      { col: 162, row: 26, targetRow: 13, landCol: 156, mode: 'vertical' },
      { col: 105, row: 13, targetRow: 13, landCol: 66, mode: 'arc', arcHeight: 54, duration: 1.25 }
    ];

    // =========================================================
    // MOVING CLOUD PLATFORM (Floor 2 top coin express: Left <-> Right!)
    // =========================================================
    const movingPlatforms = [
      { col: 18, row: 8.5, widthTiles: 4, dxTiles: 126, dyTiles: 0, speed: 78, pauseSec: 0.9, phase: 0, style: 'cloud' }
    ];

    // =========================================================
    // ALL 5 AUTUMN MUSHROOM MOBS (placed per concept sketch + extras!)
    // =========================================================
    const autumnMobs = [
      // Floor 0 — Autumn Forest
      { kind: 'spring', col: 18,  row: 48, launchVy: -460 }, // helps jump onto upper platforms
      { kind: 'red',    col: 23,  row: 48 },
      { kind: 'red',    col: 62,  row: 48 },
      { kind: 'spring', col: 82,  row: 48, launchVy: -465 }, // left entry to mid tier
      { kind: 'stone',  col: 99,  row: 48, penLeftCol: 86, penRightCol: 112 }, // MOB PEN #1
      { kind: 'spring', col: 115, row: 48, launchVy: -465 }, // right entry to mid tier
      { kind: 'puff',   col: 104, row: 42, fireInterval: 1.8 }, // SPEWING MOB
      { kind: 'spiky',  col: 99,  row: 38 }, // SPIKY MOB (guards Super Star!)
      { kind: 'red',    col: 139, row: 43 },
      { kind: 'red',    col: 155, row: 48 },

      // Floor 1 — Autumn Canopy
      { kind: 'spring', col: 20,  row: 31, launchVy: -435 },
      { kind: 'red',    col: 38,  row: 26 },
      { kind: 'red',    col: 54,  row: 31 },
      { kind: 'spiky',  col: 61,  row: 31 },
      { kind: 'spring', col: 83,  row: 31, launchVy: -435 },
      { kind: 'puff',   col: 98,  row: 31, fireInterval: 2.0 },
      { kind: 'spring', col: 121, row: 31, launchVy: -435 },
      { kind: 'stone',  col: 137, row: 31, penLeftCol: 125, penRightCol: 149 }, // MOB PEN #2

      // Floor 2 — Above the Clouds (right -> left!)
      { kind: 'red',    col: 146, row: 14 },
      { kind: 'puff',   col: 118, row: 14, fireInterval: 2.0 },
      { kind: 'spiky',  col: 56,  row: 14 }
    ];

    // =========================================================
    // PIPE SIGNS
    // =========================================================
    const pipeSigns = [
      { col: 54,  row: 48, icon: 'twoWay' },
      { col: 12,  row: 31, icon: 'twoWay' },
      { col: 165, row: 48, text: 'PZ0' }
    ];

    // =========================================================
    // DECORATIVE AUTUMN TREES (Floor 0 behind ground) + GNARLED TRUNKS (Floor 1 clipped!)
    // =========================================================
    const decorProps = [
      // Floor 0 — 9 decorative autumn trees tucked cleanly behind ground row 49 (roots planted!)
      { kind: 'autumnTree1', x: 6 * 16,   y: 49 * 16 + 13, height: 142 },
      { kind: 'autumnTree5', x: 15 * 16,  y: 49 * 16 + 13, height: 128 },
      { kind: 'autumnTree3', x: 25 * 16,  y: 49 * 16 + 13, height: 122, flipX: true },
      { kind: 'autumnTree2', x: 52 * 16,  y: 49 * 16 + 13, height: 132 },
      { kind: 'autumnTree4', x: 61 * 16,  y: 49 * 16 + 13, height: 148 },
      { kind: 'autumnTree6', x: 82 * 16,  y: 49 * 16 + 13, height: 136 },
      { kind: 'autumnTree1', x: 116 * 16, y: 49 * 16 + 13, height: 126, flipX: true },
      { kind: 'autumnTree5', x: 147 * 16, y: 49 * 16 + 13, height: 134 },
      { kind: 'autumnTree3', x: 162 * 16, y: 49 * 16 + 13, height: 128 },

      // Floor 1 — gnarled canopy-holder trunks clipped strictly at Floor 1 bottom (row 34 = 544px)
      { kind: 'autumnTrunk1', x: 26 * 16,  y: 32 * 16 + 6, height: 86, anchorTop: true, clipMaxY: 34 * 16 },
      { kind: 'autumnTrunk2', x: 60 * 16,  y: 32 * 16 + 6, height: 92, anchorTop: true, clipMaxY: 34 * 16 },
      { kind: 'autumnTrunk3', x: 94 * 16,  y: 32 * 16 + 6, height: 76, anchorTop: true, clipMaxY: 34 * 16 },
      { kind: 'autumnTrunk1', x: 137 * 16, y: 32 * 16 + 6, height: 86, anchorTop: true, clipMaxY: 34 * 16, flipX: true },
      { kind: 'autumnTrunk2', x: 186 * 16, y: 32 * 16 + 6, height: 92, anchorTop: true, clipMaxY: 34 * 16 },

      // Floor 1 — canopyHolder3 branch supports under all higher canopy platforms
      { kind: 'canopyHolder3', x: 34.5 * 16,  y: 27 * 16 + 4, height: 106, anchorTop: true, clipMaxY: 32 * 16 + 10 },
      { kind: 'canopyHolder3', x: 92.0 * 16,  y: 27 * 16 + 4, height: 106, anchorTop: true, clipMaxY: 32 * 16 + 10 },
      { kind: 'canopyHolder3', x: 107.0 * 16, y: 23 * 16 + 4, height: 174, anchorTop: true, clipMaxY: 32 * 16 + 10 },
      { kind: 'canopyHolder3', x: 124.5 * 16, y: 26 * 16 + 4, height: 122, anchorTop: true, clipMaxY: 32 * 16 + 10, flipX: true },
      { kind: 'canopyHolder3', x: 163.5 * 16, y: 28 * 16 + 4, height: 112, anchorTop: true, clipMaxY: 34 * 16 }
    ];

    // =========================================================
    // LOCKED WOODEN GATE (Floor 1 col 172 — unlocked by Math PZ1 on Floor 2!)
    // =========================================================
    const woodenGates = [
      { id: 'PZ1', label: 'PZ1', col: 172, lockRow: 24, topRow: 25, bottomRow: 31 }
    ];

    // =========================================================
    // PUZZLES:
    // - PZ1 (Math) on Floor 2 left -> unlocks Floor 1 gate (col 172, rows 25..31)
    // - PZ0 (German der/die/das) on Floor 1 far right -> reveals Floor 0's final gap bridge!
    // =========================================================
    const pz1Reveal = [];
    for (let r = 25; r <= 31; r++) {
      pz1Reveal.push({ col: 172, row: r, tile: '.' });
    }

    const pz0Reveal = [
      { col: 171, row: 48, tile: '=' },
      { col: 172, row: 48, tile: '=' },
      { col: 173, row: 48, tile: '=' },
      { col: 174, row: 48, tile: '=' },
      { col: 177, row: 48, tile: '=' },
      { col: 178, row: 48, tile: '=' },
      { col: 179, row: 48, tile: '=' },
      { col: 180, row: 48, tile: '=' }
    ];

    const mathPuzzles = [
      {
        id: 'PZ1',
        label: 'PZ1',
        signCol: 21,
        signRow: 14,
        blockCols: [25, 27, 29, 31],
        resetCol: 33,
        blockRow: 11,
        revealTiles: pz1Reveal,
        rewardExtraLife: false
      },
      {
        id: 'PZ0',
        type: 'german',
        label: 'PZ0',
        signCol: 185,
        signRow: 22,
        hdSignCol: 195,
        hdGroundRow: 32,
        hdTuckY: 5,
        hdSignHeight: 108,
        blockCols: [182, 185, 188],
        blockRow: 28,
        targetCount: 3,
        revealTiles: pz0Reveal,
        rewardExtraLife: false
      }
    ];

    // =========================================================
    // BONUS +1 EXTRA LIFE (Floor 2 Far-Right Cloud above moving cloud!)
    // =========================================================
    const extraLives = [
      { id: 'W2L1_1UP', col: 155, row: 7 }
    ];

    return {
      name: 'WORLD 2-1',
      subtitle: 'WORLD 2-1 — AUTUMN FOREST',
      floorLabels: ['FLOOR 2 — CLOUDS', 'FLOOR 1 — CANOPY', 'FLOOR 0 — FOREST'],
      floorThemes: ['autumn_cloud', 'autumn_canopy', 'autumn_forest'],
      themePalette: 'autumn',
      waterStyle: 'lake',
      tileSize: 16,
      rows: ROWS,
      cols: COLS,
      floors: 3,
      floorHeightTiles: FLOOR_H,
      grid,
      coins,
      enemies: [],
      autumnMobs,
      roadworksSigns: [],
      pipeSigns,
      decorProps,
      krakens: [],
      warpPipes,
      pizzaLaunchers,
      movingPlatforms,
      rotatingHazards: [],
      lavaBubbles: [],
      woodenGates,
      mathPuzzles,
      extraLives,
      spawn: { col: 3, row: 47 },
      checkpoints: [
        { col: 53,  row: 48 },
        { col: 22,  row: 31 },
        { col: 158, row: 14 }
      ],
      flagpoleCol: 197,
      groundRow: 49,
      castleStyle: 'autumn1'
    };
  }

  const root = typeof window !== 'undefined' ? window : globalThis;
  root.LEVEL_AUTUMN_1 = { build };
})();
