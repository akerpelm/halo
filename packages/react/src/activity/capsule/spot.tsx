import { type ActivityPosition, sidesOf } from './positions';

type SpotProps = { position: ActivityPosition; size?: { width: number; height: number } };

/** Marks a place the capsule can go. The one it would land on now is given its size, and drawn as its outline. */
export function Spot({ position, size }: SpotProps) {
  const { x, y } = sidesOf(position);
  return <div className="halo-activity-spot" data-x={x} data-y={y} data-near={size ? '' : undefined} style={size} aria-hidden />;
}
