import { onFrame } from '../../spring/frame-loop';
import { fromDuration } from '../../spring/spring-config';
import { createSpringValue } from '../../spring/spring-value';

export type Section = { start: number; length: number };

const GAP = 1.6;
const PRECISION = { restDelta: 0.05, restSpeed: 0.5 };
const LAYOUT_SPRING = fromDuration(0.45);
const FILL_SPRING = fromDuration(0.6);
const CLOSE_SPRING = fromDuration(0.8);
const CLOSE_AIM = 112;
const LAP_MS = 2400;
const LIGHT_SHARE = 0.28;

/** Where a job's section sits on an edge that is 100 units around. */
export function sectionAt(index: number, count: number): Section {
  if (count === 1) return { start: 0, length: 100 };
  return { start: (index * 100) / count + GAP / 2, length: 100 / count - GAP };
}

/** A section that goes all the way round is drawn solid: a dash that long leaves a visible seam where its ends meet. */
const dash = (start: number, length: number) => (length >= 100 - PRECISION.restDelta ? 'none' : `0 ${start} ${Math.max(0, length)} 200`);

/** Whether the light is over the point where the edge begins and ends, so it is drawn in two pieces. */
export const isSplit = (dashes: string) => dashes !== 'none' && !dashes.startsWith('0 ');

/** A short light that shows work without claiming an amount. Alone it circles the edge; beside other jobs it crosses its own section. */
export function lightAt(start: number, length: number, lap: number) {
  const light = length * LIGHT_SHARE;
  if (length >= 100 - PRECISION.restDelta) {
    const from = lap * 100;
    const wrapped = from + light - 100;
    return wrapped > 0 ? `${wrapped} ${from - wrapped} ${100 - from} 200` : dash(from, light);
  }
  const from = start - light + lap * (length + light);
  const visibleFrom = Math.max(start, from);
  return dash(visibleFrom, Math.min(start + length, from + light) - visibleFrom);
}

/** Finishing aims past the end and stops at it, so the last few percent arrive at speed instead of creeping shut. */
export function createSegmentMotion(initial: Section, entering: boolean, draw: (track: string, fill: string) => void) {
  let lap = 0;
  let stopLight: (() => void) | null = null;
  const paint = () => draw(dash(start.get(), length.get()), stopLight ? lightAt(start.get(), length.get(), lap) : dash(start.get(), (length.get() * fill.get()) / 100));
  const endLight = () => {
    stopLight?.();
    stopLight = null;
  };
  const start = createSpringValue(entering ? initial.start + initial.length : initial.start, LAYOUT_SPRING, paint, PRECISION);
  const length = createSpringValue(entering ? 0 : initial.length, LAYOUT_SPRING, paint, PRECISION);
  const fill = createSpringValue(
    0,
    FILL_SPRING,
    (value) => {
      if (value > 100) fill.set(100);
      else paint();
    },
    PRECISION,
  );
  let measured = true;

  return {
    paint,
    place(section: Section, instant: boolean) {
      const move = instant ? 'set' : 'to';
      start[move](section.start);
      length[move](section.length);
    },
    travel() {
      measured = false;
      stopLight ??= onFrame((now) => {
        lap = (now % LAP_MS) / LAP_MS;
        paint();
      });
    },
    fillTo(progress: number | undefined, instant: boolean) {
      const wasLight = stopLight !== null;
      endLight();
      if (progress === undefined) {
        measured = false;
        fill.set(100);
        return;
      }
      if (wasLight || (!measured && progress < 1)) fill.set(0);
      measured = true;
      if (instant || fill.get() === progress * 100) fill.set(progress * 100);
      else if (progress === 1) fill.to(CLOSE_AIM, { config: CLOSE_SPRING });
      else fill.to(progress * 100, { config: FILL_SPRING });
    },
    stop() {
      endLight();
      for (const value of [start, length, fill]) value.stop();
    },
  };
}
