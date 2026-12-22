/**
 * Level 1 (3 Floors) — Full Sketch Layout (Part 2 + Enriched Canopy & Ant Maze)
 * Stacked 3-floor grid: 51 rows (3 x 17 tiles), 192 cols wide.
 * - Floor  1 (rows  0..16, ground row 15): Sky & Tree Canopy ('T'/'t')
 * - Floor  0 (rows 17..33, ground row 32): Sunny Meadow ('G'/'D') + Blue Water ('W'/'w')
 * - Floor -1 (rows 34..50, ground row 49): Ant Burrow ('A'/'a') + Orange Lava ('V'/'v')
 */
window.LEVEL_1_V2 = (function () {
  const ROWS = 51;
  const COLS = 192;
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
    // FLOOR 1 (rows 0..16, ground row 15='T', row 16='t')
    // =========================================================
    // Far-left secret canopy island (Puzzle Reward -> Finish Pipe!)
    fillRect(2, 15, 11, 15, 'T');
    addPipe(5, 13, 14);

    // Cols 12..26: 15-tile Impossible Puzzle Gap (stepping ledge added in Part 3!)

    // Middle-left canopy (Cols 28..45 kept flat & open for Math Puzzle!)
    fillRect(27, 15, 60, 15, 'T');
    setTile(50, 11, 'B');
    setTile(51, 11, '?');
    setTile(52, 11, 'P');
    setTile(53, 11, '?');
    setTile(54, 11, 'B');
    fillRect(49, 7, 56, 7, '='); // High treetop lookout branch

    // Cols 61..70: 10-tile Red "!" Sprint + Ability Gap
    // (Also open sky at col 67 so Floor 0's Pizza Rocket shoots right up!)

    // Middle-right canopy (Cols 71..98)
    fillRect(71, 15, 98, 15, 'T');
    setTile(76, 14, '^'); // Bouncy spring up to treetop branches!
    setTile(77, 11, '?');
    setTile(78, 11, 'B');
    setTile(79, 11, '?');
    setTile(80, 11, 'B');
    // Ascending 3-step canopy stairs up toward the cracked wall & upper branches
    setTile(81, 14, 'H');
    fillRect(82, 13, 82, 14, 'H');
    fillRect(83, 12, 83, 14, 'H');
    setTile(85, 12, 'C');
    setTile(85, 13, 'C');
    setTile(85, 14, 'C');
    fillRect(84, 9, 90, 9, '=');   // Treetop branch #1
    fillRect(92, 11, 97, 11, '='); // Treetop branch #2
    setTile(94, 8, '?');

    // Cols 99..104: Drop-down gap onto Floor 0 floating catch platform (cols 95..99)

    // Right canopy walkway (Cols 105..142)
    fillRect(105, 15, 142, 15, 'T');
    setTile(107, 14, 'H');
    fillRect(108, 13, 108, 14, 'H');
    fillRect(109, 12, 109, 14, 'H');
    addPipe(113, 13, 14); // Warps straight down to Floor 0 middle pipe!
    setTile(120, 11, 'B');
    setTile(121, 11, '?');
    setTile(122, 11, 'B');
    setTile(123, 11, '?');
    setTile(124, 11, 'B');
    fillRect(127, 8, 132, 8, '='); // High treetop branch
    setTile(128, 12, 'C');
    setTile(128, 13, 'C');
    setTile(128, 14, 'C');
    setTile(135, 11, 'S'); // Rare Super Star (only 1 in the entire level!)
    // Descending 3-step canopy stairs toward Floor 0 drop-down
    fillRect(138, 12, 138, 14, 'H');
    fillRect(139, 13, 139, 14, 'H');
    setTile(140, 14, 'H');

    // =========================================================
    // FLOOR 0 (rows 17..33, ground row 32='G', row 33='D')
    // =========================================================
    fillRect(0, 32, COLS - 1, 32, 'G');
    fillRect(0, 33, COLS - 1, 33, 'D');

    // Opening stretch (Cols 0..42)
    setTile(11, 28, '?');
    setTile(18, 28, 'B');
    setTile(19, 28, '?');
    setTile(20, 28, 'P');
    setTile(21, 28, '?');
    setTile(22, 28, 'B');
    setTile(20, 24, 'P'); // High bonus block (also reachable dropping from Floor 1!)
    addPipe(30, 30, 31);
    addPipe(37, 29, 31);

    // Gap #1 (Cols 43..47): Safe drop-down to Floor -1 Ant Burrow
    fillRect(43, 32, 47, 33, '.');

    // Cracked-wall alcove + Pizza Slice launcher above it!
    fillRect(58, 28, 66, 28, '=');
    setTile(62, 28, 'P'); // Roof power-up block
    setTile(58, 29, 'C');
    setTile(58, 30, 'C');
    setTile(58, 31, 'C');
    setTile(66, 29, 'C');
    setTile(66, 30, 'C');
    setTile(66, 31, 'C');
    setTile(60, 24, 'P'); // Upper bonus power-up
    fillRect(65, 25, 68, 25, '='); // Pizza Slice launchpad!

    // Lethal Blue Water pool (Cols 73..77) + solid earthen basin underneath
    fillRect(73, 32, 77, 32, 'W');
    fillRect(73, 33, 77, 33, 'w');
    fillRect(72, 34, 78, 34, 'a'); // Solid earthen basin sealing water pool from Floor -1 below

    // Ascending 4-step stairs + high catch platform + Checkpoint + middle pipe
    for (let step = 0; step < 4; step++) {
      fillRect(86 + step, 31 - step, 86 + step, 31, 'H');
    }
    fillRect(95, 24, 99, 24, '='); // Catch platform under Floor 1 gap (99..104)
    setTile(106, 28, '?');
    setTile(107, 28, 'B');
    setTile(108, 28, 'P');
    setTile(109, 28, 'B');
    setTile(110, 28, '?');
    addPipe(113, 30, 31);

    // Gap #2 (Cols 118..123): Safe drop-down to Floor -1 near right pipe
    fillRect(118, 32, 123, 33, '.');

    // Right island (Cols 124..148): High catch platforms + Cracked pillar + Power-Up
    fillRect(130, 23, 134, 23, '=');
    fillRect(143, 23, 147, 23, '=');
    setTile(138, 28, 'P');
    setTile(138, 29, 'C');
    setTile(138, 30, 'C');
    setTile(138, 31, 'C');

    // Trap Gap #3 (Cols 149..153): Falls straight into Floor -1's final orange lava!
    fillRect(149, 32, 153, 33, '.');

    // Finale meadow (Cols 154..191)
    addPipe(166, 30, 31);
    for (let step = 0; step < 6; step++) {
      fillRect(171 + step, 31 - step, 171 + step, 31, 'H');
    }

    // =========================================================
    // FLOOR -1 (rows 34..50, ground row 49='A', row 50='a')
    // =========================================================
    // Left earthen burrow boundary wall
    fillRect(0, 34, 1, 50, 'a');

    // Far-left secret queen's chamber (Cols 2..20)
    fillRect(2, 49, 20, 49, 'A');
    fillRect(2, 50, 20, 50, 'a');
    addPipe(5, 47, 48); // Warps across lava to Floor -1 right pipe (col 134)!
    fillRect(11, 44, 16, 44, '='); // Queen's chamber shelf
    setTile(13, 40, '?');

    // Cols 21..30: 10-tile Orange Lava Pit — Red "!" Sprint + Ability Jump!
    fillRect(21, 49, 30, 49, 'V');
    fillRect(21, 50, 30, 50, 'v');

    // Main Ant Burrow Maze (Cols 31..92)
    fillRect(31, 49, 92, 49, 'A');
    fillRect(31, 50, 92, 50, 'a');
    fillRect(34, 43, 39, 43, '='); // Upper alcove above Sprint takeoff runway

    // Multi-tier entry gallery (Cols 50..63)
    setTile(50, 45, 'B');
    setTile(51, 45, '?');
    setTile(52, 45, 'P');
    setTile(53, 45, '?');
    setTile(54, 45, 'B');
    fillRect(51, 41, 57, 41, '='); // Upper gallery ledge
    fillRect(60, 44, 63, 44, '='); // Shaft bridge into treasure pocket

    // Cracked-wall treasure pocket + upper burrow gallery above it
    fillRect(66, 45, 72, 45, '=');
    setTile(69, 45, 'P');
    setTile(66, 46, 'C');
    setTile(66, 47, 'C');
    setTile(66, 48, 'C');
    setTile(72, 46, 'C');
    setTile(72, 47, 'C');
    setTile(72, 48, 'C');
    fillRect(65, 40, 74, 40, '='); // Upper gallery above pocket

    // Interconnected two-level earthen ant tunnel + mound (Cols 75..91)
    setTile(76, 48, 'A');
    setTile(77, 47, 'A');
    setTile(77, 48, 'a');
    setTile(78, 47, 'A');
    setTile(78, 48, 'a');
    setTile(79, 48, 'A');
    fillRect(74, 44, 75, 44, '='); // Entrance step up into upper ant tunnel
    fillRect(77, 42, 88, 42, 'A'); // Upper earthen ant-tunnel floor!
    setTile(83, 39, 'C');          // Cracked wall blocking secret tunnel coins
    setTile(83, 40, 'C');
    setTile(83, 41, 'C');
    fillRect(89, 44, 91, 44, '='); // Exit step toward high lava bridge

    // Double Lava Pits + center stepping island + High Ant Bridge (Cols 93..104)
    fillRect(93, 49, 96, 49, 'V');
    fillRect(93, 50, 96, 50, 'v');
    fillRect(97, 49, 100, 49, 'A');
    fillRect(97, 50, 100, 50, 'a');
    fillRect(101, 49, 104, 49, 'V');
    fillRect(101, 50, 104, 50, 'v');
    fillRect(95, 43, 102, 43, '='); // High burrow bridge over double lava

    // Right Ant Burrow Maze (Cols 105..148)
    fillRect(105, 49, 148, 49, 'A');
    fillRect(105, 50, 148, 50, 'a');
    setTile(107, 48, 'A');
    setTile(108, 47, 'A');
    setTile(108, 48, 'a');
    fillRect(107, 44, 113, 44, '='); // Staggered burrow shelf #1
    fillRect(109, 40, 115, 40, '='); // Staggered burrow shelf #2
    // (Cols 117..124 kept completely clear vertically for Floor 0 Gap #2!)
    setTile(125, 45, '?');
    setTile(126, 45, 'B');
    setTile(127, 45, '?');
    setTile(128, 45, 'B');
    setTile(129, 45, '?');
    fillRect(126, 41, 131, 41, '='); // Upper shelf left of destination pipe
    addPipe(134, 47, 48);            // Clear headroom above cols 133..136!
    setTile(141, 46, 'C');           // Cracked wall guarding end stretch
    setTile(141, 47, 'C');
    setTile(141, 48, 'C');
    fillRect(139, 44, 146, 44, '='); // Elevated burrow ledge before final lava

    // Final Orange Lava Pit (Cols 149..153) directly under Floor 0 Trap Gap #3
    fillRect(149, 49, 153, 49, 'V');
    fillRect(149, 50, 153, 50, 'v');

    // Final Ant Burrow platform + Exit Pipe UP to Floor 0 finish!
    fillRect(154, 49, 174, 49, 'A');
    fillRect(154, 50, 174, 50, 'a');
    addPipe(166, 47, 48);
    fillRect(175, 34, 176, 50, 'a'); // Right earthen burrow boundary wall

    // =========================================================
    // COLLECTIBLE COINS ACROSS ALL 3 FLOORS
    // =========================================================
    const coins = [
      // Floor 0 opening & meadow
      [6, 30], [7, 29], [8, 29], [9, 30],
      [60, 30], [62, 30], [64, 30],
      [74, 29], [75, 28], [76, 29], // over water pool
      [96, 22], [97, 22], [98, 22], // high catch platform
      [131, 21], [132, 21], [133, 21],
      [144, 21], [145, 21], [146, 21],
      [172, 27], [173, 26], [174, 25],

      // Floor 1 Sky & Tree Canopy
      [8, 13], [9, 13], [10, 13], // secret island reward
      [49, 13], [55, 13],
      [51, 5], [52, 5], [53, 5], [54, 5], // high treetop lookout
      [63, 11], [65, 10], [67, 10], [68, 11], // over 10-tile "!" gap
      [74, 13], [75, 13],
      [86, 7], [87, 7], [88, 7], // treetop branch #1
      [93, 9], [95, 9], [96, 9], // treetop branch #2
      [108, 11], [109, 10],      // over canopy stairs
      [128, 6], [129, 6], [130, 6], // high right branch
      [129, 14], [130, 14],      // behind cracked wall
      [139, 11], [140, 12],

      // Floor -1 Ant Burrow Maze
      [9, 47], [10, 46], [11, 46], [12, 47], // secret chamber
      [12, 42], [14, 42], [15, 42],          // queen's shelf
      [24, 45], [25, 44], [26, 44], [27, 45], // over 10-tile lava "!" gap
      [35, 41], [36, 41], [37, 41],          // runway alcove
      [44, 47], [45, 47], [46, 47],
      [53, 39], [54, 39], [55, 39],          // upper entry gallery
      [68, 47], [69, 47], [70, 47],          // inside pocket
      [68, 38], [69, 38], [70, 38],          // upper pocket gallery
      [85, 40], [86, 40], [87, 40],          // behind upper tunnel cracked wall!
      [97, 41], [98, 41], [99, 41], [100, 41], // high bridge over double lava
      [98, 47], [99, 47],
      [110, 38], [111, 38], [112, 38],       // staggered burrow shelf
      [120, 47], [121, 47], [122, 47],
      [127, 39], [128, 39], [129, 39],
      [142, 42], [143, 42], [144, 42]
    ];

    // =========================================================
    // ENEMIES (Stompers, Shells, Hoppers)
    // =========================================================
    const enemies = [
      // Floor 0
      { kind: 'stomper', col: 15, row: 31 },
      { kind: 'stomper', col: 34, row: 31 },
      { kind: 'stomper', col: 52, row: 31 },
      { kind: 'hopper',  col: 82, row: 31 },
      { kind: 'stomper', col: 108, row: 31 },
      { kind: 'stomper', col: 129, row: 31 },
      { kind: 'hopper',  col: 143, row: 31 },
      { kind: 'stomper', col: 161, row: 31 },
      // Floor 1
      { kind: 'stomper', col: 89, row: 14 },
      { kind: 'shell',   col: 94, row: 14 },
      { kind: 'shell',   col: 124, row: 14 },
      { kind: 'hopper',  col: 132, row: 14 },
      // Floor -1
      { kind: 'stomper', col: 14, row: 48 },
      { kind: 'hopper',  col: 58, row: 48 },
      { kind: 'stomper', col: 81, row: 41 }, // guarding upper ant tunnel!
      { kind: 'shell',   col: 84, row: 48 },
      { kind: 'stomper', col: 112, row: 48 },
      { kind: 'hopper',  col: 143, row: 48 }
    ];

    // =========================================================
    // WARP PIPES (No visual hints — pure discovery!)
    // =========================================================
    const warpPipes = [
      { srcCol: 5,   srcTopRow: 13, dstCol: 166, dstTopRow: 30 }, // Floor 1 far-left -> Finish pipe
      { srcCol: 113, srcTopRow: 13, dstCol: 113, dstTopRow: 30 }, // Floor 1 right -> Floor 0 middle pipe
      { srcCol: 5,   srcTopRow: 47, dstCol: 134, dstTopRow: 47 }, // Floor -1 far-left -> Floor -1 right pipe
      { srcCol: 166, srcTopRow: 47, dstCol: 166, dstTopRow: 30 }  // Floor -1 far-right -> Finish pipe
    ];

    // =========================================================
    // FLOATING PIZZA SLICE LAUNCHER (Floor 0 -> Floor 1)
    // =========================================================
    const pizzaLaunchers = [
      { col: 67, row: 23, targetRow: 11, landCol: 73 }
    ];

    const mathPuzzles = [
      {
        id: 'L1_PZ0',
        signCol: 29,
        signRow: 14,
        blockCols: [34, 36, 38, 40],
        resetCol: 42,
        blockRow: 11,
        revealTiles: [
          { col: 17, row: 14, tile: '=' },
          { col: 18, row: 14, tile: '=' },
          { col: 19, row: 14, tile: '=' },
          { col: 20, row: 14, tile: '=' },
          { col: 21, row: 14, tile: '=' }
        ],
        rewardExtraLife: true
      }
    ];

    // Illustrated Meadow Trees (roots tucked 11px behind grass/dirt tiles!)
    const decorProps = [
      { kind: 'treeOak',   x: 6.5 * 16,   y: 32 * 16 + 11, height: 152 },
      { kind: 'treeBirch', x: 15.5 * 16,  y: 32 * 16 + 11, height: 168 },
      { kind: 'treeWide',  x: 25.5 * 16,  y: 32 * 16 + 11, height: 146, flipX: true },
      { kind: 'treeApple', x: 52.5 * 16,  y: 32 * 16 + 11, height: 156 },
      { kind: 'treeTwin',  x: 70.0 * 16,  y: 32 * 16 + 11, height: 144 },
      { kind: 'treeBirch', x: 82.0 * 16,  y: 32 * 16 + 11, height: 162, flipX: true },
      { kind: 'treeOak',   x: 98.5 * 16,  y: 32 * 16 + 11, height: 158, flipX: true },
      { kind: 'treeApple', x: 131.5 * 16, y: 32 * 16 + 11, height: 150, flipX: true },
      { kind: 'treeWide',  x: 145.5 * 16, y: 32 * 16 + 11, height: 142 },
      { kind: 'treeTwin',  x: 160.5 * 16, y: 32 * 16 + 11, height: 154, flipX: true },
      // Floor 2 Canopy Holder Tree Branches (top tucked inside leaves, trunk clipped at floor boundary y=272!)
      { kind: 'canopyHolder1', x: 7.0 * 16,   y: 15 * 16 + 4, height: 118, anchorTop: true, clipMaxY: 272 },
      { kind: 'canopyHolder2', x: 38.0 * 16,  y: 15 * 16 + 4, height: 118, anchorTop: true, clipMaxY: 272 },
      { kind: 'canopyHolder1', x: 52.0 * 16,  y: 15 * 16 + 4, height: 118, anchorTop: true, clipMaxY: 272, flipX: true },
      { kind: 'canopyHolder2', x: 84.5 * 16,  y: 15 * 16 + 4, height: 118, anchorTop: true, clipMaxY: 272 },
      { kind: 'canopyHolder1', x: 116.0 * 16, y: 15 * 16 + 4, height: 118, anchorTop: true, clipMaxY: 272 },
      { kind: 'canopyHolder2', x: 132.5 * 16, y: 15 * 16 + 4, height: 118, anchorTop: true, clipMaxY: 272, flipX: true }
    ];

    return {
      name: 'WORLD 1-1',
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
      warpPipes,
      pizzaLaunchers,
      mathPuzzles,
      spawn: { col: 3, row: 30 },
      checkpoint: { col: 103, row: 31 },
      flagpoleCol: 181,
      groundRow: 32
    };
  }

  return { build };
})();
