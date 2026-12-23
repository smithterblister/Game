/**
 * Level 4 (WORLD 1-4 — King Chestnut's Castle)
 * Stacked 3-floor grid: 51 rows (3 x 17 tiles), 210 cols wide.
 * S-shaped route:
 * - Floor 1 (rows 17..33, ground row 32): START -> Castle Inside Hall (window-armor-door-armor-window)
 *     + PZ1-1 (Math -> Exit Gate) & PZ1-2 (German -> COIN + 1UP Gate) -> Castle Door UP to Floor 2!
 * - Floor 2 (rows  0..16, ground row 15): Rooftop Battlements (RIGHT -> LEFT!)
 *     + Tower Door arrival + Duckable Flying Arrows (2 tiers) + Firebars + Weapon Stands
 *     + Central PZ2 Bunker (breakable walls + Math -> Exit Gate) -> Tower Door DOWN to Floor 0!
 * - Floor 0 (rows 34..50, ground row 49): Deep Dungeon + Boss Arena
 *     + Dungeon Portcullis arrival + Animated Torches + Columns + Firebars + 3 Breakable Walls
 *     + 3 Lava Pools + Bouncing Fireballs + Vertical Stone Elevator + 2-Tier PZ01/PZ02 Alcove
 *     + Checkpoint + King Chestnut Boss Fight on Lava Bridge -> Rescue BÉLA the Teddy Bear!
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

    function gateRevealTiles(gateCol, topRow, botRow) {
      const list = [];
      for (let r = topRow; r <= botRow; r++) {
        list.push({ col: gateCol, row: r, tile: '.' });
      }
      return list;
    }

    // =========================================================
    // FLOOR 2 — CASTLE BATTLEMENTS (rows 0..16, ground row 15='r')
    // Runs RIGHT -> LEFT!
    // =========================================================
    fillRect(0, 15, COLS - 1, 15, 'r');
    fillRect(0, 16, COLS - 1, 16, 'b');
    fillRect(0, 0, 1, 16, 'b');           // Left castle wall
    fillRect(206, 0, 209, 16, 'b');       // Right castle wall

    // Right arrival balcony terrace (tower door + Floor 2 checkpoint) with smooth 3-step stairs down to rooftop
    fillRect(186, 12, 205, 12, 'r');
    fillRect(186, 13, 205, 14, 'b');
    fillRect(185, 12, 185, 14, 'j');
    fillRect(184, 13, 184, 14, 'j');
    fillRect(183, 14, 183, 14, 'j');

    // Upper rooftop platforms (row 10 = 'z', 5 tiles above ground -> easy jump & creates 2nd arrow tier!)
    fillRect(162, 10, 172, 10, 'z');
    fillRect(140, 10, 150, 10, 'z');
    fillRect(116, 10, 126, 10, 'z');
    fillRect(94, 10, 104, 10, 'z');
    fillRect(32, 10, 48, 10, 'z');

    // Spring before central PZ2 bunker
    setTile(86, 14, '^');

    // Supply blocks on rooftop
    setTile(166, 6, '?');
    setTile(167, 6, 'P');
    setTile(145, 6, '?');
    setTile(40, 6, '?');
    setTile(41, 6, 'P');

    // Central PZ2 Bunker (roof row 9, 2 breakable cracked walls at cols 55 & 77)
    fillRect(54, 9, 78, 9, 'z');
    fillRect(55, 10, 55, 14, 'C'); // Left breakable wall
    fillRect(77, 10, 77, 14, 'C'); // Right breakable wall

    // Far-left exit gate (unlocked by PZ2!)
    fillRect(20, 0, 20, 8, 'b');
    fillRect(20, 9, 20, 14, 'K');

    // =========================================================
    // FLOOR 1 — CASTLE INSIDE HALL (rows 17..33, ground row 32='e')
    // Dark stone blocks pop crisply against the warm brick background!
    // Runs LEFT -> RIGHT!
    // =========================================================
    fillRect(0, 17, COLS - 1, 17, 'd');   // Solid castle ceiling (dark stone)
    fillRect(0, 32, COLS - 1, 32, 'e');   // Solid castle floor (dark stone top)
    fillRect(0, 33, COLS - 1, 33, 'd');   // Sub-floor (dark stone)
    fillRect(0, 17, 1, 33, 'd');          // Left wall
    fillRect(206, 17, 209, 33, 'd');      // Right wall

    // Starting stone stairs climbing up toward upper corridor
    for (let s = 0; s < 7; s++) {
      fillRect(11 + s, 31 - s, 11 + s, 31, 'j');
    }

    // Two-story corridor divider slab (dark stone beam for strong contrast!)
    fillRect(20, 24, 168, 24, 'f');
    fillRect(172, 28, 176, 28, 'f');      // Stepping stone between lower & upper right

    // Right chambers divider slab (separating upper COIN+1UP room from lower exit door)
    fillRect(180, 24, 205, 24, 'f');
    fillRect(183, 18, 183, 23, 'K');      // Upper Treasure Gate (unlocked by PZ1-2!)
    fillRect(183, 25, 183, 31, 'K');      // Lower Main Exit Gate (unlocked by PZ1-1!)

    // Supply blocks along Floor 1 (nudged slightly left of the taller knight armor!)
    setTile(35, 20, '?');
    setTile(36, 20, 'P');
    setTile(52, 28, '?');
    setTile(138, 20, '?');
    setTile(140, 28, 'P');

    // =========================================================
    // FLOOR 0 — DEEP DUNGEON & BOSS ARENA (rows 34..50, ground row 49='e')
    // Runs LEFT -> RIGHT!
    // =========================================================
    fillRect(0, 34, COLS - 1, 34, 'd');   // Solid dungeon ceiling
    fillRect(0, 49, COLS - 1, 49, 'e');   // Dungeon stone floor
    fillRect(0, 50, COLS - 1, 50, 'd');   // Dungeon sub-floor
    fillRect(0, 34, 1, 50, 'd');          // Left dungeon wall
    fillRect(207, 34, 209, 50, 'd');      // Right dungeon wall behind Béla!

    // Entry stairs climbing toward gauntlet
    for (let s = 0; s < 5; s++) {
      fillRect(16 + s, 48 - s, 16 + s, 48, 'j');
    }

    // Dungeon Gauntlet (cols 26..72): mid + upper platforms + 3 breakable cracked walls
    fillRect(30, 44, 64, 44, 'f');
    fillRect(32, 39, 42, 39, 'f');
    fillRect(48, 39, 70, 39, 'f');
    fillRect(54, 45, 54, 48, 'C'); // Breakable wall #1
    fillRect(58, 45, 58, 48, 'C'); // Breakable wall #2
    fillRect(62, 45, 62, 48, 'C'); // Breakable wall #3

    // 3 Lava Pools + 2 Stone Islands + Lowered Overhead Platforms + Stepping Platform
    fillRect(77, 49, 84, 49, 'V'); // Extended solid stone floor cols 74..76 so column sits on stone!
    fillRect(77, 50, 84, 50, 'v');
    fillRect(85, 49, 87, 49, 'e');
    fillRect(85, 50, 87, 50, 'd');
    fillRect(88, 49, 94, 49, 'V');
    fillRect(88, 50, 94, 50, 'v');
    fillRect(95, 49, 97, 49, 'e');
    fillRect(95, 50, 97, 50, 'd');
    fillRect(98, 49, 108, 49, 'V');
    fillRect(98, 50, 108, 50, 'v');
    fillRect(71, 41, 74, 41, 'f'); // Small stepping platform across stone column
    fillRect(82, 42, 88, 42, 'f'); // Lowered overhead platform #1 (easier jump under ceiling!)
    fillRect(98, 42, 104, 42, 'f'); // Lowered overhead platform #2 (easier jump under ceiling!)

    // Stairs leading toward Vertical Elevator & 2-Tier PZ01/PZ02 Puzzle Alcove
    for (let s = 0; s < 5; s++) {
      fillRect(110 + s, 48 - s, 110 + s, 48, 'j');
    }

    // 2-Tier Puzzle Alcove (cols 126..150)
    // - Upper tier (PZ02 German): floor row 41, ceiling row 34 -> 6 rows (96px) tall!
    // - Lower tier (PZ01 Math):   floor row 49, ceiling row 41 -> 7 rows (112px) tall!
    fillRect(126, 41, 156, 41, 'f'); // Extended right past PZ02 lock header so both locks sit in stone!
    fillRect(150, 35, 150, 41, 'd');      // Right seal wall of upper PZ02 room

    // Dual Boss-Bridge Gates unlocked by PZ01 & PZ02!
    fillRect(151, 42, 151, 48, 'K');      // PZ01 Gate
    fillRect(155, 42, 155, 48, 'K');      // PZ02 Gate

    // Supply blocks right before the Boss Arena (checkpoint sits at col 158!)
    setTile(162, 45, '?');
    setTile(163, 45, 'P');

    // Gentle steps onto Boss Lava Bridge (row 47)
    setTile(165, 48, 'j');
    setTile(166, 48, 'j');
    setTile(166, 47, 'j');
    setTile(167, 48, 'j');
    setTile(167, 47, 'j');

    // Boss Lava Bridge & Rescue Chamber (Béla waits behind right gate!)
    fillRect(168, 47, 206, 47, 'f');      // Main bridge + Béla sanctuary floor
    fillRect(168, 48, 168, 50, 'd');      // Left stone pier
    fillRect(169, 49, 197, 49, 'V');      // Boiling lava under the bridge!
    fillRect(169, 50, 197, 50, 'v');
    fillRect(198, 48, 198, 50, 'd');      // Right stone pier
    fillRect(198, 48, 206, 50, 'd');      // Solid stone foundation under Béla

    // =========================================================
    // COLLECTIBLE COINS
    // =========================================================
    const coins = [
      // Floor 1 — Castle Hall
      [30, 22], [32, 22], [34, 22],
      [44, 30], [46, 30], [50, 30],
      [130, 22], [132, 22], [134, 22],
      [148, 30], [150, 30], [152, 30],
      // Floor 1 — Upper Right COIN + 1UP Treasure Room!
      [187, 22], [188, 22], [189, 22], [190, 22], [191, 22], [192, 22],
      [187, 20], [188, 20], [189, 20], [190, 20], [191, 20], [192, 20],
      // Floor 2 — Battlements
      [165, 8], [169, 8], [144, 8], [146, 8],
      [120, 8], [122, 8], [98, 8], [100, 8],
      [38, 8], [42, 8], [44, 8],
      // Floor 0 — Dungeon
      [35, 37], [37, 37], [39, 37],
      [66, 37], [68, 37],
      [85, 40], [101, 40],
      [118, 42], [119, 41], [121, 41]
    ];

    // =========================================================
    // ENEMIES (patrolling outside puzzle zones & boss bridge)
    // =========================================================
    const enemies = [
      // Floor 1 — Castle Hall
      { kind: 'stomper', col: 46, row: 23 },
      { kind: 'shell',   col: 62, row: 31 },
      { kind: 'stomper', col: 144, row: 23 },
      { kind: 'hopper',  col: 156, row: 31 },
      // Floor 2 — Battlements
      { kind: 'stomper', col: 168, row: 14 },
      { kind: 'shell',   col: 144, row: 14 },
      { kind: 'stomper', col: 112, row: 14 },
      { kind: 'hopper',  col: 42, row: 14 },
      // Floor 0 — Dungeon
      { kind: 'stomper', col: 40, row: 43 },
      { kind: 'shell',   col: 50, row: 48 },
      { kind: 'stomper', col: 66, row: 48 }
    ];

    // =========================================================
    // INTERACTIVE WARP DOORS (reusable js/warp_door.js!)
    // =========================================================
    const warpDoors = [
      // Floor 1 Right Exit (Castle Door UP) <-> Floor 2 Right Balcony Arrival (Tower Door DOWN)
      { id: 'D_F1_TO_F2', style: 'castle',  dir: 'up',   srcCol: 196, srcRow: 31, dstCol: 196, dstRow: 11 },
      { id: 'D_F2_TO_F1', style: 'tower',   dir: 'down', srcCol: 196, srcRow: 11, dstCol: 196, dstRow: 31 },
      // Floor 2 Left Exit (Tower Door DOWN) <-> Floor 0 Left Arrival (Dungeon Portcullis UP)
      { id: 'D_F2_TO_F0', style: 'tower',   dir: 'down', srcCol: 10,  srcRow: 14, dstCol: 8,   dstRow: 48 },
      { id: 'D_F0_TO_F2', style: 'dungeon', dir: 'up',   srcCol: 8,   srcRow: 48, dstCol: 10,  dstRow: 14 }
    ];

    // =========================================================
    // DUCKABLE FLYING ARROWS (reusable js/arrow_hazard.js!)
    // Floor 2 lower & upper sub-levels — tuned gently, crouch safe,
    // and PZ2 bunker (cols 53..79) is a full arrow-free safe zone!
    // =========================================================
    const arrowLanes = [
      {
        id: 'F2_LOW',
        floorRow: 15,
        minCol: 24,
        maxCol: 180,
        dir: 'random',
        speed: 105,
        minDelay: 4.0,
        maxDelay: 6.5,
        initialDelay: 2.8,
        telegraphSec: 0.95,
        maxActive: 1,
        safeZones: [{ minCol: 53, maxCol: 79, minRow: 9, maxRow: 16 }]
      },
      {
        id: 'F2_HIGH',
        floorRow: 10,
        minCol: 28,
        maxCol: 176,
        dir: 'random',
        speed: 100,
        minDelay: 4.6,
        maxDelay: 7.2,
        initialDelay: 4.4,
        telegraphSec: 0.95,
        maxActive: 1,
        safeZones: [{ minCol: 53, maxCol: 79, minRow: 9, maxRow: 16, blockArrows: false }]
      }
    ];

    // =========================================================
    // VERTICAL MOVING STONE ELEVATOR (Floor 0 -> PZ01 / PZ02 Alcove)
    // =========================================================
    const movingPlatforms = [
      { col: 120, row: 46, widthTiles: 3, dxTiles: 0, dyTiles: -6, speed: 46, pauseSec: 0.7, phase: 0, style: 'stone' }
    ];

    // =========================================================
    // 360° ROTATING FIREBARS (Floor 2 Rooftop & Floor 0 Dungeon)
    // =========================================================
    const rotatingHazards = [
      // Floor 2 — Battlements
      { col: 132, row: 14, kind: 'firebar', segments: 6, spacing: 8, speed:  2.10, startAngle: 0 },
      { col: 108, row: 14, kind: 'firebar', segments: 6, spacing: 8, speed: -2.15, startAngle: Math.PI / 2 },
      { col: 121, row: 10, kind: 'firebar', segments: 8, spacing: 8, speed:  2.20, startAngle: 0 },
      { col: 99,  row: 10, kind: 'firebar', segments: 8, spacing: 8, speed: -2.15, startAngle: Math.PI },
      { col: 35,  row: 10, kind: 'firebar', segments: 8, spacing: 8, speed:  2.20, startAngle: 0 },
      { col: 45,  row: 10, kind: 'firebar', segments: 8, spacing: 8, speed: -2.25, startAngle: Math.PI / 2 },
      // Floor 0 — Dungeon Gauntlet & Lava Pools
      { col: 36,  row: 44, kind: 'firebar', segments: 6, spacing: 8, speed:  2.20, startAngle: 0 },
      { col: 56,  row: 44, kind: 'firebar', segments: 6, spacing: 8, speed: -2.20, startAngle: Math.PI },
      { col: 44,  row: 48, kind: 'firebar', segments: 6, spacing: 8, speed:  2.25, startAngle: Math.PI / 2 },
      { col: 37,  row: 39, kind: 'firebar', segments: 5, spacing: 8, speed: -2.15, startAngle: 0 },
      { col: 58,  row: 39, kind: 'firebar', segments: 5, spacing: 8, speed:  2.15, startAngle: Math.PI / 2 },
      { col: 85,  row: 42, kind: 'firebar', segments: 5, spacing: 8, speed:  2.25, startAngle: 0 },
      { col: 101, row: 42, kind: 'firebar', segments: 5, spacing: 8, speed: -2.25, startAngle: Math.PI }
    ];

    // =========================================================
    // BOUNCING LAVA FIREBALLS (Floor 0 Lava Pools)
    // =========================================================
    const lavaBubbles = [
      { col: 80,  baseRow: 49, jumpHeight: 68, waitSec: 1.35, phase: 0.2 }, // Single gentler fireball in Pool #1!
      { col: 91,  baseRow: 49, jumpHeight: 74, waitSec: 1.10, phase: 0.4 },
      { col: 100, baseRow: 49, jumpHeight: 66, waitSec: 1.20, phase: 1.2 },
      { col: 106, baseRow: 49, jumpHeight: 72, waitSec: 1.15, phase: 0.6 }
    ];

    // =========================================================
    // DECORATIVE PROPS (Columns, Hallway Symmetry, Torches & Weapon Stands)
    // Floor 1 Hallway Sequence: window -> armor -> door -> armor -> window
    // =========================================================
    const decorProps = [];

    // Floor 1 dividing stone columns (4 tall columns spanning both stories)
    for (const c of [24, 72, 120, 166]) {
      decorProps.push({ kind: 'castleColumn', x: c * 16 + 8, y: 32 * 16 + 2, height: 236 });
    }

    // Helper: stamp exact window - armor - door - armor - window symmetry in a room!
    function addHallSequence(startCol, endCol, groundRow, winKind, doorKind, armA, armB) {
      const span = endCol - startCol;
      const y = groundRow * 16 + 2;
      decorProps.push({ kind: winKind,  x: (startCol + span * 0.14) * 16, y: y - 16, height: 48 });
      decorProps.push({ kind: armA,     x: (startCol + span * 0.32) * 16, y, height: 68 });
      decorProps.push({ kind: doorKind, x: (startCol + span * 0.50) * 16, y, height: 64 });
      decorProps.push({ kind: armB,     x: (startCol + span * 0.68) * 16, y, height: 68 });
      decorProps.push({ kind: winKind,  x: (startCol + span * 0.86) * 16, y: y - 16, height: 48 });
    }

    // Room 1 (upper & lower)
    addHallSequence(26, 70, 24, 'window1', 'castleDoor1', 'armor1', 'armor2');
    addHallSequence(26, 70, 32, 'window3', 'castleDoor2', 'armor2', 'armor3');
    // Room 3 (upper & lower)
    addHallSequence(122, 164, 24, 'window2', 'castleDoor3', 'armor3', 'armor1');
    addHallSequence(122, 164, 32, 'window1', 'castleDoor1', 'armor1', 'armor2');

    // Extra hallway accent beside puzzle room
    decorProps.push({ kind: 'armor1', x: 109 * 16, y: 24 * 16 + 2, height: 68 });
    decorProps.push({ kind: 'window2', x: 114 * 16, y: 24 * 16 - 14, height: 48 });
    decorProps.push({ kind: 'armor3', x: 111 * 16, y: 32 * 16 + 2, height: 68 });

    // Floor 2 — Decorative Weapon Stands along the battlements!
    const weaponPlacements = [
      ['weapon1', 176, 15], ['weapon2', 155, 15], ['weapon3', 136, 15],
      ['weapon4', 121, 10], ['weapon5', 99, 10],  ['weapon6', 82, 15],
      ['weapon2', 49, 15],  ['weapon1', 26, 15]
    ];
    for (const [kind, col, gr] of weaponPlacements) {
      decorProps.push({ kind, x: col * 16 + 8, y: gr * 16 + 2, height: 34 });
    }

    // Floor 0 — Dungeon Columns, Decorative Doors & Animated Flickering Torches!
    for (const c of [26, 72, 118, 156, 174, 192]) {
      decorProps.push({ kind: 'castleColumn', x: c * 16 + 8, y: 49 * 16 + 2, height: 236 });
    }
    decorProps.push({ kind: 'dungeonDoor1', x: 32 * 16, y: 49 * 16 + 2, height: 60 });
    decorProps.push({ kind: 'dungeonDoor2', x: 146 * 16, y: 49 * 16 + 2, height: 60 });
    // Dungeon Knight Armor statues (including one guarding Béla's chamber!)
    decorProps.push({ kind: 'armor1', x: 13 * 16, y: 49 * 16 + 2, height: 68 });
    decorProps.push({ kind: 'armor3', x: 47 * 16, y: 49 * 16 + 2, height: 68 });
    decorProps.push({ kind: 'armor2', x: 125 * 16, y: 49 * 16 + 2, height: 68 });
    decorProps.push({ kind: 'armor3', x: 161 * 16, y: 49 * 16 + 2, height: 68 });
    decorProps.push({ kind: 'armor1', x: 200 * 16, y: 47 * 16 + 2, height: 68 });
    // Explicitly positioned torches so none sit behind platforms or stairs!
    const torchPlacements = [
      [12, 45 * 16 + 4], [22, 45 * 16 + 4],
      [38, 42 * 16 + 10], [52, 42 * 16 + 10], // Above mid-platform, safely below upper platform!
      [68, 45 * 16 + 4],
      [86, 46 * 16 + 4], // Under lowered lava platform #1!
      [96, 45 * 16 + 4],
      [114, 42 * 16], // Above top step of stairs!
      [134, 45 * 16 + 4], [148, 45 * 16 + 4],
      [160, 44 * 16 + 4], [171, 44 * 16 + 4], [179, 44 * 16 + 4],
      [187, 44 * 16 + 4], [195, 44 * 16 + 4], [203, 44 * 16 + 4]
    ];
    torchPlacements.forEach(([col, ty], i) => {
      decorProps.push({ kind: 'torch', x: col * 16 + 8, y: ty, height: 38, phase: i * 1.3 });
    });

    // =========================================================
    // 5 WOODEN GATES (linked to the 5 castle puzzles!)
    // =========================================================
    const woodenGates = [
      { id: 'PZ1-1', label: 'PZ1-1', col: 183, lockRow: 24, topRow: 25, bottomRow: 31 },
      { id: 'PZ1-2', label: 'PZ1-2', col: 183, lockRow: 17, topRow: 18, bottomRow: 23 },
      { id: 'PZ2',   label: 'PZ2',   col: 20,  lockRow: 8,  topRow: 9,  bottomRow: 14 },
      { id: 'PZ01',  label: 'PZ01',  col: 151, lockRow: 41, topRow: 42, bottomRow: 48 },
      { id: 'PZ02',  label: 'PZ02',  col: 155, lockRow: 41, topRow: 42, bottomRow: 48 }
    ];

    // =========================================================
    // 5 PUZZLES (Floor 1: Math+German | Floor 2: Math | Floor 0: Math+German)
    // =========================================================
    const mathPuzzles = [
      // Floor 1 Upper: PZ1-1 (Math) -> opens lower main EXIT gate to Floor 2!
      {
        id: 'PZ1-1',
        label: 'PZ1-1',
        signCol: 78,
        signRow: 23,
        blockCols: [84, 86, 88, 90],
        resetCol: 92,
        blockRow: 20,
        revealTiles: gateRevealTiles(183, 25, 31),
        rewardExtraLife: false
      },
      // Floor 1 Lower: PZ1-2 (German) -> board close to blocks & blocks raised 1 row!
      {
        id: 'PZ1-2',
        type: 'german',
        label: 'PZ1-2',
        signCol: 87,
        signRow: 25.2,
        useSignCol: true,
        useSignRow: true,
        hdSignCol: 87,
        hdGroundRow: 32,
        hdTuckY: 5,
        hdSignHeight: 106,
        blockCols: [91, 93, 95],
        blockRow: 28,
        targetCount: 3,
        revealTiles: gateRevealTiles(183, 18, 23),
        rewardExtraLife: false
      },
      // Floor 2 Central Bunker: PZ2 (Math) -> opens far-left gate to Floor 0!
      {
        id: 'PZ2',
        label: 'PZ2',
        signCol: 59,
        signRow: 14,
        blockCols: [63, 65, 67, 69],
        resetCol: 71,
        blockRow: 11,
        revealTiles: gateRevealTiles(20, 9, 14),
        rewardExtraLife: false
      },
      // Floor 0 Lower Alcove: PZ01 (Math) -> opens Gate #1 before Boss Bridge!
      {
        id: 'PZ01',
        label: 'PZ01',
        signCol: 128,
        signRow: 48,
        blockCols: [133, 135, 137, 139],
        resetCol: 141,
        blockRow: 45,
        revealTiles: gateRevealTiles(151, 42, 48),
        rewardExtraLife: false
      },
      // Floor 0 Upper Alcove: PZ02 (German) -> board closer to blocks!
      {
        id: 'PZ02',
        type: 'german',
        label: 'PZ02',
        signCol: 133,
        signRow: 35.6,
        useSignCol: true,
        useSignRow: true,
        hdSignCol: 133,
        hdGroundRow: 41,
        hdTuckY: 5,
        hdSignHeight: 96,
        blockCols: [137, 139, 141],
        blockRow: 38,
        targetCount: 3,
        revealTiles: gateRevealTiles(155, 42, 48),
        rewardExtraLife: false
      }
    ];

    // =========================================================
    // EXTRA LIFE (Floor 1 Upper Right Treasure Chamber)
    // =========================================================
    const extraLives = [
      { id: 'L4_1UP', col: 196, row: 21 }
    ];

    // =========================================================
    // KING CHESTNUT BOSS ARENA (Floor 0 Lava Bridge -> Rescue BÉLA!)
    // =========================================================
    const bossFight = {
      id: 'KING_CHESTNUT',
      name: 'KING CHESTNUT',
      arenaLeftCol: 170,
      arenaRightCol: 196,
      bridgeRow: 47,
      gateTopRow: 35,
      bossStartCol: 188,
      maxHp: 6,
      rescueCol: 202,
      rescueRow: 46,
      rescueName: 'BÉLA'
    };

    return {
      name: 'WORLD 1-4',
      subtitle: "WORLD 1-4 — KING CHESTNUT'S CASTLE",
      floorLabels: ['FLOOR 2 — BATTLEMENTS', 'FLOOR 1 — CASTLE HALL', 'FLOOR 0 — DUNGEON'],
      floorThemes: ['castle_deck', 'castle_inside', 'castle_dungeon'],
      tileSize: 16,
      rows: ROWS,
      cols: COLS,
      floors: 3,
      floorHeightTiles: FLOOR_H,
      grid,
      coins,
      enemies,
      roadworksSigns: [],
      pipeSigns: [],
      decorProps,
      krakens: [],
      warpPipes: [],
      warpDoors,
      arrowLanes,
      pizzaLaunchers: [],
      movingPlatforms,
      rotatingHazards,
      lavaBubbles,
      woodenGates,
      mathPuzzles,
      extraLives,
      bossFight,
      spawn: { col: 3, row: 30 },
      checkpoints: [
        { col: 191, row: 11 }, // Floor 2 balcony right out of Tower Door!
        { col: 11,  row: 48 }, // Floor 0 dungeon entrance right out of Dungeon Door!
        { col: 158, row: 48 }  // Floor 0 right before King Chestnut boss bridge!
      ],
      checkpoint: { col: 158, row: 48 },
      flagpoleCol: -999,
      groundRow: 49,
      castleStyle: 'boss'
    };
  }

  const root = typeof window !== 'undefined' ? window : globalThis;
  root.LEVEL_4 = { build };
})();
