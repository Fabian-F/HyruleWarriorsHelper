import type { MapDefinition } from '../../../domain/maps/map.model';

export const masterQuestMap = {
  id: 'master-quest',
  name: 'Master Quest Map',
  difficulty: 'medium',
  tiles: [
    {
      id: 'A1',
      battleAreaId: 'ganons-tower',
      challenge: 'Adventure Battle: Defeat the Demon King!',
      difficulty: 'red',
      rewards: {
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'link',
            location: 'W. Rockface Keep',
            keepId: 'west-rockface-keep',
          },
        ],
        skulltulas: [
          {
            id: 'skulltula-1',
            description: 'KO 1000 enemies. Located northwest from the Allied Base.',
          },
          {
            id: 'skulltula-2',
            description:
              'Complete the first mission and KO 1200 enemies without losing 40% health. It is located in the same place as Gold Skulltula #1.',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
      },
      additionalRule: 'Master Quest Rule: No Guarding!',
      blockades: [],
      search: [
        {
          itemCardId: 'bomb',
          target: {
            row: 4,
            column: 10,
          },
        },
      ],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
      isFinalBoss: true,
    },
    {
      id: 'A2',
      battleAreaId: 'ganons-tower',
      challenge: 'Challenge Battle: Defeat 700 enemies in time!',
      difficulty: 'red',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'king-daphnes',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'bomb',
          },
        ],
      },
      requirements: {
        minutes: 15,
      },
      additionalRule: 'Master Quest Rule: No Guarding!',
      blockades: ['south'],
      search: [],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'A3',
      battleAreaId: 'eldin-caves',
      challenge: 'Challenge Battle: Defeat 700 enemies in time!',
      difficulty: 'orange',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'impa',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'recorder',
          },
        ],
      },
      requirements: {
        minutes: 15,
      },
      additionalRule: 'Master Quest Rule: No Guarding!',
      blockades: ['north'],
      search: [
        {
          itemCardId: 'power-bracelet',
          target: {
            row: 5,
            column: 6,
          },
        },
      ],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'A4',
      battleAreaId: 'valley-of-seers',
      challenge: 'Adventure Battle: Defeat the shadow beast!',
      difficulty: 'orange',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'demon-blade',
          level: '3',
        },
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'ghirahim',
            location: 'West Keep',
            keepId: 'west-keep',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'top-skyloft-shirt' },
            text: 'Fairy Top - Skyloft Shirt',
            location: 'West Ruins',
            keepId: 'west-ruins',
          },
        ],
      },
      requirements: {
        kills: 1200,
        minutes: 15,
        damage: 149,
      },
      additionalRule: 'Master Quest Rule: Speed Run!',
      blockades: [],
      search: [
        {
          itemCardId: 'digging-mitts',
          target: {
            row: 2,
            column: 13,
          },
        },
        {
          itemCardId: 'recorder',
          target: {
            row: 5,
            column: 6,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'ghirahim',
          },
        ],
      },
    },
    {
      id: 'A5',
      battleAreaId: 'skyloft',
      challenge: 'Challenge Battle: Watch out! All attacks are devastating! Lv.6',
      difficulty: 'orange',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'wizzro',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'ice-arrow',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 149,
      },
      additionalRule: 'Master Quest Rule: No Item Attacks!',
      blockades: [],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'A6',
      battleAreaId: 'sealed-grounds',
      challenge: 'Challenge Battle: Defeat all enemies! Lv.5',
      difficulty: 'orange',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'volga',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'recorder',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 149,
      },
      additionalRule: 'Master Quest Rule: No Healing!',
      blockades: ['east'],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'A7',
      battleAreaId: 'faron-woods',
      challenge: 'Challenge Battle: Rack up your KO count! Lv.7',
      difficulty: 'orange',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'wizzro',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'candle',
          },
        ],
      },
      requirements: {
        kills: 1200,
      },
      additionalRule: 'Master Quest Rule: No Guarding!',
      blockades: ['south'],
      search: [
        {
          itemCardId: 'recorder',
          target: {
            row: 6,
            column: 5,
          },
        },
      ],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'A8',
      battleAreaId: 'ganons-tower',
      challenge: 'Challenge Battle: Rack up your KO count! Lv.12',
      difficulty: 'red',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'ganondorf',
            outfitId: 'standard-outfit-master-quest',
            outfitName: 'Standard Outfit (Master Quest)',
          },
          {
            type: 'item-card',
            itemCardId: 'compass',
          },
        ],
      },
      requirements: {
        kills: 1600,
        damage: 199,
      },
      additionalRule: 'Master Quest Rule: No Healing!',
      blockades: ['north'],
      search: [
        {
          itemCardId: 'ice-arrow',
          target: {
            row: 8,
            column: 3,
          },
        },
      ],
      characterSelection: {
        slots: '2+',
        status: 'restricted',
        alternatives: [
          {
            characterId: 'skull-kid',
          },
        ],
      },
    },
    {
      id: 'B1',
      battleAreaId: 'eldin-caves',
      challenge: 'Challenge Battle: Fight through the royalty quiz!',
      difficulty: 'red',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'impa',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'digging-mitts',
          },
        ],
      },
      requirements: {
        kills: 3,
        minutes: 15,
        damage: 199,
      },
      additionalRule: 'Master Quest Rule: No Healing!',
      blockades: [],
      quizAnswers: ['zant', 'impa', 'zelda'],
      search: [
        {
          itemCardId: 'bomb',
          target: {
            row: 1,
            column: 9,
          },
        },
      ],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'B2',
      battleAreaId: 'temple-of-souls',
      challenge: 'Adventure Battle: Destroy enemies and traitors alike! Lv.8',
      difficulty: 'red',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'scepter',
          level: '3',
        },
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'cia',
            location: 'Central Chamber',
            keepId: 'central-chamber',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      additionalRule: 'Master Quest Rule: No Healing!',
      blockades: ['east', 'south'],
      search: [
        {
          itemCardId: 'goddess-harp',
          target: {
            row: 4,
            column: 2,
          },
        },
        {
          itemCardId: 'power-bracelet',
          target: {
            row: 5,
            column: 8,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'cia',
          },
        ],
      },
    },
    {
      id: 'B3',
      battleAreaId: 'sealed-grounds',
      challenge: 'Adventure Battle: Defeat the enemy forces! Lv.3',
      difficulty: 'orange',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'light-sword',
          level: '3',
        },
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'toon-link',
            location: 'South Keep',
            keepId: 'south-keep',
          },
        ],
      },
      requirements: {
        kills: 1200,
        minutes: 15,
      },
      additionalRule: 'Master Quest Rule: No Guarding!',
      blockades: ['north', 'east'],
      search: [
        {
          itemCardId: 'ice-arrow',
          target: {
            row: 5,
            column: 13,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'toon-link',
          },
        ],
      },
    },
    {
      id: 'B4',
      battleAreaId: 'gerudo-desert',
      challenge: 'Adventure Battle: Defend the allied keeps! Lv.1',
      difficulty: 'orange',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'volga',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'digging-mitts',
          },
        ],
        treasure: [
          {
            type: 'heart-piece',
            occurrenceId: 'heart-piece-1',
            characterId: 'volga',
            location: "Arbiter's Keep",
            keepId: 'arbiters-keep',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy', fairyId: 'master-quest-b4' },
            text: 'My Fairy - Lightning',
            location: 'Clifftop Keep [Pot]',
            keepId: 'clifftop-keep',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'mushroom-spores' },
            text: 'Fairy Food - Mushroom Spores',
            location: 'North Oasis [Pot]',
            keepId: 'north-oasis',
          },
        ],
      },
      requirements: {
        kills: 1200,
        minutes: 15,
        damage: 149,
      },
      additionalRule: 'Master Quest Rule: No Healing!',
      blockades: [],
      search: [],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'B5',
      battleAreaId: 'sealed-grounds',
      challenge: 'Adventure Battle: Capture the enemy keeps! Lv.1',
      difficulty: 'orange',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'lana',
            outfitId: 'guardian-of-time',
            outfitName: 'Guardian of Time',
          },
          {
            type: 'item-card',
            itemCardId: 'goddess-harp',
          },
        ],
        skulltulas: [
          {
            id: 'skulltula-1',
            description:
              'KO 1000 enemies. Located in the exact middle of the easternmost pathway in a small alcove.',
          },
          {
            id: 'skulltula-2',
            description:
              'Complete the first mission and KO 1200 enemies without losing 40% health. It is located in the same place as Gold Skulltula #1.',
          },
        ],
      },
      requirements: {
        kills: 1200,
        minutes: 15,
        damage: 149,
      },
      additionalRule: 'Master Quest Rule: No Healing!',
      blockades: ['east', 'south'],
      search: [
        {
          itemCardId: 'power-bracelet',
          target: {
            row: 3,
            column: 12,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'lana',
          },
        ],
      },
    },
    {
      id: 'B6',
      battleAreaId: 'ganons-tower',
      challenge: 'Adventure Battle: Destroy the army with boosted morale! Lv.6',
      difficulty: 'red',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'cutlass',
          level: '3',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'compass',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'tetra',
            location: 'Abandoned Fort',
            keepId: 'abandoned-fort',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
      },
      additionalRule: 'Master Quest Rule: No Guarding!',
      blockades: ['north', 'west'],
      search: [
        {
          itemCardId: 'candle',
          target: {
            row: 6,
            column: 9,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'tetra',
          },
        ],
      },
    },
    {
      id: 'B7',
      battleAreaId: 'faron-woods',
      challenge: 'Challenge Battle: Guard the allied keeps with your life! Lv.8',
      difficulty: 'orange',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'toon-link',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'goddess-harp',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 149,
      },
      additionalRule: 'Master Quest Rule: No Item Attacks!',
      blockades: [],
      search: [
        {
          itemCardId: 'goddess-harp',
          target: {
            row: 5,
            column: 3,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'toon-link',
          },
        ],
      },
    },
    {
      id: 'B8',
      battleAreaId: 'death-mountain',
      challenge: 'Adventure Battle: Fight as a warrior of darkness! Lv.2',
      difficulty: 'red',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'mask',
          level: '3',
        },
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'young-link',
            location: 'W. Boulder Keep',
            keepId: 'west-boulder-keep',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      additionalRule: 'Master Quest Rule: Speed Run!',
      blockades: [],
      search: [
        {
          itemCardId: 'digging-mitts',
          target: {
            row: 3,
            column: 13,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'young-link',
          },
        ],
      },
    },
    {
      id: 'C1',
      battleAreaId: 'eldin-caves',
      challenge: 'Adventure Battle: Dash gallantly into battle!',
      difficulty: 'red',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'hammer',
          level: '3',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'bomb',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'darunia',
            location: 'West Square',
            keepId: 'west-square',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'accessory-demon-lord-earrings' },
            text: 'Fairy Accessory - Demon Lord Earrings',
            location: 'Exit Square',
            keepId: 'exit-square',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      additionalRule: 'Master Quest Rule: Speed Run!',
      blockades: [],
      search: [
        {
          itemCardId: 'bomb',
          target: {
            row: 4,
            column: 6,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'darunia',
          },
        ],
      },
    },
    {
      id: 'C2',
      battleAreaId: 'ganons-tower',
      challenge: 'Adventure Battle: Fight the chosen ones!',
      difficulty: 'red',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'shackle',
          level: '3',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'compass',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'midna',
            location: 'South Field Keep',
            keepId: 'south-field-keep',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
      },
      additionalRule: 'Master Quest Rule: No Guarding!',
      blockades: ['west', 'south'],
      search: [
        {
          itemCardId: 'bomb',
          target: {
            row: 1,
            column: 8,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'midna',
          },
        ],
      },
    },
    {
      id: 'C3',
      battleAreaId: 'skyloft',
      challenge: 'Adventure Battle: Defeat the enemy forces! Lv.2',
      difficulty: 'orange',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'cia',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'power-bracelet',
          },
        ],
        treasure: [
          {
            type: 'heart-piece',
            occurrenceId: 'heart-piece-1',
            characterId: 'cia',
            location: 'Town Center Keep',
            keepId: 'town-center-keep',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'top-skyloft-shawl' },
            text: 'Fairy Top - Skyloft Shawl',
            location: 'West Town Keep',
            keepId: 'west-town-keep',
          },
        ],
      },
      requirements: {
        kills: 1200,
        minutes: 15,
        damage: 149,
      },
      additionalRule: 'Master Quest Rule: Speed Run!',
      blockades: ['north', 'east', 'west'],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'C4',
      battleAreaId: 'sealed-grounds',
      challenge: 'Challenge Battle: Defeat all Giant Bosses in time! Lv.8',
      difficulty: 'orange',
      rewards: {
        aRank: {
          type: 'material',
          materialId: 'the-imprisoneds-pillar',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'compass',
          },
        ],
      },
      requirements: {
        minutes: 7,
        damage: 149,
      },
      additionalRule: 'Master Quest Rule: No Healing!',
      blockades: ['south'],
      search: [],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'C5',
      battleAreaId: 'twilight-field',
      challenge: 'Adventure Battle: Capture the enemy keeps! Lv.2',
      difficulty: 'red',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'naginata',
          level: '3',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'recorder',
          },
        ],
        treasure: [
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'sacred-water' },
            text: 'Fairy Food - Sacred Water',
            location: 'Rocky Square [Pot]',
            keepId: 'rocky-square',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      additionalRule: 'Master Quest Rule: Speed Run!',
      blockades: ['north', 'east', 'west'],
      search: [
        {
          itemCardId: 'candle',
          target: {
            row: 6,
            column: 3,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'impa',
            weaponId: 'giant-blade',
          },
        ],
      },
    },
    {
      id: 'C6',
      battleAreaId: 'ganons-tower',
      challenge: 'Challenge Battle: Watch out! All attacks are devastating! Lv.9',
      difficulty: 'red',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'ganondorf',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'ladder',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 199,
      },
      additionalRule: 'Master Quest Rule: No Healing!',
      blockades: [],
      search: [],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'ganondorf',
          },
        ],
      },
    },
    {
      id: 'C7',
      battleAreaId: 'lake-hylia',
      challenge: 'Adventure Battle: Battle across the field!',
      difficulty: 'blue',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'cia',
            outfitId: 'masked-master-quest',
            outfitName: 'Masked (Master Quest)',
          },
          {
            type: 'outfit',
            characterId: 'cia',
            outfitId: 'unmasked-master-quest',
            outfitName: 'Unmasked (Master Quest)',
          },
          {
            type: 'outfit',
            characterId: 'cia',
            outfitId: 'hatless-master-quest',
            outfitName: 'Hatless (Master Quest)',
          },
        ],
        skulltulas: [
          {
            id: 'skulltula-1',
            description: 'KO 1000 enemies. Located just south of the West Room.',
          },
          {
            id: 'skulltula-2',
            description:
              'Complete the first mission and KO 150 enemies with special attacks without losing 40% health. It is located in the same place as Gold Skulltula #1.',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      additionalRule: 'Master Quest Rule: No Item Attacks!',
      blockades: [],
      search: [
        {
          itemCardId: 'ice-arrow',
          target: {
            row: 3,
            column: 6,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'lana',
          },
        ],
      },
    },
    {
      id: 'C8',
      battleAreaId: 'ganons-tower',
      challenge: 'Adventure Battle: Attack the Festival of Cuccos!',
      difficulty: 'red',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'sail',
          level: '3',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'digging-mitts',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'king-daphnes',
            location: 'East Field Keep',
            keepId: 'east-field-keep',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'top-skyloft-shirt' },
            text: 'Fairy Top - Skyloft Shirt',
            location: 'W. Rockface Keep',
            keepId: 'west-rockface-keep',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      additionalRule: 'Master Quest Rule: No Item Attacks!',
      blockades: [],
      search: [
        {
          itemCardId: 'candle',
          target: {
            row: 1,
            column: 8,
          },
        },
        {
          itemCardId: 'goddess-harp',
          target: {
            row: 5,
            column: 6,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'king-daphnes',
          },
        ],
      },
    },
    {
      id: 'D1',
      battleAreaId: 'ganons-tower',
      challenge: 'Adventure Battle: Stop the healers from, well, healing!',
      difficulty: 'red',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'book-of-sorcery',
          level: '3',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'power-bracelet',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      additionalRule: 'Master Quest Rule: No Healing!',
      blockades: ['east'],
      search: [
        {
          itemCardId: 'ice-arrow',
          target: {
            row: 7,
            column: 2,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'lana',
            weaponId: 'book-of-sorcery',
          },
        ],
      },
    },
    {
      id: 'D2',
      battleAreaId: 'temple-of-the-sacred-sword',
      challenge: 'Adventure Battle: Destroy the army with boosted morale! Lv.7',
      difficulty: 'red',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'great-swords',
          level: '3',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'bomb',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      additionalRule: 'Master Quest Rule: Speed Run!',
      blockades: ['south'],
      search: [
        {
          itemCardId: 'bomb',
          target: {
            row: 1,
            column: 2,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'ganondorf',
            weaponId: 'great-swords',
          },
        ],
      },
    },
    {
      id: 'D3',
      battleAreaId: 'valley-of-seers',
      challenge: 'Challenge Battle: Rack up your KO count! Lv.6',
      difficulty: 'orange',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'king-daphnes',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'compass',
          },
        ],
      },
      requirements: {
        kills: 1200,
        damage: 149,
      },
      additionalRule: 'Master Quest Rule: No Healing!',
      blockades: ['north', 'west'],
      search: [
        {
          itemCardId: 'power-bracelet',
          target: {
            row: 5,
            column: 3,
          },
        },
      ],
      characterSelection: {
        slots: '2+',
        status: 'restricted',
        alternatives: [
          {
            characterId: 'king-daphnes',
          },
        ],
      },
    },
    {
      id: 'D4',
      battleAreaId: 'skyloft',
      challenge: 'Challenge Battle: Defeat all enemies! Lv.4',
      difficulty: 'orange',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'wizzro',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'power-bracelet',
          },
        ],
      },
      requirements: {
        minutes: 15,
      },
      additionalRule: 'Master Quest Rule: No Guarding!',
      blockades: ['east', 'south'],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'D5',
      battleAreaId: 'temple-of-the-sacred-sword',
      challenge: 'Challenge Battle: Defeat 800 enemies in time!',
      difficulty: 'blue',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'sheik',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'ice-arrow',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 199,
      },
      additionalRule: 'Master Quest Rule: No Healing!',
      blockades: ['north', 'east', 'west'],
      search: [],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'D6',
      battleAreaId: 'temple-of-souls',
      challenge: 'Challenge Battle: Defeat all enemies! Lv.6',
      difficulty: 'blue',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'zelda',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'compass',
          },
        ],
      },
      requirements: {
        minutes: 15,
      },
      additionalRule: 'Master Quest Rule: No Guarding!',
      blockades: [],
      search: [
        {
          itemCardId: 'candle',
          target: {
            row: 6,
            column: 6,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'zelda',
          },
        ],
      },
    },
    {
      id: 'D7',
      battleAreaId: 'palace-of-twilight',
      challenge: 'Challenge Battle: Rack up your KO count! Lv.10',
      difficulty: 'blue',
      rewards: {
        aRank: {
          type: 'heart-piece',
          occurrenceId: 'heart-piece-1',
          characterId: 'wizzro',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'digging-mitts',
          },
        ],
      },
      requirements: {
        kills: 1600,
        damage: 199,
      },
      additionalRule: 'Master Quest Rule: No Healing!',
      blockades: [],
      search: [
        {
          itemCardId: 'candle',
          target: {
            row: 6,
            column: 6,
          },
        },
      ],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'D8',
      battleAreaId: 'temple-of-souls',
      challenge: 'Challenge Battle: Watch out! All attacks are devastating! Lv.8',
      difficulty: 'blue',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'midna',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'ice-arrow',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 199,
      },
      additionalRule: 'Master Quest Rule: No Healing!',
      blockades: [],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'E1',
      battleAreaId: 'skyloft',
      challenge: 'Challenge Battle: Fight through the legendary warrior quiz!',
      difficulty: 'red',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'tetra',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'bomb',
          },
        ],
      },
      requirements: {
        kills: 3,
        minutes: 15,
      },
      additionalRule: 'Master Quest Rule: No Guarding!',
      blockades: ['west', 'south'],
      quizAnswers: ['ruto', 'agitha', 'ganondorf'],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'E2',
      battleAreaId: 'temple-of-the-sacred-sword',
      challenge: 'Adventure Battle: Prevent reinforcements from arriving!',
      difficulty: 'blue',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'crossbows',
          level: '3',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'ice-arrow',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'linkle',
            location: 'Town Entrance',
            keepId: 'town-entrance',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'bottom-skyloft-slacks' },
            text: 'Fairy Bottom - Skyloft Slacks',
            location: 'Central Keep',
            keepId: 'central-keep',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      additionalRule: 'Master Quest Rule: No Healing!',
      blockades: ['north'],
      search: [
        {
          itemCardId: 'bomb',
          target: {
            row: 1,
            column: 11,
          },
        },
      ],
      characterSelection: {
        slots: '2+',
        status: 'restricted',
        alternatives: [
          {
            characterId: 'linkle',
          },
        ],
      },
    },
    {
      id: 'E3',
      battleAreaId: 'sealed-grounds',
      challenge: 'Adventure Battle: Rescue the allied forces!',
      difficulty: 'orange',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'fi',
            outfitId: 'standard-outfit-boss',
            outfitName: 'Standard Outfit (Boss)',
          },
        ],
        treasure: [
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'life-tree-fruit' },
            text: 'Fairy Food - Life Tree Fruit',
            location: 'Southwest Keep [Pot]',
            keepId: 'southwest-keep',
          },
        ],
      },
      requirements: {
        kills: 1200,
        minutes: 15,
      },
      additionalRule: 'Master Quest Rule: No Guarding!',
      blockades: ['south'],
      search: [
        {
          itemCardId: 'power-bracelet',
          target: {
            row: 4,
            column: 14,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'fi',
          },
        ],
      },
    },
    {
      id: 'E4',
      battleAreaId: 'valley-of-seers',
      challenge: 'Adventure Battle: Defeat the gulf beast!',
      difficulty: 'yellow',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'ocarina',
          level: '3',
        },
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'skull-kid',
            location: 'West Temple',
            keepId: 'west-temple',
          },
        ],
        skulltulas: [
          {
            id: 'skulltula-1',
            description: 'KO 1000 enemies. Located in the corner north from the Eastern Room.',
          },
          {
            id: 'skulltula-2',
            description:
              'Complete the first mission and KO 150 enemies with special attacks without losing 40% health. It is located in the same place as Gold Skulltula #1.',
          },
        ],
      },
      requirements: {
        kills: 1200,
        minutes: 15,
        damage: 149,
      },
      additionalRule: 'Master Quest Rule: No Healing!',
      blockades: ['north', 'east', 'west'],
      search: [
        {
          itemCardId: 'power-bracelet',
          target: {
            row: 4,
            column: 4,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'skull-kid',
          },
        ],
      },
    },
    {
      id: 'E5',
      battleAreaId: 'lake-hylia',
      challenge: 'Challenge Battle: Watch out! All attacks are devastating! Lv.5',
      difficulty: 'yellow',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'cia',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'raft',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 149,
      },
      additionalRule: 'Master Quest Rule: No Item Attacks!',
      blockades: ['east', 'west'],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'E6',
      battleAreaId: 'lake-hylia',
      challenge: 'Adventure Battle: Fight as a warrior of darkness! Lv.1',
      difficulty: 'yellow',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'wizzro',
            outfitId: 'standard-outfit-master-quest',
            outfitName: 'Standard Outfit (Master Quest)',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'cia',
            location: 'Lakeside Keep',
            keepId: 'lakeside-keep',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'bottom-skyloft-skirt' },
            text: 'Fairy Bottoms - Skyloft Skirt',
            location: "King's Hall",
            keepId: 'kings-hall',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'stamina-fruit' },
            text: 'Fairy Food - Stamina Fruit',
            location: 'Lakeside Keep [Pot]',
            keepId: 'lakeside-keep',
          },
        ],
      },
      requirements: {
        kills: 1200,
        minutes: 15,
        damage: 149,
      },
      additionalRule: 'Master Quest Rule: Speed Run!',
      blockades: [],
      search: [
        {
          itemCardId: 'water-bomb',
          target: {
            row: 3,
            column: 10,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'cia',
          },
        ],
      },
    },
    {
      id: 'E7',
      battleAreaId: 'sealed-grounds',
      challenge: 'Adventure Battle: Defend the allied keeps! Lv.2',
      difficulty: 'blue',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'rapier',
          level: '3',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'power-bracelet',
          },
        ],
        treasure: [
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'top-skyloft-shirt' },
            text: 'Fairy Top - Skyloft Shirt',
            location: 'East Temple Hall',
            keepId: 'east-temple-hall',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      additionalRule: 'Master Quest Rule: No Healing!',
      blockades: ['south'],
      search: [
        {
          itemCardId: 'power-bracelet',
          target: {
            row: 5,
            column: 7,
          },
        },
      ],
      characterSelection: {
        slots: '2+',
        status: 'restricted',
        alternatives: [
          {
            characterId: 'zelda',
            weaponId: 'baton',
          },
        ],
      },
    },
    {
      id: 'E8',
      battleAreaId: 'skyloft',
      challenge: 'Challenge Battle: Defeat all Giant Bosses in time! Lv.10',
      difficulty: 'blue',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'skull-kid',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'candle',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 199,
      },
      additionalRule: 'Master Quest Rule: No Healing!',
      blockades: ['north', 'east'],
      search: [],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'F1',
      battleAreaId: 'palace-of-twilight',
      challenge: 'Adventure Battle: Destroy enemies and traitors alike! Lv.10',
      difficulty: 'red',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'balloon',
          level: '3',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'power-bracelet',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'tingle',
            location: 'Southeast Square',
            keepId: 'southeast-square',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'light-fruit' },
            text: 'Fairy Food - Light Fruit',
            location: 'North Palace [Pot]',
            keepId: 'north-palace',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      additionalRule: 'Master Quest Rule: No Healing!',
      blockades: ['south'],
      search: [
        {
          itemCardId: 'digging-mitts',
          target: {
            row: 7,
            column: 1,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'tingle',
          },
        ],
      },
    },
    {
      id: 'F2',
      battleAreaId: 'skyloft',
      challenge: 'Adventure Battle: Run swiftly across the battlefield!',
      difficulty: 'blue',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'spear',
          level: '3',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'bomb',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'lana',
            location: 'Town Center Keep',
            keepId: 'town-center-keep',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      additionalRule: 'Master Quest Rule: Speed Run!',
      blockades: ['north'],
      search: [
        {
          itemCardId: 'bomb',
          target: {
            row: 1,
            column: 13,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'lana',
            weaponId: 'spear',
          },
        ],
      },
    },
    {
      id: 'F3',
      battleAreaId: 'sealed-grounds',
      challenge: 'Challenge Battle: Watch out! All attacks are devastating! Lv.4',
      difficulty: 'orange',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'twili-midna',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'digging-mitts',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 149,
      },
      additionalRule: 'Master Quest Rule: No Item Attacks!',
      blockades: ['east'],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'F4',
      battleAreaId: 'skyloft',
      challenge: 'Adventure Battle: Destroy enemies and traitors alike! Lv.6',
      difficulty: 'orange',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'ghirahim',
            outfitId: 'standard-outfit-master-quest',
            outfitName: 'Standard Outfit (Master Quest)',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'fi',
            location: 'West Town Keep',
            keepId: 'west-town-keep',
          },
        ],
        skulltulas: [
          {
            id: 'skulltula-1',
            description: 'KO 1000 enemies. Located just north of S. Rockface Keep.',
          },
          {
            id: 'skulltula-2',
            description:
              'Complete the first mission and KO 1200 enemies without losing 40% health. It is located in the same place as Gold Skulltula #1.',
          },
        ],
      },
      requirements: {
        kills: 1200,
        minutes: 15,
        damage: 149,
      },
      additionalRule: 'Master Quest Rule: No Healing!',
      blockades: ['south', 'west'],
      search: [
        {
          itemCardId: 'digging-mitts',
          target: {
            row: 5,
            column: 4,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'fi',
          },
        ],
      },
    },
    {
      id: 'F5',
      battleAreaId: 'sealed-grounds',
      challenge: 'Adventure Battle: Defeat the ocean beast!',
      difficulty: 'orange',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'fi',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'goddess-harp',
          },
        ],
        treasure: [
          {
            type: 'fairy',
            content: { kind: 'fairy', fairyId: 'master-quest-f5' },
            text: 'My Fairy - Darkness',
            location: 'Southeast Keep [Pot]',
            keepId: 'southeast-keep',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'pumpkin-soup' },
            text: 'Fairy Food - Pumpkin Soup',
            location: 'Southwest Keep [Pot]',
            keepId: 'southwest-keep',
          },
        ],
      },
      requirements: {
        kills: 1200,
        minutes: 15,
      },
      additionalRule: 'Master Quest Rule: No Guarding!',
      blockades: ['north', 'east', 'west'],
      search: [],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'fi',
          },
        ],
      },
    },
    {
      id: 'F6',
      battleAreaId: 'lake-hylia',
      challenge: 'Challenge Battle: Defeat all Giant Bosses in time! Lv.3',
      difficulty: 'yellow',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'ruto',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'hookshot',
          },
        ],
      },
      requirements: {
        minutes: 7,
        damage: 149,
      },
      additionalRule: 'Master Quest Rule: No Healing!',
      blockades: [],
      search: [
        {
          itemCardId: 'raft',
          target: {
            row: 4,
            column: 8,
          },
        },
      ],
      characterSelection: {
        slots: '2+',
        status: 'restricted',
        alternatives: [
          {
            characterId: 'ruto',
          },
        ],
      },
    },
    {
      id: 'F7',
      battleAreaId: 'twilight-field',
      challenge: 'Adventure Battle: Destroy enemies and traitors alike! Lv.9',
      difficulty: 'blue',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'giant-blade',
          level: '3',
        },
        treasure: [
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'top-skyloft-shawl' },
            text: 'Fairy Top - Skyloft Shawl',
            location: 'Central Keep',
            keepId: 'central-keep',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      additionalRule: 'Master Quest Rule: No Healing!',
      blockades: [],
      search: [
        {
          itemCardId: 'goddess-harp',
          target: {
            row: 9,
            column: 4,
          },
        },
        {
          itemCardId: 'water-bomb',
          target: {
            row: 3,
            column: 6,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'impa',
            weaponId: 'giant-blade',
          },
        ],
      },
    },
    {
      id: 'F8',
      battleAreaId: 'faron-woods',
      challenge: 'Adventure Battle: Destroy the army with boosted morale! Lv.4',
      difficulty: 'blue',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'hylian-sword',
          level: '3',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'water-bomb',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      additionalRule: 'Master Quest Rule: No Item Attacks!',
      blockades: ['west'],
      search: [
        {
          itemCardId: 'water-bomb',
          target: {
            row: 8,
            column: 6,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'link',
            weaponId: 'hylian-sword',
          },
        ],
      },
    },
    {
      id: 'G1',
      battleAreaId: 'temple-of-souls',
      challenge: "Adventure Battle: Prevent the sorceress's scheme!",
      difficulty: 'red',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'harp',
          level: '3',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'goddess-harp',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'sheik',
            location: 'Southwest Keep',
            keepId: 'southwest-keep',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
      },
      additionalRule: 'Master Quest Rule: No Guarding!',
      blockades: ['south'],
      search: [
        {
          itemCardId: 'goddess-harp',
          target: {
            row: 5,
            column: 6,
          },
        },
        {
          itemCardId: 'power-bracelet',
          target: {
            row: 5,
            column: 4,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'sheik',
          },
        ],
      },
    },
    {
      id: 'G2',
      battleAreaId: 'temple-of-souls',
      challenge: 'Challenge Battle: Defeat all Giant Bosses in time! Lv.9',
      difficulty: 'blue',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'twili-midna',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'compass',
          },
        ],
      },
      requirements: {
        minutes: 7,
        damage: 199,
      },
      additionalRule: 'Master Quest Rule: No Healing!',
      blockades: ['north', 'south'],
      search: [
        {
          itemCardId: 'bomb',
          target: {
            row: 1,
            column: 7,
          },
        },
      ],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'G3',
      battleAreaId: 'gerudo-desert',
      challenge: 'Challenge Battle: Guard the allied keeps with your life! Lv.6',
      difficulty: 'orange',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'toon-link',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'power-bracelet',
          },
        ],
      },
      requirements: {
        minutes: 15,
      },
      additionalRule: 'Master Quest Rule: No Guarding!',
      blockades: ['north', 'west'],
      search: [
        {
          itemCardId: 'bomb',
          target: {
            row: 1,
            column: 3,
          },
        },
      ],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'G4',
      battleAreaId: 'hyrule-field',
      challenge: 'Challenge Battle: Destroy all Giant Bosses in time! Lv.4',
      difficulty: 'orange',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'wizzro',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'candle',
          },
        ],
      },
      requirements: {
        minutes: 7,
        damage: 149,
      },
      additionalRule: "Master Quest Rule: Don't Get Hit!",
      blockades: ['east', 'south'],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'G5',
      battleAreaId: 'eldin-caves',
      challenge: 'Adventure Battle: Destroy the army with boosted morale! Lv.2',
      difficulty: 'green',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'impa',
            outfitId: 'standard-outfit-master-quest',
            outfitName: 'Standard Outfit (Master Quest)',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'impa',
            location: 'Stock Room',
            keepId: 'stock-room',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'top-skyloft-shirt' },
            text: 'Fairy Top - Skyloft Shirt',
            location: 'Stone Square',
            keepId: 'stone-square',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'water-fruit' },
            text: 'Fairy Food - Water Fruit',
            location: 'Stock Room [Pot]',
            keepId: 'stock-room',
          },
        ],
      },
      requirements: {
        kills: 1000,
        minutes: 15,
        damage: 99,
      },
      additionalRule: 'Master Quest Rule: Speed Run!',
      blockades: ['north', 'west'],
      search: [
        {
          itemCardId: 'candle',
          target: {
            row: 7,
            column: 9,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'impa',
          },
        ],
      },
    },
    {
      id: 'G6',
      battleAreaId: 'valley-of-seers',
      challenge: 'Adventure Battle: Destroy enemies and traitors alike! Lv.2',
      difficulty: 'green',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'cia',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'recorder',
          },
        ],
        skulltulas: [
          {
            id: 'skulltula-1',
            description: 'KO 1000 enemies. Located in the dead end southeast of the East Temple.',
          },
          {
            id: 'skulltula-2',
            description:
              'Complete the first mission and KO 1200 enemies without losing 40% health. It is located in the same place as Gold Skulltula #1.',
          },
        ],
      },
      requirements: {
        kills: 1000,
        minutes: 15,
        damage: 99,
      },
      additionalRule: 'Master Quest Rule: No Item Attacks!',
      blockades: ['south'],
      search: [
        {
          itemCardId: 'candle',
          target: {
            row: 6,
            column: 10,
          },
        },
      ],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'G7',
      battleAreaId: 'faron-woods',
      challenge: 'Challenge Battle: Defeat all Giant Bosses in time! Lv.2',
      difficulty: 'green',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'lana',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'candle',
          },
        ],
      },
      requirements: {
        minutes: 7,
        damage: 99,
      },
      additionalRule: 'Master Quest Rule: No Healing!',
      blockades: ['north'],
      search: [],
      characterSelection: {
        slots: '2+',
        status: 'restricted',
        alternatives: [
          {
            characterId: 'lana',
          },
        ],
      },
    },
    {
      id: 'G8',
      battleAreaId: 'hyrule-field',
      challenge: 'Adventure Battle: Fight as a warrior of water! Lv.1',
      difficulty: 'green',
      rewards: {
        aRank: {
          type: 'heart-piece',
          occurrenceId: 'heart-piece-1',
          characterId: 'cia',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'compass',
          },
        ],
      },
      requirements: {
        kills: 1000,
        minutes: 15,
        damage: 99,
      },
      additionalRule: 'Master Quest Rule: Speed Run!',
      blockades: [],
      search: [],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'H1',
      battleAreaId: 'ganons-tower',
      challenge: 'Challenge Battle: Defeat all enemies! Lv.8',
      difficulty: 'red',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'ganondorf',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'compass',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 199,
      },
      additionalRule: 'Master Quest Rule: No Healing!',
      blockades: [],
      search: [
        {
          itemCardId: 'bomb',
          target: {
            row: 4,
            column: 10,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'ganondorf',
          },
        ],
      },
    },
    {
      id: 'H2',
      battleAreaId: 'temple-of-the-sacred-sword',
      challenge: 'Adventure Battle: Survive the attack of these powered-up enemies!',
      difficulty: 'blue',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'magic-rod',
          level: '3',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'bomb',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
      },
      additionalRule: 'Master Quest Rule: No Guarding!',
      blockades: [],
      search: [
        {
          itemCardId: 'digging-mitts',
          target: {
            row: 9,
            column: 10,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'link',
            weaponId: 'magic-rod',
          },
        ],
      },
    },
    {
      id: 'H3',
      battleAreaId: 'sealed-grounds',
      challenge: 'Challenge Battle: Fight through the mystery mastery quiz!',
      difficulty: 'orange',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'young-link',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'bomb',
          },
        ],
      },
      requirements: {
        kills: 3,
        minutes: 15,
        damage: 149,
      },
      additionalRule: 'Master Quest Rule: No Healing!',
      blockades: ['south'],
      quizAnswers: ['aeralfos', 'shield-moblin', 'big-poe'],
      search: [],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'young-link',
          },
        ],
      },
    },
    {
      id: 'H4',
      battleAreaId: 'faron-woods',
      keepNameOverrides: { 'southeast-tree': "Enemy Base" },
      challenge: 'Adventure Battle: Defeat the island beast!',
      difficulty: 'colorless',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'king-daphnes',
        },
        treasure: [
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'top-skyloft-apron' },
            text: 'Fairy Top - Skyloft Apron',
            location: 'South Square',
            keepId: 'south-square',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'mushroom-spores' },
            text: 'Fairy Food - Mushroom Spores',
            location: 'Enemy Base [Pot]',
            keepId: 'southeast-tree',
          },
        ],
      },
      requirements: {
        kills: 1000,
        minutes: 15,
        damage: 99,
      },
      additionalRule: 'Master Quest Rule: Speed Run!',
      blockades: ['north', 'south', 'west'],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'H5',
      battleAreaId: 'valley-of-seers',
      challenge: 'Challenge Battle: Guard the allied keeps with your life! Lv.2',
      difficulty: 'green',
      rewards: {
        aRank: {
          type: 'heart-piece',
          occurrenceId: 'heart-piece-1',
          characterId: 'cia',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'water-bomb',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 99,
      },
      additionalRule: "Master Quest Rule: Don't Get Hit!",
      blockades: ['north', 'south'],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'H6',
      battleAreaId: 'gerudo-desert',
      challenge: 'Challenge Battle: Rack up your KO count! Lv.2',
      difficulty: 'green',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'lana',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'bomb',
          },
        ],
      },
      requirements: {
        kills: 1000,
      },
      additionalRule: 'Master Quest Rule: No Guarding!',
      blockades: ['north', 'south'],
      search: [],
      characterSelection: {
        slots: '2+',
        status: 'restricted',
        alternatives: [
          {
            characterId: 'lana',
          },
        ],
      },
    },
    {
      id: 'H7',
      battleAreaId: 'hyrule-field',
      challenge: 'Adventure Battle: Destroy the army with boosted morale! Lv.1',
      difficulty: 'colorless',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'cia',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'candle',
          },
        ],
        skulltulas: [
          {
            id: 'skulltula-1',
            description:
              'KO 1000 enemies. Located just to the east of where the path opens up into the large open area from Castle Keep.',
          },
          {
            id: 'skulltula-2',
            description:
              'Complete the first mission and capture five or more enemy Keeps without losing 40% health. It is located in the same place as Gold Skulltula #1.',
          },
        ],
      },
      requirements: {
        kills: 1000,
        minutes: 15,
        damage: 99,
      },
      additionalRule: 'Master Quest Rule: Speed Run!',
      blockades: ['north'],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'H8',
      battleAreaId: 'eldin-caves',
      challenge: 'Challenge Battle: Rack up your KO count! Lv.1',
      difficulty: 'colorless',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'volga',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'compass',
          },
        ],
      },
      requirements: {
        kills: 1000,
        damage: 99,
      },
      additionalRule: 'Master Quest Rule: No Healing!',
      blockades: [],
      search: [],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'I1',
      battleAreaId: 'temple-of-the-sacred-sword',
      challenge: 'Adventure Battle: Fight as a warrior of water! Lv.2',
      difficulty: 'red',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'great-fairy',
          level: '3',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'recorder',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      additionalRule: 'Master Quest Rule: No Healing!',
      blockades: ['south'],
      search: [
        {
          itemCardId: 'goddess-harp',
          target: {
            row: 7,
            column: 9,
          },
        },
        {
          itemCardId: 'ice-arrow',
          target: {
            row: 2,
            column: 8,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'link',
            weaponId: 'great-fairy',
          },
        ],
      },
    },
    {
      id: 'I2',
      battleAreaId: 'ganons-tower',
      challenge: 'Challenge Battle: Fight through the Triforce quiz!',
      difficulty: 'red',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'ruto',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'power-bracelet',
          },
        ],
      },
      requirements: {
        kills: 3,
        minutes: 15,
        damage: 199,
      },
      additionalRule: 'Master Quest Rule: No Healing!',
      blockades: ['north', 'south'],
      quizAnswers: ['ganondorf', 'zelda', 'link'],
      search: [
        {
          itemCardId: 'bomb',
          target: {
            row: 3,
            column: 11,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'ruto',
          },
        ],
      },
    },
    {
      id: 'I3',
      battleAreaId: 'death-mountain',
      challenge: 'Adventure Battle: Destroy the army with boosted morale! Lv.3',
      difficulty: 'yellow',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'sheik',
            outfitId: 'standard-outfit-master-quest',
            outfitName: 'Standard Outfit (Master Quest)',
          },
        ],
        treasure: [
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'stamina-fruit' },
            text: 'Fairy Food - Stamina Fruit',
            location: 'East Keep [Pot]',
            keepId: 'east-keep',
          },
        ],
      },
      requirements: {
        kills: 1200,
        minutes: 15,
        damage: 149,
      },
      additionalRule: 'Master Quest Rule: Speed Run!',
      blockades: ['north'],
      search: [
        {
          itemCardId: 'candle',
          target: {
            row: 6,
            column: 13,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'ruto',
          },
        ],
      },
    },
    {
      id: 'I4',
      battleAreaId: 'eldin-caves',
      challenge: 'Challenge Battle: Defeat all Giant Bosses in time! Lv.1',
      difficulty: 'colorless',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'wizzro',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'candle',
          },
        ],
      },
      requirements: {
        minutes: 7,
        damage: 99,
      },
      additionalRule: "Master Quest Rule: Don't Get Hit!",
      blockades: ['east'],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'I5',
      battleAreaId: 'faron-woods',
      challenge: 'Challenge Battle: Watch out! All attacks are devastating! Lv.1',
      difficulty: 'colorless',
      rewards: {
        aRank: {
          type: 'heart-piece',
          occurrenceId: 'heart-piece-1',
          characterId: 'wizzro',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'digging-mitts',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 99,
      },
      additionalRule: 'Master Quest Rule: No Healing!',
      blockades: ['east'],
      search: [
        {
          itemCardId: 'candle',
          target: {
            row: 2,
            column: 13,
          },
        },
      ],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'I6',
      battleAreaId: 'hyrule-field',
      challenge: 'Challenge Battle: Guard the allied keeps with your life! Lv.1',
      difficulty: 'colorless',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'ghirahim',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'candle',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 99,
      },
      additionalRule: 'Master Quest Rule: No Item Attacks!',
      blockades: [],
      search: [
        {
          itemCardId: 'goddess-harp',
          target: {
            row: 5,
            column: 6,
          },
        },
      ],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'I7',
      battleAreaId: 'faron-woods',
      challenge: 'Adventure Battle: Defeat the commanders of two armies!',
      difficulty: 'colorless',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'link',
            outfitId: 'heros-clothes-master-quest',
            outfitName: "Hero's Clothes (Master Quest)",
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'toon-link',
            location: 'Fairy Fountain',
            keepId: 'fairy-fountain',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'headwear-bone-hat' },
            text: 'Fairy Headwear - Bone Hat',
            location: 'Eastern Tree',
            keepId: 'eastern-tree',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'pumpkin' },
            text: 'Fairy Food - Pumpkin',
            location: 'Fairy Fountain [Pot]',
            keepId: 'fairy-fountain',
          },
        ],
      },
      requirements: {
        kills: 1000,
        minutes: 15,
        damage: 99,
      },
      additionalRule: 'Master Quest Rule: Speed Run!',
      blockades: [],
      search: [
        {
          itemCardId: 'candle',
          target: {
            row: 6,
            column: 2,
          },
        },
      ],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'I8',
      battleAreaId: 'faron-woods',
      challenge: 'Adventure Battle: Destroy enemies and traitors alike! Lv.1',
      difficulty: 'colorless',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'cia',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'recorder',
          },
        ],
      },
      requirements: {
        kills: 1000,
        minutes: 15,
      },
      additionalRule: 'Master Quest Rule: No Guarding!',
      blockades: [],
      search: [
        {
          itemCardId: 'candle',
          target: {
            row: 6,
            column: 4,
          },
        },
      ],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'J1',
      battleAreaId: 'skyloft',
      challenge: 'Challenge Battle: Rack up your KO count! Lv.8',
      difficulty: 'red',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'ring',
          level: '3',
        },
      },
      requirements: {
        kills: 1600,
        damage: 199,
      },
      additionalRule: 'Master Quest Rule: No Healing!',
      blockades: ['east', 'south'],
      search: [
        {
          itemCardId: 'power-bracelet',
          target: {
            row: 5,
            column: 4,
          },
        },
      ],
      characterSelection: {
        slots: '2+',
        status: 'restricted',
        alternatives: [
          {
            characterId: 'wizzro',
          },
        ],
      },
    },
    {
      id: 'J2',
      battleAreaId: 'ganons-tower',
      challenge: 'Adventure Battle: Defeat the valley beast!',
      difficulty: 'red',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'baton',
          level: '3',
        },
        treasure: [
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'top-outset-shirt' },
            text: 'Fairy Top - Outset Shirt',
            location: 'North Field Keep',
            keepId: 'north-field-keep',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      additionalRule: 'Master Quest Rule: Speed Run!',
      blockades: ['north', 'south'],
      search: [
        {
          itemCardId: 'bomb',
          target: {
            row: 3,
            column: 4,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'zelda',
            weaponId: 'baton',
          },
        ],
      },
    },
    {
      id: 'J3',
      battleAreaId: 'death-mountain',
      challenge: 'Challenge Battle: Rack up your KO count! Lv.3',
      difficulty: 'yellow',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'linkle',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'compass',
          },
        ],
      },
      requirements: {
        kills: 1200,
      },
      additionalRule: 'Master Quest Rule: No Guarding!',
      blockades: ['north', 'south'],
      search: [
        {
          itemCardId: 'recorder',
          target: {
            row: 6,
            column: 2,
          },
        },
      ],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'J4',
      battleAreaId: 'twilight-field',
      challenge: 'Challenge Battle: Defeat 600 enemies in time!',
      difficulty: 'purple',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'volga',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'recorder',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 149,
      },
      additionalRule: 'Master Quest Rule: No Healing!',
      blockades: ['north', 'east', 'west'],
      search: [],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'J5',
      battleAreaId: 'twilight-field',
      challenge: 'Challenge Battle: Rack up your KO count! Lv.5',
      difficulty: 'purple',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'wizzro',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'ice-arrow',
          },
        ],
      },
      requirements: {
        kills: 1200,
      },
      additionalRule: 'Master Quest Rule: No Guarding!',
      blockades: ['west'],
      search: [
        {
          itemCardId: 'power-bracelet',
          target: {
            row: 5,
            column: 3,
          },
        },
      ],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'J6',
      battleAreaId: 'twilight-field',
      challenge: 'Challenge Battle: Defeat all Giant Bosses in time! Lv.5',
      difficulty: 'purple',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'zant',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'compass',
          },
        ],
      },
      requirements: {
        minutes: 7,
        damage: 149,
      },
      additionalRule: 'Master Quest Rule: No Guarding!',
      blockades: [],
      search: [],
      characterSelection: {
        slots: '2+',
        status: 'restricted',
        alternatives: [
          {
            characterId: 'zant',
          },
        ],
      },
    },
    {
      id: 'J7',
      battleAreaId: 'palace-of-twilight',
      challenge: 'Adventure Battle: Fight as a warrior of light!',
      difficulty: 'purple',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'agitha',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'goddess-harp',
          },
        ],
        treasure: [
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'top-skyloft-shirt' },
            text: 'Fairy Top - Skyloft Shirt',
            location: 'North Palace',
            keepId: 'north-palace',
          },
        ],
      },
      requirements: {
        kills: 1200,
        minutes: 15,
      },
      additionalRule: 'Master Quest Rule: No Guarding!',
      blockades: ['south'],
      search: [],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'agitha',
          },
        ],
      },
    },
    {
      id: 'J8',
      battleAreaId: 'gerudo-desert',
      challenge: 'Adventure Battle: Defeat the warriors of Skyloft!',
      difficulty: 'blue',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'zelda',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'ice-arrow',
          },
        ],
        treasure: [
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'bottom-skyloft-slacks' },
            text: 'Fairy Bottom - Skyloft Slacks',
            location: 'Rockface Keep',
            keepId: 'rockface-keep',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      additionalRule: 'Master Quest Rule: No Healing!',
      blockades: ['north'],
      search: [
        {
          itemCardId: 'goddess-harp',
          target: {
            row: 1,
            column: 6,
          },
        },
        {
          itemCardId: 'power-bracelet',
          target: {
            row: 5,
            column: 8,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'zelda',
          },
        ],
      },
    },
    {
      id: 'K1',
      battleAreaId: 'hyrule-field',
      challenge: 'Adventure Battle: Destroy enemies and traitors alike! Lv.7',
      difficulty: 'purple',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'gauntlets',
          level: '3',
        },
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'link',
            location: 'Mountain Keep',
            keepId: 'mountain-keep',
          },
        ],
      },
      requirements: {
        kills: 1200,
        minutes: 15,
      },
      additionalRule: 'Master Quest Rule: No Guarding!',
      blockades: ['east', 'west'],
      search: [
        {
          itemCardId: 'water-bomb',
          target: {
            row: 5,
            column: 4,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'link',
            weaponId: 'gauntlets',
          },
        ],
      },
    },
    {
      id: 'K2',
      battleAreaId: 'palace-of-twilight',
      challenge: 'Challenge Battle: Defeat all Giant Bosses in time! Lv.6',
      difficulty: 'purple',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'zant',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'bomb',
          },
        ],
      },
      requirements: {
        minutes: 7,
        damage: 149,
      },
      additionalRule: 'Master Quest Rule: No Healing!',
      blockades: ['south'],
      search: [
        {
          itemCardId: 'hookshot',
          target: {
            row: 2,
            column: 5,
          },
        },
      ],
      characterSelection: {
        slots: '2+',
        status: 'restricted',
        alternatives: [
          {
            characterId: 'zant',
          },
        ],
      },
    },
    {
      id: 'K3',
      battleAreaId: 'death-mountain',
      challenge: 'Challenge Battle: Watch out! All attacks are devastating! Lv.2',
      difficulty: 'yellow',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'twili-midna',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'candle',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 149,
      },
      additionalRule: 'Master Quest Rule: No Healing!',
      blockades: ['north'],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'K4',
      battleAreaId: 'twilight-field',
      challenge: 'Adventure Battle: Defeat the Darknut Forces!',
      difficulty: 'purple',
      rewards: {
        aRank: {
          type: 'material',
          materialId: 'impas-breastplate',
        },
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'zant',
            location: 'East Field Keep',
            keepId: 'east-field-keep',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'bottom-skyloft-skirt' },
            text: 'Fairy Bottom - Skyloft Skirt',
            location: 'North Field Keep',
            keepId: 'north-field-keep',
          },
        ],
      },
      requirements: {
        kills: 1200,
        minutes: 15,
      },
      additionalRule: 'Master Quest Rule: No Guarding!',
      blockades: ['west'],
      search: [
        {
          itemCardId: 'recorder',
          target: {
            row: 5,
            column: 6,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'zant',
          },
        ],
      },
    },
    {
      id: 'K5',
      battleAreaId: 'palace-of-twilight',
      challenge: 'Challenge Battle: Fight through the Twilight Princess Quiz!',
      difficulty: 'purple',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'ganondorf',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'digging-mitts',
          },
        ],
      },
      requirements: {
        kills: 3,
        minutes: 15,
        damage: 149,
      },
      additionalRule: 'Master Quest Rule: No Item Attacks!',
      blockades: ['south'],
      quizAnswers: ['agitha', 'agitha', 'midna'],
      search: [
        {
          itemCardId: 'goddess-harp',
          target: {
            row: 7,
            column: 10,
          },
        },
      ],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'K6',
      battleAreaId: 'twilight-field',
      challenge: 'Challenge Battle: Guard the allied keeps with your life! Lv.5',
      difficulty: 'purple',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'agitha',
            outfitId: 'standard-outfit-master-quest',
            outfitName: 'Standard Outfit (Master Quest)',
          },
          {
            type: 'item-card',
            itemCardId: 'power-bracelet',
          },
        ],
      },
      requirements: {
        minutes: 15,
      },
      additionalRule: 'Master Quest Rule: No Guarding!',
      blockades: ['north'],
      search: [
        {
          itemCardId: 'water-bomb',
          target: {
            row: 8,
            column: 5,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'agitha',
          },
        ],
      },
    },
    {
      id: 'K7',
      battleAreaId: 'hyrule-field',
      challenge: 'Challenge Battle: Rack up your KO count! Lv.4',
      difficulty: 'purple',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'tingle',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'candle',
          },
        ],
      },
      requirements: {
        kills: 1200,
        damage: 149,
      },
      additionalRule: 'Master Quest Rule: No Healing!',
      blockades: ['south'],
      search: [
        {
          itemCardId: 'candle',
          target: {
            row: 6,
            column: 12,
          },
        },
      ],
      characterSelection: {
        slots: '2+',
        status: 'restricted',
        alternatives: [
          {
            characterId: 'tingle',
          },
        ],
      },
    },
    {
      id: 'K8',
      battleAreaId: 'twilight-field',
      challenge: 'Adventure Battle: Destroy the army with boosted morale! Lv.5',
      difficulty: 'blue',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'cia',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'power-bracelet',
          },
        ],
        treasure: [
          {
            type: 'heart-piece',
            occurrenceId: 'heart-piece-1',
            characterId: 'cia',
            location: 'Outskirts Keep',
            keepId: 'outskirts-keep',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy', fairyId: 'master-quest-k8' },
            text: 'My Fairy - Water',
            location: 'Hilltop Keep [Pot]',
          keepId: 'hilltop-keep',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'water-fruit' },
            text: 'Fairy Food - Water Fruit',
            location: 'East Field Keep [Pot]',
            keepId: 'east-field-keep',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      additionalRule: 'Master Quest Rule: No Healing!',
      blockades: ['north'],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'L1',
      battleAreaId: 'valley-of-seers',
      challenge: 'Adventure Battle: Defeat the warriors of Twilight!',
      difficulty: 'purple',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'zora-scale',
          level: '3',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'goddess-harp',
          },
        ],
        treasure: [
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'top-skyloft-apron' },
            text: 'Fairy Top - Skyloft Apron',
            location: 'West Ruins',
            keepId: 'west-ruins',
          },
        ],
      },
      requirements: {
        kills: 1200,
        minutes: 15,
        damage: 149,
      },
      additionalRule: 'Master Quest Rule: No Healing!',
      blockades: ['east', 'west'],
      search: [
        {
          itemCardId: 'water-bomb',
          target: {
            row: 4,
            column: 9,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'ruto',
          },
        ],
      },
    },
    {
      id: 'L2',
      battleAreaId: 'palace-of-twilight',
      challenge: 'Adventure Battle: Defeat the mountain beast!',
      difficulty: 'purple',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'volga',
        },
        treasure: [
          {
            type: 'fairy',
            content: { kind: 'fairy', fairyId: 'master-quest-l2' },
            text: 'My Fairy - Light',
            location: 'Southeast Square [Pot]',
            keepId: 'southeast-square',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'light-fruit' },
            text: 'Fairy Food - Light Fruit',
            location: 'Southeast Square [Pot]',
            keepId: 'southeast-square',
          },
        ],
      },
      requirements: {
        kills: 1200,
        minutes: 15,
        damage: 149,
      },
      additionalRule: 'Master Quest Rule: Speed Run!',
      blockades: ['south'],
      search: [
        {
          itemCardId: 'goddess-harp',
          target: {
            row: 8,
            column: 3,
          },
        },
        {
          itemCardId: 'power-bracelet',
          target: {
            row: 5,
            column: 12,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'volga',
          },
        ],
      },
    },
    {
      id: 'L3',
      battleAreaId: 'eldin-caves',
      challenge: 'Challenge Battle: Guard the allied keeps with your life! Lv.3',
      difficulty: 'yellow',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'wizzro',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'bomb',
          },
        ],
      },
      requirements: {
        minutes: 15,
      },
      additionalRule: 'Master Quest Rule: No Guarding!',
      blockades: ['north'],
      search: [
        {
          itemCardId: 'recorder',
          target: {
            row: 3,
            column: 5,
          },
        },
      ],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'L4',
      battleAreaId: 'gerudo-desert',
      challenge: 'Adventure Battle: Destroy enemies and traitors alike! Lv.4',
      difficulty: 'purple',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'midna',
            outfitId: 'standard-outfit-master-quest',
            outfitName: 'Standard Outfit (Master Quest)',
          },
        ],
        skulltulas: [
          {
            id: 'skulltula-1',
            description:
              'KO 1000 enemies. Located in the small room to the west of the North Oasis.',
          },
          {
            id: 'skulltula-2',
            description:
              'Complete the first mission and KO 1200 enemies without losing 40% health. It is located in the same place as Gold Skulltula #1.',
          },
        ],
      },
      requirements: {
        kills: 1200,
        minutes: 15,
        damage: 149,
      },
      additionalRule: 'Master Quest Rule: Speed Run!',
      blockades: ['east'],
      search: [
        {
          itemCardId: 'digging-mitts',
          target: {
            row: 8,
            column: 0,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'midna',
          },
        ],
      },
    },
    {
      id: 'L5',
      battleAreaId: 'twilight-field',
      challenge: 'Challenge Battle: Defeat all enemies! Lv.2',
      difficulty: 'purple',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'volga',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'candle',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 149,
      },
      additionalRule: "Master Quest Rule: Don't Get Hit!",
      blockades: ['east'],
      search: [
        {
          itemCardId: 'candle',
          target: {
            row: 2,
            column: 11,
          },
        },
      ],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'L6',
      battleAreaId: 'faron-woods',
      challenge: 'Adventure Battle: Defeat the Dinolfos Forces!',
      difficulty: 'purple',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'link',
        },
        treasure: [
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'top-skyloft-shawl' },
            text: 'Fairy Top - Skyloft Shawl',
            location: 'Fairy Fountain',
            keepId: 'fairy-fountain',
          },
        ],
      },
      requirements: {
        kills: 1200,
        minutes: 15,
        damage: 149,
      },
      additionalRule: 'Master Quest Rule: Speed Run!',
      blockades: [],
      search: [
        {
          itemCardId: 'candle',
          target: {
            row: 6,
            column: 2,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'link',
          },
        ],
      },
    },
    {
      id: 'L7',
      battleAreaId: 'temple-of-souls',
      challenge: "Challenge Battle: Fight through the women's weapons quiz!",
      difficulty: 'blue',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'zelda',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'power-bracelet',
          },
        ],
      },
      requirements: {
        kills: 3,
        minutes: 15,
        damage: 199,
      },
      additionalRule: 'Master Quest Rule: No Item Attacks!',
      blockades: [],
      quizAnswers: ['lana', 'lana', 'midna'],
      search: [],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'zelda',
          },
        ],
      },
    },
    {
      id: 'L8',
      battleAreaId: 'palace-of-twilight',
      challenge: 'Adventure Battle: Defeat the Shield Moblin Forces! Lv.2',
      difficulty: 'blue',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'zant',
            outfitId: 'standard-outfit-master-quest',
            outfitName: 'Standard Outfit (Master Quest)',
          },
        ],
        skulltulas: [
          {
            id: 'skulltula-1',
            description:
              'KO 1000 enemies. Located just outside the empty keep southeast from the North Palace.',
          },
          {
            id: 'skulltula-2',
            description:
              'Complete the first mission and KO 1200 enemies without losing 40% health. It is located in the same place as Gold Skulltula #1.',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      additionalRule: 'Master Quest Rule: Speed Run!',
      blockades: [],
      search: [
        {
          itemCardId: 'water-bomb',
          target: {
            row: 7,
            column: 8,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'twili-midna',
          },
        ],
      },
    },
    {
      id: 'M1',
      battleAreaId: 'faron-woods',
      challenge: 'Challenge Battle: Defeat all enemies! Lv.3',
      difficulty: 'purple',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'lana',
            outfitId: 'standard-outfit-master-quest',
            outfitName: 'Standard Outfit (Master Quest)',
          },
        ],
      },
      requirements: {
        minutes: 15,
      },
      additionalRule: 'Master Quest Rule: No Guarding!',
      blockades: ['west'],
      search: [
        {
          itemCardId: 'digging-mitts',
          target: {
            row: 8,
            column: 11,
          },
        },
      ],
      characterSelection: {
        slots: '2+',
        status: 'restricted',
        alternatives: [
          {
            characterId: 'zelda',
          },
        ],
      },
    },
    {
      id: 'M2',
      battleAreaId: 'valley-of-seers',
      challenge: 'Adventure Battle: Defeat the enemy forces! Lv.1',
      difficulty: 'yellow',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'young-link',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'hookshot',
          },
        ],
        treasure: [
          {
            type: 'heart-piece',
            occurrenceId: 'heart-piece-1',
            characterId: 'wizzro',
            location: 'East Keep',
            keepId: 'east-keep',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'top-skyloft-shirt' },
            text: 'Fairy Top - Skyloft Shirt',
            location: 'West Ruins',
            keepId: 'west-ruins',
          },
        ],
      },
      requirements: {
        kills: 1200,
        minutes: 15,
        damage: 149,
      },
      additionalRule: "Master Quest Rule: Don't Get Hit!",
      blockades: [],
      search: [
        {
          itemCardId: 'power-bracelet',
          target: {
            row: 4,
            column: 11,
          },
        },
      ],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'M3',
      battleAreaId: 'death-mountain',
      challenge: 'Challenge Battle: Defeat all enemies! Lv.1',
      difficulty: 'yellow',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'tingle',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'digging-mitts',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 149,
      },
      additionalRule: 'Master Quest Rule: No Item Attacks!',
      blockades: ['south'],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'M4',
      battleAreaId: 'eldin-caves',
      keepNameOverrides: { 'entry-square': "Enemy Base" },
      challenge: 'Adventure Battle: Defeat the cliff beast!',
      difficulty: 'yellow',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'epona',
          level: '3',
        },
        treasure: [
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'life-tree-fruit' },
            text: 'Fairy Food - Life Tree Fruit',
            location: 'Enemy Base [Pot]',
            keepId: 'entry-square',
          },
        ],
      },
      requirements: {
        kills: 1200,
        minutes: 15,
        damage: 149,
      },
      additionalRule: 'Master Quest Rule: No Healing!',
      blockades: ['north', 'east', 'west'],
      search: [
        {
          itemCardId: 'digging-mitts',
          target: {
            row: 7,
            column: 3,
          },
        },
        {
          itemCardId: 'recorder',
          target: {
            row: 4,
            column: 6,
          },
        },
      ],
      characterSelection: {
        slots: '2+',
        status: 'restricted',
        alternatives: [
          {
            characterId: 'link',
            weaponId: 'epona',
          },
        ],
      },
    },
    {
      id: 'M5',
      battleAreaId: 'hyrule-field',
      challenge: 'Challenge Battle: Defeat 500 enemies in time!',
      difficulty: 'yellow',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'wizzro',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'power-bracelet',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 149,
      },
      additionalRule: 'Master Quest Rule: No Item Attacks!',
      blockades: ['south', 'west'],
      search: [],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'M6',
      battleAreaId: 'palace-of-twilight',
      challenge: 'Challenge Battle: Watch out! All attacks are devastating! Lv.3',
      difficulty: 'purple',
      rewards: {
        aRank: {
          type: 'heart-piece',
          occurrenceId: 'heart-piece-1',
          characterId: 'wizzro',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'digging-mitts',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 149,
      },
      additionalRule: 'Master Quest Rule: No Healing!',
      blockades: ['north'],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'M7',
      battleAreaId: 'temple-of-the-sacred-sword',
      challenge: 'Adventure Battle: Defeat the forest dragon!',
      difficulty: 'blue',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'dragon-spear',
          level: '3',
        },
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'volga',
            location: 'N. Entrance Keep',
            keepId: 'north-entrance-keep',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'bottom-skyloft-skirt' },
            text: 'Fairy Bottom - Skyloft Skirt',
            location: 'North Square',
            keepId: 'north-square',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
      },
      additionalRule: 'Master Quest Rule: No Guarding!',
      blockades: ['south'],
      search: [
        {
          itemCardId: 'candle',
          target: {
            row: 2,
            column: 5,
          },
        },
        {
          itemCardId: 'goddess-harp',
          target: {
            row: 4,
            column: 2,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'volga',
          },
        ],
      },
    },
    {
      id: 'M8',
      battleAreaId: 'gerudo-desert',
      challenge: 'Challenge Battle: Watch out! All attacks are devastating! Lv.7',
      difficulty: 'blue',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'ghirahim',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'bomb',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 199,
      },
      additionalRule: 'Master Quest Rule: No Healing!',
      blockades: ['north'],
      search: [
        {
          itemCardId: 'bomb',
          target: {
            row: 1,
            column: 6,
          },
        },
      ],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'N1',
      battleAreaId: 'palace-of-twilight',
      challenge: 'Challenge Battle: Guard the allied keeps with your life! Lv.4',
      difficulty: 'purple',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'skull-kid',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'ice-arrow',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 149,
      },
      additionalRule: 'Master Quest Rule: No Healing!',
      blockades: ['east'],
      search: [
        {
          itemCardId: 'bomb',
          target: {
            row: 1,
            column: 9,
          },
        },
      ],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'N2',
      battleAreaId: 'lake-hylia',
      challenge: 'Adventure Battle: Fight as a warrior of lightning! Lv.1',
      difficulty: 'yellow',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'darunia',
            outfitId: 'standard-outfit-master-quest',
            outfitName: 'Standard Outfit (Master Quest)',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'sheik',
            location: 'East Room',
            keepId: 'east-room',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'top-skyloft-shawl' },
            text: 'Fairy Top - Skyloft Shawl',
            location: 'Lakeside Keep',
            keepId: 'lakeside-keep',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'sacred-water' },
            text: 'Fairy Food - Sacred Water',
            location: 'East Room [Pot]',
            keepId: 'east-room',
          },
        ],
      },
      requirements: {
        kills: 1200,
        minutes: 15,
        damage: 149,
      },
      additionalRule: 'Master Quest Rule: Speed Run!',
      blockades: [],
      search: [
        {
          itemCardId: 'power-bracelet',
          target: {
            row: 5,
            column: 3,
          },
        },
      ],
      characterSelection: {
        slots: '2+',
        status: 'restricted',
        alternatives: [
          {
            characterId: 'ghirahim',
          },
        ],
      },
    },
    {
      id: 'N3',
      battleAreaId: 'valley-of-seers',
      challenge: 'Adventure Battle: Defeat the Big Poe Forces!',
      difficulty: 'yellow',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'ruto',
            outfitId: 'standard-outfit-master-quest',
            outfitName: 'Standard Outfit (Master Quest)',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'darunia',
            location: 'West Temple',
            keepId: 'west-temple',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'bottom-skyloft-slacks' },
            text: 'Fairy Bottom - Skyloft Slacks',
            location: 'East Keep',
            keepId: 'east-keep',
          },
        ],
      },
      requirements: {
        kills: 1200,
        minutes: 15,
        damage: 149,
      },
      additionalRule: 'Master Quest Rule: No Healing!',
      blockades: [],
      search: [
        {
          itemCardId: 'bomb',
          target: {
            row: 1,
            column: 5,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'darunia',
          },
        ],
      },
    },
    {
      id: 'N4',
      battleAreaId: 'lake-hylia',
      challenge: 'Challenge Battle: Fight through the tribe quiz!',
      difficulty: 'yellow',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'tetra',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'bomb',
          },
        ],
      },
      requirements: {
        kills: 3,
        minutes: 15,
      },
      additionalRule: 'Master Quest Rule: No Guarding!',
      blockades: ['east', 'west'],
      quizAnswers: ['ruto', 'impa', 'darunia'],
      search: [
        {
          itemCardId: 'power-bracelet',
          target: {
            row: 4,
            column: 9,
          },
        },
      ],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'N5',
      battleAreaId: 'death-mountain',
      challenge: 'Adventure Battle: Destroy enemies and traitors alike! Lv.3',
      difficulty: 'yellow',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'darunia',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'compass',
          },
        ],
        treasure: [
          {
            type: 'fairy',
            content: { kind: 'fairy', fairyId: 'master-quest-n5' },
            text: 'My Fairy - Fire',
            location: 'W. Boulder Keep [Pot]',
            keepId: 'west-boulder-keep',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'pumpkin' },
            text: 'Fairy Food - Pumpkin',
            location: 'East Keep [Pot]',
            keepId: 'east-keep',
          },
        ],
      },
      requirements: {
        kills: 1200,
        minutes: 15,
        damage: 149,
      },
      additionalRule: 'Master Quest Rule: Speed Run!',
      blockades: [],
      search: [
        {
          itemCardId: 'candle',
          target: {
            row: 6,
            column: 13,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'darunia',
          },
        ],
      },
    },
    {
      id: 'N6',
      battleAreaId: 'twilight-field',
      challenge: 'Challenge Battle: Fight through the action quiz!',
      difficulty: 'purple',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'midna',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'goddess-harp',
          },
        ],
      },
      requirements: {
        kills: 3,
        minutes: 15,
        damage: 149,
      },
      additionalRule: 'Master Quest Rule: No Item Attacks!',
      blockades: [],
      quizAnswers: ['aeralfos', 'moblin', 'lizalfos'],
      search: [],
      characterSelection: {
        slots: '2+',
        status: 'restricted',
        alternatives: [
          {
            characterId: 'link',
          },
        ],
      },
    },
    {
      id: 'N7',
      battleAreaId: 'skyloft',
      challenge: 'Challenge Battle: Guard the allied keeps with your life! Lv.9',
      difficulty: 'blue',
      rewards: {
        aRank: {
          type: 'material',
          materialId: 'zeldas-tiara',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'compass',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 199,
      },
      additionalRule: 'Master Quest Rule: No Healing!',
      blockades: ['south'],
      search: [],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'N8',
      battleAreaId: 'death-mountain',
      challenge: 'Challenge Battle: Guard the allied keeps with your life! Lv.7',
      difficulty: 'blue',
      rewards: {
        aRank: {
          type: 'heart-piece',
          occurrenceId: 'heart-piece-1',
          characterId: 'volga',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'recorder',
          },
        ],
      },
      requirements: {
        minutes: 15,
      },
      additionalRule: 'Master Quest Rule: No Guarding!',
      blockades: ['north'],
      search: [
        {
          itemCardId: 'bomb',
          target: {
            row: 1,
            column: 6,
          },
        },
      ],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'O1',
      battleAreaId: 'palace-of-twilight',
      challenge: 'Adventure Battle: Defeat the Shield Moblin Forces! Lv.1',
      difficulty: 'purple',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'volga',
            outfitId: 'standard-outfit-master-quest',
            outfitName: 'Standard Outfit (Master Quest)',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'volga',
            location: 'North Palace',
            keepId: 'north-palace',
          },
          {
            type: 'heart-piece',
            occurrenceId: 'heart-piece-1',
            characterId: 'volga',
            location: 'Southeast Square',
            keepId: 'southeast-square',
          },
        ],
        skulltulas: [
          {
            id: 'skulltula-1',
            description: 'KO 1000 enemies. Located south of the Lower Level East.',
          },
          {
            id: 'skulltula-2',
            description:
              'Complete the first mission and capture five or more enemy Keeps without losing 40% health. It is located in the same place as Gold Skulltula #1.',
          },
        ],
      },
      requirements: {
        kills: 1200,
        minutes: 15,
        damage: 149,
      },
      additionalRule: 'Master Quest Rule: Speed Run!',
      blockades: ['east', 'west'],
      search: [
        {
          itemCardId: 'digging-mitts',
          target: {
            row: 6,
            column: 5,
          },
        },
      ],
      characterSelection: {
        slots: '2+',
        status: 'restricted',
        alternatives: [
          {
            characterId: 'volga',
          },
        ],
      },
    },
    {
      id: 'O2',
      battleAreaId: 'valley-of-seers',
      challenge: 'Challenge Battle: Fight through the Ocarina of Time quiz!',
      difficulty: 'yellow',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'linkle',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'power-bracelet',
          },
        ],
      },
      requirements: {
        kills: 3,
        minutes: 15,
        damage: 149,
      },
      additionalRule: 'Master Quest Rule: No Healing!',
      blockades: ['south'],
      quizAnswers: ['darunia', 'sheik', 'ruto'],
      search: [
        {
          itemCardId: 'bomb',
          target: {
            row: 1,
            column: 12,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'linkle',
          },
        ],
      },
    },
    {
      id: 'O3',
      battleAreaId: 'hyrule-field',
      challenge: 'Adventure Battle: Defeat enemies while collecting treasure! Yay!',
      difficulty: 'red',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'trident',
          level: '3',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'water-bomb',
          },
        ],
        treasure: [
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'accessory-demon-lord-earrings' },
            text: 'Fairy Accessory - Demon Lord Earrings',
            location: 'Mountain Keep',
            keepId: 'mountain-keep',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      additionalRule: 'Master Quest Rule: Speed Run!',
      blockades: ['north', 'east'],
      search: [
        {
          itemCardId: 'water-bomb',
          target: {
            row: 9,
            column: 10,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'ganondorf',
            weaponId: 'trident',
          },
        ],
      },
    },
    {
      id: 'O4',
      battleAreaId: 'skyloft',
      challenge: 'Adventure Battle: Capture the enemy keeps! Lv.3',
      difficulty: 'red',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'parasol',
          level: '3',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'compass',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'agitha',
            location: 'West Town Keep',
            keepId: 'west-town-keep',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      additionalRule: 'Master Quest Rule: No Healing!',
      blockades: ['south', 'west'],
      search: [
        {
          itemCardId: 'digging-mitts',
          target: {
            row: 8,
            column: 3,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'agitha',
          },
        ],
      },
    },
    {
      id: 'O5',
      battleAreaId: 'death-mountain',
      challenge: 'Challenge Battle: Fight through the tricky quiz!',
      difficulty: 'yellow',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'agitha',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'recorder',
          },
        ],
      },
      requirements: {
        kills: 3,
        minutes: 15,
      },
      additionalRule: 'Master Quest Rule: No Guarding!',
      blockades: ['north', 'east', 'south'],
      quizAnswers: ['big-poe', 'redead-knight', 'sheik'],
      search: [
        {
          itemCardId: 'power-bracelet',
          target: {
            row: 4,
            column: 10,
          },
        },
      ],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'O6',
      battleAreaId: 'twilight-field',
      challenge: 'Adventure Battle: Fight as a warrior of lightning! Lv.2',
      difficulty: 'purple',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'spinner',
          level: '3',
        },
        treasure: [
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'bottom-skyloft-slacks' },
            text: 'Fairy Bottom - Skyloft Slacks',
            location: 'Hilltop Keep',
          keepId: 'hilltop-keep',
          },
        ],
      },
      requirements: {
        kills: 1200,
        minutes: 15,
        damage: 149,
      },
      additionalRule: "Master Quest Rule: Don't Get Hit!",
      blockades: ['north', 'east', 'south'],
      search: [
        {
          itemCardId: 'digging-mitts',
          target: {
            row: 8,
            column: 6,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'link',
            weaponId: 'spinner',
          },
        ],
      },
    },
    {
      id: 'O7',
      battleAreaId: 'temple-of-souls',
      challenge: 'Adventure Battle: Defeat the enemy forces! Lv.4',
      difficulty: 'blue',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'goddess-blade',
          level: '3',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'candle',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'fi',
            location: 'Central Chamber',
            keepId: 'central-chamber',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'top-skyloft-apron' },
            text: 'Fairy Top - Skyloft Apron',
            location: 'East Garden',
            keepId: 'east-garden',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'pumpkin-soup' },
            text: 'Fairy Food - Pumpkin Soup',
            location: 'West Garden [Pot]',
            keepId: 'west-garden',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
      },
      additionalRule: 'Master Quest Rule: No Guarding!',
      blockades: ['north', 'south'],
      search: [
        {
          itemCardId: 'power-bracelet',
          target: {
            row: 5,
            column: 14,
          },
        },
        {
          itemCardId: 'recorder',
          target: {
            row: 5,
            column: 6,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'fi',
          },
        ],
      },
    },
    {
      id: 'O8',
      battleAreaId: 'temple-of-the-sacred-sword',
      challenge: 'Challenge Battle: Defeat all Giant Bosses in time! Lv.7',
      difficulty: 'blue',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'cia',
            outfitId: 'guardian-of-time',
            outfitName: 'Guardian of Time',
          },
          {
            type: 'item-card',
            itemCardId: 'goddess-harp',
          },
        ],
      },
      requirements: {
        minutes: 7,
        damage: 199,
      },
      additionalRule: 'Master Quest Rule: No Healing!',
      blockades: ['north'],
      search: [
        {
          itemCardId: 'ice-arrow',
          target: {
            row: 2,
            column: 1,
          },
        },
      ],
      characterSelection: {
        slots: '2+',
        status: 'restricted',
        alternatives: [
          {
            characterId: 'cia',
          },
        ],
      },
    },
    {
      id: 'P1',
      battleAreaId: 'lake-hylia',
      challenge: 'Adventure Battle: Destroy enemies and traitors alike! Lv.5',
      difficulty: 'yellow',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'mirror',
          level: '3',
        },
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'twili-midna',
            location: 'Lakeside Keep',
            keepId: 'lakeside-keep',
          },
        ],
      },
      requirements: {
        kills: 1200,
        minutes: 15,
      },
      additionalRule: 'Master Quest Rule: No Guarding!',
      blockades: ['west'],
      search: [
        {
          itemCardId: 'digging-mitts',
          target: {
            row: 5,
            column: 6,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'twili-midna',
          },
        ],
      },
    },
    {
      id: 'P2',
      battleAreaId: 'death-mountain',
      challenge: 'Adventure Battle: Defeat the warriors of time!',
      difficulty: 'yellow',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'dominion-rod',
          level: '3',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'water-bomb',
          },
        ],
        treasure: [
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'top-skyloft-apron' },
            text: 'Fairy Top - Skyloft Apron',
            location: 'W. Boulder Keep',
            keepId: 'west-boulder-keep',
          },
        ],
      },
      requirements: {
        kills: 1200,
        minutes: 15,
        damage: 149,
      },
      additionalRule: "Master Quest Rule: Don't Get Hit!",
      blockades: ['south'],
      search: [
        {
          itemCardId: 'hookshot',
          target: {
            row: 0,
            column: 8,
          },
        },
        {
          itemCardId: 'ice-arrow',
          target: {
            row: 8,
            column: 1,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'zelda',
            weaponId: 'dominion-rod',
          },
        ],
      },
    },
    {
      id: 'P3',
      battleAreaId: 'temple-of-the-sacred-sword',
      challenge: 'Challenge Battle: Rack up your KO count! Lv.11',
      difficulty: 'red',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'zelda',
            outfitId: 'standard-robes-master-quest',
            outfitName: 'Standard Robes (Master Quest)',
          },
          {
            type: 'item-card',
            itemCardId: 'compass',
          },
        ],
      },
      requirements: {
        kills: 1600,
      },
      additionalRule: 'Master Quest Rule: No Guarding!',
      blockades: ['north', 'west'],
      search: [
        {
          itemCardId: 'digging-mitts',
          target: {
            row: 7,
            column: 2,
          },
        },
      ],
      characterSelection: {
        slots: '2+',
        status: 'restricted',
        alternatives: [
          {
            characterId: 'tetra',
          },
        ],
      },
    },
    {
      id: 'P4',
      battleAreaId: 'gerudo-desert',
      challenge: 'Adventure Battle: Take on the sword masters!',
      difficulty: 'red',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'summoning-gate',
          level: '3',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'compass',
          },
        ],
        treasure: [
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'top-demon-lord-shirt' },
            text: 'Fairy Top - Demon Lord Shirt',
            location: 'N. Settlement',
            keepId: 'north-settlement',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      additionalRule: 'Master Quest Rule: Speed Run!',
      blockades: [],
      search: [
        {
          itemCardId: 'ice-arrow',
          target: {
            row: 9,
            column: 5,
          },
        },
        {
          itemCardId: 'raft',
          target: {
            row: 4,
            column: 6,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'lana',
            weaponId: 'summoning-gate',
          },
        ],
      },
    },
    {
      id: 'P5',
      battleAreaId: 'lake-hylia',
      challenge: 'Challenge Battle: Defeat all enemies! Lv.7',
      difficulty: 'red',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'skull-kid',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'compass',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 199,
      },
      additionalRule: 'Master Quest Rule: No Healing!',
      blockades: ['west'],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'P6',
      battleAreaId: 'ganons-tower',
      challenge: 'Challenge Battle: Defeat all Giant Bosses in time! Lv.11',
      difficulty: 'red',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'ganondorf',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'digging-mitts',
          },
        ],
      },
      requirements: {
        minutes: 7,
      },
      additionalRule: 'Master Quest Rule: No Guarding!',
      blockades: ['west'],
      search: [
        {
          itemCardId: 'ladder',
          target: {
            row: 5,
            column: 12,
          },
        },
        {
          itemCardId: 'ladder',
          target: {
            row: 5,
            column: 12,
          },
        },
      ],
      characterSelection: {
        slots: '2+',
        status: 'restricted',
        alternatives: [
          {
            characterId: 'ganondorf',
          },
        ],
      },
    },
    {
      id: 'P7',
      battleAreaId: 'temple-of-souls',
      challenge: 'Adventure Battle: Watch out for falling artillery fire!',
      difficulty: 'blue',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'scimitars',
          level: '3',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'compass',
          },
        ],
        treasure: [
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'bottom-skyloft-skirt' },
            text: 'Fairy Bottom - Skyloft Skirt',
            location: 'Northeast Keep',
            keepId: 'northeast-keep',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      additionalRule: 'Master Quest Rule: Speed Run!',
      blockades: [],
      search: [
        {
          itemCardId: 'ladder',
          target: {
            row: 5,
            column: 12,
          },
        },
        {
          itemCardId: 'ladder',
          target: {
            row: 5,
            column: 12,
          },
        },
      ],
      characterSelection: {
        slots: '2+',
        status: 'restricted',
        alternatives: [
          {
            characterId: 'zant',
          },
        ],
      },
    },
    {
      id: 'P8',
      battleAreaId: 'lake-hylia',
      challenge: 'Challenge Battle: Rack up your KO count! Lv.9',
      difficulty: 'blue',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'ruto',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'raft',
          },
        ],
      },
      requirements: {
        kills: 1600,
      },
      additionalRule: 'Master Quest Rule: No Guarding!',
      blockades: [],
      search: [],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
  ],
} satisfies MapDefinition;
