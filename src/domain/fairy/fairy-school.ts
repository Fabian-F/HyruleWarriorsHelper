/** A zero remainder only identifies a lower bound, except at the game's 255 cap. */
export type FairySchoolValue =
  | { readonly kind: 'exact'; readonly value: number }
  | { readonly kind: 'minimum'; readonly minimum: number };

export function resolveFairySchoolValue(
  requirement: number,
  remaining: number | null,
): FairySchoolValue | null {
  if (
    !Number.isInteger(requirement) ||
    requirement < 1 ||
    requirement > 255 ||
    remaining === null ||
    !Number.isInteger(remaining) ||
    remaining < 0 ||
    remaining > requirement
  )
    return null;
  return remaining === 0 && requirement < 255
    ? { kind: 'minimum', minimum: requirement }
    : { kind: 'exact', value: requirement - remaining };
}
