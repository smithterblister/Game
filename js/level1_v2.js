/**
 * Level 1 (3 Floors) — Part 1 Playable Prototype
 * Stacked 3-floor grid: 51 rows (3 x 17 tiles), 110 cols wide.
 * - Floor  1 (rows  0..16, ground row 15): Sky & Tree Canopy ('T'/'t')
 * - Floor  0 (rows 17..33, ground row 32): Sunny Meadow ('G'/'D') + Blue Water ('W'/'w')
 * - Floor -1 (rows 34..50, ground row 49): Ant Burrow ('A'/'a') + Orange Lava ('V'/'v')
 */
window.LEVEL_1_V2 = (function () {
  const ROWS = 51;
  const COLS = 110;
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
    }

    // ---------------------------------------------------------
    // FLOOR 1 (rows 0..16, ground row 15..16 = Tree Canopy T/t)
    // ---------------------------------------------------------
    fillRect(10, 15, 62, 15, 'T');
    fillRect(10, 16, 62, 16, 't');
    // Opening in canopy so Pizza Rocket from Floor 0 shoots right through!
    fillRect(27, 15, 30, 16, '.');
    // Cracked wall to punch/dash on Floor 1
    setTile(38, 12, 'C');
    setTile(38, 13, 'C');
    setTile(38, 14, 'C');
    // Drop-down gap back to Floor 0
    fillRect(44, 15, 47, 16, '.');
    // Floor 1 Warp Pipe -> down to Floor 0 pipe at col 54
    addPipe(54, 13, 14);

    // ---------------------------------------------------------
    // FLOOR 0 (rows 17..33, ground row 32..33 = Meadow G/D)
    // ---------------------------------------------------------
    fillRect(0, 32, COLS - 1, 32, 'G');
    fillRect(0, 33, COLS - 1, 33, 'D');

    // Opening blocks
    setTile(10, 28, '?');
    setTile(13, 28, 'B');
    setTile(14, 28, 'P');
    setTile(15, 28, 'B');
    setTile(16, 28, '?');

    // Cracked-wall alcove + Pizza Slice launcher above it!
    fillRect(25, 28, 31, 28, '=');
    setTile(25, 29, 'C');
    setTile(25, 30, 'C');
    setTile(25, 31, 'C');
    setTile(31, 29, 'C');
    setTile(31, 30, 'C');
    setTile(31, 31, 'C');
    setTile(28, 29, 'P');

    // Lethal Blue Water Pool (cols 36..40)
    fillRect(36, 32, 40, 32, 'W');
    fillRect(36, 33, 40, 33, 'w');

    // Drop-down gap #1 to Floor -1 (Ant Burrow)
    fillRect(45, 32, 48, 33, '.');

    // Mid Floor 0 pipe (receives Floor 1 warp)
    addPipe(54, 30, 31);

    // Drop-down gap #2 to Floor -1
    fillRect(70, 32, 73, 33, '.');

    // Final Floor 0 pipe (receives Floor -1 exit pipe)
    addPipe(82, 30, 31);

    // Finish staircase & flagpole
    for (let step = 0; step < 6; step++) {
      fillRect(86 + step, 31 - step, 86 + step, 31, 'H');
    }

    // ---------------------------------------------------------
    // FLOOR -1 (rows 34..50, ground row 49..50 = Ant Burrow A/a)
    // ---------------------------------------------------------
    fillRect(10, 49, 92, 49, 'A');
    fillRect(10, 50, 92, 50, 'a');

    // Left secret pipe -> warps across lava to col 75 on Floor -1!
    addPipe(18, 47, 48);

    // Challenging Orange Lava pit #1 (Sprint + Ability jump)
    fillRect(26, 49, 31, 49, 'V');
    fillRect(26, 50, 31, 50, 'v');

    // Orange Lava pit #2
    fillRect(56, 49, 60, 49, 'V');
    fillRect(56, 50, 60, 50, 'v');

    // Destination pipe on Floor -1
    addPipe(75, 47, 48);

    // Exit pipe on Floor -1 -> warps UP to Floor 0 final pipe!
    addPipe(82, 47, 48);

    // Coins across all 3 floors
    const coins = [
      [7, 30], [8, 29], [9, 29],
      [27, 30], [28, 30], [29, 30],
      // Floor 1 canopy coins
      [34, 13], [35, 13], [36, 13], [40, 13], [41, 13],
      // Floor -1 burrow coins
      [27, 45], [28, 44], [29, 44], [30, 45],
      [46, 47], [47, 47], [48, 47],
      [57, 45], [58, 44], [59, 45]
    ];

    const enemies = [
      { kind: 'stomper', col: 19, row: 31 },
      { kind: 'shell',   col: 60, row: 31 },
      { kind: 'stomper', col: 34, row: 14 },
      { kind: 'hopper',  col: 50, row: 48 }
    ];

    const warpPipes = [
      { srcCol: 54, srcTopRow: 13, dstCol: 54, dstTopRow: 30 },
      { srcCol: 18, srcTopRow: 47, dstCol: 75, dstTopRow: 47 },
      { srcCol: 82, srcTopRow: 47, dstCol: 82, dstTopRow: 30 }
    ];

    const pizzaLaunchers = [
      { col: 28, row: 26, targetRow: 11, landCol: 32 }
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
      warpPipes,
      pizzaLaunchers,
      spawn: { col: 3, row: 30 },
      checkpoint: { col: 64, row: 31 },
      flagpoleCol: 95,
      groundRow: 32
    };
  }

  return { build };
})();
