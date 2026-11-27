import { FAIRY_TRAITS, type ActiveFairyTrait, type FairyTrait } from './fairy-personality';

/** Display order only: never mutate personality state or feeding order. */
export function orderFairyTraits(
  order: readonly FairyTrait[],
  traits: readonly ActiveFairyTrait[],
) {
  const ids = [...new Set([...order, ...FAIRY_TRAITS])];
  return ids.flatMap((id) => {
    const trait = traits.find((entry) => entry.trait === id);
    return trait ? [trait] : [];
  });
}
export function moveFairyTrait(
  order: readonly FairyTrait[],
  from: number,
  to: number,
): readonly FairyTrait[] {
  if (
    !Number.isInteger(from) ||
    !Number.isInteger(to) ||
    from < 0 ||
    to < 0 ||
    from >= order.length ||
    to >= order.length
  )
    return order;
  const next = [...order];
  const [trait] = next.splice(from, 1);
  next.splice(to, 0, trait);
  return next;
}
export function fairyChartPoint(index: number, value: number, radius = 142) {
  const angle = -Math.PI / 2 + (index * 2 * Math.PI) / 5;
  return {
    x: 240 + (Math.cos(angle) * radius * value) / 255,
    y: 240 + (Math.sin(angle) * radius * value) / 255,
  };
}
