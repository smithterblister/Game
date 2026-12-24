/**
 * Autumn World — Quick 3-Floor Test Level (WORLD 2-TEST)
 * Lets you run freely across all 3 new HD parallax backgrounds and test all 5 Autumn Mobs:
 * - Floor 2 (rows  0..16, ground row 15 'O'): Above the Clouds (airplane-window cloud floor!)
 * - Floor 1 (rows 17..33, ground row 32 'T'): Autumn Canopy (sea of treetops + half-up golden sun!)
 * - Floor 0 (rows 34..50, ground row 49 'G'): Autumn Forest (trunks run off top edge + all 5 mobs!)
 */
(function () {
  'use strict';

  const ROWS = 51;
  const COLS = 140;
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
      // Extend pipe body down through solid ground tiles (skip 'O' clouds so clouds stay fluffy!)
      const floorEnd = Math.min(ROWS - 1, Math.floor(baseBottomRow / FLOOR_H) * FLOOR_H + FLOOR_H - 1);
      const groundChars = 'GDTtAaHNnX';
      for (let r = baseBottomRow + 1; r <= floorEnd; r++) {
        if (groundChars.includes(grid[r][c]) && groundChars.includes(grid[r][c + 1])) {
          setTile(c, r, 'L');
          setTile(c + 1, r, 'R');
        } else {
          break;
        }
      }
    }

    // =========================================================
    // FLOOR 2 — ABOVE THE CLOUDS (rows 0..16, ground row 15='O')
    // =========================================================
    fillRect(8,   15, 60,  15, 'O');
    fillRect(64,  15, 102, 15, 'O');
    fillRect(106, 15, 132, 15, 'O');

    // Stepped cloud tiers for jumping high above the cloud sea
    fillRect(22, 12, 32, 12, 'O');
    fillRect(48, 11, 58, 11, 'O');
    fillRect(74, 11, 88, 11, 'O');

    // Power-up blocks on Floor 2
    setTile(42, 11, '?');
    setTile(43, 11, 'P');
    setTile(44, 11, '?');

    // Two-way Warp Pipe #2 (Floor 2 Clouds <-> Floor 1 Canopy)
    addPipe(110, 13, 14);
    fillRect(138, 2, 139, 16, 'H'); // Right boundary wall

    // =========================================================
    // FLOOR 1 — AUTUMN CANOPY (rows 17..33, ground row 32='T')
    // =========================================================
    fillRect(4,   32, 58,  32, 'T');
    fillRect(62,  32, 100, 32, 'T');
    fillRect(104, 32, 132, 32, 'T');

    // Upper canopy shelves so you can admire the half-up golden sun from higher up
    fillRect(42, 28, 52, 28, 'T');
    fillRect(72, 28, 84, 28, 'T');
    fillRect(88, 25, 96, 25, 'T');

    // Two-way Warp Pipe #1 (Floor 1 Canopy <-> Floor 0 Forest)
    addPipe(18, 30, 31);
    // Two-way Warp Pipe #2 (Floor 1 Canopy <-> Floor 2 Clouds)
    addPipe(110, 30, 31);
    fillRect(138, 18, 139, 33, 'H'); // Right boundary wall

    // =========================================================
    // FLOOR 0 — AUTUMN FOREST (rows 34..50, ground row 49='G')
    // =========================================================
    fillRect(0, 49, 138, 49, 'G');
    fillRect(0, 50, 138, 50, 'D');
    fillRect(139, 34, 139, 50, 'H'); // Right boundary wall

    // Early power-up blocks so you can test Miksa's Ball / Marci's Ant right away
    setTile(9,  45, '?');
    setTile(10, 45, 'P');
    setTile(11, 45, '?');

    // Two-way Warp Pipe #1 (Floor 0 Forest <-> Floor 1 Canopy)
    addPipe(18, 47, 48);

    // Elevated stepping platforms on Floor 0
    fillRect(32, 45, 37, 45, '=');
    fillRect(64, 43, 72, 43, '='); // High platform directly above Yellow Spring Mushroom!

    // Walled stone pen for Gray Stone Mushroom Golem (cols 78 & 94 are 2-tile-tall walls)
    fillRect(78, 47, 78, 48, 'H');
    fillRect(94, 47, 94, 48, 'H');

    // =========================================================
    // COINS (guiding jumps & highlighting parallax speed)
    // =========================================================
    const coins = [
      // Floor 0 — Forest
      [33, 43], [34, 43], [35, 43], [36, 43],
      [68, 45], [68, 44], [66, 41], [68, 41], [70, 41],
      [115, 47], [117, 47], [119, 47], [121, 47],
      // Floor 1 — Canopy
      [44, 26], [46, 26], [48, 26], [50, 26],
      [74, 26], [76, 26], [78, 26], [80, 26], [82, 26],
      [90, 23], [92, 23], [94, 23],
      // Floor 2 — Above the Clouds
      [24, 10], [26, 10], [28, 10], [30, 10],
      [50, 9],  [52, 9],  [54, 9],  [56, 9],
      [76, 9],  [78, 9],  [80, 9],  [82, 9], [84, 9], [86, 9]
    ];

    // =========================================================
    // WARP PIPES (2 two-way pairs connecting all 3 floors!)
    // =========================================================
    const warpPipes = [
      // Floor 0 Forest <-> Floor 1 Canopy
      { srcCol: 18,  srcTopRow: 47, dstCol: 18,  dstTopRow: 30 },
      { srcCol: 18,  srcTopRow: 30, dstCol: 18,  dstTopRow: 47 },
      // Floor 1 Canopy <-> Floor 2 Clouds
      { srcCol: 110, srcTopRow: 30, dstCol: 110, dstTopRow: 13 },
      { srcCol: 110, srcTopRow: 13, dstCol: 110, dstTopRow: 30 }
    ];

    // =========================================================
    // PIZZA LAUNCHERS (vertical rockets between floors!)
    // =========================================================
    const pizzaLaunchers = [
      // Floor 0 Forest -> rockets straight up to Floor 1 Canopy
      { col: 26, row: 47, targetRow: 30, landCol: 26, mode: 'vertical' },
      // Floor 1 Canopy -> rockets straight up to Floor 2 Above the Clouds
      { col: 36, row: 30, targetRow: 13, landCol: 36, mode: 'vertical' }
    ];

    // =========================================================
    // PIPE SIGNS (clear two-way indicators)
    // =========================================================
    const pipeSigns = [
      { col: 16,  row: 48, icon: 'twoWay' },
      { col: 16,  row: 31, icon: 'twoWay' },
      { col: 108, row: 31, icon: 'twoWay' },
      { col: 108, row: 14, icon: 'twoWay' }
    ];

    // =========================================================
    // ALL 5 NEW AUTUMN MUSHROOM MOBS (ready to test!)
    // =========================================================
    const autumnMobs = [
      // Floor 0 — showcase all 5 mobs in order!
      { kind: 'red',    col: 44,  row: 48 },
      { kind: 'spiky',  col: 56,  row: 48 },
      { kind: 'spring', col: 68,  row: 48, launchVy: -375 },
      { kind: 'stone',  col: 86,  row: 48, penLeftCol: 79, penRightCol: 93 },
      { kind: 'puff',   col: 108, row: 48, fireInterval: 1.8 },
      // Floor 1 — couple extra canopy mobs
      { kind: 'red',    col: 66,  row: 31 },
      { kind: 'puff',   col: 96,  row: 31 }
    ];

    return {
      name: 'WORLD 2-TEST',
      subtitle: 'AUTUMN TEST — 3 FLOORS',
      floorLabels: ['FLOOR 2 — CLOUDS', 'FLOOR 1 — CANOPY', 'FLOOR 0 — FOREST'],
      floorThemes: ['autumn_cloud', 'autumn_canopy', 'autumn_forest'],
      themePalette: 'autumn',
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
      decorProps: [],
      krakens: [],
      warpPipes,
      pizzaLaunchers,
      movingPlatforms: [],
      rotatingHazards: [],
      lavaBubbles: [],
      woodenGates: [],
      mathPuzzles: [],
      extraLives: [],
      spawn: { col: 4, row: 47 },
      checkpoint: { col: 14, row: 31 },
      flagpoleCol: 128,
      groundRow: 49,
      castleStyle: 'normal'
    };
  }

  const root = typeof window !== 'undefined' ? window : globalThis;
  root.LEVEL_AUTUMN_TEST = { build };
})();
