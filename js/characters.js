/**
 * Character configuration — easy to customize with your nephews' real names,
 * favorite colors, hair styles, and catchphrases later!
 */
window.CHARACTERS = [
  {
    id: 'broA',
    slot: 0,
    name: 'BRO A',
    title: 'Splash Jumper',
    baselineName: '2x Jump + Punch',
    powerupName: 'Waterpolo Ball',
    powerupKey: 'waterpolo',
    // 16-bit palette (swap colors anytime!)
    palette: {
      cap: '#e63946',
      capDark: '#a31b27',
      shirt: '#e63946',
      overalls: '#276fbf',
      overallsDark: '#194a85',
      skin: '#ffd1a9',
      skinShade: '#e6a57e',
      hair: '#5c3317',
      shoes: '#6b3e26',
      accent: '#ffd166',
      // Powered-up Waterpolo look (blue/yellow swim cap & goggles!)
      powerCap: '#1d9bf0',
      powerCapDark: '#0f5c9e',
      powerShirt: '#f9f9fb',
      powerOveralls: '#1d9bf0',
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
    name: 'BRO B',
    title: 'Comic Dasher',
    baselineName: 'Dash + Climb',
    powerupName: 'Comic Ant Hero',
    powerupKey: 'antHero',
    // 16-bit palette (swap colors anytime!)
    palette: {
      cap: '#2ec45c',
      capDark: '#19873b',
      shirt: '#2ec45c',
      overalls: '#334ea8',
      overallsDark: '#1f3273',
      skin: '#ffd1a9',
      skinShade: '#e6a57e',
      hair: '#3d2314',
      shoes: '#5a321e',
      accent: '#ffe46b',
      // Powered-up Comic Ant Hero look (heroic crimson/gold comic style!)
      powerCap: '#ff9f1c',
      powerCapDark: '#c96a00',
      powerShirt: '#fff7d6',
      powerOveralls: '#d62839',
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
