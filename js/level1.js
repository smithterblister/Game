/**
 * Level 1 — Sunny Meadow (Linear Prototype with Future-Route Roadworks Signs)
 * Grid: 16x16 tiles, 17 rows tall (row 15 = grass ground, row 16 = deep dirt), 182 cols wide.
 */
window.LEVEL_1 = (function () {
  const ROWS = 17;
  const COLS = 182;

  function build() {
    // Initialize empty grid
    const grid = Array.from({ length: ROWS }, () => Array(COLS).fill('.'));

    function setTile(c, r, ch) {
      if (r >= 0 && r < ROWS && c >= 0 && c < COLS) grid[r][c] = ch;
    }

    function fillRect(c1, r1, c2, r2, ch) {
      for (let r = r1; r <= r2; r++) {
        for (let c = c1; c <= c2; c++) setTile(c, r, ch);
      }
    }

    function addPipe(c, topRow) {
      setTile(c, topRow, '[');
      setTile(c + 1, topRow, ']');
      for (let r = topRow + 1; r <= 16; r++) {
        setTile(c, r, 'L');
        setTile(c + 1, r, 'R');
      }
    }

    // 1. Base ground across the whole level (rows 15..16)
    fillRect(0, 15, COLS - 1, 15, 'G');
    fillRect(0, 16, COLS - 1, 16, 'D');

    // Carve clean, kid-friendly gaps (4 to 5 tiles wide — showcase for Double Jump vs. Forward Dash!)
    const gaps = [
      [48, 51],   // 4-tile starter gap
      [108, 112], // 5-tile showcase gap #1
      [123, 127]  // 5-tile showcase gap #2
    ];
    for (const [g1, g2] of gaps) {
      fillRect(g1, 15, g2, 16, '.');
    }

    // 2. Opening area (Cols 0..26): Easy ? blocks with Mushroom + Signature Power-Up!
    setTile(10, 11, '?'); // coin
    setTile(13, 11, 'B');
    setTile(14, 11, 'P'); // Power-up #1 (Mushroom if small, Signature if big!)
    setTile(15, 11, 'B');
    setTile(16, 11, '?'); // coin
    setTile(17, 11, 'B');

    // Second power-up block nearby so kids can immediately try Waterpolo / Comic Ant!
    setTile(22, 11, 'P');
    setTile(23, 11, 'B');
    setTile(24, 11, '?');

    // 3. ROADWORKS FORK #1 (Cols 28..36): Future Sky Route launchpad!
    setTile(29, 14, '^'); // Bouncy spring!
    fillRect(30, 9, 36, 9, '='); // Elevated sky platform with roadworks sign!

    // 4. Classic pipes & enemies (Cols 38..62)
    addPipe(39, 13);
    addPipe(45, 12);
    // Floating guide platforms above gap 1
    fillRect(49, 11, 50, 11, '=');

    setTile(55, 11, 'B');
    setTile(56, 11, '?');
    setTile(57, 11, 'B');
    setTile(58, 11, '?');
    setTile(59, 11, 'B');

    // 5. Cracked Dash-Breakable Alcove (Cols 64..74)
    // Bro B can dash right through the cracked blocks; Bro A can double-jump over the top!
    fillRect(66, 10, 72, 10, '=');
    setTile(66, 12, 'C');
    setTile(66, 13, 'C');
    setTile(66, 14, 'C');
    setTile(72, 12, 'C');
    setTile(72, 13, 'C');
    setTile(72, 14, 'C');
    setTile(69, 11, 'P'); // Bonus power-up inside!

    // 6. ROADWORKS FORK #2 (Cols 78..88): Future Crystal Cavern Route!
    addPipe(80, 12);
    fillRect(83, 13, 86, 14, 'H');

    // 7. Mid-level Checkpoint at Col 92 (nice flat grassy terrace)
    fillRect(96, 12, 101, 12, '=');
    setTile(98, 8, 'S'); // Secret Super Star high up! (Reachable via Double Jump or Spring!)
    setTile(102, 14, '^');

    // 8. Showcase Gap #1 & #2 (Cols 106..132)
    setTile(106, 14, 'H');
    setTile(107, 13, 'H');
    setTile(107, 14, 'H');

    // Mid-island between gaps
    setTile(116, 11, '?');
    setTile(117, 11, 'P');
    setTile(118, 11, '?');

    // 9. ROADWORKS FORK #3 (Cols 131..139): High Road Detour preview
    setTile(132, 14, '^');
    fillRect(133, 9, 139, 9, '=');

    // 10. Finale stretch + classic staircase to Flagpole (Cols 142..165)
    addPipe(143, 13);
    setTile(148, 11, 'B');
    setTile(149, 11, '?');
    setTile(150, 11, 'B');

    // Classic ascending staircase (Cols 155..161)
    for (let step = 0; step < 6; step++) {
      fillRect(155 + step, 14 - step, 155 + step, 14, 'H');
    }

    // Floating collectible coins (x in tile coords, y in tile coords)
    const coins = [
      // Opening coin arc
      [6, 13], [7, 12], [8, 12], [9, 13],
      // Sky roadworks teaser coins
      [31, 7], [32, 7], [33, 7],
      // Arc over Gap #1
      [48, 11], [49, 10], [50, 10], [51, 11],
      // Inside Cracked Alcove
      [68, 13], [69, 13], [70, 13],
      [68, 8], [69, 8], [70, 8],
      // Near checkpoint
      [97, 10], [98, 10], [99, 10],
      // Arc over Gap #2 & #3
      [109, 10], [110, 9], [111, 10],
      [124, 11], [125, 10], [126, 11],
      // Finale coins
      [148, 9], [149, 9], [150, 9],
      [158, 9], [159, 8], [160, 7]
    ];

    // Enemies (kind: 'stomper' | 'shell' | 'hopper')
    const enemies = [
      { kind: 'stomper', col: 19, row: 14 },
      { kind: 'stomper', col: 34, row: 14 },
      { kind: 'shell',   col: 43, row: 14 },
      { kind: 'stomper', col: 57, row: 14 },
      { kind: 'hopper',  col: 61, row: 14 },
      { kind: 'stomper', col: 76, row: 14 },
      { kind: 'shell',   col: 88, row: 14 },
      { kind: 'stomper', col: 100, row: 14 },
      { kind: 'hopper',  col: 117, row: 14 },
      { kind: 'shell',   col: 136, row: 14 },
      { kind: 'stomper', col: 147, row: 14 },
      { kind: 'stomper', col: 151, row: 14 }
    ];

    // Roadworks signs marking where future multi-route branches will open!
    const roadworksSigns = [
      { col: 32, row: 8,  label: 'SKY ROUTE: ROADWORKS',    direction: 'up' },
      { col: 83, row: 12, label: 'CAVERN ROUTE: ROADWORKS', direction: 'down' },
      { col: 135, row: 8, label: 'HIGH ROAD: COMING SOON',  direction: 'up' }
    ];

    return {
      name: 'WORLD 1-1: SUNNY MEADOW',
      tileSize: 16,
      rows: ROWS,
      cols: COLS,
      grid,
      coins,
      enemies,
      roadworksSigns,
      spawn: { col: 3, row: 13 },
      checkpoint: { col: 92, row: 14 },
      flagpoleCol: 166,
      groundRow: 15
    };
  }

  return { build };
})();
