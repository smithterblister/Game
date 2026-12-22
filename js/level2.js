/**
 * Level 2 (3 Floors) — Full Sketch Layout + Rotating Cutters, Firebars & 3 Wooden Gates
 * Stacked 3-floor grid: 51 rows (3 x 17 tiles), 200 cols wide.
 * - Floor 2 (rows  0..16, ground row 15): Sky & Tree Canopy ('T'/'t') + Cutters + PZ2
 * - Floor 1 (rows 17..33, ground row 32): Sunny Meadow ('G'/'D') START -> 3 Gates -> END
 * - Floor 0 (rows 34..50, ground row 49): Deep Ant Burrow ('A'/'a') + Lava + Firebars + PZ1 + PZ0
 */
(function () {
  'use strict';

  const ROWS = 51;
  const COLS = 200;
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
      const floorEnd = Math.min(ROWS - 1, Math.floor(baseBottomRow / 17) * 17 + 16);
      const groundChars = 'GDAaH';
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
    // FLOOR 2 (rows 0..16, ground row 15='T', row 16='t')
    // =========================================================
    // Far-left PZ2 dead-end chamber (warp in from far-right pipe -> solve PZ2 -> jump down)
    fillRect(2, 15, 24, 15, 'T');
    addPipe(21, 13, 14);

    // Cols 25..38: Red "!" impossible jump gap (drops safely onto Floor 1 meadow)

    // Arrival platform from Floor 1's early upward pipe
    fillRect(39, 15, 51, 15, 'T');
    addPipe(42, 13, 14);
    setTile(47, 11, '?');
    setTile(48, 11, 'P');

    // Aerial canopy platforms + Cutter #1
    fillRect(54, 12, 62, 12, 'T');
    fillRect(66, 9, 75, 9, 'T'); // Cutter #1 pivot hub sits at (70, 9)
    fillRect(78, 12, 87, 12, 'T');
    setTile(84, 7, '?');
    setTile(85, 7, 'P');
    setTile(86, 7, '?');
    fillRect(92, 11, 101, 11, 'T');
    setTile(96, 7, '?');
    fillRect(106, 14, 119, 14, 'T');

    // Right canopy runway + Cutters #2 & #3 + Warp Pipe back to PZ2
    fillRect(124, 15, 184, 15, 'T');
    setTile(131, 11, '?');
    setTile(132, 11, 'B');
    setTile(133, 11, 'P');
    setTile(134, 11, 'B');
    setTile(135, 11, '?');
    fillRect(136, 9, 141, 9, '=');
    // Cutters #3 & #4 hubs sit on row 15 at cols 149 and 161
    addPipe(173, 13, 14);
    fillRect(181, 2, 183, 15, 'H'); // Tall right-edge boundary wall

    // =========================================================
    // FLOOR 1 (rows 17..33, ground row 32='G', row 33='D')
    // =========================================================
    // Start & ascending 4-step stairs (Cols 0..17)
    fillRect(0, 32, 17, 32, 'G');
    fillRect(0, 33, 17, 33, 'D');
    for (let step = 0; step < 4; step++) {
      fillRect(13 + step, 31 - step, 13 + step, 31, 'H');
    }

    // Gap (Cols 18..20)

    // Pipe up to Floor 2, breakable wall, 4 pillars & roofed PZ1 alcove (Cols 21..68)
    fillRect(21, 32, 68, 32, 'G');
    fillRect(21, 33, 68, 33, 'D');
    fillRect(22, 26, 26, 26, '=');
    setTile(23, 22, '?');
    setTile(24, 22, 'P');
    addPipe(27, 30, 31); // Warps UP to Floor 2 col 42
    fillRect(33, 28, 33, 31, 'C'); // Breakable wall #1
    setTile(37, 31, 'H');
    fillRect(40, 30, 40, 31, 'H');
    fillRect(43, 29, 43, 31, 'H');
    fillRect(46, 28, 46, 31, 'H');

    // Roofed Alcove with Two-Way Pipe <-> Floor 0 PZ1 & Breakable Right Wall
    fillRect(49, 26, 59, 26, 'H');
    fillRect(49, 27, 49, 31, 'H'); // Solid unbreakable left wall!
    setTile(51, 22, 'P');          // Bonus power-up above alcove roof
    addPipe(53, 30, 31);           // Bidirectional <-> Floor 0 PZ1 chamber
    fillRect(59, 27, 59, 31, 'C'); // Breakable right wall
    fillRect(61, 29, 64, 29, '='); // Return stepping platform so Marci can hop back onto the roof

    // Safe drop-down gap (Cols 69..72) onto solid Floor 0 dirt (before stairs)

    // Mid-meadow stacked platforms (Cols 73..93)
    fillRect(73, 32, 93, 32, 'G');
    fillRect(73, 33, 93, 33, 'D');
    setTile(76, 31, 'H');
    fillRect(78, 27, 85, 27, '=');
    fillRect(78, 22, 85, 22, '=');
    setTile(87, 22, '?');
    setTile(88, 22, 'P');
    setTile(89, 22, '?');

    // 4 Narrow Pillars over drop-down pit onto solid Floor 0 (Cols 94..115)
    fillRect(97, 29, 97, 33, 'H');
    fillRect(102, 29, 102, 33, 'H');
    fillRect(107, 29, 107, 33, 'H');
    fillRect(112, 29, 112, 33, 'H');

    // Checkpoint + Stairs + Sealed Blue Water Pool + Return Pipe + Decorative Pipe (Cols 116..158)
    fillRect(116, 32, 158, 32, 'G');
    fillRect(116, 33, 158, 33, 'D');
    for (let step = 0; step < 4; step++) {
      fillRect(124 + step, 31 - step, 124 + step, 31, 'H');
    }
    fillRect(128, 32, 132, 32, 'W');
    fillRect(128, 33, 132, 33, 'w');
    fillRect(127, 34, 133, 34, 'a'); // Solid earthen basin sealing water from Floor 0 below
    fillRect(126, 23, 134, 23, '=');
    for (let step = 0; step < 4; step++) {
      fillRect(133 + step, 28 + step, 133 + step, 31, 'H');
    }
    addPipe(143, 30, 31); // Return arrival pipe from Floor 0 PZ0
    addPipe(149, 28, 31); // Decorative non-functional tall pipe

    // 3 Wooden Gates (PZ0, PZ1, PZ2) + Gatehouse Roof + Final Stairs + END (Cols 159..199)
    fillRect(159, 32, 199, 32, 'G');
    fillRect(159, 33, 199, 33, 'D');
    fillRect(161, 24, 175, 24, 'H'); // Timber gatehouse beam
    fillRect(163, 17, 163, 23, 'H');
    fillRect(168, 17, 168, 23, 'H');
    fillRect(173, 17, 173, 23, 'H');
    fillRect(163, 25, 163, 31, 'K'); // Gate PZ0
    fillRect(168, 25, 168, 31, 'K'); // Gate PZ1
    fillRect(173, 25, 173, 31, 'K'); // Gate PZ2
    for (let step = 0; step < 7; step++) {
      fillRect(179 + step, 31 - step, 179 + step, 31, 'H');
    }

    // =========================================================
    // FLOOR 0 (rows 34..50, ground row 49='A', row 50='a')
    // =========================================================
    // Far-left PZ1 chamber + Return stepping ledges + Two-Way Pipe
    fillRect(0, 34, 1, 50, 'a');
    fillRect(2, 49, 27, 49, 'A');
    fillRect(2, 50, 27, 50, 'a');
    fillRect(3, 46, 6, 46, '='); // Return step #1
    fillRect(2, 43, 5, 43, '='); // Return step #2
    fillRect(7, 40, 27, 40, 'A'); // Upper pipe ledge
    addPipe(9, 38, 39);            // Bidirectional <-> Floor 1 Alcove
    fillRect(13, 34, 13, 39, 'a'); // Right seal next to entry pipe
    fillRect(27, 40, 27, 49, 'a'); // Chamber right wall

    // Mid-left Burrow platforms (Cols 28..53)
    fillRect(28, 49, 53, 49, 'A');
    fillRect(28, 50, 53, 50, 'a');
    fillRect(34, 44, 43, 44, '=');
    fillRect(34, 39, 43, 39, '=');
    setTile(38, 36, 'P');

    // Double Orange Lava pools + Center pillar (Cols 54..65 — safe under solid Floor 1!)
    fillRect(54, 49, 58, 49, 'V');
    fillRect(54, 50, 58, 50, 'v');
    fillRect(59, 46, 60, 50, 'H');
    fillRect(61, 49, 65, 49, 'V');
    fillRect(61, 50, 65, 50, 'v');

    // Burrow stairs + Raised bridge + Breakable wall + Decorative pipe (Cols 66..115)
    fillRect(66, 49, 115, 49, 'A');
    fillRect(66, 50, 115, 50, 'a');
    for (let step = 0; step < 4; step++) {
      fillRect(79 + step, 48 - step, 79 + step, 48, 'H');
    }
    fillRect(83, 45, 98, 45, 'H');
    fillRect(98, 46, 98, 48, 'C'); // Breakable under-bridge pocket wall
    setTile(84, 41, '?');
    setTile(85, 41, 'P');
    setTile(86, 41, '?');
    addPipe(105, 47, 48); // Decorative non-functional burrow pipe

    // Third Orange Lava pool (Cols 116..120 — safe under solid Floor 1!)
    fillRect(116, 49, 120, 49, 'V');
    fillRect(116, 50, 120, 50, 'v');

    // Burrow Firebar Gauntlet + PZ0 + Return Pipe up to Floor 1 (Cols 121..195)
    fillRect(121, 49, 192, 49, 'A');
    fillRect(121, 50, 192, 50, 'a');
    for (let step = 0; step < 3; step++) {
      fillRect(127 + step, 48 - step, 127 + step, 48, 'H');
    }
    // Firebar hubs sit at (136, 45) and (148, 45)
    for (let step = 0; step < 3; step++) {
      fillRect(155 + step, 46 + step, 155 + step, 48, 'H');
    }
    addPipe(183, 47, 48);            // Return UP to Floor 1 col 143 before the 3 gates
    fillRect(193, 34, 195, 50, 'a'); // Right burrow boundary wall

    // =========================================================
    // COLLECTIBLE COINS ACROSS ALL 3 FLOORS
    // =========================================================
    const coins = [
      // Floor 2 Canopy
      [18, 13], [19, 13],
      [45, 13], [46, 13],
      [56, 10], [58, 10], [60, 10],
      [69, 6], [71, 6],
      [81, 10], [83, 10],
      [95, 9], [97, 9],
      [110, 12], [112, 12], [114, 12],
      [137, 7], [138, 7], [139, 7],
      [155, 13], [157, 13],
      [168, 13], [170, 13],

      // Floor 1 Meadow
      [7, 30], [8, 29], [9, 29], [10, 30],
      [23, 24], [25, 24],
      [37, 29], [40, 28], [43, 27], [46, 26],
      [80, 25], [82, 25], [80, 20], [82, 20],
      [97, 27], [102, 27], [107, 27], [112, 27],
      [128, 21], [130, 21], [132, 21],
      [155, 30], [157, 30],
      [180, 29], [182, 27], [184, 25],

      // Floor 0 Deep Burrow
      [37, 42], [39, 42], [41, 42],
      [37, 37], [39, 37], [41, 37],
      [59, 44], [60, 44],
      [88, 47], [91, 47], [94, 47],
      [117, 46], [118, 45], [119, 46],
      [142, 47], [144, 47],
      [179, 47], [180, 47]
    ];

    // =========================================================
    // ENEMIES (kept clear of puzzles & pipe exits)
    // =========================================================
    const enemies = [
      // Floor 2 Canopy
      { kind: 'stomper', col: 58, row: 11 },
      { kind: 'shell',   col: 81, row: 11 },
      { kind: 'hopper',  col: 112, row: 13 },
      { kind: 'stomper', col: 133, row: 14 },

      // Floor 1 Meadow
      { kind: 'stomper', col: 23, row: 31 },
      { kind: 'shell',   col: 79, row: 31 },
      { kind: 'hopper',  col: 88, row: 31 },
      { kind: 'stomper', col: 139, row: 31 },

      // Floor 0 Deep Burrow
      { kind: 'stomper', col: 36, row: 48 },
      { kind: 'hopper',  col: 48, row: 48 },
      { kind: 'shell',   col: 73, row: 48 },
      { kind: 'stomper', col: 100, row: 48 },
      { kind: 'stomper', col: 111, row: 48 }
    ];

    // =========================================================
    // WARP PIPES (5 connections covering all 4 sketch routes)
    // =========================================================
    const warpPipes = [
      { srcCol: 27,  srcTopRow: 30, dstCol: 42,  dstTopRow: 13 }, // Floor 1 early -> Floor 2
      { srcCol: 173, srcTopRow: 13, dstCol: 21,  dstTopRow: 13 }, // Floor 2 far-right -> PZ2
      { srcCol: 53,  srcTopRow: 30, dstCol: 9,   dstTopRow: 38 }, // Floor 1 alcove -> Floor 0 PZ1
      { srcCol: 9,   srcTopRow: 38, dstCol: 53,  dstTopRow: 30 }, // Floor 0 PZ1 -> Floor 1 alcove
      { srcCol: 183, srcTopRow: 47, dstCol: 143, dstTopRow: 30 }  // Floor 0 PZ0 -> Floor 1 before gates
    ];

    // =========================================================
    // REUSABLE 360-DEG ROTATING HAZARDS (Cutters & Firebars)
    // =========================================================
    const rotatingHazards = [
      // Floor 2 Treetop Canopy Cutters (longer & faster)
      { col: 70,  row: 9,  kind: 'cutter',  segments: 6, spacing: 8, speed: -2.10, startAngle: 0 },
      { col: 112, row: 14, kind: 'cutter',  segments: 5, spacing: 9, speed:  2.20, startAngle: Math.PI / 2 },
      { col: 149, row: 15, kind: 'cutter',  segments: 6, spacing: 9, speed: -2.25, startAngle: 0 },
      { col: 161, row: 15, kind: 'cutter',  segments: 6, spacing: 9, speed:  2.35, startAngle: Math.PI },
      // Floor 0 Deep Burrow Firebars (longer, faster & sweeping all the way to the floor!)
      { col: 47,  row: 45, kind: 'firebar', segments: 6, spacing: 8, speed:  2.15, startAngle: 0 },
      { col: 90,  row: 45, kind: 'firebar', segments: 6, spacing: 8, speed: -2.10, startAngle: Math.PI / 4 },
      { col: 136, row: 45, kind: 'firebar', segments: 7, spacing: 8, speed:  2.25, startAngle: 0 },
      { col: 148, row: 45, kind: 'firebar', segments: 7, spacing: 8, speed: -2.40, startAngle: Math.PI / 2 }
    ];

    // =========================================================
    // PIPE SIGNS (PZ2, PZ1 & Two-Way Return Marker)
    // =========================================================
    const pipeSigns = [
      { col: 170,  row: 14, text: 'PZ2' },
      { col: 56,   row: 31, text: 'PZ1' },
      { col: 11.5, row: 39, icon: 'twoWay' }
    ];

    // =========================================================
    // 3 WOODEN GATES (PZ0, PZ1, PZ2) BEFORE END
    // =========================================================
    const woodenGates = [
      { id: 'PZ0', label: 'PZ0', col: 163, lockRow: 24, topRow: 25, bottomRow: 31 },
      { id: 'PZ1', label: 'PZ1', col: 168, lockRow: 24, topRow: 25, bottomRow: 31 },
      { id: 'PZ2', label: 'PZ2', col: 173, lockRow: 24, topRow: 25, bottomRow: 31 }
    ];

    function gateRevealTiles(gateCol) {
      const list = [];
      for (let r = 25; r <= 31; r++) {
        list.push({ col: gateCol, row: r, tile: '.' });
      }
      return list;
    }

    // =========================================================
    // 3 MANDATORY MATH PUZZLES (No extra life reward on Lvl 2)
    // =========================================================
    const mathPuzzles = [
      {
        id: 'PZ0',
        label: 'PZ0',
        signCol: 163,
        signRow: 48,
        blockCols: [168, 170, 172, 174],
        resetCol: 176,
        blockRow: 45,
        revealTiles: gateRevealTiles(163),
        rewardExtraLife: false
      },
      {
        id: 'PZ1',
        label: 'PZ1',
        signCol: 9,
        signRow: 48,
        blockCols: [14, 16, 18, 20],
        resetCol: 22,
        blockRow: 45,
        revealTiles: gateRevealTiles(168),
        rewardExtraLife: false
      },
      {
        id: 'PZ2',
        label: 'PZ2',
        signCol: 5,
        signRow: 14,
        blockCols: [9, 11, 13, 15],
        resetCol: 17,
        blockRow: 11,
        revealTiles: gateRevealTiles(173),
        rewardExtraLife: false
      }
    ];

    // Illustrated Meadow Trees (roots tucked 11px behind grass/dirt tiles!)
    const decorProps = [
      { kind: 'treeOak',   x: 6.0 * 16,   y: 32 * 16 + 11, height: 154 },
      { kind: 'treeBirch', x: 23.0 * 16,  y: 32 * 16 + 11, height: 166 },
      { kind: 'treeApple', x: 35.5 * 16,  y: 32 * 16 + 11, height: 150, flipX: true },
      { kind: 'treeTwin',  x: 65.5 * 16,  y: 32 * 16 + 11, height: 148 },
      { kind: 'treeWide',  x: 75.0 * 16,  y: 32 * 16 + 11, height: 144, flipX: true },
      { kind: 'treeOak',   x: 90.5 * 16,  y: 32 * 16 + 11, height: 158, flipX: true },
      { kind: 'treeBirch', x: 121.5 * 16, y: 32 * 16 + 11, height: 162, flipX: true },
      { kind: 'treeApple', x: 139.5 * 16, y: 32 * 16 + 11, height: 152 },
      { kind: 'treeTwin',  x: 155.5 * 16, y: 32 * 16 + 11, height: 146, flipX: true },
      // Floor 2 Canopy Holder Tree Branches (top tucked inside leaves, trunks clipped cleanly at y=272!)
      { kind: 'canopyHolder2', x: 13.5 * 16,  y: 15 * 16 + 4, height: 118, anchorTop: true, clipMaxY: 272 },
      { kind: 'canopyHolder1', x: 45.5 * 16,  y: 15 * 16 + 4, height: 118, anchorTop: true, clipMaxY: 272 },
      { kind: 'canopyHolder3', x: 58.5 * 16,  y: 12 * 16 + 4, height: 140, anchorTop: true, clipMaxY: 272 },
      { kind: 'canopyHolder3', x: 71.0 * 16,  y: 9 * 16 + 4,  height: 175, anchorTop: true, clipMaxY: 272, flipX: true },
      { kind: 'canopyHolder3', x: 83.0 * 16,  y: 12 * 16 + 4, height: 140, anchorTop: true, clipMaxY: 272 },
      { kind: 'canopyHolder3', x: 97.0 * 16,  y: 11 * 16 + 4, height: 155, anchorTop: true, clipMaxY: 272, flipX: true },
      { kind: 'canopyHolder1', x: 113.0 * 16, y: 14 * 16 + 4, height: 118, anchorTop: true, clipMaxY: 272 },
      { kind: 'canopyHolder2', x: 138.0 * 16, y: 15 * 16 + 4, height: 118, anchorTop: true, clipMaxY: 272 },
      { kind: 'canopyHolder1', x: 156.0 * 16, y: 15 * 16 + 4, height: 118, anchorTop: true, clipMaxY: 272, flipX: true },
      { kind: 'canopyHolder2', x: 172.0 * 16, y: 15 * 16 + 4, height: 118, anchorTop: true, clipMaxY: 272 }
    ];

    return {
      name: 'WORLD 1-2',
      subtitle: 'WORLD 1-2 — 3 FLOORS',
      floorLabels: ['FLOOR 2 — CANOPY', 'FLOOR 1 — MEADOW', 'FLOOR 0 — DEEP'],
      tileSize: 16,
      rows: ROWS,
      cols: COLS,
      floors: 3,
      floorHeightTiles: FLOOR_H,
      grid,
      coins,
      enemies,
      roadworksSigns: [],
      decorProps,
      pipeSigns,
      warpPipes,
      pizzaLaunchers: [],
      rotatingHazards,
      woodenGates,
      mathPuzzles,
      spawn: { col: 3, row: 30 },
      checkpoint: { col: 118, row: 31 },
      flagpoleCol: 190,
      groundRow: 32
    };
  }

  const root = typeof window !== 'undefined' ? window : globalThis;
  root.LEVEL_2 = { build };
})();
