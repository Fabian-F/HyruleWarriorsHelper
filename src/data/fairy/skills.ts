import type { FairySkillDefinition } from '../../domain/fairy/fairy-catalog.model';
export const fairySkills = [
  {
    id: 'dream-sphere',
    name: 'Dream Sphere',
    description: 'Creates a shock wave that momentarily stops enemy movement.',
    usage: '1-3 times.',
    requirements: [
      {
        trait: 'smiley',
        minimum: 50,
      },
      {
        trait: 'valiant',
        minimum: 50,
      },
    ],
    source: {
      sheet: 'Fairy Skills',
      row: 17,
    },
  },
  {
    id: 'elemental-magician',
    name: 'Elemental Magician',
    description: "Weapon's attribute is overwritten by the fairy's main attribute.",
    usage: 'Time-based.',
    requirements: [
      {
        trait: 'aspiring',
        minimum: 125,
      },
      {
        trait: 'eager',
        minimum: 100,
      },
      {
        trait: 'relaxed',
        minimum: 100,
      },
    ],
    source: {
      sheet: 'Fairy Skills',
      row: 28,
    },
  },
  {
    id: 'extreme-crush',
    name: 'Extreme Crush',
    description: 'Creates a shock wave that knocks down surrounding enemies.',
    usage: '1-3 times.',
    requirements: [
      {
        trait: 'friendly',
        minimum: 200,
      },
      {
        trait: 'smiley',
        minimum: 225,
      },
      {
        trait: 'sparkly',
        minimum: 200,
      },
      {
        trait: 'valiant',
        minimum: 225,
      },
    ],
    source: {
      sheet: 'Fairy Skills',
      row: 37,
    },
  },
  {
    id: 'extreme-crush-plus',
    name: 'Extreme Crush+',
    description: 'Creates a shock wave that knocks down nearby enemies.',
    usage: '3-5 times.',
    requirements: [
      {
        trait: 'friendly',
        minimum: 225,
      },
      {
        trait: 'resolute',
        minimum: 200,
      },
      {
        trait: 'smiley',
        minimum: 255,
      },
      {
        trait: 'sparkly',
        minimum: 225,
      },
      {
        trait: 'valiant',
        minimum: 225,
      },
    ],
    source: {
      sheet: 'Fairy Skills',
      row: 49,
    },
  },
  {
    id: 'extreme-evasion',
    name: 'Extreme Evasion',
    description: 'Creates a shock wave that makes enemies trip when evading.',
    usage: 'Time-based.',
    requirements: [
      {
        trait: 'eager',
        minimum: 100,
      },
      {
        trait: 'sparkly',
        minimum: 125,
      },
      {
        trait: 'valiant',
        minimum: 100,
      },
    ],
    source: {
      sheet: 'Fairy Skills',
      row: 22,
    },
  },
  {
    id: 'extreme-gusts',
    name: 'Extreme Gusts',
    description: 'Creates a shock wave that makes enemies get blown away when running.',
    usage: 'Time-based.',
    requirements: [
      {
        trait: 'friendly',
        minimum: 75,
      },
      {
        trait: 'valiant',
        minimum: 50,
      },
    ],
    source: {
      sheet: 'Fairy Skills',
      row: 20,
    },
  },
  {
    id: 'fill-magic',
    name: 'Fill Magic',
    description: 'Makes hearts restore your Magic gauge as well.',
    usage: 'Time-based.',
    requirements: [
      {
        trait: 'dizzy',
        minimum: 75,
      },
      {
        trait: 'sparkly',
        minimum: 50,
      },
    ],
    source: {
      sheet: 'Fairy Skills',
      row: 12,
    },
  },
  {
    id: 'fill-special-attack',
    name: 'Fill Special Attack',
    description: 'Makes hearts restore your Special Attack gauge as well.',
    usage: 'Time-based.',
    requirements: [
      {
        trait: 'sparkly',
        minimum: 50,
      },
      {
        trait: 'valiant',
        minimum: 75,
      },
    ],
    source: {
      sheet: 'Fairy Skills',
      row: 11,
    },
  },
  {
    id: 'food-master',
    name: 'Food Master',
    description: 'Increases Food drop rate.',
    usage: 'Time-based.',
    requirements: [
      {
        trait: 'aspiring',
        minimum: 200,
      },
      {
        trait: 'eager',
        minimum: 225,
      },
      {
        trait: 'relaxed',
        minimum: 225,
      },
      {
        trait: 'resolute',
        minimum: 200,
      },
    ],
    source: {
      sheet: 'Fairy Skills',
      row: 34,
    },
  },
  {
    id: 'food-master-plus',
    name: 'Food Master+',
    description: 'Increases Food drop rate.',
    usage: '3 times + time-based.',
    requirements: [
      {
        trait: 'aspiring',
        minimum: 225,
      },
      {
        trait: 'eager',
        minimum: 255,
      },
      {
        trait: 'relaxed',
        minimum: 225,
      },
      {
        trait: 'resolute',
        minimum: 225,
      },
      {
        trait: 'valiant',
        minimum: 200,
      },
    ],
    source: {
      sheet: 'Fairy Skills',
      row: 44,
    },
  },
  {
    id: 'glass-cannon',
    name: 'Glass Cannon',
    description: 'Increases attack damage, but reduces your health and defenses to 1 hit.',
    usage: 'Time-based.',
    requirements: [
      {
        trait: 'dizzy',
        minimum: 225,
      },
      {
        trait: 'friendly',
        minimum: 225,
      },
      {
        trait: 'resolute',
        minimum: 200,
      },
      {
        trait: 'sparkly',
        minimum: 200,
      },
    ],
    source: {
      sheet: 'Fairy Skills',
      row: 38,
    },
  },
  {
    id: 'hard-worker',
    name: 'Hard Worker',
    description: 'Replenishes hearts when health reaches 0.',
    usage: 'Automatic.',
    requirements: [
      {
        trait: 'resolute',
        minimum: 50,
      },
      {
        trait: 'sparkly',
        minimum: 75,
      },
    ],
    source: {
      sheet: 'Fairy Skills',
      row: 16,
    },
  },
  {
    id: 'health-regain',
    name: 'Health Regain',
    description: 'Replenishes health.',
    usage: 'Once.',
    requirements: [
      {
        trait: 'eager',
        minimum: 50,
      },
      {
        trait: 'resolute',
        minimum: 75,
      },
    ],
    source: {
      sheet: 'Fairy Skills',
      row: 19,
    },
  },
  {
    id: 'health-sponge',
    name: 'Health Sponge',
    description: 'Restores health every time you inflict damage on enemies.',
    usage: 'Time-based.',
    requirements: [
      {
        trait: 'dizzy',
        minimum: 100,
      },
      {
        trait: 'friendly',
        minimum: 100,
      },
      {
        trait: 'sparkly',
        minimum: 125,
      },
    ],
    source: {
      sheet: 'Fairy Skills',
      row: 29,
    },
  },
  {
    id: 'heart-bonds',
    name: 'Heart Bonds',
    description: "Health replenishes according to the fairy's Trust.",
    usage: '1-3 times.',
    requirements: [
      {
        trait: 'eager',
        minimum: 75,
      },
      {
        trait: 'friendly',
        minimum: 50,
      },
    ],
    source: {
      sheet: 'Fairy Skills',
      row: 13,
    },
  },
  {
    id: 'invincible-weakling',
    name: 'Invincible Weakling',
    description: 'Makes you invincible, but decreases your attack damage.',
    usage: 'Time-based.',
    requirements: [
      {
        trait: 'resolute',
        minimum: 75,
      },
      {
        trait: 'smiley',
        minimum: 50,
      },
    ],
    source: {
      sheet: 'Fairy Skills',
      row: 18,
    },
  },
  {
    id: 'keep-keeper',
    name: 'Keep Keeper',
    description: 'Attack damage increases when inside keeps.',
    usage: 'Time-based.',
    requirements: [
      {
        trait: 'resolute',
        minimum: 100,
      },
      {
        trait: 'smiley',
        minimum: 100,
      },
      {
        trait: 'valiant',
        minimum: 125,
      },
    ],
    source: {
      sheet: 'Fairy Skills',
      row: 24,
    },
  },
  {
    id: 'magic-bonds',
    name: 'Magic Bonds',
    description: "Magic gauge replenishes according to the fairy's Trust.",
    usage: '1-3 times.',
    requirements: [
      {
        trait: 'dizzy',
        minimum: 75,
      },
      {
        trait: 'eager',
        minimum: 50,
      },
    ],
    source: {
      sheet: 'Fairy Skills',
      row: 15,
    },
  },
  {
    id: 'magic-fountain',
    name: 'Magic Fountain',
    description: 'Magic gauge stays maxed out.',
    usage: 'Time-based.',
    requirements: [
      {
        trait: 'eager',
        minimum: 225,
      },
      {
        trait: 'relaxed',
        minimum: 200,
      },
      {
        trait: 'shrewd',
        minimum: 225,
      },
      {
        trait: 'valiant',
        minimum: 200,
      },
    ],
    source: {
      sheet: 'Fairy Skills',
      row: 40,
    },
  },
  {
    id: 'magic-fountain-plus',
    name: 'Magic Fountain+',
    description: 'Magic gauge is always full.',
    usage: '3 times + time-based.',
    requirements: [
      {
        trait: 'aspiring',
        minimum: 200,
      },
      {
        trait: 'eager',
        minimum: 225,
      },
      {
        trait: 'relaxed',
        minimum: 225,
      },
      {
        trait: 'shrewd',
        minimum: 255,
      },
      {
        trait: 'valiant',
        minimum: 225,
      },
    ],
    source: {
      sheet: 'Fairy Skills',
      row: 48,
    },
  },
  {
    id: 'magic-sponge',
    name: 'Magic Sponge',
    description: 'Replenishes Magic gauge every time you inflict damage on enemies.',
    usage: 'Time-based.',
    requirements: [
      {
        trait: 'eager',
        minimum: 100,
      },
      {
        trait: 'relaxed',
        minimum: 100,
      },
      {
        trait: 'shrewd',
        minimum: 125,
      },
    ],
    source: {
      sheet: 'Fairy Skills',
      row: 31,
    },
  },
  {
    id: 'marathon-runner',
    name: 'Marathon Runner',
    description: 'Allows you and allied players to move from one place to another much faster.',
    usage: 'Time-based.',
    requirements: [
      {
        trait: 'friendly',
        minimum: 125,
      },
      {
        trait: 'smiley',
        minimum: 100,
      },
      {
        trait: 'sparkly',
        minimum: 100,
      },
    ],
    source: {
      sheet: 'Fairy Skills',
      row: 27,
    },
  },
  {
    id: 'material-master',
    name: 'Material Master',
    description: 'Increases material drop rate.',
    usage: 'Time-based.',
    requirements: [
      {
        trait: 'aspiring',
        minimum: 225,
      },
      {
        trait: 'relaxed',
        minimum: 200,
      },
      {
        trait: 'resolute',
        minimum: 225,
      },
      {
        trait: 'valiant',
        minimum: 200,
      },
    ],
    source: {
      sheet: 'Fairy Skills',
      row: 35,
    },
  },
  {
    id: 'material-master-plus',
    name: 'Material Master+',
    description: 'Increases material drop rate.',
    usage: '3 times + time-based.',
    requirements: [
      {
        trait: 'aspiring',
        minimum: 225,
      },
      {
        trait: 'relaxed',
        minimum: 225,
      },
      {
        trait: 'resolute',
        minimum: 255,
      },
      {
        trait: 'smiley',
        minimum: 200,
      },
      {
        trait: 'valiant',
        minimum: 225,
      },
    ],
    source: {
      sheet: 'Fairy Skills',
      row: 45,
    },
  },
  {
    id: 'repair-technician',
    name: 'Repair Technician',
    description: 'Replenish allied Keep gauges while inside allied keeps.',
    usage: 'Once.',
    requirements: [
      {
        trait: 'friendly',
        minimum: 100,
      },
      {
        trait: 'resolute',
        minimum: 125,
      },
      {
        trait: 'sparkly',
        minimum: 100,
      },
    ],
    source: {
      sheet: 'Fairy Skills',
      row: 26,
    },
  },
  {
    id: 'rupee-master',
    name: 'Rupee Master',
    description: 'Increases Rupees gained from defeating enemies.',
    usage: 'Time-based.',
    requirements: [
      {
        trait: 'friendly',
        minimum: 100,
      },
      {
        trait: 'relaxed',
        minimum: 125,
      },
      {
        trait: 'shrewd',
        minimum: 100,
      },
    ],
    source: {
      sheet: 'Fairy Skills',
      row: 33,
    },
  },
  {
    id: 'rupee-master-plus',
    name: 'Rupee Master+',
    description: 'Increases Rupees gained from defeating enemies.',
    usage: '2 times + time-based.',
    requirements: [
      {
        trait: 'dizzy',
        minimum: 200,
      },
      {
        trait: 'friendly',
        minimum: 200,
      },
      {
        trait: 'relaxed',
        minimum: 225,
      },
      {
        trait: 'shrewd',
        minimum: 200,
      },
    ],
    source: {
      sheet: 'Fairy Skills',
      row: 43,
    },
  },
  {
    id: 'special-bonds',
    name: 'Special Bonds',
    description: "Special Attack gauge replenishes according to the fairy's Trust.",
    usage: '1-3 times.',
    requirements: [
      {
        trait: 'friendly',
        minimum: 50,
      },
      {
        trait: 'smiley',
        minimum: 75,
      },
    ],
    source: {
      sheet: 'Fairy Skills',
      row: 14,
    },
  },
  {
    id: 'special-fountain',
    name: 'Special Fountain',
    description: 'Replenishes the Special Attack gauge and prevents it from emptying.',
    usage: 'Time-based.',
    requirements: [
      {
        trait: 'eager',
        minimum: 200,
      },
      {
        trait: 'resolute',
        minimum: 200,
      },
      {
        trait: 'sparkly',
        minimum: 225,
      },
      {
        trait: 'valiant',
        minimum: 225,
      },
    ],
    source: {
      sheet: 'Fairy Skills',
      row: 39,
    },
  },
  {
    id: 'special-fountain-plus',
    name: 'Special Fountain+',
    description: 'Replenishes the Special Attack gauge and prevents it from emptying.',
    usage: '3 times + time-based.',
    requirements: [
      {
        trait: 'aspiring',
        minimum: 200,
      },
      {
        trait: 'eager',
        minimum: 225,
      },
      {
        trait: 'resolute',
        minimum: 225,
      },
      {
        trait: 'sparkly',
        minimum: 255,
      },
      {
        trait: 'valiant',
        minimum: 225,
      },
    ],
    source: {
      sheet: 'Fairy Skills',
      row: 47,
    },
  },
  {
    id: 'special-regain',
    name: 'Special Regain',
    description: 'Replenishes Special Attack gauge.',
    usage: 'Once.',
    requirements: [
      {
        trait: 'friendly',
        minimum: 100,
      },
      {
        trait: 'resolute',
        minimum: 100,
      },
      {
        trait: 'smiley',
        minimum: 125,
      },
    ],
    source: {
      sheet: 'Fairy Skills',
      row: 21,
    },
  },
  {
    id: 'special-sponge',
    name: 'Special Sponge',
    description: 'Replenishes Special Attack gauge every time you inflict damage on enemies.',
    usage: 'Time-based.',
    requirements: [
      {
        trait: 'aspiring',
        minimum: 100,
      },
      {
        trait: 'relaxed',
        minimum: 125,
      },
      {
        trait: 'valiant',
        minimum: 100,
      },
    ],
    source: {
      sheet: 'Fairy Skills',
      row: 30,
    },
  },
  {
    id: 'total-focus',
    name: 'Total Focus',
    description: 'Replenishes health, Special Attack, and Magic gauge when inside allied keeps.',
    usage: 'Time-based.',
    requirements: [
      {
        trait: 'eager',
        minimum: 125,
      },
      {
        trait: 'friendly',
        minimum: 100,
      },
      {
        trait: 'resolute',
        minimum: 100,
      },
    ],
    source: {
      sheet: 'Fairy Skills',
      row: 23,
    },
  },
  {
    id: 'wall-of-water',
    name: 'Wall of Water',
    description: 'A barrier appears that protects warriors from all damage.',
    usage: 'Once.',
    requirements: [
      {
        trait: 'smiley',
        minimum: 125,
      },
      {
        trait: 'sparkly',
        minimum: 100,
      },
      {
        trait: 'valiant',
        minimum: 100,
      },
    ],
    source: {
      sheet: 'Fairy Skills',
      row: 25,
    },
  },
  {
    id: 'wall-of-water-plus',
    name: 'Wall of Water+',
    description: 'A barrier appears that protects warriors from all damage.',
    usage: '2 times.',
    requirements: [
      {
        trait: 'aspiring',
        minimum: 200,
      },
      {
        trait: 'smiley',
        minimum: 225,
      },
      {
        trait: 'sparkly',
        minimum: 225,
      },
      {
        trait: 'valiant',
        minimum: 200,
      },
    ],
    source: {
      sheet: 'Fairy Skills',
      row: 41,
    },
  },
  {
    id: 'weapon-master',
    name: 'Weapon Master',
    description: 'Increases weapon drop rate.',
    usage: 'Time-based.',
    requirements: [
      {
        trait: 'eager',
        minimum: 200,
      },
      {
        trait: 'friendly',
        minimum: 225,
      },
      {
        trait: 'relaxed',
        minimum: 200,
      },
      {
        trait: 'shrewd',
        minimum: 225,
      },
    ],
    source: {
      sheet: 'Fairy Skills',
      row: 36,
    },
  },
  {
    id: 'weapon-master-plus',
    name: 'Weapon Master+',
    description: 'Increases weapon drop rate.',
    usage: '2 times + time-based.',
    requirements: [
      {
        trait: 'dizzy',
        minimum: 200,
      },
      {
        trait: 'eager',
        minimum: 225,
      },
      {
        trait: 'friendly',
        minimum: 255,
      },
      {
        trait: 'relaxed',
        minimum: 225,
      },
      {
        trait: 'shrewd',
        minimum: 225,
      },
    ],
    source: {
      sheet: 'Fairy Skills',
      row: 46,
    },
  },
  {
    id: 'xp-master',
    name: 'XP Master',
    description: 'Increases experience gained from defeating enemies.',
    usage: 'Time-based.',
    requirements: [
      {
        trait: 'dizzy',
        minimum: 125,
      },
      {
        trait: 'eager',
        minimum: 100,
      },
      {
        trait: 'resolute',
        minimum: 100,
      },
    ],
    source: {
      sheet: 'Fairy Skills',
      row: 32,
    },
  },
  {
    id: 'xp-master-plus',
    name: 'XP Master+',
    description: 'Increases experience gained from defeating enemies.',
    usage: '2 times + time-based.',
    requirements: [
      {
        trait: 'dizzy',
        minimum: 225,
      },
      {
        trait: 'eager',
        minimum: 200,
      },
      {
        trait: 'resolute',
        minimum: 225,
      },
      {
        trait: 'sparkly',
        minimum: 200,
      },
    ],
    source: {
      sheet: 'Fairy Skills',
      row: 42,
    },
  },
] as const satisfies readonly FairySkillDefinition[];
