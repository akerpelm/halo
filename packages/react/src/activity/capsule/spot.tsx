import { type ActivityPosition, sidesOf } from './positions';

export type SpotProps = { position: ActivityPosition; width: number; height: number };

/** Outlines where the capsule would land if it were let go now. */
export function Spot({ position, width, height }: SpotProps) {
  const { x, y } = sidesOf(position);
  return <div className="halo-activity-spot" data-x={x} data-y={y} style={{ width, height }} aria-hidden />;
}
