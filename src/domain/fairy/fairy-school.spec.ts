import { describe, expect, it } from 'vitest';
import { resolveFairySchoolValue } from './fairy-school';

describe('School display readings', () => {
  it('converts a positive remainder to an exact value, including zero current points', () => {
    expect(resolveFairySchoolValue(225, 30)).toEqual({ kind: 'exact', value: 195 });
    expect(resolveFairySchoolValue(75, 75)).toEqual({ kind: 'exact', value: 0 });
  });
  it('keeps a reached threshold as a bound and only resolves the 255 cap exactly', () => {
    expect(resolveFairySchoolValue(225, 0)).toEqual({ kind: 'minimum', minimum: 225 });
    expect(resolveFairySchoolValue(255, 0)).toEqual({ kind: 'exact', value: 255 });
  });
  it.each([null, -1, 76, 1.5, NaN, Infinity])(
    'rejects missing or invalid remainder %s',
    (value) => {
      expect(resolveFairySchoolValue(75, value)).toBeNull();
    },
  );
});
