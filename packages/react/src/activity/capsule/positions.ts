import { clamp } from '../../gesture/projection';

export type ActivityPosition = 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';

export type Point = { x: number; y: number };
export type Box = { left: number; top: number; width: number; height: number };

/** Clockwise, so stepping through them walks the capsule around the edge. */
export const ALL_POSITIONS: readonly ActivityPosition[] = ['top-left', 'top-center', 'top-right', 'bottom-right', 'bottom-center', 'bottom-left'];

const ALONG = { left: 0, center: 0.5, right: 1 } as const;

export function sidesOf(position: ActivityPosition) {
  const y = position.startsWith('top') ? 'top' : 'bottom';
  const x = position.endsWith('left') ? 'left' : position.endsWith('right') ? 'right' : 'center';
  return { x, y, along: ALONG[x] } as const;
}

/** Where the middle of a capsule of this size rests in each position. */
export function restingCentre(position: ActivityPosition, area: Box, size: { width: number; height: number }): Point {
  const { y, along } = sidesOf(position);
  return {
    x: area.left + size.width / 2 + (area.width - size.width) * along,
    y: y === 'top' ? area.top + size.height / 2 : area.top + area.height - size.height / 2,
  };
}

export function nearestPosition(positions: readonly ActivityPosition[], point: Point, area: Box, size: { width: number; height: number }) {
  const inside = { x: clamp(point.x, area.left, area.left + area.width), y: clamp(point.y, area.top, area.top + area.height) };
  let best: ActivityPosition | undefined;
  let shortest = Number.POSITIVE_INFINITY;
  for (const position of positions) {
    const centre = restingCentre(position, area, size);
    const distance = Math.hypot(centre.x - inside.x, centre.y - inside.y);
    if (distance >= shortest) continue;
    shortest = distance;
    best = position;
  }
  return best;
}

export function nextPosition(positions: readonly ActivityPosition[], current: ActivityPosition): ActivityPosition {
  const allowed = ALL_POSITIONS.filter((position) => positions.includes(position));
  return allowed[(allowed.indexOf(current) + 1) % allowed.length] ?? current;
}
