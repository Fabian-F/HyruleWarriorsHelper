import type { MapDefinition } from '../../../domain/maps/map.model';

export const grandTravelsMap = {
  id: 'grand-travels',
  name: 'Grand Travels Map',
  difficulty: 'hero',
  extras: 'Extra food drops',
  tiles: [
    {
      id: 'A1',
      battleAreaId: 'valley-of-seers',
      challenge: "Challenge Battle: Put an end to the enemy's divisive plan! Lv.2",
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
      },
      requirements: {
        minutes: 15,
        damage: 149,
      },
      blockades: [],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'A2',
      battleAreaId: 'death-mountain',
      challenge: 'Challenge Battle: Win the Rupee competition! Lv.2',
      difficulty: 'yellow',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'toon-zelda',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'whirlwind',
          },
        ],
      },
      requirements: {
        damage: 149,
      },
      blockades: [],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'A3',
      battleAreaId: 'gerudo-desert',
      challenge: 'Adventure Battle: Defeat the commanders of two armies!',
      difficulty: 'yellow',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'link',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'cannon',
          },
        ],
        treasure: [
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'bottom-chancellors-trousers' },
            text: "Fairy Bottom - Chancellor's Trousers",
            location: "Arbiter's Keep",
            keepId: 'arbiters-keep',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'hyoi-pear' },
            text: 'Fairy Food - Hyoi Pear',
            location: 'Central Keep [Pot]',
            keepId: 'central-keep',
          },
        ],
      },
      requirements: {
        kills: 1200,
        minutes: 15,
        damage: 149,
      },
      blockades: [],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'A4',
      battleAreaId: 'lake-hylia',
      challenge: 'Challenge Battle: Defeat all Giant Bosses in time! Lv.1',
      difficulty: 'yellow',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'impa',
            outfitId: 'standard-outfit-grand-travels',
            outfitName: 'Standard Outfit (Grand Travels)',
          },
          {
            type: 'item-card',
            itemCardId: 'steel-train',
          },
        ],
      },
      requirements: {
        minutes: 7,
        damage: 149,
      },
      blockades: [],
      search: [
        {
          itemCardId: 'whirlwind',
          target: {
            row: 7,
            column: 10,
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
      id: 'A5',
      battleAreaId: 'death-mountain',
      challenge: "Adventure Battle: Take on the warriors of Majora's Mask! Lv.1",
      difficulty: 'yellow',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'skull-kid',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'whirlwind',
          },
        ],
        skulltulas: [
          {
            id: 'skulltula-1',
            description:
              'KO 1000 enemies. Located in the middle of the path going diagonally between East Goron Keep and E. Boulder Keep behind a cracked wall accessible via bomb.',
          },
          {
            id: 'skulltula-2',
            description:
              'Complete the first mission and capture five or more keeps without losing 40% health. It is located in the same place as Gold Skulltula #1.',
          },
        ],
      },
      requirements: {
        kills: 1200,
        minutes: 15,
        damage: 149,
      },
      blockades: ['south'],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'A6',
      battleAreaId: 'ganons-tower',
      challenge: "Challenge Battle: Put an end to the enemy's divisive plan! Lv.6",
      difficulty: 'red',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'ganondorf',
            outfitId: 'standard-outfit-grand-travels',
            outfitName: 'Standard Outfit (Grand Travels)',
          },
          {
            type: 'item-card',
            itemCardId: 'cannon',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 199,
      },
      blockades: ['north'],
      search: [
        {
          itemCardId: 'whirlwind',
          target: {
            row: 3,
            column: 2,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'wizzro',
          },
        ],
      },
    },
    {
      id: 'A7',
      battleAreaId: 'palace-of-twilight',
      challenge: 'Adventure Battle: Fight as a warrior of lightning!',
      difficulty: 'red',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'toon-zelda',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'whirlwind',
          },
        ],
        skulltulas: [
          {
            id: 'skulltula-1',
            description: 'KO 1000 enemies. Located just west of the Allied Base.',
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
      blockades: [],
      search: [],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'A8',
      battleAreaId: 'ganons-tower',
      challenge: 'Adventure Battle: Final battle! Defeat the shadow in the dark den!',
      difficulty: 'red',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'dragon-spear',
          level: '4+',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'whirlwind',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'volga',
            location: 'W. Rockface Keep',
            keepId: 'west-rockface-keep',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'meat' },
            text: 'Fairy Food - Meat',
            location: 'North Field Keep [Pot]',
            keepId: 'north-field-keep',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      blockades: ['east'],
      search: [
        {
          itemCardId: 'cannon',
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
            characterId: 'volga',
          },
        ],
      },
      isFinalBoss: true,
    },
    {
      id: 'B1',
      battleAreaId: 'lake-hylia',
      challenge: "Adventure Battle: Final battle! Defeat the snowy plains' beast!",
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
            itemCardId: 'cannon',
          },
        ],
        treasure: [
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'headwear-anouki-headband' },
            text: 'Fairy Headwear - Anouki Headband',
            location: 'Lakeside Keep',
            keepId: 'lakeside-keep',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'all-purpose-bait' },
            text: 'Fairy Food - All-Purpose Bait',
            location: 'West Room [Pot]',
            keepId: 'west-room',
          },
        ],
      },
      requirements: {
        kills: 1200,
        minutes: 15,
        damage: 149,
      },
      blockades: [],
      search: [
        {
          itemCardId: 'railway-track',
          target: {
            row: 9,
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
      id: 'B2',
      battleAreaId: 'hyrule-field',
      challenge: 'Adventure Battle: Can you become king of the castle!',
      difficulty: 'yellow',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'linkle',
            outfitId: 'standard-outfit-grand-travels',
            outfitName: 'Standard Outfit (Grand Travels)',
          },
          {
            type: 'item-card',
            itemCardId: 'railway-track',
          },
        ],
        treasure: [
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'elixir-soup' },
            text: 'Fairy Food - Elixir Soup',
            location: 'Mountain Keep [Pot]',
            keepId: 'mountain-keep',
          },
        ],
      },
      requirements: {
        kills: 1200,
        minutes: 15,
        damage: 149,
      },
      blockades: [],
      search: [
        {
          itemCardId: 'whirlwind',
          target: {
            row: 3,
            column: 8,
          },
        },
      ],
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
      id: 'B3',
      battleAreaId: 'death-mountain',
      challenge: 'Challenge Battle: Defeat the Copycat Soldiers! Lv.4',
      difficulty: 'yellow',
      rewards: {},
      requirements: {
        minutes: 15,
        damage: 149,
      },
      blockades: ['south'],
      search: [],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'B4',
      battleAreaId: 'hyrule-field',
      challenge: 'Adventure Battle: Final battle! Defeat the beast of the great tree!',
      difficulty: 'green',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'sand-wand',
          level: '1',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'railway-track',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'toon-link',
            location: 'W. Rockface Keep',
            keepId: 'west-rockface-keep',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'weird-egg' },
            text: 'Fairy Food - Weird Egg',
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
      blockades: ['north'],
      search: [
        {
          itemCardId: 'cannon',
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
            characterId: 'toon-link',
          },
        ],
      },
    },
    {
      id: 'B5',
      battleAreaId: 'eldin-caves',
      challenge: 'Challenge Battle: Stop the enemy merger! Lv.1',
      difficulty: 'green',
      rewards: {},
      requirements: {
        minutes: 15,
        damage: 99,
      },
      blockades: [],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'B6',
      battleAreaId: 'faron-woods',
      challenge: 'Challenge Battle: Defeat the Copycat Soldiers! Lv.3',
      difficulty: 'green',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'king-daphnes',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'whirlwind',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 99,
      },
      blockades: ['south'],
      search: [
        {
          itemCardId: 'railway-track',
          target: {
            row: 9,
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
      id: 'B7',
      battleAreaId: 'sealed-grounds',
      challenge: 'Challenge Battle: Defeat all Giant Bosses in time!',
      difficulty: 'red',
      rewards: {},
      requirements: {
        minutes: 7,
        damage: 199,
      },
      blockades: ['north', 'east', 'south'],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'B8',
      battleAreaId: 'lake-hylia',
      challenge: 'Adventure Battle: Rack up your KO count! Lv.1',
      difficulty: 'yellow',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'young-link',
            outfitId: 'standard-outfit-grand-travels',
            outfitName: 'Standard Outfit (Grand Travels)',
          },
          {
            type: 'item-card',
            itemCardId: 'spirit-train',
          },
        ],
        treasure: [
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'headwear-chancellors-hat' },
            text: "Fairy Headwear - Chancellor's Hat",
            location: 'SE Room',
            keepId: 'se-room',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'all-purpose-bait' },
            text: 'Fairy Food - All-Purpose Bait',
            location: 'Hall of Mirrors [Pot]',
            keepId: 'hall-of-mirrors',
          },
        ],
      },
      requirements: {
        kills: 1200,
        minutes: 15,
        damage: 149,
      },
      blockades: ['north', 'west'],
      search: [
        {
          itemCardId: 'whirlwind',
          target: {
            row: 7,
            column: 13,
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
      id: 'C1',
      battleAreaId: 'wind-and-earth-temples',
      challenge: 'Adventure Battle: Defend the allied keeps! Lv.2',
      difficulty: 'red',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'demon-blade',
          level: '4+',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'whirlwind',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'ghirahim',
            location: 'NW Sage Keep',
            keepId: 'northwest-sage-keep',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'great-fairys-tears' },
            text: "Fairy Food - Great Fairy's Tears",
            location: 'NE Sage Keep [Pot]',
          keepId: 'northeast-sage-keep',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      blockades: ['east', 'south'],
      search: [
        {
          itemCardId: 'cannon',
          target: {
            row: 9,
            column: 11,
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
      id: 'C2',
      battleAreaId: 'faron-woods',
      challenge: 'Challenge Battle: Thwart the supercharged enemies! Lv.4',
      difficulty: 'yellow',
      rewards: {},
      requirements: {
        kills: 1200,
        minutes: 15,
        damage: 149,
      },
      blockades: ['north', 'east'],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'C3',
      battleAreaId: 'forsaken-fortress',
      challenge: 'Adventure Battle: Defend the allied keeps! Lv.1',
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
            itemCardId: 'railway-track',
          },
        ],
        skulltulas: [
          {
            id: 'skulltula-1',
            description: 'KO 1000 enemies. Located in the dead end northeast of Star Island Keep.',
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
      blockades: [],
      search: [
        {
          itemCardId: 'cannon',
          target: {
            row: 4,
            column: 13,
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
      id: 'C4',
      battleAreaId: 'temple-of-souls',
      challenge: 'Adventure Battle: Win the keep-capturing competition! Lv.1',
      difficulty: 'blue',
      rewards: {
        clear: [
          {
            type: 'item-card',
            itemCardId: 'whirlwind',
          },
        ],
        treasure: [
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'ordon-goat-cheese' },
            text: 'Fairy Food - Ordon Goat Cheese',
            location: 'East Garden [Pot]',
            keepId: 'east-garden',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      blockades: [],
      search: [],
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
      id: 'C5',
      battleAreaId: 'gerudo-desert',
      challenge: 'Challenge Battle: Fight through the mystery mastery quiz!',
      difficulty: 'green',
      rewards: {
        clear: [
          {
            type: 'item-card',
            itemCardId: 'spirit-train',
          },
        ],
      },
      requirements: {
        kills: 3,
        minutes: 15,
        damage: 99,
      },
      blockades: [],
      quizAnswers: ['big-poe', 'dinolfos', 'darknut'],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'C6',
      battleAreaId: 'valley-of-seers',
      challenge: 'Adventure Battle: Stop the Rogue Forces and defeat the enemy! Lv.2',
      difficulty: 'green',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'toon-zelda',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'cannon',
          },
        ],
        skulltulas: [
          {
            id: 'skulltula-1',
            description:
              'KO 1000 enemies. Located in the little round area just southwest of the Allied Base.',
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
      blockades: [],
      search: [],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'C7',
      battleAreaId: 'gerudo-desert',
      challenge: 'Challenge Battle: Rack up your KO count! Lv.1',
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
            itemCardId: 'railway-track',
          },
        ],
      },
      requirements: {
        kills: 1000,
        damage: 99,
      },
      blockades: [],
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
      id: 'C8',
      battleAreaId: 'hyrule-field',
      challenge: 'Challenge Battle: Defeat the Copycat Soldiers! Lv.2',
      difficulty: 'colorless',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'toon-zelda',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'whirlwind',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 99,
      },
      blockades: [],
      search: [
        {
          itemCardId: 'railway-track',
          target: {
            row: 8,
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
      id: 'D1',
      battleAreaId: 'skyloft',
      challenge: 'Adventure Battle: Win the keep-capturing competition! Lv.2',
      difficulty: 'blue',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'sand-wand',
          level: '4',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'cannon',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'toon-link',
            location: 'Academy Keep',
            keepId: 'academy-keep',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'skullfish' },
            text: 'Fairy Food - Skullfish',
            location: 'Academy Keep [Pot]',
            keepId: 'academy-keep',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      blockades: ['south', 'west'],
      search: [
        {
          itemCardId: 'whirlwind',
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
            characterId: 'toon-link',
            weaponId: 'sand-wand',
          },
        ],
      },
    },
    {
      id: 'D2',
      battleAreaId: 'temple-of-souls',
      challenge: 'Challenge Battle: Defeat the Copycat Soldiers! Lv.10',
      difficulty: 'blue',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'toon-zelda',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'steel-train',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 199,
      },
      blockades: ['north', 'west'],
      search: [
        {
          itemCardId: 'cannon',
          target: {
            row: 8,
            column: 15,
          },
        },
      ],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'D3',
      battleAreaId: 'wind-and-earth-temples',
      challenge: 'Challenge Battle: Thwart the supercharged enemies! Lv.11',
      difficulty: 'blue',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'darunia',
            outfitId: 'standard-outfit-grand-travels',
            outfitName: 'Standard Outfit (Grand Travels)',
          },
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
      blockades: [],
      search: [
        {
          itemCardId: 'whirlwind',
          target: {
            row: 6,
            column: 10,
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
      id: 'D4',
      battleAreaId: 'twilight-field',
      challenge: 'Adventure Battle: Defeat the warriors of Twilight! Lv.2',
      difficulty: 'blue',
      rewards: {},
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      blockades: ['east', 'south'],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'D5',
      battleAreaId: 'faron-woods',
      keepNameOverrides: { 'southeast-tree': "Enemy Base" },
      challenge: 'Adventure Battle: Defeat the barrier specialist forces! Lv.1',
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
            itemCardId: 'railway-track',
          },
        ],
        treasure: [
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'top-chancellors-jacket' },
            text: "Fairy Top - Chancellor's Jacket",
            location: 'South Square',
            keepId: 'south-square',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'stamina-fruit' },
            text: 'Fairy Food - Stamina Fruit',
            location: 'Enemy Base [Pot]',
            keepId: 'southeast-tree',
          },
        ],
      },
      requirements: {
        kills: 1200,
        minutes: 15,
        damage: 149,
      },
      blockades: ['north'],
      search: [],
      characterSelection: {
        slots: '2+',
        status: 'restricted',
        alternatives: [
          {
            characterId: 'midna',
          },
        ],
      },
    },
    {
      id: 'D6',
      battleAreaId: 'palace-of-twilight',
      challenge: 'Challenge Battle: Thwart the supercharged enemies! Lv.5',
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
        kills: 1200,
        minutes: 15,
        damage: 149,
      },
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
      id: 'D7',
      battleAreaId: 'twilight-field',
      challenge: 'Adventure Battle: Defeat the warriors of Twilight! Lv.1',
      difficulty: 'purple',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'twili-midna',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'cannon',
          },
        ],
        treasure: [
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'bottom-forest-trousers' },
            text: 'Fairy Bottom - Forest Trousers',
            location: 'West Field Keep',
            keepId: 'west-field-keep',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'stamina-fruit' },
            text: 'Fairy Food - Stamina Fruit',
            location: 'Rocky Square [Pot]',
            keepId: 'rocky-square',
          },
        ],
      },
      requirements: {
        kills: 1200,
        minutes: 15,
        damage: 149,
      },
      blockades: ['east'],
      search: [],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'D8',
      battleAreaId: 'eldin-caves',
      challenge: 'Challenge Battle: Thwart the supercharged enemies! Lv.1',
      difficulty: 'colorless',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'toon-zelda',
        },
      },
      requirements: {
        minutes: 15,
        damage: 99,
      },
      blockades: [],
      search: [
        {
          itemCardId: 'railway-track',
          target: {
            row: 7,
            column: 13,
          },
        },
      ],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'E1',
      battleAreaId: 'temple-of-the-sacred-sword',
      challenge: 'Challenge Battle: Defeat all Giant Bosses in time! Lv.3',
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
            itemCardId: 'whirlwind',
          },
        ],
      },
      requirements: {
        minutes: 7,
        damage: 199,
      },
      blockades: [],
      search: [
        {
          itemCardId: 'railway-track',
          target: {
            row: 8,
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
      id: 'E2',
      battleAreaId: 'eldin-caves',
      challenge: 'Adventure Battle: Final battle! Defeat the giant bird of the Fire Temple!',
      difficulty: 'blue',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'volga',
            outfitId: 'standard-outfit-grand-travels',
            outfitName: 'Standard Outfit (Grand Travels)',
          },
          {
            type: 'item-card',
            itemCardId: 'whirlwind',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      blockades: [],
      search: [
        {
          itemCardId: 'cannon',
          target: {
            row: 9,
            column: 9,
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
      id: 'E3',
      battleAreaId: 'death-mountain',
      challenge: 'Challenge Battle: Stop the enemy merger! Lv.2',
      difficulty: 'blue',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'rito-harp',
          level: '4+',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'cannon',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 199,
      },
      blockades: [],
      search: [
        {
          itemCardId: 'whirlwind',
          target: {
            row: 5,
            column: 1,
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
      id: 'E4',
      battleAreaId: 'gerudo-desert',
      challenge: 'Adventure Battle: Defeat the Aeralfos Forces! Lv.2',
      difficulty: 'orange',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'tingle',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'whirlwind',
          },
        ],
        treasure: [
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'bottom-armored-trousers' },
            text: 'Fairy Bottom - Armored Trousers',
            location: 'N. Settlement',
            keepId: 'north-settlement',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'life-tree-fruit' },
            text: 'Fairy Food - Life Tree Fruit',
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
      blockades: ['west'],
      search: [],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'E5',
      battleAreaId: 'hyrule-field',
      challenge: 'Challenge Battle: Thwart the supercharged enemies! Lv.7',
      difficulty: 'purple',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'toon-link',
            outfitId: 'standard-outfit-grand-travels',
            outfitName: 'Standard Outfit (Grand Travels)',
          },
          {
            type: 'item-card',
            itemCardId: 'cannon',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 149,
      },
      blockades: [],
      search: [
        {
          itemCardId: 'whirlwind',
          target: {
            row: 6,
            column: 4,
          },
        },
      ],
      characterSelection: {
        slots: '2+',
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
      id: 'E6',
      battleAreaId: 'eldin-caves',
      challenge: 'Adventure Battle: Take the steam out of their engines!',
      difficulty: 'purple',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'scepter',
          level: '4+',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'whirlwind',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'cia',
            location: 'West Square',
            keepId: 'west-square',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'mushroom-spores' },
            text: 'Fairy Food - Mushroom Spores',
            location: 'West Square [Pot]',
            keepId: 'west-square',
          },
        ],
      },
      requirements: {
        kills: 1200,
        minutes: 15,
        damage: 149,
      },
      blockades: ['south'],
      search: [
        {
          itemCardId: 'cannon',
          target: {
            row: 8,
            column: 12,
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
      battleAreaId: 'gerudo-desert',
      challenge: 'Adventure Battle: Stop the Rogue Forces and defeat the enemy! Lv.3',
      difficulty: 'purple',
      rewards: {},
      requirements: {
        kills: 1200,
        minutes: 15,
        damage: 149,
      },
      blockades: ['north', 'east', 'west'],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'E8',
      battleAreaId: 'valley-of-seers',
      challenge: 'Challenge Battle: Win the Rupee competition! Lv.4',
      difficulty: 'purple',
      rewards: {
        clear: [
          {
            type: 'item-card',
            itemCardId: 'golden-train',
          },
        ],
      },
      requirements: {
        damage: 149,
      },
      blockades: ['east'],
      search: [],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'F1',
      battleAreaId: 'forsaken-fortress',
      challenge: 'Adventure Battle: Fight the heroes of the Wind Waker! Lv.1',
      difficulty: 'blue',
      rewards: {},
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      blockades: ['east', 'south'],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'F2',
      battleAreaId: 'lake-hylia',
      challenge: "Challenge Battle: Put an end to the enemy's divisive plan! Lv.5",
      difficulty: 'red',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'linkle',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'railway-track',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 199,
      },
      blockades: ['north', 'south'],
      search: [
        {
          itemCardId: 'whirlwind',
          target: {
            row: 4,
            column: 12,
          },
        },
      ],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'F3',
      battleAreaId: 'skyloft',
      challenge: 'Adventure Battle: Defeat the Dinolfos Forces!',
      difficulty: 'orange',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'toon-zelda',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'spirit-train',
          },
        ],
        skulltulas: [
          { id: 'skulltula-1', description: 'KO 1000 enemies. Located north of S. Rockface Keep.' },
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
      blockades: ['north'],
      search: [
        {
          itemCardId: 'whirlwind',
          target: {
            row: 3,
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
      id: 'F4',
      battleAreaId: 'sealed-grounds',
      challenge: "Challenge Battle: Put an end to the enemy's divisive plan! Lv.3",
      difficulty: 'orange',
      rewards: {
        clear: [
          {
            type: 'item-card',
            itemCardId: 'railway-track',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 149,
      },
      blockades: ['east'],
      search: [],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'F5',
      battleAreaId: 'palace-of-twilight',
      challenge: 'Challenge Battle: Win the Rupee competition! Lv.3',
      difficulty: 'purple',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'fi',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'whirlwind',
          },
        ],
      },
      requirements: {
        damage: 149,
      },
      blockades: ['east'],
      search: [
        {
          itemCardId: 'cannon',
          target: {
            row: 4,
            column: 12,
          },
        },
      ],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'F6',
      battleAreaId: 'twilight-field',
      challenge: 'Challenge Battle: Thwart the supercharged enemies! Lv.6',
      difficulty: 'purple',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'sand-wand',
          level: '2',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'cannon',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 149,
      },
      blockades: ['east', 'south'],
      search: [
        {
          itemCardId: 'cannon',
          target: {
            row: 1,
            column: 13,
          },
        },
      ],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'F7',
      battleAreaId: 'twilight-field',
      challenge: 'Challenge Battle: Defeat the Copycat Soldiers! Lv.7',
      difficulty: 'purple',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'linkle',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'cyclone-slate',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 149,
      },
      blockades: ['north', 'west'],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'F8',
      battleAreaId: 'faron-woods',
      challenge: 'Adventure Battle: Get to those troops before the others do! Lv.1',
      difficulty: 'purple',
      rewards: {
        clear: [
          {
            type: 'item-card',
            itemCardId: 'golden-ship',
          },
        ],
        skulltulas: [
          {
            id: 'skulltula-1',
            description: 'KO 1000 enemies. Located just to the southwest of the Enemy Base.',
          },
          {
            id: 'skulltula-2',
            description:
              'Complete the first mission and capture five or more enemy keeps without losing 40% health. It is located in the same place as Gold Skulltula #1.',
          },
        ],
      },
      requirements: {
        kills: 1200,
        minutes: 15,
        damage: 149,
      },
      blockades: ['west'],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'G1',
      battleAreaId: 'temple-of-the-sacred-sword',
      challenge: 'Challenge Battle: Defeat the Copycat Soldiers! Lv.13',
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
            itemCardId: 'golden-train',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 199,
      },
      blockades: ['west'],
      search: [
        {
          itemCardId: 'whirlwind',
          target: {
            row: 6,
            column: 4,
          },
        },
      ],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'G2',
      battleAreaId: 'forsaken-fortress',
      challenge: 'Adventure Battle: Defeat the army of Big Blins! Lv.1',
      difficulty: 'red',
      rewards: {},
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      blockades: [],
      search: [],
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
      id: 'G3',
      battleAreaId: 'faron-woods',
      challenge: 'Challenge Battle: Thwart the supercharged enemies! Lv.8',
      difficulty: 'orange',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'agitha',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'whirlwind',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 149,
      },
      blockades: ['south'],
      search: [
        {
          itemCardId: 'cannon',
          target: {
            row: 3,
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
      id: 'G4',
      battleAreaId: 'temple-of-souls',
      challenge: 'Challenge Battle: Thwart the supercharged enemies! Lv.14',
      difficulty: 'red',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'link',
            outfitId: 'heros-clothes-grand-travels',
            outfitName: "Hero's Clothes (Grand Travels)",
          },
          {
            type: 'item-card',
            itemCardId: 'whirlwind',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 199,
      },
      blockades: ['north', 'west'],
      search: [
        {
          itemCardId: 'cannon',
          target: {
            row: 7,
            column: 4,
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
      id: 'G5',
      battleAreaId: 'ganons-tower',
      challenge: 'Adventure Battle: Final battle! Defeat the demon king in the castle!',
      difficulty: 'red',
      rewards: {},
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      blockades: ['south', 'west'],
      search: [],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'toon-link',
          },
          {
            characterId: 'toon-zelda',
          },
        ],
      },
      isFinalBoss: true,
    },
    {
      id: 'G6',
      battleAreaId: 'palace-of-twilight',
      challenge: 'Adventure Battle: Defeat the Aeralfos Forces! Lv.1',
      difficulty: 'purple',
      rewards: {},
      requirements: {
        kills: 1200,
        minutes: 15,
        damage: 149,
      },
      blockades: ['north', 'east', 'west'],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'G7',
      battleAreaId: 'valley-of-seers',
      challenge: 'Challenge Battle: Defeat the Copycat Soldiers! Lv.6',
      difficulty: 'purple',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'tetra',
            outfitId: 'standard-outfit-grand-travels',
            outfitName: 'Standard Outfit (Grand Travels)',
          },
          {
            type: 'item-card',
            itemCardId: 'compass',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 149,
      },
      blockades: ['south'],
      search: [
        {
          itemCardId: 'cannon',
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
            characterId: 'toon-zelda',
          },
        ],
      },
    },
    {
      id: 'G8',
      battleAreaId: 'eldin-caves',
      challenge: 'Adventure Battle: Final battle! Defeat the dragon of the distant seas!',
      difficulty: 'purple',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'phantom-arms',
          level: '3',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'cannon',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'toon-zelda',
            location: 'Stock Room',
            keepId: 'stock-room',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'carrot' },
            text: 'Fairy Food - Carrot',
            location: 'Central Square [Pot]',
            keepId: 'central-square',
          },
        ],
      },
      requirements: {
        kills: 1200,
        minutes: 15,
        damage: 149,
      },
      blockades: ['north'],
      search: [
        {
          itemCardId: 'cyclone-slate',
          target: {
            row: 6,
            column: 13,
          },
        },
        {
          itemCardId: 'fishing-rod',
          target: {
            row: 3,
            column: 2,
          },
        },
      ],
      characterSelection: {
        slots: '2+',
        status: 'restricted',
        alternatives: [
          {
            characterId: 'toon-zelda',
          },
        ],
      },
    },
    {
      id: 'H1',
      battleAreaId: 'gerudo-desert',
      challenge: 'Adventure Battle: Final battle! Defeat the dragon of the sand castle!',
      difficulty: 'red',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'sand-wand',
          level: '4+',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'railway-track',
          },
        ],
        treasure: [
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'rock-sirloin' },
            text: 'Fairy Food - Rock Sirloin',
            location: 'North Oasis [Pot]',
            keepId: 'north-oasis',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      blockades: ['east'],
      search: [
        {
          itemCardId: 'cannon',
          target: {
            row: 8,
            column: 2,
          },
        },
      ],
      characterSelection: {
        slots: '2+',
        status: 'restricted',
        alternatives: [
          {
            characterId: 'toon-link',
            weaponId: 'sand-wand',
          },
        ],
      },
    },
    {
      id: 'H2',
      battleAreaId: 'ganons-tower',
      challenge: 'Challenge Battle: Fight through the vehicle quiz!',
      difficulty: 'red',
      rewards: {
        clear: [
          {
            type: 'item-card',
            itemCardId: 'cannon',
          },
        ],
      },
      requirements: {
        kills: 3,
        minutes: 15,
        damage: 199,
      },
      blockades: [],
      quizAnswers: ['ruto', 'midna', 'toon-link'],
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
      id: 'H3',
      battleAreaId: 'sealed-grounds',
      challenge: 'Challenge Battle: Rack up your KO count! Lv.2',
      difficulty: 'orange',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'sand-wand',
          level: '3',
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
      blockades: ['south'],
      search: [
        {
          itemCardId: 'cannon',
          target: {
            row: 5,
            column: 10,
          },
        },
      ],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'H4',
      battleAreaId: 'wind-and-earth-temples',
      challenge: 'Adventure Battle: Final battle! Defeat the bird of the deep!',
      difficulty: 'red',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'baton',
          level: '4+',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'cannon',
          },
        ],
        treasure: [
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'pegasus-seeds' },
            text: 'Fairy Food - Pegasus Seeds',
            location: 'Faces Keep [Pot]',
            keepId: 'faces-keep',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      blockades: ['north'],
      search: [
        {
          itemCardId: 'whirlwind',
          target: {
            row: 7,
            column: 4,
          },
        },
      ],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'H5',
      battleAreaId: 'sealed-grounds',
      challenge: 'Adventure Battle: Defeat the barrier specialist forces! Lv.2',
      difficulty: 'red',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'trident',
          level: '4+',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'cannon',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'ganondorf',
            location: 'West Cannon Keep',
            keepId: 'west-cannon-keep',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      blockades: ['south'],
      search: [
        {
          itemCardId: 'fishing-rod',
          target: {
            row: 5,
            column: 4,
          },
        },
      ],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'H6',
      battleAreaId: 'gerudo-desert',
      challenge: 'Challenge Battle: Thwart the supercharged enemies! Lv.3',
      difficulty: 'yellow',
      rewards: {
        treasure: [],
      },
      requirements: {
        minutes: 15,
        damage: 149,
      },
      blockades: ['north', 'west'],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'H7',
      battleAreaId: 'palace-of-twilight',
      challenge: 'Challenge Battle: Defeat the Copycat Soldiers! Lv.5',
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
            itemCardId: 'cannon',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 149,
      },
      blockades: [],
      search: [
        {
          itemCardId: 'fishing-rod',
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
            characterId: 'midna',
          },
        ],
      },
    },
    {
      id: 'H8',
      battleAreaId: 'twilight-field',
      challenge: 'Challenge Battle: Defeat the shuffling forces! Lv.1',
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
            itemCardId: 'fishing-rod',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 149,
      },
      blockades: [],
      search: [],
      characterSelection: {
        slots: '2+',
        status: 'restricted',
        alternatives: [
          {
            characterId: 'agitha',
          },
        ],
      },
    },
    {
      id: 'I1',
      battleAreaId: 'faron-woods',
      challenge: "Challenge Battle: Put an end to the enemy's divisive plan! Lv.4",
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
            itemCardId: 'whirlwind',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 149,
      },
      blockades: ['west'],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'I2',
      battleAreaId: 'valley-of-seers',
      challenge: 'Adventure Battle: Fight as a warrior of fire!',
      difficulty: 'orange',
      rewards: {
        clear: [
          {
            type: 'item-card',
            itemCardId: 'steel-train',
          },
        ],
        treasure: [
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'top-armored-top' },
            text: 'Fairy Top - Armored Top',
            location: 'East Temple',
            keepId: 'east-temple',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'water-fruit' },
            text: 'Fairy Food - Water Fruit',
            location: 'West Keep [Pot]',
            keepId: 'west-keep',
          },
        ],
      },
      requirements: {
        kills: 1200,
        minutes: 15,
        damage: 149,
      },
      blockades: [],
      search: [],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'I3',
      battleAreaId: 'hyrule-field',
      challenge: 'Challenge Battle: Defeat all Giant Bosses in time! Lv.2',
      difficulty: 'orange',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'toon-zelda',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'cannon',
          },
        ],
      },
      requirements: {
        minutes: 7,
        damage: 149,
      },
      blockades: ['south'],
      search: [
        {
          itemCardId: 'railway-track',
          target: {
            row: 3,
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
      id: 'I4',
      battleAreaId: 'temple-of-the-sacred-sword',
      challenge: 'Challenge Battle: Fight through the traveling hero quiz!',
      difficulty: 'red',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'toon-zelda',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'cannon',
          },
        ],
      },
      requirements: {
        kills: 3,
        minutes: 15,
        damage: 199,
      },
      blockades: ['north'],
      quizAnswers: ['toon-link', 'tetra', 'toon-zelda'],
      search: [
        {
          itemCardId: 'fishing-rod',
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
      id: 'I5',
      battleAreaId: 'forsaken-fortress',
      challenge: 'Challenge Battle: Defeat the Copycat Soldiers! Lv.14',
      difficulty: 'red',
      rewards: {
        clear: [
          {
            type: 'item-card',
            itemCardId: 'fishing-rod',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 199,
      },
      blockades: ['south'],
      search: [
        {
          itemCardId: 'railway-track',
          target: {
            row: 7,
            column: 4,
          },
        },
      ],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'I6',
      battleAreaId: 'death-mountain',
      challenge: 'Adventure Battle: Defeat the warriors of time! Lv.1',
      difficulty: 'yellow',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'ruto',
            outfitId: 'standard-outfit-grand-travels',
            outfitName: 'Standard Outfit (Grand Travels)',
          },
          {
            type: 'item-card',
            itemCardId: 'fishing-rod',
          },
        ],
        treasure: [
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'hyoi-pear' },
            text: 'Fairy Food - Hyoi Pear',
            location: 'West Keep [Pot]',
            keepId: 'west-keep',
          },
        ],
      },
      requirements: {
        kills: 1200,
        minutes: 15,
        damage: 149,
      },
      blockades: ['north'],
      search: [
        {
          itemCardId: 'cannon',
          target: {
            row: 3,
            column: 10,
          },
        },
        {
          itemCardId: 'cyclone-slate',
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
            characterId: 'impa',
          },
        ],
      },
    },
    {
      id: 'I7',
      battleAreaId: 'faron-woods',
      challenge: 'Adventure Battle: Final battle! Defeat the beast of the cave!',
      difficulty: 'yellow',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'ghirahim',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'cannon',
          },
        ],
        treasure: [
          {
            type: 'fairy',
            content: { kind: 'fairy', fairyId: 'grand-travels-i7' },
            text: 'My Fairy - Water',
            location: 'Eastern Tree',
            keepId: 'eastern-tree',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'hyoi-pear' },
            text: 'Fairy Food - Hyoi Pear',
            location: 'Eastern Tree [Pot]',
            keepId: 'eastern-tree',
          },
        ],
      },
      requirements: {
        kills: 1200,
        minutes: 15,
        damage: 149,
      },
      blockades: [],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'I8',
      battleAreaId: 'hyrule-field',
      challenge: 'Challenge Battle: Fight through the forgetful foe quiz!',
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
            itemCardId: 'fishing-rod',
          },
        ],
      },
      requirements: {
        kills: 3,
        minutes: 15,
        damage: 149,
      },
      blockades: [],
      quizAnswers: ['darunia', 'toon-link', 'toon-zelda'],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'J1',
      battleAreaId: 'sealed-grounds',
      challenge: 'Adventure Battle: Final battle! Defeat the beast of the seafloor!',
      difficulty: 'orange',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'wizzro',
            outfitId: 'standard-outfit-grand-travels',
            outfitName: 'Standard Outfit (Grand Travels)',
          },
          {
            type: 'item-card',
            itemCardId: 'cannon',
          },
        ],
        treasure: [
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'headwear-armored-helmet' },
            text: 'Fairy Headwear - Armored Helmet',
            location: 'Southwest Keep',
            keepId: 'southwest-keep',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'life-tree-fruit' },
            text: 'Fairy Food - Life Tree Fruit',
            location: 'West Keep [Pot]',
            keepId: 'west-keep',
          },
        ],
      },
      requirements: {
        kills: 1200,
        minutes: 15,
        damage: 149,
      },
      blockades: [],
      search: [
        {
          itemCardId: 'whirlwind',
          target: {
            row: 3,
            column: 1,
          },
        },
        {
          itemCardId: 'railway-track',
          target: {
            row: 9,
            column: 13,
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
      id: 'J2',
      battleAreaId: 'skyloft',
      challenge: 'Challenge Battle: Thwart the supercharged enemies! Lv.10',
      difficulty: 'orange',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'sheik',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'railway-track',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 149,
      },
      blockades: ['east', 'south'],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'J3',
      battleAreaId: 'sealed-grounds',
      challenge: 'Adventure Battle: Defeat the warriors of Skyloft! Lv.1',
      difficulty: 'orange',
      rewards: {},
      requirements: {
        kills: 1200,
        minutes: 15,
        damage: 149,
      },
      blockades: ['north', 'east', 'south'],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'J4',
      battleAreaId: 'palace-of-twilight',
      challenge: "Challenge Battle: Put an end to the enemy's divisive plan! Lv.8",
      difficulty: 'red',
      rewards: {
        clear: [
          {
            type: 'item-card',
            itemCardId: 'whirlwind',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 199,
      },
      blockades: ['north', 'east'],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'J5',
      battleAreaId: 'lake-hylia',
      challenge: 'Adventure Battle: Final battle! Defeat the beast of the temple!',
      difficulty: 'red',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'magic-rod',
          level: '4+',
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
            characterId: 'link',
            location: 'East Room',
            keepId: 'east-room',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'rock-sirloin' },
            text: 'Fairy Food - Rock Sirloin',
            location: 'West Room [Pot]',
            keepId: 'west-room',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      blockades: ['east', 'south'],
      search: [
        {
          itemCardId: 'whirlwind',
          target: {
            row: 6,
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
      id: 'J6',
      battleAreaId: 'lake-hylia',
      challenge: 'Adventure Battle: Defeat the Gibdo Forces!',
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
            itemCardId: 'cyclone-slate',
          },
        ],
        skulltulas: [
          {
            id: 'skulltula-1',
            description:
              'KO 1000 enemies. Located in the little round dead end room east of the Enemy Base, by the outpost.',
          },
          {
            id: 'skulltula-2',
            description:
              'Complete the first mission and defeat 150 enemies with Special Attacks without losing 40% health. It is located in the same place as Gold Skulltula #1.',
          },
        ],
      },
      requirements: {
        kills: 1200,
        minutes: 15,
        damage: 149,
      },
      blockades: ['north'],
      search: [
        {
          itemCardId: 'fishing-rod',
          target: {
            row: 6,
            column: 14,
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
      id: 'J7',
      battleAreaId: 'valley-of-seers',
      challenge: 'Challenge Battle: Defeat all enemies! Lv.1',
      difficulty: 'yellow',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'volga',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'iron-ship',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 149,
      },
      blockades: ['south'],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unknown',
      },
    },
    {
      id: 'J8',
      battleAreaId: 'lake-hylia',
      challenge: 'Adventure Battle: Final battle! Defeat the beast of the secret island!',
      difficulty: 'yellow',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'fi',
            outfitId: 'standard-outfit-grand-travels',
            outfitName: 'Standard Outfit (Grand Travels)',
          },
          {
            type: 'item-card',
            itemCardId: 'cyclone-slate',
          },
        ],
        treasure: [
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'bottom-skyloft-slacks' },
            text: 'Fairy Bottom - Skyloft Slacks',
            location: 'Temple Face Keep',
            keepId: 'temple-face-keep',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'elixir-soup' },
            text: 'Fairy Food - Elixir Soup',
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
      blockades: ['north'],
      search: [
        {
          itemCardId: 'fishing-rod',
          target: {
            row: 6,
            column: 1,
          },
        },
      ],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'K1',
      battleAreaId: 'forsaken-fortress',
      challenge: 'Adventure Battle: Defeat the army of Big Blins! Lv.2',
      difficulty: 'red',
      rewards: {},
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      blockades: ['east'],
      search: [],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'K2',
      battleAreaId: 'ganons-tower',
      challenge: 'Adventure Battle: Defeat the army of Big Blins! Lv.2',
      difficulty: 'red',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'naginata',
          level: '4+',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'railway-track',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'impa',
            location: 'W. Rockface Keep',
            keepId: 'west-rockface-keep',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'bombfish' },
            text: 'Fairy Food - Bombfish',
            location: 'South Field Keep [Pot]',
            keepId: 'south-field-keep',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      blockades: ['east', 'south', 'west'],
      search: [
        {
          itemCardId: 'cannon',
          target: {
            row: 7,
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
      id: 'K3',
      battleAreaId: 'wind-and-earth-temples',
      challenge: 'Adventure Battle: Destroy enemies and traitors alike! Lv.1',
      difficulty: 'red',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'spear',
          level: '4+',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'fishing-rod',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'lana',
            location: 'Faces Keep',
            keepId: 'faces-keep',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'lon-lon-milk' },
            text: 'Fairy Food - Lon Lon Milk',
            location: 'SW Sage Keep [Pot]',
            keepId: 'southwest-sage-keep',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      blockades: ['north', 'west'],
      search: [
        {
          itemCardId: 'cannon',
          target: {
            row: 7,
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
      id: 'K4',
      battleAreaId: 'skyloft',
      challenge: "Challenge Battle: Put an end to the enemy's divisive plan! Lv.7",
      difficulty: 'red',
      rewards: {
        clear: [
          {
            type: 'item-card',
            itemCardId: 'cyclone-slate',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 199,
      },
      blockades: ['south', 'west'],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'K5',
      battleAreaId: 'faron-woods',
      challenge: 'Challenge Battle: Defeat the Copycat Soldiers! Lv.1',
      difficulty: 'colorless',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'impa',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'fishing-rod',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 99,
      },
      blockades: ['north', 'west'],
      search: [],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'K6',
      battleAreaId: 'eldin-caves',
      challenge: "Challenge Battle: Put an end to the enemy's divisive plan! Lv.1",
      difficulty: 'colorless',
      rewards: {
        clear: [
          {
            type: 'character',
            characterId: 'toon-zelda',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 99,
      },
      blockades: [],
      search: [
        {
          itemCardId: 'cannon',
          target: {
            row: 6,
            column: 14,
          },
        },
      ],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'K7',
      battleAreaId: 'death-mountain',
      challenge: 'Challenge Battle: Win the KO competition! Lv.1',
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
            itemCardId: 'cannon',
          },
        ],
      },
      requirements: {
        kills: 1200,
        damage: 149,
      },
      blockades: ['south'],
      search: [
        {
          itemCardId: 'fishing-rod',
          target: {
            row: 7,
            column: 3,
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
      id: 'K8',
      battleAreaId: 'wind-and-earth-temples',
      challenge: 'Adventure Battle: Defeat the disorderly forces! Lv.3',
      difficulty: 'red',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'scimitars',
          level: '4+',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'fishing-rod',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'zant',
            location: 'NW Sage Keep',
            keepId: 'northwest-sage-keep',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'bombfish' },
            text: 'Fairy Food - Bombfish',
            location: 'NE Sage Keep [Pot]',
          keepId: 'northeast-sage-keep',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      blockades: ['north', 'east'],
      search: [
        {
          itemCardId: 'cannon',
          target: {
            row: 8,
            column: 8,
          },
        },
      ],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'L1',
      battleAreaId: 'lake-hylia',
      challenge: "Adventure Battle: Take on the warriors of Majora's Mask! Lv.2",
      difficulty: 'blue',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'mirror',
          level: '4+',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'fishing-rod',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'twili-midna',
            location: 'Lakeside Keep',
            keepId: 'lakeside-keep',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'ordon-catfish' },
            text: 'Fairy Food - Ordon Catfish',
            location: 'Hall of Mirrors [Pot]',
            keepId: 'hall-of-mirrors',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      blockades: ['west'],
      search: [
        {
          itemCardId: 'cannon',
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
            characterId: 'twili-midna',
          },
        ],
      },
    },
    {
      id: 'L2',
      battleAreaId: 'sealed-grounds',
      challenge: 'Adventure Battle: Defeat the warriors of Skyloft! Lv.2',
      difficulty: 'blue',
      rewards: {},
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      blockades: ['east', 'west'],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'L3',
      battleAreaId: 'gerudo-desert',
      challenge: 'Challenge Battle: Defeat the Copycat Soldiers! Lv.11',
      difficulty: 'blue',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'darunia',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'iron-ship',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 199,
      },
      blockades: [],
      search: [
        {
          itemCardId: 'fishing-rod',
          target: {
            row: 7,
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
      id: 'L4',
      battleAreaId: 'temple-of-souls',
      challenge: 'Challenge Battle: Defeat all enemies! Lv.2',
      difficulty: 'blue',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'tingle',
            outfitId: 'standard-outfit-grand-travels',
            outfitName: 'Standard Outfit (Grand Travels)',
          },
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
      blockades: [],
      search: [
        {
          itemCardId: 'cannon',
          target: {
            row: 7,
            column: 5,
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
      id: 'L5',
      battleAreaId: 'temple-of-the-sacred-sword',
      challenge: 'Adventure Battle: Get to those troops before the others do! Lv.2',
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
            itemCardId: 'cannon',
          },
        ],
        treasure: [
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'headwear-destiny-tiara' },
            text: 'Fairy Headwear - Destiny Tiara',
            location: 'South Square',
            keepId: 'south-square',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'ordon-catfish' },
            text: 'Fairy Food - Ordon Catfish',
            location: 'Sacred Pedestal [Pot]',
            keepId: 'sacred-pedestal',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      blockades: ['east'],
      search: [],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'zelda',
            weaponId: 'rapier',
          },
        ],
      },
    },
    {
      id: 'L6',
      battleAreaId: 'valley-of-seers',
      challenge: 'Challenge Battle: Thwart the supercharged enemies! Lv.2',
      difficulty: 'green',
      rewards: {
        clear: [
          {
            type: 'item-card',
            itemCardId: 'ss-linebeck',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 99,
      },
      blockades: [],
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
      id: 'L7',
      battleAreaId: 'hyrule-field',
      challenge: 'Adventure Battle: Stop the Rogue Forces and defeat the enemy! lv.1',
      difficulty: 'green',
      rewards: {},
      requirements: {
        kills: 1000,
        minutes: 15,
        damage: 99,
      },
      blockades: [],
      search: [],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'L8',
      battleAreaId: 'gerudo-desert',
      challenge: 'Challenge Battle: Win the Rupee competition! Lv.1',
      difficulty: 'green',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'toon-zelda',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'fishing-rod',
          },
        ],
      },
      requirements: {
        damage: 99,
      },
      blockades: ['west'],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'M1',
      battleAreaId: 'temple-of-souls',
      challenge: 'Adventure Battle: Stop the Rogue Forces and defeat the enemy! Lv.5',
      difficulty: 'blue',
      rewards: {
        clear: [
          {
            type: 'item-card',
            itemCardId: 'ss-linebeck',
          },
        ],
        treasure: [
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'bottom-destiny-skirt' },
            text: 'Fairy Bottom - Destiny Skirt',
            location: 'East Garden',
            keepId: 'east-garden',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'hylian-loach' },
            text: 'Fairy Food - Hylian Loach',
            location: 'Northeast Keep [Pot]',
            keepId: 'northeast-keep',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      blockades: ['south'],
      search: [],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'M2',
      battleAreaId: 'temple-of-the-sacred-sword',
      challenge: 'Adventure Battle: Final battle! Defeat the beast of the ruins!',
      difficulty: 'red',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'toon-zelda',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'fishing-rod',
          },
        ],
        treasure: [
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'skullfish' },
            text: 'Fairy Food - Skullfish',
            location: 'S. Entrance Keep [Pot]',
            keepId: 'south-entrance-keep',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      blockades: ['north', 'east', 'west'],
      search: [
        {
          itemCardId: 'cannon',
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
      isFinalBoss: true,
    },
    {
      id: 'M3',
      battleAreaId: 'ganons-tower',
      challenge: 'Challenge Battle: Thwart the supercharged enemies! Lv.13',
      difficulty: 'red',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'phantom-arms',
          level: '4',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'cannon',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 199,
      },
      blockades: [],
      search: [
        {
          itemCardId: 'cyclone-slate',
          target: {
            row: 7,
            column: 1,
          },
        },
        {
          itemCardId: 'fishing-rod',
          target: {
            row: 0,
            column: 13,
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
      id: 'M4',
      battleAreaId: 'death-mountain',
      challenge: 'Adventure Battle: Defeat the warriors of time! Lv.2',
      difficulty: 'blue',
      rewards: {
        clear: [
          {
            type: 'item-card',
            itemCardId: 'cyclone-slate',
          },
        ],
        treasure: [
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'decoration-destiny-necklace' },
            text: 'Fairy Decoration - Destiny Necklace',
            location: 'Stronghold',
            keepId: 'stronghold',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'hylian-loach' },
            text: 'Fairy Food - Hylian Loach',
            location: 'Stronghold [Pot]',
            keepId: 'stronghold',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      blockades: ['south'],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'M5',
      battleAreaId: 'wind-and-earth-temples',
      challenge: 'Challenge Battle: Defeat all enemies! Lv.3',
      difficulty: 'red',
      rewards: {},
      requirements: {
        minutes: 15,
        damage: 199,
      },
      blockades: ['north', 'west'],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'M6',
      battleAreaId: 'ganons-tower',
      challenge: 'Adventure Battle: Defeat the disorderly forces! Lv.2',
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
            itemCardId: 'fishing-rod',
          },
        ],
        skulltulas: [
          {
            id: 'skulltula-1',
            description: 'KO 1000 enemies. Located northwest of the Allied Base.',
          },
          {
            id: 'skulltula-2',
            description:
              'Complete the first mission and defeat 150 enemies with Special Attacks without losing 40% health. It is located in the same place as Gold Skulltula #1.',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      blockades: ['east'],
      search: [
        {
          itemCardId: 'cyclone-slate',
          target: {
            row: 7,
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
      id: 'M7',
      battleAreaId: 'faron-woods',
      challenge: 'Challenge Battle: Team up and defeat the enemy forces! Lv.1',
      difficulty: 'green',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'twili-midna',
            outfitId: 'standard-outfit-grand-travels',
            outfitName: 'Standard Outfit (Grand Travels)',
          },
          {
            type: 'item-card',
            itemCardId: 'compass',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 99,
      },
      blockades: [],
      search: [
        {
          itemCardId: 'cannon',
          target: {
            row: 5,
            column: 8,
          },
        },
      ],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'M8',
      battleAreaId: 'eldin-caves',
      challenge: 'Adventure Battle: Final battle! Defeat the beast of the eternal fire!',
      difficulty: 'green',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'phantom-arms',
          level: '2',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'cannon',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'toon-zelda',
            location: 'Stock Room',
            keepId: 'stock-room',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'weird-egg' },
            text: 'Fairy Food - Weird Egg',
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
      blockades: ['east'],
      search: [
        {
          itemCardId: 'fishing-rod',
          target: {
            row: 2,
            column: 1,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'toon-zelda',
          },
        ],
      },
    },
    {
      id: 'N1',
      battleAreaId: 'wind-and-earth-temples',
      challenge: 'Adventure Battle: Defeat the enemy forces!',
      difficulty: 'blue',
      rewards: {},
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      blockades: [],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'N2',
      battleAreaId: 'skyloft',
      challenge: 'Challenge Battle: Win the Rupee competition! Lv.5',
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
            itemCardId: 'cannon',
          },
        ],
      },
      requirements: {
        damage: 199,
      },
      blockades: ['east', 'west'],
      search: [
        {
          itemCardId: 'fishing-rod',
          target: {
            row: 6,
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
      id: 'N3',
      battleAreaId: 'twilight-field',
      challenge: 'Adventure Battle: An SOS?! Quickly, to the rescue!',
      difficulty: 'blue',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'zelda',
            outfitId: 'standard-outfit-grand-travels',
            outfitName: 'Standard Outfit (Grand Travels)',
          },
          {
            type: 'item-card',
            itemCardId: 'compass',
          },
        ],
        treasure: [
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'top-destiny-top' },
            text: 'Fairy Top - Destiny Top',
            location: 'Hilltop Keep',
          keepId: 'hilltop-keep',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'greengill' },
            text: 'Fairy Food - Greengill',
            location: 'South Field Keep [Pot]',
            keepId: 'south-field-keep',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      blockades: [],
      search: [
        {
          itemCardId: 'fishing-rod',
          target: {
            row: 6,
            column: 12,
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
      id: 'N4',
      battleAreaId: 'temple-of-the-sacred-sword',
      challenge: 'Challenge Battle: Team up and defeat the enemy forces! Lv.2',
      difficulty: 'blue',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'young-link',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'fishing-rod',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 199,
      },
      blockades: ['south'],
      search: [
        {
          itemCardId: 'cannon',
          target: {
            row: 7,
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
      id: 'N5',
      battleAreaId: 'faron-woods',
      challenge: "Adventure Battle: Stop the enemy's recruitment efforts!",
      difficulty: 'red',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'skull-kid',
            outfitId: 'standard-outfit-grand-travels',
            outfitName: 'Standard Outfit (Grand Travels)',
          },
          {
            type: 'item-card',
            itemCardId: 'compass',
          },
        ],
        treasure: [
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'great-fairys-tears' },
            text: "Fairy Food - Great Fairy's Tears",
            location: 'Eastern Tree [Pot]',
            keepId: 'eastern-tree',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      blockades: ['north'],
      search: [
        {
          itemCardId: 'fishing-rod',
          target: {
            row: 4,
            column: 8,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'wizzro',
          },
        ],
      },
    },
    {
      id: 'N6',
      battleAreaId: 'skyloft',
      challenge: 'Adventure Battle: Defeat the disorderly forces! Lv.1',
      difficulty: 'orange',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'balloon',
          level: '4+',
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
            content: { kind: 'fairy-food', foodId: 'water-fruit' },
            text: 'Fairy Food - Water Fruit',
            location: 'S. Rockface Keep [Pot]',
            keepId: 'south-rockface-keep',
          },
        ],
      },
      requirements: {
        kills: 1200,
        minutes: 15,
        damage: 149,
      },
      blockades: ['west'],
      search: [
        {
          itemCardId: 'cannon',
          target: {
            row: 6,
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
      id: 'N7',
      battleAreaId: 'sealed-grounds',
      challenge: 'Challenge Battle: Defeat the Copycat Soldiers! Lv.8',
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
            itemCardId: 'fishing-rod',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 149,
      },
      blockades: ['south'],
      search: [],
      characterSelection: {
        slots: '2+',
        status: 'restricted',
        alternatives: [
          {
            characterId: 'fi',
          },
        ],
      },
    },
    {
      id: 'N8',
      battleAreaId: 'forsaken-fortress',
      challenge: 'Adventure Battle: Fight the heroes of the Wind Waker! Lv.2',
      difficulty: 'blue',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'ring',
          level: '4+',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'fishing-rod',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'wizzro',
            location: 'Jail Watch Keep',
            keepId: 'jail-watch-keep',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'greengill' },
            text: 'Fairy Food - Greengill',
            location: 'Star Island Keep [Pot]',
            keepId: 'star-island',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      blockades: ['north', 'west'],
      search: [
        {
          itemCardId: 'cannon',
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
      id: 'O1',
      battleAreaId: 'forsaken-fortress',
      challenge: 'Challenge Battle: Defeat all enemies! Lv.4',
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
            itemCardId: 'cyclone-slate',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 199,
      },
      blockades: [],
      search: [
        {
          itemCardId: 'fishing-rod',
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
            characterId: 'king-daphnes',
          },
        ],
      },
    },
    {
      id: 'O2',
      battleAreaId: 'palace-of-twilight',
      challenge: 'Adventure Battle: Fight as a warrior of light! Lv.3',
      difficulty: 'red',
      rewards: {},
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      blockades: ['south', 'west'],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'O3',
      battleAreaId: 'temple-of-souls',
      challenge: 'Adventure Battle: Fight as a warrior of light! Lv.2',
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
            itemCardId: 'cannon',
          },
        ],
        skulltulas: [
          { id: 'skulltula-1', description: 'KO 1000 enemies. Located north of the Rogue Base.' },
          {
            id: 'skulltula-2',
            description:
              'Complete the first mission and defeat 150 enemies with Special Attacks without losing 40% health. It is located in the same place as Gold Skulltula #1.',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      blockades: ['north'],
      search: [
        {
          itemCardId: 'fishing-rod',
          target: {
            row: 8,
            column: 8,
          },
        },
      ],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'O4',
      battleAreaId: 'forsaken-fortress',
      challenge: 'Challenge Battle: Defeat the shuffling forces! Lv.2',
      difficulty: 'blue',
      rewards: {
        clear: [
          {
            type: 'item-card',
            itemCardId: 'fishing-rod',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 199,
      },
      blockades: [],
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
      id: 'O5',
      battleAreaId: 'skyloft',
      challenge: 'Challenge Battle: Defeat the Copycat Soldiers! Lv.9',
      difficulty: 'orange',
      rewards: {
        clear: [
          {
            type: 'item-card',
            itemCardId: 'fishing-rod',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 149,
      },
      blockades: [],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'O6',
      battleAreaId: 'hyrule-field',
      challenge: 'Challenge Battle: Win the KO competition! Lv.2',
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
            itemCardId: 'cannon',
          },
        ],
      },
      requirements: {
        kills: 1200,
        damage: 149,
      },
      blockades: [],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'O7',
      battleAreaId: 'gerudo-desert',
      challenge: 'Adventure Battle: Final battle! Defeat the beast of the mountain!',
      difficulty: 'orange',
      rewards: {
        clear: [
          {
            type: 'item-card',
            itemCardId: 'cyclone-slate',
          },
        ],
        skulltulas: [
          {
            id: 'skulltula-1',
            description:
              'KO 1000 enemies. Located on the outer southern wall of the Rockface Keep.',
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
      blockades: ['south'],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'O8',
      battleAreaId: 'wind-and-earth-temples',
      challenge: 'Challenge Battle: Fight through the action quiz!',
      difficulty: 'blue',
      rewards: {
        clear: [
          {
            type: 'item-card',
            itemCardId: 'iron-ship',
          },
        ],
      },
      requirements: {
        kills: 3,
        minutes: 15,
        damage: 199,
      },
      blockades: ['north'],
      quizAnswers: ['fi', 'volga', 'toon-zelda'],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'P1',
      battleAreaId: 'temple-of-souls',
      challenge: 'Adventure Battle: Destroy enemies and traitors alike! Lv.2',
      difficulty: 'red',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'phantom-arms',
          level: '4+',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'fishing-rod',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'toon-zelda',
            location: 'Central Chamber',
            keepId: 'central-chamber',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'pegasus-seeds' },
            text: 'Fairy Food - Pegasus Seeds',
            location: 'Northeast Keep [Pot]',
            keepId: 'northeast-keep',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      blockades: [],
      search: [
        {
          itemCardId: 'cannon',
          target: {
            row: 8,
            column: 8,
          },
        },
      ],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'P2',
      battleAreaId: 'ganons-tower',
      challenge: 'Adventure Battle: Fight the chosen ones! Lv.1',
      difficulty: 'red',
      rewards: {
        clear: [
          {
            type: 'item-card',
            itemCardId: 'cannon',
          },
        ],
        treasure: [
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'top-captains-jacket' },
            text: "Fairy Top - Captain's Jacket",
            location: 'Central Keep',
            keepId: 'central-keep',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'meat' },
            text: 'Fairy Food - Meat',
            location: 'South Field Keep [Pot]',
            keepId: 'south-field-keep',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      blockades: [],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'P3',
      battleAreaId: 'wind-and-earth-temples',
      challenge: 'Challenge Battle: Defeat the Copycat Soldiers! Lv.12',
      difficulty: 'red',
      rewards: {
        clear: [
          {
            type: 'item-card',
            itemCardId: 'golden-ship',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 199,
      },
      blockades: [],
      search: [
        {
          itemCardId: 'cyclone-slate',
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
            characterId: 'ganondorf',
            weaponId: 'great-swords',
          },
        ],
      },
    },
    {
      id: 'P4',
      battleAreaId: 'valley-of-seers',
      challenge: 'Adventure Battle: Final battle! Defeat the beast of the iceberg!',
      difficulty: 'orange',
      rewards: {},
      requirements: {
        kills: 1200,
        minutes: 15,
        damage: 149,
      },
      blockades: [],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'P5',
      battleAreaId: 'sealed-grounds',
      challenge: 'Challenge Battle: Thwart the supercharged enemies! Lv.9',
      difficulty: 'orange',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'toon-zelda',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'cannon',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 149,
      },
      blockades: [],
      search: [
        {
          itemCardId: 'fishing-rod',
          target: {
            row: 7,
            column: 1,
          },
        },
      ],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'P6',
      battleAreaId: 'valley-of-seers',
      challenge: 'Adventure Battle: Fight as a warrior of light! Lv.1',
      difficulty: 'orange',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'king-daphnes',
            outfitId: 'standard-outfit-grand-travels',
            outfitName: 'Standard Outfit (Grand Travels)',
          },
          {
            type: 'item-card',
            itemCardId: 'ss-linebeck',
          },
        ],
        treasure: [
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'bottom-captains-trousers' },
            text: "Fairy Bottom - Captain's Trousers",
            location: 'East Keep',
            keepId: 'east-keep',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'mushroom-spores' },
            text: 'Fairy Food - Mushroom Spores',
            location: 'Eastern Room [Pot]',
            keepId: 'eastern-room',
          },
        ],
      },
      requirements: {
        kills: 1200,
        minutes: 15,
        damage: 149,
      },
      blockades: [],
      search: [
        {
          itemCardId: 'cannon',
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
            characterId: 'toon-zelda',
          },
        ],
      },
    },
    {
      id: 'P7',
      battleAreaId: 'forsaken-fortress',
      challenge: 'Challenge Battle: Thwart the supercharged enemies! Lv.12',
      difficulty: 'blue',
      rewards: {
        clear: [
          {
            type: 'item-card',
            itemCardId: 'cannon',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 199,
      },
      blockades: [],
      search: [
        {
          itemCardId: 'cyclone-slate',
          target: {
            row: 6,
            column: 7,
          },
        },
      ],
      characterSelection: {
        slots: 'unknown',
        status: 'unknown',
      },
    },
    {
      id: 'P8',
      battleAreaId: 'twilight-field',
      challenge: 'Adventure Battle: Stop the Rogue Forces and defeat the enemy! Lv.4',
      difficulty: 'blue',
      rewards: {},
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      blockades: [],
      search: [],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
  ],
} satisfies MapDefinition;
