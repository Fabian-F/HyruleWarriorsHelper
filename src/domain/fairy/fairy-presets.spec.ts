import { describe, expect, it } from 'vitest';
import { fairyPresets } from '../../data/fairy/presets';
import { validateFairyPresets } from '../../../scripts/validation/validate-fairy';
import { resolveFairyPreset } from './fairy-presets';

describe('documented fresh-fairy presets', () => {
  it('validates 23 complete start states against existing map rewards', async () => {
    expect(fairyPresets).toHaveLength(23);
    expect(await validateFairyPresets(fairyPresets)).toEqual([]);
  });
  it('converts source row/column coordinates without inventing random names', () => {
    const fire = fairyPresets.find((preset) => preset.id === 'adventure-a3-fire');
    expect(fire).toMatchObject({
      mapId: 'adventure',
      tileId: 'A3',
      sourceCoordinates: 'C-1',
      source: { sheet: 'Fairy Stats', row: 2 },
      state: { level: 1, knownSkills: ['heart-bonds'] },
    });
    const special = fairyPresets.find((preset) => preset.id === 'adventure-l8-darkness');
    expect(special?.name).toContain('Loyla');
  });
  it('returns independent editable copies, keeping the imported source immutable', () => {
    const preset = fairyPresets[0];
    const copy = resolveFairyPreset(preset);
    expect(copy).toEqual(preset.state);
    expect(copy).not.toBe(preset.state);
    expect(copy.baseValues).not.toBe(preset.state.baseValues);
    expect(copy.activeTraits).not.toBe(preset.state.activeTraits);
    expect(copy.magic).not.toBe(preset.state.magic);
    expect(resolveFairyPreset(preset)).not.toBe(copy);
  });
});
