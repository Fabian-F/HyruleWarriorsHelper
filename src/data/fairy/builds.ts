import type { FairyBuildDefinition } from '../../domain/fairy/fairy-builds';

export const fairyBuilds: readonly FairyBuildDefinition[] = [
  {
    id: 'magic-fountain-double-bombos',
    name: 'Magic Fountain+ & Double Bombos',
    description: 'Targets Magic Fountain+ and two Bombos effects.',
    guidance:
      'Uses one equipped skill slot; three slots remain available. This is a community suggestion, not a universal best build. It may require many refreshes; the current bounded search may not find a route from a fresh fairy. No trust target is assumed.',
    skills: ['magic-fountain-plus'],
    magic: ['bombos', 'bombos'],
    source: {
      title: 'Definitive Edition community build discussion',
      url: 'https://gamefaqs.gamespot.com/boards/230454-hyrule-warriors-definitive-edition/76695488',
    },
  },
];
