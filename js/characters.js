/**
 * Character configuration — easy to customize with your nephews' real names,
 * favorite colors, hair styles, and catchphrases later!
 */
window.CHARACTERS = [
  {
    id: 'broA',
    slot: 0,
    name: 'Miksa',
    title: 'Splash Jumper',
    baselineName: '2x Jump + Punch',
    powerupName: 'Waterpolo Ball',
    powerupKey: 'waterpolo',
    noCap: true,
    // 16-bit palette matching Miksa (red "M" shirt + blue jeans + dark-brown hair)
    palette: {
      cap: '#ff4d5a',
      capDark: '#a31b27',
      shirt: '#e63946',
      overalls: '#2b6cb0',
      overallsDark: '#1d4c85',
      skin: '#ffd1a9',
      skinShade: '#e6a57e',
      hair: '#4a2c16',
      shoes: '#d62839',
      accent: '#ffffff',
      // Powered-up Waterpolo look (blue/yellow swim accents & goggles!)
      powerCap: '#1d9bf0',
      powerCapDark: '#0f5c9e',
      powerShirt: '#e63946',
      powerOveralls: '#2b6cb0',
      powerAccent: '#ffe033'
    },
    stats: {
      maxWalkSpeed: 118,
      maxRunSpeed: 178,
      jumpVelocity: -322,
      doubleJumpVelocity: -292,
      punchDuration: 0.20,
      punchCooldown: 0.28,
      gravity: 900
    }
  },
  {
    id: 'broB',
    slot: 1,
    name: 'Marci',
    title: 'Comic Dasher',
    baselineName: 'Dash + Climb',
    powerupName: 'Comic Ant Hero',
    powerupKey: 'antHero',
    noCap: true,
    // 16-bit palette matching Marci (blue "M" shirt + black trousers + warm-brown hair)
    palette: {
      cap: '#4da3ff',
      capDark: '#1d4ed8',
      shirt: '#2563eb',
      overalls: '#272a36',
      overallsDark: '#161822',
      skin: '#ffd1a9',
      skinShade: '#e6a57e',
      hair: '#8c6239',
      shoes: '#2563eb',
      accent: '#ffffff',
      // Powered-up Comic Ant Hero look (heroic cape + blue M shirt + black trousers!)
      powerCap: '#ff9f1c',
      powerCapDark: '#c96a00',
      powerShirt: '#2563eb',
      powerOveralls: '#272a36',
      powerAccent: '#ffe033'
    },
    stats: {
      maxWalkSpeed: 122,
      maxRunSpeed: 184,
      jumpVelocity: -318,
      dashSpeed: 315,
      dashDuration: 0.19,
      dashCooldown: 0.42,
      gravity: 900
    }
  }
];
