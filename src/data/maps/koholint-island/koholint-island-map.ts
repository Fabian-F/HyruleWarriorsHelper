import type { MapDefinition } from '../../../domain/maps/map.model';

export const koholintIslandMap = {
  id: 'koholint-island',
  name: 'Koholint Island Map',
  difficulty: 'hero',
  extras: 'Extra drops based on active Siren power',
  tiles: [
    {
      id: 'A1',
      battleAreaId: 'eldin-caves',
      challenge: 'Adventure Battle: Final battle! Defeat the dragon of Turtle Rock!',
      difficulty: 'red',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'mask',
          level: '4+',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'thunder-drum',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'young-link',
            location: 'Stock Room',
            keepId: 'stock-room',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'top-dreamer-top' },
            text: 'Fairy Top - Dreamer Top',
            location: 'South Square',
            keepId: 'south-square',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'water-fruit' },
            text: 'Fairy Food - Water Fruit',
            location: 'Exit Square [Pot]',
            keepId: 'exit-square',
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
          itemCardId: 'power-bracelet-3',
          target: {
            row: 4,
            column: 11,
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
      id: 'A2',
      battleAreaId: 'lake-hylia',
      challenge: 'Challenge Battle: Defeat the shuffling forces! Lv.13',
      difficulty: 'red',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'lana',
            outfitId: 'standard-outfit-koholint',
            outfitName: 'Standard Outfit (Koholint)',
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
          itemCardId: 'power-bracelet-3',
          target: {
            row: 3,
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
      id: 'A3',
      battleAreaId: 'hyrule-field',
      challenge: 'Challenge Battle: Defeat the shuffling forces! Lv.5',
      difficulty: 'yellow',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'toon-link',
            outfitId: 'standard-outfit-koholint',
            outfitName: 'Standard Outfit (Koholint)',
          },
          {
            type: 'item-card',
            itemCardId: 'power-bracelet-3',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 149,
      },
      blockades: ['north'],
      search: [
        {
          itemCardId: 'grandpa-ulrira',
          target: {
            row: 3,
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
      id: 'A4',
      battleAreaId: 'death-mountain',
      challenge: "Adventure Battle: Take on the warriors of Majora's Mask! Lv.1",
      difficulty: 'yellow',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'harp',
          level: '4+',
        },
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'sheik',
            location: 'East Goron Keep',
            keepId: 'east-goron-keep',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'decoration-writers-glasses' },
            text: "Fairy Decoration - Writer's Glasses",
            location: 'West Goron Keep',
            keepId: 'west-goron-keep',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'odd-mushroom' },
            text: 'Fairy Food - Odd Mushroom',
            location: 'East Goron Keep [Pot]',
            keepId: 'east-goron-keep',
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
          itemCardId: 'grandpa-ulrira',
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
            characterId: 'sheik',
          },
        ],
      },
    },
    {
      id: 'A5',
      battleAreaId: 'gerudo-desert',
      challenge: 'Adventure Battle: Defeat the warriors of time! Lv.1',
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
            itemCardId: 'grandpa-ulrira',
          },
        ],
        skulltulas: [
          {
            id: 'skulltula-1',
            description: 'KO 1000 enemies. Located in the round area east of S. Desert Keep.',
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
      blockades: [],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'A6',
      battleAreaId: 'valley-of-seers',
      challenge: 'Challenge Battle: Defeat the shuffling forces! Lv.2',
      difficulty: 'green',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'zant',
            outfitId: 'standard-outfit-koholint',
            outfitName: 'Standard Outfit (Koholint)',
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
          itemCardId: 'grandpa-ulrira',
          target: {
            row: 3,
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
      id: 'B1',
      battleAreaId: 'temple-of-souls',
      challenge: 'Challenge Battle: Fight through the musical quiz!',
      difficulty: 'red',
      rewards: {},
      requirements: {
        kills: 3,
        minutes: 15,
        damage: 199,
      },
      blockades: [],
      fullTileSearch: {
        itemCardGroupId: 'instrument',
        description: 'Use any instrument to banish the nightmare.',
      },
      quizAnswers: ['marin', 'medli', 'skull-kid'],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'B2',
      battleAreaId: 'wind-and-earth-temples',
      challenge: 'Adventure Battle: Rescue the allied forces! Lv.3',
      difficulty: 'red',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'sail',
          level: '4+',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'power-bracelet-3',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'king-daphnes',
            location: 'South Mine Keep',
            keepId: 'south-mine-keep',
          },
        ],
        skulltulas: [
          {
            id: 'skulltula-1',
            description:
              'KO 1000 enemies. Located along the eastern wall of the large room north of the Enemy Base.',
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
      blockades: ['south'],
      search: [
        {
          itemCardId: 'grandpa-ulrira',
          target: {
            row: 1,
            column: 12,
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
      id: 'B3',
      battleAreaId: 'faron-woods',
      challenge: 'Challenge Battle: Defeat the shuffling forces! Lv.3',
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
            itemCardId: 'grandpa-ulrira',
          },
        ],
      },
      requirements: {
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
            characterId: 'young-link',
          },
        ],
      },
    },
    {
      id: 'B4',
      battleAreaId: 'forsaken-fortress',
      challenge: 'Challenge Battle: Defeat the shuffling forces! Lv.4',
      difficulty: 'yellow',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'boots',
          level: '2',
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
      blockades: ['east', 'south'],
      search: [
        {
          itemCardId: 'power-bracelet-3',
          target: {
            row: 2,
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
      id: 'B5',
      battleAreaId: 'eldin-caves',
      challenge: 'Challenge Battle: Defeat the shuffling forces! Lv.1',
      difficulty: 'colorless',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'marin',
        },
      },
      requirements: {
        minutes: 15,
        damage: 99,
      },
      blockades: ['north'],
      search: [],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'B6',
      battleAreaId: 'hyrule-field',
      challenge: 'Challenge Battle: Defeat all Giant Bosses in time! Lv.1',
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
            itemCardId: 'grandpa-ulrira',
          },
        ],
      },
      requirements: {
        minutes: 7,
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
      id: 'C1',
      battleAreaId: 'ganons-tower',
      challenge: 'Challenge Battle: Defeat 1,000 enemies in time!',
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
            itemCardId: 'power-bracelet-3',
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
        slots: '2+',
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
      id: 'C2',
      battleAreaId: 'twilight-field',
      challenge: 'Adventure Battle: Cleft in twain! A detachment cuts through!',
      difficulty: 'red',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'goddess-blade',
          level: '4+',
        },
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'fi',
            location: 'South Field Keep',
            keepId: 'south-field-keep',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'decoration-dreamer-aura' },
            text: 'Fairy Decoration - Dreamer Aura',
            location: 'Hilltop Keep',
          keepId: 'hilltop-keep',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'mushroom-spores' },
            text: 'Fairy Food - Mushroom Spores',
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
      blockades: ['east', 'south'],
      search: [
        {
          itemCardId: 'power-bracelet-3',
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
            characterId: 'fi',
          },
        ],
      },
    },
    {
      id: 'C3',
      battleAreaId: 'valley-of-seers',
      challenge: 'Challenge Battle: Team up and defeat the enemy forces! Lv.2',
      difficulty: 'green',
      rewards: {},
      requirements: {
        minutes: 15,
        damage: 99,
      },
      blockades: ['north'],
      fullTileSearch: {
        itemCardGroupId: 'instrument',
        description: 'Use any instrument to banish the nightmare.',
      },
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'C4',
      battleAreaId: 'eldin-caves',
      challenge: 'Challenge Battle: Defeat 500 enemies in time!',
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
            itemCardId: 'grandpa-ulrira',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 149,
      },
      blockades: ['south', 'west'],
      search: [],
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
      id: 'C5',
      battleAreaId: 'faron-woods',
      challenge: 'Challenge Battle: Stop the enemy merger! Lv.1',
      difficulty: 'colorless',
      rewards: {
        clear: [
          {
            type: 'character',
            characterId: 'marin',
          },
          {
            type: 'item-card',
            itemCardId: 'grandpa-ulrira',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 99,
      },
      blockades: ['north', 'east', 'south'],
      search: [],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'C6',
      battleAreaId: 'faron-woods',
      challenge: 'Adventure Battle: Final battle! Defeat the dragon of the hill!',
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
            itemCardId: 'full-moon-cello',
          },
        ],
        skulltulas: [
          {
            id: 'skulltula-1',
            description:
              'KO 1000 enemies. Located on the cliff found west of the Fairy Fountain, accessible via Hookshot.',
          },
          {
            id: 'skulltula-2',
            description:
              'Complete the first mission and capture five or more enemy keeps without losing 40% health. It is located in the same place as Gold Skulltula #1.',
          },
        ],
      },
      requirements: {
        kills: 1000,
        minutes: 15,
        damage: 99,
      },
      blockades: ['north'],
      search: [],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'D1',
      battleAreaId: 'faron-woods',
      challenge: 'Challenge Battle: Stop the enemy merger! Lv.10',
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
            itemCardId: 'grandpa-ulrira',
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
          itemCardId: 'magic-powder',
          target: {
            row: 3,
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
      id: 'D2',
      battleAreaId: 'sealed-grounds',
      challenge: 'Adventure Battle: Defeat the warriors of Skyloft! Lv.2',
      difficulty: 'blue',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'marin',
        },
        skulltulas: [
          {
            id: 'skulltula-1',
            description:
              'KO 1000 enemies. Located in the northeast corner of the unnamed square room northwest of West Keep.',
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
      blockades: ['south', 'west'],
      search: [],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'D3',
      battleAreaId: 'hyrule-field',
      challenge: 'Adventure Battle: Final battle! Defeat the beast of Bottle Grotto!',
      difficulty: 'green',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'bell',
          level: '2',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'conch-horn',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'marin',
            location: 'Mountain Keep',
            keepId: 'mountain-keep',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'headwear-bow-wow-headband' },
            text: 'Fairy Headwear - Bow-Wow Headband',
            location: 'South Field Keep',
            keepId: 'south-field-keep',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'mystery-seeds' },
            text: 'Fairy Food - Mystery Seeds',
            location: 'South Field Keep [Pot]',
            keepId: 'south-field-keep',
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
          itemCardId: 'grandpa-ulrira',
          target: {
            row: 3,
            column: 1,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'marin',
          },
        ],
      },
    },
    {
      id: 'D4',
      battleAreaId: 'faron-woods',
      challenge: 'Challenge Battle: Fight through the legendary warrior quiz!',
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
            itemCardId: 'grandpa-ulrira',
          },
        ],
      },
      requirements: {
        kills: 3,
        minutes: 15,
        damage: 99,
      },
      blockades: ['east'],
      quizAnswers: ['linkle', 'marin', 'impa'],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'D5',
      battleAreaId: 'valley-of-seers',
      challenge: 'Challenge Battle: Stop the enemy merger! Lv.2',
      difficulty: 'green',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'midna',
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
        damage: 99,
      },
      blockades: ['west'],
      search: [],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'D6',
      battleAreaId: 'gerudo-desert',
      challenge: 'Challenge Battle: Team up and defeat the enemy forces! Lv.1',
      difficulty: 'green',
      rewards: {},
      requirements: {
        minutes: 15,
        damage: 99,
      },
      blockades: [],
      fullTileSearch: {
        itemCardGroupId: 'instrument',
        description: 'Use any instrument to banish the nightmare.',
      },
      search: [],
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
      id: 'E1',
      battleAreaId: 'wind-and-earth-temples',
      challenge: 'Adventure Battle: Destroy enemies and traitors alike! Lv.3',
      difficulty: 'blue',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'agitha',
            outfitId: 'standard-outfit-koholint',
            outfitName: 'Standard Outfit (Koholint)',
          },
          {
            type: 'item-card',
            itemCardId: 'magic-powder',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'agitha',
            location: 'Faces Keep',
            keepId: 'faces-keep',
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
          itemCardId: 'power-bracelet-3',
          target: {
            row: 2,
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
      id: 'E2',
      battleAreaId: 'temple-of-the-sacred-sword',
      challenge: 'Adventure Battle: Defeat the warriors of time! Lv.2',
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
            itemCardId: 'power-bracelet-3',
          },
        ],
        treasure: [
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'scent-seeds' },
            text: 'Fairy Food - Scent Seeds',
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
      blockades: ['east'],
      search: [],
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
      id: 'E3',
      battleAreaId: 'death-mountain',
      challenge: 'Challenge Battle: Defeat all Giant Bosses in time! Lv.2',
      difficulty: 'yellow',
      rewards: {},
      requirements: {
        minutes: 7,
        damage: 149,
      },
      blockades: [],
      fullTileSearch: {
        itemCardGroupId: 'instrument',
        description: 'Use any instrument to banish the nightmare.',
      },
      search: [],
      characterSelection: {
        slots: '2+',
        status: 'restricted',
        alternatives: [
          {
            characterId: 'darunia',
          },
        ],
      },
    },
    {
      id: 'E4',
      battleAreaId: 'eldin-caves',
      challenge: 'Adventure Battle: Final battle! Defeat the lakeside beast!',
      difficulty: 'yellow',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'marin',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'sea-lily-bell',
          },
        ],
        treasure: [
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'headwear-pretty-ribbon' },
            text: 'Fairy Headwear - Pretty Ribbon',
            location: 'Exit Square',
            keepId: 'exit-square',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'hot-spring-water' },
            text: 'Fairy Food - Hot Spring Water',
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
      blockades: ['west'],
      search: [],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'E5',
      battleAreaId: 'lake-hylia',
      keepNameOverrides: { 'kings-hall': 'Mine Keep' },
      challenge: 'Adventure Battle: Defeat the commanders of two armies! Lv.1',
      difficulty: 'yellow',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'cutlass',
          level: '4+',
        },
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'tetra',
            location: 'Mine Keep',
            keepId: 'kings-hall',
          },
        ],
        skulltulas: [
          {
            id: 'skulltula-1',
            description:
              'KO 1000 enemies. Located on the outer wall to the east of the southern exit of Central Hall (by the cage).',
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
      blockades: ['east'],
      search: [
        {
          itemCardId: 'power-bracelet-3',
          target: {
            row: 1,
            column: 11,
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
      id: 'E6',
      battleAreaId: 'forsaken-fortress',
      challenge: 'Adventure Battle: Capture the enemy keeps!',
      difficulty: 'green',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'wizzro',
            outfitId: 'standard-outfit-koholint',
            outfitName: 'Standard Outfit (Koholint)',
          },
          {
            type: 'item-card',
            itemCardId: 'full-moon-cello',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'wizzro',
            location: 'Dragon Roost',
            keepId: 'dragon-roost',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'headwear-toronbo-sun-hat' },
            text: 'Fairy Headwear - Toronbo Sun Hat',
            location: 'Jail Watch Keep',
            keepId: 'jail-watch-keep',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'great-fairys-tears' },
            text: "Fairy Food - Great Fairy's Tears",
            location: 'Star Island Keep [Pot]',
            keepId: 'star-island',
          },
        ],
      },
      requirements: {
        kills: 1000,
        minutes: 15,
        damage: 99,
      },
      blockades: [],
      search: [
        {
          itemCardId: 'grandpa-ulrira',
          target: {
            row: 3,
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
      id: 'F1',
      battleAreaId: 'palace-of-twilight',
      challenge: 'Adventure Battle: Fight the chosen ones!',
      difficulty: 'red',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'link',
            outfitId: 'heros-clothes-koholint',
            outfitName: "Hero's Clothes (Koholint)",
          },
          {
            type: 'item-card',
            itemCardId: 'thunder-drum',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'link',
            location: 'Lower Level East',
            keepId: 'lower-level-east',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'top-egg-dress' },
            text: 'Fairy Top - Egg Dress',
            location: 'Upper Level East',
            keepId: 'upper-level-east',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'great-fairys-tears' },
            text: "Fairy Food - Great Fairy's Tears",
            location: 'Fairy Fountain [Pot]',
            keepId: 'fairy-fountain',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      blockades: ['east', 'west'],
      search: [
        {
          itemCardId: 'power-bracelet-3',
          target: {
            row: 5,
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
      id: 'F2',
      battleAreaId: 'wind-and-earth-temples',
      challenge: 'Challenge Battle: Stop the enemy merger! Lv.13',
      difficulty: 'red',
      rewards: {},
      requirements: {
        minutes: 15,
        damage: 199,
      },
      blockades: ['south', 'west'],
      fullTileSearch: {
        itemCardGroupId: 'instrument',
        description: 'Use any instrument to banish the nightmare.',
      },
      search: [],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'F3',
      battleAreaId: 'twilight-field',
      challenge: 'Challenge Battle: Defeat the shuffling forces! Lv.7',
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
            itemCardId: 'power-bracelet-3',
          },
        ],
      },
      requirements: {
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
            characterId: 'zant',
          },
        ],
      },
    },
    {
      id: 'F4',
      battleAreaId: 'valley-of-seers',
      challenge: 'Challenge Battle: Defeat all enemies! Lv.1',
      difficulty: 'yellow',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'marin',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'grandpa-ulrira',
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
      id: 'F5',
      battleAreaId: 'forsaken-fortress',
      challenge: 'Challenge Battle: Stop the enemy merger! Lv.3',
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
            itemCardId: 'power-bracelet-3',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 149,
      },
      blockades: ['west'],
      search: [
        {
          itemCardId: 'grandpa-ulrira',
          target: {
            row: 3,
            column: 13,
          },
        },
      ],
      characterSelection: {
        slots: '2+',
        status: 'restricted',
        alternatives: [
          {
            characterId: 'twili-midna',
          },
        ],
      },
    },
    {
      id: 'F6',
      battleAreaId: 'lake-hylia',
      challenge: 'Challenge Battle: Defeat the shuffling forces! Lv.6',
      difficulty: 'yellow',
      rewards: {},
      requirements: {
        minutes: 15,
        damage: 149,
      },
      blockades: [],
      fullTileSearch: {
        itemCardGroupId: 'instrument',
        description: 'Use any instrument to banish the nightmare.',
      },
      search: [],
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
      id: 'G1',
      battleAreaId: 'ganons-tower',
      challenge: 'Adventure Battle: Cleft in twain! A detachment cuts through!',
      difficulty: 'red',
      rewards: {},
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      blockades: ['east', 'west'],
      fullTileSearch: {
        itemCardGroupId: 'instrument',
        description: 'Use 8 instruments to clear all nightmares on the map.',
      },
      search: [],
      characterSelection: {
        slots: '2+',
        status: 'restricted',
        alternatives: [
          {
            characterId: 'link',
          },
          {
            characterId: 'marin',
          },
        ],
      },
      isFinalBoss: true,
    },
    {
      id: 'G2',
      battleAreaId: 'temple-of-souls',
      challenge: 'Challenge Battle: Stop the enemy merger! Lv.11',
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
            itemCardId: 'power-bracelet-3',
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
        slots: '2+',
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
      id: 'G3',
      battleAreaId: 'hyrule-field',
      challenge: 'Adventure Battle: Rescue the allied forces! Lv.2',
      difficulty: 'purple',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'young-link',
            outfitId: 'standard-outfit-koholint',
            outfitName: 'Standard Outfit (Koholint)',
          },
          {
            type: 'item-card',
            itemCardId: 'grandpa-ulrira',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'volga',
            location: 'Fairy Fountain',
            keepId: 'fairy-fountain',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'light-fruit' },
            text: 'Fairy Food - Light Fruit',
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
      search: [
        {
          itemCardId: 'magic-powder',
          target: {
            row: 2,
            column: 6,
          },
        },
        {
          itemCardId: 'power-bracelet-3',
          target: {
            row: 7,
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
      id: 'G4',
      battleAreaId: 'palace-of-twilight',
      challenge: 'Adventure Battle: Battle the dancing dead!',
      difficulty: 'purple',
      rewards: {},
      requirements: {
        kills: 1200,
        minutes: 15,
        damage: 149,
      },
      blockades: [],
      fullTileSearch: {
        itemCardGroupId: 'instrument',
        description: 'Use any instrument to banish the nightmare.',
      },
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
      id: 'G5',
      battleAreaId: 'gerudo-desert',
      challenge: 'Challenge Battle: Defeat the shuffling forces! Lv.8',
      difficulty: 'purple',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'marin',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'power-bracelet-3',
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
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'G6',
      battleAreaId: 'death-mountain',
      challenge: 'Adventure Battle: Rescue the allied forces! Lv.1',
      difficulty: 'yellow',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'boots',
          level: '3',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'conch-horn',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'linkle',
            location: 'W. Boulder Keep',
            keepId: 'west-boulder-keep',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy', fairyId: 'koholint-island-g6' },
            text: 'My Fairy - Light',
            location: 'East Goron Keep [Pot]',
            keepId: 'east-goron-keep',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'light-fruit' },
            text: 'Fairy Food - Light Fruit',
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
      blockades: ['north', 'east'],
      search: [
        {
          itemCardId: 'grandpa-ulrira',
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
            characterId: 'linkle',
          },
        ],
      },
    },
    {
      id: 'H1',
      battleAreaId: 'lake-hylia',
      challenge: 'Adventure Battle: Fight as a warrior of fire!',
      difficulty: 'red',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'zelda',
            outfitId: 'standard-robes-koholint',
            outfitName: 'Standard Robes (Koholint)',
          },
          {
            type: 'item-card',
            itemCardId: 'compass',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'marin',
            location: 'Lakeside Keep',
            keepId: 'lakeside-keep',
          },
        ],
        skulltulas: [
          {
            id: 'skulltula-1',
            description: 'KO 1000 enemies. Located in the small room east of Central Hall.',
          },
          {
            id: 'skulltula-2',
            description:
              'Complete the first mission and KO 1200 enemies without losing 40% health). It is located in the same place as Gold Skulltula #1.',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      blockades: ['east', 'west'],
      search: [
        {
          itemCardId: 'power-bracelet-3',
          target: {
            row: 3,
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
      id: 'H2',
      battleAreaId: 'temple-of-the-sacred-sword',
      challenge: 'Challenge Battle: Stop the enemy merger! Lv.12',
      difficulty: 'red',
      rewards: {},
      requirements: {
        minutes: 15,
        damage: 199,
      },
      blockades: ['east', 'south'],
      fullTileSearch: {
        itemCardGroupId: 'instrument',
        description: 'Use any instrument to banish the nightmare.',
      },
      search: [],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'H3',
      battleAreaId: 'sealed-grounds',
      challenge: 'Adventure Battle: Defeat the commanders of two armies! Lv.2',
      difficulty: 'blue',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'parasol',
          level: '4+',
        },
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'agitha',
            location: 'South Keep',
            keepId: 'south-keep',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'top-princes-cape' },
            text: "Fairy Top - Prince's Cape",
            location: 'Hall of Time',
            keepId: 'hall-of-time',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'hyoi-pear' },
            text: 'Fairy Food - Hyoi Pear',
            location: 'East Cannon Keep [Pot]',
            keepId: 'east-cannon-keep',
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
          itemCardId: 'grandpa-ulrira',
          target: {
            row: 4,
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
      id: 'H4',
      battleAreaId: 'twilight-field',
      challenge: 'Challenge Battle: Stop the enemy merger! Lv.4',
      difficulty: 'purple',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'marin',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'grandpa-ulrira',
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
        status: 'unrestricted',
      },
    },
    {
      id: 'H5',
      battleAreaId: 'gerudo-desert',
      challenge: 'Challenge Battle: Stop the enemy merger! Lv.5',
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
            itemCardId: 'power-bracelet-3',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 149,
      },
      blockades: ['north', 'west'],
      search: [
        {
          itemCardId: 'magic-powder',
          target: {
            row: 9,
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
      id: 'H6',
      battleAreaId: 'temple-of-souls',
      challenge: 'Adventure Battle: Defeat the commanders of two armies! Lv.3',
      difficulty: 'blue',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'boots',
          level: '4+',
        },
        treasure: [
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'mystery-seeds' },
            text: 'Fairy Food - Mystery Seeds',
            location: 'South Garden [Pot]',
            keepId: 'south-garden',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      blockades: ['east', 'west'],
      search: [
        {
          itemCardId: 'power-bracelet-3',
          target: {
            row: 2,
            column: 11,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'linkle',
            weaponId: 'boots',
          },
        ],
      },
    },
    {
      id: 'I1',
      battleAreaId: 'forsaken-fortress',
      challenge: 'Adventure Battle: Defeat enemies and traitors alike! Lv.2',
      difficulty: 'orange',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'shackle',
          level: '4+',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'surf-harp',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'midna',
            location: 'Dragon Roost',
            keepId: 'dragon-roost',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'headwear-koholint-hibiscus' },
            text: 'Fairy Headwear - Koholint Hibiscus',
            location: 'Jail Watch Keep',
            keepId: 'jail-watch-keep',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'hyoi-pear' },
            text: 'Fairy Food - Hyoi Pear',
            location: 'Dragon Roost [Pot]',
            keepId: 'dragon-roost',
          },
        ],
      },
      requirements: {
        kills: 1200,
        minutes: 15,
        damage: 149,
      },
      blockades: ['east', 'west'],
      search: [
        {
          itemCardId: 'power-bracelet-3',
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
            characterId: 'midna',
          },
        ],
      },
    },
    {
      id: 'I2',
      battleAreaId: 'skyloft',
      challenge: 'Challenge Battle: Stop the enemy merger! Lv.6',
      difficulty: 'orange',
      rewards: {},
      requirements: {
        minutes: 15,
        damage: 149,
      },
      blockades: ['south', 'west'],
      fullTileSearch: {
        itemCardGroupId: 'instrument',
        description: 'Use any instrument to banish the nightmare.',
      },
      search: [],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'I3',
      battleAreaId: 'forsaken-fortress',
      challenge: 'Adventure Battle: Use diversionary tactics to defeat the enemy!',
      difficulty: 'blue',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'ghirahim',
            outfitId: 'standard-outfit-koholint',
            outfitName: 'Standard Outfit (Koholint)',
          },
          {
            type: 'item-card',
            itemCardId: 'grandpa-ulrira',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'ghirahim',
            location: 'Dragon Roost',
            keepId: 'dragon-roost',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'pumpkin' },
            text: 'Fairy Food - Pumpkin',
            location: 'Bomb Shop [Pot]',
            keepId: 'bomb-shop',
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
          itemCardId: 'power-bracelet-3',
          target: {
            row: 7,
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
      id: 'I4',
      battleAreaId: 'palace-of-twilight',
      challenge: 'Challenge Battle: Fight through the vehicle quiz!',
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
        kills: 3,
        minutes: 15,
        damage: 149,
      },
      blockades: [],
      quizAnswers: ['zant', 'agitha', 'twili-midna'],
      search: [
        {
          itemCardId: 'grandpa-ulrira',
          target: {
            row: 5,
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
      id: 'I5',
      battleAreaId: 'valley-of-seers',
      challenge: 'Adventure Battle: Defeat the warriors of skyloft! Lv.1',
      difficulty: 'orange',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'ghirahim',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'magic-powder',
          },
        ],
        skulltulas: [
          {
            id: 'skulltula-1',
            description: 'KO 1000 enemies. Located north of the Rogue Base near the owl statue.',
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
      blockades: [],
      search: [],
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
      id: 'I6',
      battleAreaId: 'sealed-grounds',
      challenge: 'Adventure Battle: Final battle! Defeat the cavern beast!',
      difficulty: 'orange',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'tetra',
            outfitId: 'standard-outfit-koholint',
            outfitName: 'Standard Outfit (Koholint)',
          },
          {
            type: 'item-card',
            itemCardId: 'wind-marimba',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'tetra',
            location: 'East Temple Hall',
            keepId: 'east-temple-hall',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'top-koholint-dress' },
            text: 'Fairy Top - Koholint Dress',
            location: 'Southwest Keep',
            keepId: 'southwest-keep',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'greengill' },
            text: 'Fairy Food - Greengill',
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
      blockades: ['west'],
      search: [
        {
          itemCardId: 'grandpa-ulrira',
          target: {
            row: 7,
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
      id: 'J1',
      battleAreaId: 'wind-and-earth-temples',
      challenge: 'Challenge Battle: Defeat the shuffling forces! Lv.10',
      difficulty: 'orange',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'bell',
          level: '4+',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'magic-powder',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 149,
      },
      blockades: ['west'],
      search: [
        {
          itemCardId: 'power-bracelet-3',
          target: {
            row: 3,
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
      id: 'J2',
      battleAreaId: 'faron-woods',
      challenge: 'Adventure Battle: Fight the heroes of the Wind Waker!',
      difficulty: 'orange',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'hammer',
          level: '4+',
        },
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'darunia',
            location: 'Southeast Tree',
            keepId: 'southeast-tree',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'decoration-koholint-aura' },
            text: 'Fairy Decoration - Koholint Aura',
            location: 'Fairy Fountain',
            keepId: 'fairy-fountain',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'odd-mushroom' },
            text: 'Fairy Food - Odd Mushroom',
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
          itemCardId: 'grandpa-ulrira',
          target: {
            row: 1,
            column: 1,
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
      id: 'J3',
      battleAreaId: 'temple-of-the-sacred-sword',
      challenge: 'Adventure Battle: Join the Rogue Forces to defeat the enemy!',
      difficulty: 'blue',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'bell',
          level: '3',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'power-bracelet-3',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'marin',
            location: 'Town Entrance',
            keepId: 'town-entrance',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'bottom-princes-trousers' },
            text: "Fairy Bottom - Prince's Trousers",
            location: 'Sacred Pedestal',
            keepId: 'sacred-pedestal',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'mushroom-spores' },
            text: 'Fairy Food - Mushroom Spores',
            location: 'South Square [Pot]',
            keepId: 'south-square',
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
          itemCardId: 'grandpa-ulrira',
          target: {
            row: 8,
            column: 12,
          },
        },
      ],
      characterSelection: {
        slots: '2+',
        status: 'restricted',
        alternatives: [
          {
            characterId: 'marin',
          },
        ],
      },
    },
    {
      id: 'J4',
      battleAreaId: 'gerudo-desert',
      challenge: 'Challenge Battle: Defeat all enemies!',
      difficulty: 'purple',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'marin',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'power-bracelet-3',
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
      id: 'J5',
      battleAreaId: 'skyloft',
      challenge: 'Challenge Battle: Defeat the shuffling forces! Lv.9',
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
            itemCardId: 'power-bracelet-3',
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
            characterId: 'fi',
          },
        ],
      },
    },
    {
      id: 'J6',
      battleAreaId: 'hyrule-field',
      challenge: 'Challenge Battle: Defeat all enemies! Lv.3',
      difficulty: 'orange',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'ruto',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'grandpa-ulrira',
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
      id: 'K1',
      battleAreaId: 'gerudo-desert',
      challenge: "Challenge Battle: Fight through the women's weapons quiz!",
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
            itemCardId: 'compass',
          },
        ],
      },
      requirements: {
        kills: 3,
        minutes: 15,
        damage: 149,
      },
      blockades: [],
      quizAnswers: ['zelda', 'linkle', 'marin'],
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'K2',
      battleAreaId: 'eldin-caves',
      challenge: 'Challenge Battle: Team up and defeat the enemy forces! Lv.3',
      difficulty: 'orange',
      rewards: {},
      requirements: {
        minutes: 15,
        damage: 149,
      },
      blockades: [],
      fullTileSearch: {
        itemCardGroupId: 'instrument',
        description: 'Use any instrument to banish the nightmare.',
      },
      search: [],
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
      id: 'K3',
      battleAreaId: 'palace-of-twilight',
      challenge: 'Adventure Battle: Final battle! Defeat the dragon of the cliff!',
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
            itemCardId: 'surf-harp',
          },
        ],
        skulltulas: [
          {
            id: 'skulltula-1',
            description: 'KO 1000 enemies. Located just north of the Southwest Square.',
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
      blockades: ['east'],
      search: [],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'K4',
      battleAreaId: 'twilight-field',
      challenge: 'Challenge Battle: Defeat 600 enemies in time!',
      difficulty: 'purple',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'cia',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'grandpa-ulrira',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 149,
      },
      blockades: ['east'],
      search: [
        {
          itemCardId: 'power-bracelet-3',
          target: {
            row: 4,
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
      id: 'K5',
      battleAreaId: 'faron-woods',
      challenge: 'Adventure Battle: Defeat the warriors of Twilight! Lv.1',
      difficulty: 'purple',
      rewards: {},
      requirements: {
        kills: 1200,
        minutes: 15,
        damage: 149,
      },
      blockades: [],
      fullTileSearch: {
        itemCardGroupId: 'instrument',
        description: 'Use any instrument to banish the nightmare.',
      },
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'K6',
      battleAreaId: 'lake-hylia',
      challenge: 'Challenge Battle: Stop the enemy merger! Lv.8',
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
      id: 'L1',
      battleAreaId: 'sealed-grounds',
      challenge: 'Challenge Battle: Stop the enemy merger! Lv.7',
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
            itemCardId: 'power-bracelet-3',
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
        status: 'unrestricted',
      },
    },
    {
      id: 'L2',
      battleAreaId: 'lake-hylia',
      challenge: 'Adventure Battle: Defeat the warriors of Twilight! Lv.2',
      difficulty: 'blue',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'bell',
          level: '4',
        },
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'marin',
            location: "King's Hall",
            keepId: 'kings-hall',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'hot-spring-water' },
            text: 'Fairy Food - Hot Spring Water',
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
      blockades: ['south'],
      search: [
        {
          itemCardId: 'power-bracelet-3',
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
            characterId: 'marin',
          },
        ],
      },
    },
    {
      id: 'L3',
      battleAreaId: 'temple-of-the-sacred-sword',
      challenge: 'Adventure Battle: Get to those troops before the others do! Lv.2',
      difficulty: 'red',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'zora-scale',
          level: '4+',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'magic-powder',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'ruto',
            location: 'S. Entrance Keep',
            keepId: 'south-entrance-keep',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'elixir-soup' },
            text: 'Fairy Food - Elixir Soup',
            location: 'N. Entrance Keep [Pot]',
            keepId: 'north-entrance-keep',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      blockades: ['north', 'south', 'west'],
      search: [
        {
          itemCardId: 'power-bracelet-3',
          target: {
            row: 4,
            column: 7,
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
      id: 'L4',
      battleAreaId: 'wind-and-earth-temples',
      challenge: 'Adventure Battle: Final battle! Defeat the shadow of the grotto!',
      difficulty: 'blue',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'ocarina',
          level: '4+',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'coral-triangle',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'skull-kid',
            location: 'Faces Keep',
            keepId: 'faces-keep',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      blockades: ['north', 'south', 'west'],
      search: [
        {
          itemCardId: 'power-bracelet-3',
          target: {
            row: 3,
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
      id: 'L5',
      battleAreaId: 'palace-of-twilight',
      challenge: 'Adventure Battle: Defeat enemies and traitors alike! Lv.1',
      difficulty: 'purple',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'boots',
          level: '4',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'sea-lily-bell',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'linkle',
            location: 'Southeast Square',
            keepId: 'southeast-square',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'headwear-artists-beret' },
            text: "Fairy Headwear - Artist's Beret",
            location: 'North Palace',
            keepId: 'north-palace',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'scent-seeds' },
            text: 'Fairy Food - Scent Seeds',
            location: 'North Palace [Pot]',
            keepId: 'north-palace',
          },
        ],
      },
      requirements: {
        kills: 1200,
        minutes: 15,
        damage: 149,
      },
      blockades: ['north', 'east', 'south'],
      search: [
        {
          itemCardId: 'grandpa-ulrira',
          target: {
            row: 5,
            column: 0,
          },
        },
      ],
      characterSelection: {
        slots: 1,
        status: 'restricted',
        alternatives: [
          {
            characterId: 'linkle',
            weaponId: 'boots',
          },
        ],
      },
    },
    {
      id: 'L6',
      battleAreaId: 'twilight-field',
      challenge: 'Adventure Battle: Defeat the warriors of Twilight! Lv.2',
      difficulty: 'blue',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'skull-kid',
            outfitId: 'standard-outfit-koholint',
            outfitName: 'Standard Outfit (Koholint)',
          },
          {
            type: 'item-card',
            itemCardId: 'power-bracelet-3',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'marin',
            location: 'East Field Keep',
            keepId: 'east-field-keep',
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
          itemCardId: 'grandpa-ulrira',
          target: {
            row: 8,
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
      id: 'M1',
      battleAreaId: 'skyloft',
      challenge: 'Adventure Battle: Final battle! Defeat the bird of the tower!',
      difficulty: 'blue',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'linkle',
            outfitId: 'standard-outfit-koholint',
            outfitName: 'Standard Outfit (Koholint)',
          },
          {
            type: 'item-card',
            itemCardId: 'organ-of-evening-calm',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'marin',
            location: 'Central Square',
            keepId: 'central-square',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'elixir-soup' },
            text: 'Fairy Food - Elixir Soup',
            location: 'West Town Keep [Pot]',
            keepId: 'west-town-keep',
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
          itemCardId: 'grandpa-ulrira',
          target: {
            row: 3,
            column: 12,
          },
        },
      ],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'M2',
      battleAreaId: 'temple-of-the-sacred-sword',
      challenge: 'Challenge Battle: Defeat the shuffling forces! Lv.12',
      difficulty: 'blue',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'toon-link',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'grandpa-ulrira',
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
          itemCardId: 'magic-powder',
          target: {
            row: 4,
            column: 15,
          },
        },
      ],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'M3',
      battleAreaId: 'valley-of-seers',
      challenge: 'Adventure Battle: Defeat the enemy forces!',
      difficulty: 'red',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'cia',
            outfitId: 'masked-koholint',
            outfitName: 'Masked (Koholint)',
          },
          {
            type: 'outfit',
            characterId: 'cia',
            outfitId: 'unmasked-koholint',
            outfitName: 'Unmasked (Koholint)',
          },
          {
            type: 'outfit',
            characterId: 'cia',
            outfitId: 'hatless-koholint',
            outfitName: 'Hatless (Koholint)',
          },
          {
            type: 'item-card',
            itemCardId: 'organ-of-evening-calm',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'cia',
            location: 'West Keep',
            keepId: 'west-keep',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'headwear-dreamer-bandana' },
            text: 'Fairy Headwear - Dreamer Bandana',
            location: 'West Ruins',
            keepId: 'west-ruins',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'greengill' },
            text: 'Fairy Food - Greengill',
            location: 'West Ruins [Pot]',
            keepId: 'west-ruins',
          },
        ],
      },
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      blockades: ['north', 'south'],
      search: [
        {
          itemCardId: 'power-bracelet-3',
          target: {
            row: 6,
            column: 7,
          },
        },
      ],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'M4',
      battleAreaId: 'death-mountain',
      challenge: 'Challenge Battle: Stop the enemy merger! Lv.9',
      difficulty: 'blue',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'toon-link',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'power-bracelet-3',
          },
        ],
      },
      requirements: {
        minutes: 15,
        damage: 199,
      },
      blockades: ['north'],
      search: [],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'M5',
      battleAreaId: 'sealed-grounds',
      challenge: 'Challenge Battle: Defeat all Giant Bosses in time! Lv.3',
      difficulty: 'blue',
      rewards: {
        aRank: {
          type: 'heart-container',
          occurrenceId: 'heart-container-1',
          characterId: 'marin',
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
      blockades: ['west'],
      search: [],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'M6',
      battleAreaId: 'gerudo-desert',
      challenge: 'Challenge Battle: Defeat the shuffling forces! Lv.11',
      difficulty: 'blue',
      rewards: {},
      requirements: {
        minutes: 15,
        damage: 199,
      },
      blockades: [],
      fullTileSearch: {
        itemCardGroupId: 'instrument',
        description: 'Use any instrument to banish the nightmare.',
      },
      search: [],
      characterSelection: {
        slots: '2+',
        status: 'unrestricted',
      },
    },
    {
      id: 'N1',
      battleAreaId: 'ganons-tower',
      challenge: "Adventure Battle: The kings' armies march on!",
      difficulty: 'red',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'gauntlets',
          level: '4+',
        },
        clear: [
          {
            type: 'item-card',
            itemCardId: 'coral-triangle',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'link',
            location: 'Abandoned Fort',
            keepId: 'abandoned-fort',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'bottom-dreamer-skirt' },
            text: 'Fairy Bottom - Dreamer Skirt',
            location: 'North Field Keep',
            keepId: 'north-field-keep',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'light-fruit' },
            text: 'Fairy Food - Light Fruit',
            location: 'West Field Keep [Pot]',
            keepId: 'west-field-keep',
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
          itemCardId: 'power-bracelet-3',
          target: {
            row: 2,
            column: 2,
          },
        },
      ],
      characterSelection: {
        slots: '2+',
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
      id: 'N2',
      battleAreaId: 'twilight-field',
      challenge: 'Adventure Battle: Join the Rogue Forces to defeat the enemy!',
      difficulty: 'red',
      rewards: {
        aRank: {
          type: 'weapon',
          weaponId: 'summoning-gate',
          level: '4+',
        },
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'lana',
            location: 'East Field Keep',
            keepId: 'east-field-keep',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'pumpkin' },
            text: 'Fairy Food - Pumpkin',
            location: 'West Field Keep [Pot]',
            keepId: 'west-field-keep',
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
          itemCardId: 'grandpa-ulrira',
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
            characterId: 'lana',
            weaponId: 'summoning-gate',
          },
        ],
      },
    },
    {
      id: 'N3',
      battleAreaId: 'ganons-tower',
      challenge: 'Adventure Battle: A ride on the wild rapids!',
      difficulty: 'red',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'ganondorf',
            outfitId: 'standard-outfit-koholint',
            outfitName: 'Standard Outfit (Koholint)',
          },
          {
            type: 'item-card',
            itemCardId: 'power-bracelet-3',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'marin',
            location: 'W. Rockface Keep',
            keepId: 'west-rockface-keep',
          },
        ],
        skulltulas: [
          {
            id: 'skulltula-1',
            description:
              'KO 1000 enemies. Located just southwest of the outpost in the northwest corner.',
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
      blockades: ['north'],
      search: [
        {
          itemCardId: 'grandpa-ulrira',
          target: {
            row: 5,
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
      id: 'N4',
      battleAreaId: 'skyloft',
      challenge: 'Adventure Battle: Fight as a warrior of water!',
      difficulty: 'blue',
      rewards: {},
      requirements: {
        kills: 1600,
        minutes: 15,
        damage: 199,
      },
      blockades: [],
      fullTileSearch: {
        itemCardGroupId: 'instrument',
        description: 'Use any instrument to banish the nightmare.',
      },
      search: [],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
    {
      id: 'N5',
      battleAreaId: 'lake-hylia',
      keepNameOverrides: { 'kings-hall': 'Mine Keep' },
      challenge: "Adventure Battle: Take on the warriors of Majora's Mask! Lv.2",
      difficulty: 'blue',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'sheik',
            outfitId: 'standard-outfit-koholint',
            outfitName: 'Standard Outfit (Koholint)',
          },
          {
            type: 'item-card',
            itemCardId: 'wind-marimba',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'sheik',
            location: 'Lakeside Keep',
            keepId: 'lakeside-keep',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-clothing', clothingId: 'decoration-musical-aura' },
            text: 'Fairy Decoration - Musical Aura',
            location: 'Mine Keep',
            keepId: 'kings-hall',
          },
          {
            type: 'fairy',
            content: { kind: 'fairy-food', foodId: 'water-fruit' },
            text: 'Fairy Food - Water Fruit',
            location: 'East Room [Pot]',
            keepId: 'east-room',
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
          itemCardId: 'power-bracelet-3',
          target: {
            row: 8,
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
      id: 'N6',
      battleAreaId: 'temple-of-souls',
      challenge: 'Adventure Battle: Get to those troops before the others do! Lv.1',
      difficulty: 'blue',
      rewards: {
        clear: [
          {
            type: 'outfit',
            characterId: 'tingle',
            outfitId: 'standard-outfit-koholint',
            outfitName: 'Standard Outfit (Koholint)',
          },
          {
            type: 'item-card',
            itemCardId: 'grandpa-ulrira',
          },
        ],
        treasure: [
          {
            type: 'heart-container',
            occurrenceId: 'heart-container-1',
            characterId: 'tingle',
            location: 'Southwest Keep',
            keepId: 'southwest-keep',
          },
        ],
        skulltulas: [
          {
            id: 'skulltula-1',
            description: 'KO 1000 enemies. Located in the hallway north of East Keep.',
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
          itemCardId: 'power-bracelet-3',
          target: {
            row: 5,
            column: 11,
          },
        },
      ],
      characterSelection: {
        slots: 'unknown',
        status: 'unrestricted',
      },
    },
  ],
} satisfies MapDefinition;
