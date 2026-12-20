/**
 * Level 3 (WORLD 1-3 — Pirate Sea, Cloud Skyway & Deep Cavern)
 * Stacked 3-floor grid: 51 rows (3 x 17 tiles), 210 cols wide.
 * - Floor 2 (rows  0..16, ground row 15): Cloud Skyway ('O'/'o') + Moving Cloud + PZ2 + Bonus 1-UP Cloud
 * - Floor 1 (rows 17..33, ground row 32): Pirate Sea ('W'/'w') + Sand Island ('N'/'n') + Pirate Ship ('X') + Krakens + PZX Arc Pizza + END
 * - Floor 0 (rows 34..50, ground row 49): Deep Cavern ('A'/'a') + 360° Firebars + Bouncing Lava Fireballs + Secret Pipe + PZ0 + 3 Gates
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
      // Extend pipe body down through contiguous ground tiles on the same floor
      const floorEnd = Math.min(ROWS - 1, Math.floor(baseBottomRow / FLOOR_H) * FLOOR_H + FLOOR_H - 1);
      const groundChars = 'GDTtAaHNnOoX';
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
    // FLOOR 2 — CLOUD SKYWAY (rows 0..16, ground row 15='O')
    // =========================================================
    // 1. Left landing cloud (arrives from Start Shore Pizza #1) + stepped climb to PZ2
    fillRect(18, 15, 36, 15, 'O');
    fillRect(20, 13, 21, 13, 'O'); // Step 1 up
    fillRect(23, 11, 35, 11, 'O'); // Mid tier
    fillRect(36, 9,  37, 9,  'O'); // Step 2 up
    fillRect(21, 7,  41, 7,  'O'); // High PZ2 cloud platform

    // 2. Mid-left stepping cloud with supplies
    fillRect(41, 15, 49, 15, 'O');
    setTile(44, 11, '?');
    setTile(45, 11, 'P');
    setTile(46, 11, '?');

    // 3. Island-Pipe cloud (Checkpoint + Two-Way Pipe <-> Sand Island PZ1)
    fillRect(54, 15, 68, 15, 'O');
    addPipe(63, 13, 14);

    // 4. Cols 69..109: Wide sky gap bridged by a Moving Cloud Platform!

    // 5. Small Warning-Sign cloud (optional drop-down onto Pirate Ship below)
    fillRect(110, 15, 118, 15, 'O');

    // 6. Second-to-last cloud runway (optional high road drops onto End Shore)
    fillRect(123, 15, 154, 15, 'O');
    setTile(132, 11, '?');
    setTile(133, 11, 'P');
    setTile(134, 11, '?');

    // 7. Cols 155..171: Impassable 17-tile sky gap protecting Bonus Treasure Cloud

    // 8. Far-right Bonus Treasure Cloud (reachable via Floor 0 pipe behind 3 gates!)
    fillRect(172, 15, 204, 15, 'O');
    fillRect(172, 16, 204, 16, 'o');
    addPipe(176, 13, 14);
    fillRect(205, 2, 207, 16, 'H'); // Right-edge boundary wall

    // =========================================================
    // FLOOR 1 — PIRATE SEA (rows 17..33, ground row 32)
    // =========================================================
    // 1. Start Shore (sand) + plank dock stairs + Pizza #1 + Two-Way Pipe <-> Floor 0
    fillRect(0, 32, 17, 32, 'N');
    fillRect(0, 33, 17, 33, 'n');
    for (let step = 0; step < 3; step++) {
      fillRect(7 + step, 31 - step, 7 + step, 31, 'X');
    }
    addPipe(13, 30, 31);

    // 2. Impossible Sea Gap #1 (cols 18..41)
    fillRect(18, 32, 41, 32, 'W');
    fillRect(18, 33, 41, 33, 'w');

    // 3. Sand Island (Hidden small pipe <-> Floor 0 + PZ1 + Two-Way Pipe <-> Floor 2)
    fillRect(42, 32, 68, 32, 'N');
    fillRect(42, 33, 68, 33, 'n');
    addPipe(43, 31, 31); // Smaller secret exit pipe from Floor 0 breakable wall!
    addPipe(63, 30, 31); // Two-way pipe <-> Floor 2 Island-Pipe cloud

    // 4. Impossible Sea Gap #2 (cols 69..86)
    fillRect(69, 32, 86, 32, 'W');
    fillRect(69, 33, 86, 33, 'w');

    // 5. Pirate Ship (cols 87..131, solid wooden plank hull 'X' floating on sea!)
    fillRect(87, 32, 131, 32, 'W');
    fillRect(87, 33, 131, 33, 'w');
    // Stepped bowsprit & prow (cols 87..91)
    setTile(87, 30, 'X');
    fillRect(88, 30, 89, 31, 'X');
    fillRect(90, 29, 91, 32, 'X');
    // Wide flat main deck (cols 92..118)
    fillRect(92, 30, 118, 32, 'X');
    // Stepped stern rising to poop deck (cols 119..131)
    fillRect(119, 29, 119, 32, 'X');
    fillRect(120, 28, 120, 32, 'X');
    fillRect(121, 27, 121, 32, 'X');
    fillRect(122, 26, 122, 32, 'X');
    fillRect(123, 25, 130, 32, 'X');
    fillRect(131, 25, 131, 27, 'X'); // Stern overhang railing

    // 6. Impossible Sea Gap #3 (cols 132..155)
    fillRect(132, 32, 155, 32, 'W');
    fillRect(132, 33, 155, 33, 'w');

    // 7. End Shore (sand) + Two-Way Pipe <-> Floor 0 Upper Ledge + Final Stairs + Flagpole
    fillRect(156, 32, 209, 32, 'N');
    fillRect(156, 33, 209, 33, 'n');
    addPipe(167, 30, 31);
    for (let step = 0; step < 7; step++) {
      fillRect(177 + step, 31 - step, 177 + step, 31, 'H');
    }
    fillRect(206, 18, 209, 31, 'H'); // Right-edge boundary wall

    // =========================================================
    // FLOOR 0 — DEEP CAVERN (rows 34..50, ground row 49='A')
    // =========================================================
    // Solid earthen ceiling seal so Floor 1 sea water never leaks down!
    fillRect(0, 34, COLS - 1, 34, 'a');
    fillRect(0, 34, 1, 50, 'a');     // Left cave wall
    fillRect(204, 34, 209, 50, 'a'); // Right cave wall

    // 1. Start + Two-Way Pipe + Spring + Overhead Ledge + 3 Rotating 360° Firebars (cols 2..61)
    fillRect(2, 49, 61, 49, 'A');
    fillRect(2, 50, 61, 50, 'a');
    addPipe(6, 47, 48);
    setTile(15, 48, '^'); // Spring to hop onto overhead ledge / PZ0 pocket
    fillRect(20, 42, 44, 42, 'H'); // Overhead ledge (center Firebar hub hangs at col 32, row 42)

    // 2. L-Shaped PZ0 Pocket (cols 46..64)
    fillRect(46, 42, 64, 42, 'H');
    fillRect(64, 36, 64, 42, 'H');

    // 3. Four Lava Pools + Islands + Bouncing Lava Fireballs (cols 62..126)
    fillRect(62, 49, 75, 49, 'V');
    fillRect(62, 50, 75, 50, 'v');
    fillRect(67, 46, 69, 46, '='); // Stepping platform across Pool #1

    fillRect(76, 49, 84, 49, 'A');
    fillRect(76, 50, 84, 50, 'a');
    setTile(80, 45, 'P');

    fillRect(85, 49, 92, 49, 'V');
    fillRect(85, 50, 92, 50, 'v');

    fillRect(93, 49, 102, 49, 'A');
    fillRect(93, 50, 102, 50, 'a'); // 4th 360° Firebar hub sits at (97, 48)

    fillRect(103, 49, 109, 49, 'V');
    fillRect(103, 50, 109, 50, 'v');

    fillRect(110, 49, 115, 49, 'A');
    fillRect(110, 50, 115, 50, 'a');

    fillRect(116, 49, 126, 49, 'V');
    fillRect(116, 50, 126, 50, 'v');
    fillRect(120, 47, 121, 47, '='); // Stepping platform across Pool #4

    // 4. Right Cavern Floor + Hollow Staircase Secret Pipe (cols 127..203)
    fillRect(127, 49, 203, 49, 'A');
    fillRect(127, 50, 203, 50, 'a');
    // Staircase climbing cols 132..141 up to row 42
    for (let step = 0; step < 6; step++) {
      fillRect(132 + step, 48 - step, 132 + step, 48, 'H');
    }
    fillRect(137, 42, 142, 42, 'H'); // Flat stair top / secret room ceiling
    fillRect(136, 43, 141, 43, 'H'); // Solid inner roof seal above secret chamber
    fillRect(136, 44, 141, 48, '.'); // Carve hollow secret pipe room underneath!
    addPipe(138, 47, 48);            // Hidden Two-Way Pipe <-> Sand Island small pipe
    fillRect(142, 44, 142, 48, 'C'); // Breakable cracked wall sealing secret room

    // Return stepping platform so players can jump from floor up to Right Upper Ledge
    fillRect(147, 45, 150, 45, '=');

    // 5. Right Upper Ledge + 3 Wooden Gates (PZ0, PZ1, PZ2) + Bonus Cloud Pipe
    fillRect(156, 41, 203, 41, 'H');
    addPipe(187, 39, 40); // Two-way pipe <-> Floor 1 End Shore

    fillRect(166, 42, 166, 48, 'K'); // Gate PZ0
    fillRect(174, 42, 174, 48, 'K'); // Gate PZ1
    fillRect(182, 42, 182, 48, 'K'); // Gate PZ2

    addPipe(194, 47, 48); // Reward pipe UP to Floor 2 Bonus Treasure Cloud (1-UP + coins!)

    // =========================================================
    // COLLECTIBLE COINS ACROSS ALL 3 FLOORS
    // =========================================================
    const coins = [
      // Floor 2 — Cloud Skyway
      [25, 13], [27, 13], [29, 13],
      [44, 13], [46, 13],
      [59, 13], [60, 13],
      // Arc above Moving Cloud path
      [76, 11], [81, 10], [86, 10], [91, 10], [96, 10], [101, 11],
      // Second-to-last cloud
      [129, 13], [131, 13], [135, 13], [139, 13], [142, 13], [145, 13],
      // Bonus Treasure Cloud hoard! (28 coins)
      [180, 13], [181, 13], [182, 13], [183, 13], [184, 13], [185, 13], [186, 13],
      [180, 11], [181, 11], [182, 11], [183, 11], [184, 11], [185, 11], [186, 11],
      [189, 13], [190, 13], [191, 13], [195, 13], [196, 13], [197, 13],
      [189, 11], [190, 11], [191, 11], [195, 11], [196, 11], [197, 11],
      [192, 10], [194, 10],

      // Floor 1 — Pirate Sea
      [7, 29], [8, 28], [9, 27],
      [50, 29], [51, 29],
      [96, 28], [97, 28],
      [125, 23], [126, 23],
      [178, 29], [180, 27], [182, 25],

      // Floor 0 — Deep Cavern
      [18, 44], [19, 43],
      [27, 40], [32, 39], [37, 40],
      [68, 44], [79, 47], [81, 47],
      [88, 45], [106, 45],
      [120, 45], [121, 45],
      [152, 43], [154, 42],
      [162, 47], [170, 47], [178, 47]
    ];

    // =========================================================
    // ENEMIES (kept safely away from puzzles & pipe exits)
    // =========================================================
    const enemies = [
      // Floor 2 — Cloud Skyway
      { kind: 'stomper', col: 136, row: 14 },
      { kind: 'hopper',  col: 146, row: 14 },
      { kind: 'stomper', col: 32,  row: 10 },

      // Floor 1 — Pirate Ship
      { kind: 'shell',   col: 94,  row: 29 },
      { kind: 'stomper', col: 116, row: 29 },

      // Floor 0 — Deep Cavern
      { kind: 'stomper', col: 78,  row: 48 },
      { kind: 'hopper',  col: 112, row: 48 },
      { kind: 'shell',   col: 129, row: 48 }
    ];

    // =========================================================
    // WARP PIPES (5 two-way / reward pairs)
    // =========================================================
    const warpPipes = [
      // Floor 1 Start Shore <-> Floor 0 Start
      { srcCol: 13,  srcTopRow: 30, dstCol: 6,   dstTopRow: 47 },
      { srcCol: 6,   srcTopRow: 47, dstCol: 13,  dstTopRow: 30 },
      // Floor 2 Island-Pipe cloud <-> Floor 1 Sand Island (PZ1)
      { srcCol: 63,  srcTopRow: 13, dstCol: 63,  dstTopRow: 30 },
      { srcCol: 63,  srcTopRow: 30, dstCol: 63,  dstTopRow: 13 },
      // Floor 0 Hidden Under-Stair pipe <-> Floor 1 Sand Island small pipe
      { srcCol: 138, srcTopRow: 47, dstCol: 43,  dstTopRow: 31 },
      { srcCol: 43,  srcTopRow: 31, dstCol: 138, dstTopRow: 47 },
      // Floor 1 End Shore <-> Floor 0 Right Upper Ledge
      { srcCol: 167, srcTopRow: 30, dstCol: 187, dstTopRow: 39 },
      { srcCol: 187, srcTopRow: 39, dstCol: 167, dstTopRow: 30 },
      // Floor 0 Behind 3 Gates <-> Floor 2 Bonus Treasure Cloud (two-way!)
      { srcCol: 194, srcTopRow: 47, dstCol: 176, dstTopRow: 13 },
      { srcCol: 176, srcTopRow: 13, dstCol: 194, dstTopRow: 47 }
    ];

    // =========================================================
    // PIZZA LAUNCHERS (Vertical start + PZX-unlocked Ship Arc!)
    // =========================================================
    const pizzaLaunchers = [
      // Start Shore -> rockets straight up to Floor 2 Cloud Skyway
      { col: 10, row: 27, targetRow: 13, landCol: 22, mode: 'vertical' },
      // Pirate Ship stern -> unlocked by PZX -> rainbow arc to End Shore!
      {
        col: 127,
        row: 23,
        targetRow: 29,
        landCol: 162,
        mode: 'arc',
        arcHeight: 68,
        duration: 1.25,
        unlockByPuzzle: 'PZX',
        showLockedHint: true
      }
    ];

    // =========================================================
    // MOVING CLOUD PLATFORM (Floor 2 Sky Gap)
    // =========================================================
    const movingPlatforms = [
      { col: 70, row: 13, widthTiles: 4, dxTiles: 34, dyTiles: 0, speed: 46, pauseSec: 0.65, phase: 0, style: 'cloud' }
    ];

    // =========================================================
    // 360-DEG ROTATING FIREBARS (Floor 0 Deep Cavern)
    // =========================================================
    const rotatingHazards = [
      { col: 23, row: 48, kind: 'firebar', segments: 4, spacing: 8, speed:  1.95, startAngle: 0 },
      { col: 32, row: 42, kind: 'firebar', segments: 5, spacing: 8, speed: -2.05, startAngle: Math.PI / 2 },
      { col: 41, row: 48, kind: 'firebar', segments: 4, spacing: 8, speed:  2.10, startAngle: Math.PI },
      { col: 97, row: 48, kind: 'firebar', segments: 4, spacing: 8, speed: -2.00, startAngle: 0 }
    ];

    // =========================================================
    // BOUNCING LAVA FIREBALLS (Floor 0 Lava Pools)
    // =========================================================
    const lavaBubbles = [
      { col: 65,  baseRow: 49, jumpHeight: 68, waitSec: 1.15, phase: 0.0 },
      { col: 72,  baseRow: 49, jumpHeight: 74, waitSec: 1.25, phase: 1.1 },
      { col: 88,  baseRow: 49, jumpHeight: 66, waitSec: 1.10, phase: 0.5 },
      { col: 106, baseRow: 49, jumpHeight: 70, waitSec: 1.20, phase: 1.4 },
      { col: 118, baseRow: 49, jumpHeight: 64, waitSec: 1.15, phase: 0.3 },
      { col: 124, baseRow: 49, jumpHeight: 72, waitSec: 1.20, phase: 1.35 }
    ];

    // =========================================================
    // PIPE SIGNS & PLACEHOLDER WARNING SIGN
    // =========================================================
    const pipeSigns = [
      // Floor 2
      { col: 61,  row: 14, text: 'PZ1' },
      { col: 114, row: 14, text: '' }, // Blank placeholder for future skull warning sign!
      // Floor 1
      { col: 16,  row: 31, icon: 'twoWay' },
      { col: 66,  row: 31, icon: 'twoWay' },
      { col: 165, row: 31, icon: 'twoWay' },
      // Floor 0
      { col: 4,   row: 48, icon: 'twoWay' },
      { col: 184, row: 40, icon: 'twoWay' },
      { col: 191, row: 48, text: '1-UP' }
    ];

    // =========================================================
    // DECORATIVE PROPS (Palms, Pirate Ship Masts, Wispy Clouds)
    // =========================================================
    const decorProps = [
      // Start Shore palm
      { kind: 'palm1', x: 2.5 * 16,   y: 32 * 16 + 2, height: 62 },
      // Sand Island palms
      { kind: 'palm2', x: 45.5 * 16,  y: 32 * 16 + 2, height: 76 },
      { kind: 'palm3', x: 47.5 * 16,  y: 32 * 16 + 2, height: 48 },
      { kind: 'palm4', x: 67 * 16,    y: 32 * 16 + 2, height: 68 },
      // Pirate Ship masts
      { kind: 'mastSail',   x: 96.5 * 16,  y: 30 * 16 + 2, height: 118 },
      { kind: 'mastPirate', x: 114.5 * 16, y: 30 * 16 + 2, height: 128 },
      // End Shore palms
      { kind: 'palm5', x: 158 * 16,   y: 32 * 16 + 2, height: 64 },
      { kind: 'palm1', x: 173 * 16,   y: 32 * 16 + 2, height: 58, flipX: true },
      // Subtle wispy clouds on Floor 2
      { kind: 'wispyCloud', x: 50 * 16,  y: 6 * 16, height: 28 },
      { kind: 'wispyCloud', x: 96 * 16,  y: 5 * 16, height: 32, flipX: true },
      { kind: 'wispyCloud', x: 144 * 16, y: 6 * 16, height: 28 }
    ];

    // =========================================================
    // NON-INTERACTIVE ANIMATED KRAKEN TENTACLES IN SEA
    // =========================================================
    const krakens = [
      // Gap #1
      { x: 28.5 * 16,  y: 32 * 16 + 14, scale: 1.05, phase: 0.0 },
      { x: 34.5 * 16,  y: 32 * 16 + 15, scale: 0.78, flipX: true, phase: 2.4 },
      // Gap #2
      { x: 77.5 * 16,  y: 32 * 16 + 14, scale: 1.10, phase: 1.3 },
      // Gap #3
      { x: 141.0 * 16, y: 32 * 16 + 14, scale: 1.15, phase: 4.1 },
      { x: 147.5 * 16, y: 32 * 16 + 15, scale: 0.85, flipX: true, phase: 0.7 }
    ];

    // =========================================================
    // 3 WOODEN GATES (PZ0, PZ1, PZ2) GUARDING THE BONUS 1-UP PIPE
    // =========================================================
    const woodenGates = [
      { id: 'PZ0', label: 'PZ0', col: 166, lockRow: 41, topRow: 42, bottomRow: 48 },
      { id: 'PZ1', label: 'PZ1', col: 174, lockRow: 41, topRow: 42, bottomRow: 48 },
      { id: 'PZ2', label: 'PZ2', col: 182, lockRow: 41, topRow: 42, bottomRow: 48 }
    ];

    function gateRevealTiles(gateCol) {
      const list = [];
      for (let r = 42; r <= 48; r++) {
        list.push({ col: gateCol, row: r, tile: '.' });
      }
      return list;
    }

    // =========================================================
    // 4 MATH PUZZLES (PZ0, PZ1, PZ2 -> Bonus Gates; PZX -> Ship Pizza!)
    // =========================================================
    const mathPuzzles = [
      {
        id: 'PZ0',
        label: 'PZ0',
        signCol: 48,
        signRow: 41,
        blockCols: [52, 54, 56, 58],
        resetCol: 60,
        blockRow: 38,
        revealTiles: gateRevealTiles(166),
        rewardExtraLife: false
      },
      {
        id: 'PZ1',
        label: 'PZ1',
        signCol: 49,
        signRow: 31,
        blockCols: [53, 55, 57, 59],
        resetCol: 61,
        blockRow: 28,
        revealTiles: gateRevealTiles(174),
        rewardExtraLife: false
      },
      {
        id: 'PZ2',
        label: 'PZ2',
        signCol: 23,
        signRow: 6,
        blockCols: [28, 30, 32, 34],
        resetCol: 36,
        blockRow: 3,
        revealTiles: gateRevealTiles(182),
        rewardExtraLife: false
      },
      {
        id: 'PZX',
        label: 'PZX',
        signCol: 99,
        signRow: 29,
        blockCols: [104, 106, 108, 110],
        resetCol: 112,
        blockRow: 26,
        revealTiles: [],
        rewardExtraLife: false
      }
    ];

    // =========================================================
    // BONUS +1 EXTRA LIFE PICKUP (Floor 2 Bonus Treasure Cloud)
    // =========================================================
    const extraLives = [
      { id: 'L3_1UP', col: 193, row: 12 }
    ];

    return {
      name: 'WORLD 1-3',
      subtitle: 'WORLD 1-3 — PIRATE SEA',
      floorLabels: ['FLOOR 2 — CLOUDS', 'FLOOR 1 — PIRATE SEA', 'FLOOR 0 — DEEP'],
      floorThemes: ['cloud', 'sea', 'burrow'],
      tileSize: 16,
      rows: ROWS,
      cols: COLS,
      floors: 3,
      floorHeightTiles: FLOOR_H,
      grid,
      coins,
      enemies,
      roadworksSigns: [],
      pipeSigns,
      decorProps,
      krakens,
      warpPipes,
      pizzaLaunchers,
      movingPlatforms,
      rotatingHazards,
      lavaBubbles,
      woodenGates,
      mathPuzzles,
      extraLives,
      spawn: { col: 3, row: 30 },
      checkpoint: { col: 57, row: 14 },
      flagpoleCol: 191,
      groundRow: 32
    };
  }

  const root = typeof window !== 'undefined' ? window : globalThis;
  root.LEVEL_3 = { build };
})();
