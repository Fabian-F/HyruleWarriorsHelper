import { describe, expect, it } from 'vitest';
import { isLeadingNonDigit, isTrailingFrameMark } from './fairy-screenshot-recognition';

describe('quantity glyphs at the right edge', () => {
  it('discards a frame highlight above the amount or touching its last digit', () => {
    const lastDigit = { left: 47, right: 54, top: 44, bottom: 56 };
    expect(
      isTrailingFrameMark(lastDigit, { left: 56, right: 62, top: 40, bottom: 53 }, 64, 60),
    ).toBe(true);
    expect(
      isTrailingFrameMark(lastDigit, { left: 55, right: 61, top: 44, bottom: 56 }, 64, 60),
    ).toBe(true);
  });

  it('recognizes both frame fragments at the right of the Weird Egg amount', () => {
    const digit = { left: 48, right: 58, top: 48, bottom: 62 };
    const lowerBevel = { left: 54, right: 65, top: 56, bottom: 67 };
    const upright = { left: 59, right: 63, top: 44, bottom: 59 };

    expect(isTrailingFrameMark(lowerBevel, upright, 66, 68)).toBe(true);
    expect(isTrailingFrameMark(digit, lowerBevel, 66, 68)).toBe(true);
  });

  it('discards a wide lower bevel overlapping the last digit of Lon Lon Milk', () => {
    expect(
      isTrailingFrameMark(
        { left: 48, right: 58, top: 48, bottom: 62 },
        { left: 49, right: 65, top: 56, bottom: 67 },
        66,
        68,
      ),
    ).toBe(true);
  });

  it('keeps a real final digit aligned with the previous one', () => {
    expect(
      isTrailingFrameMark(
        { left: 42, right: 51, top: 44, bottom: 56 },
        { left: 55, right: 60, top: 45, bottom: 56 },
        64,
        60,
      ),
    ).toBe(false);
  });
});

describe('leading quantity glyphs', () => {
  it('recognizes the highlight above the printed 71 on Hot Spring Water', () => {
    const middle = { left: 37, right: 45, top: 51, bottom: 62 };
    const last = { left: 53, right: 56, top: 50, bottom: 62 };
    expect(isLeadingNonDigit({ left: 32, right: 35, top: 46, bottom: 55 }, middle, last, 63)).toBe(
      true,
    );
    expect(isLeadingNonDigit({ left: 25, right: 33, top: 50, bottom: 61 }, middle, last, 63)).toBe(
      false,
    );
  });
});
