import { fromDuration } from '../../spring/spring-config';
import { createSpringValue } from '../../spring/spring-value';

export type Section = { start: number; length: number };

const GAP = 1.6;
const PRECISION = { restDelta: 0.05, restSpeed: 0.5 };
const LAYOUT_SPRING = fromDuration(0.45);
const FILL_SPRING = fromDuration(0.6);
const CLOSE_SPRING = fromDuration(0.8);
const CLOSE_AIM = 112;

/** Where a job's section sits on an edge that is 100 units around. */
export function sectionAt(index: number, count: number): Section {
  if (count === 1) return { start: 0, length: 100 };
  return { start: (index * 100) / count + GAP / 2, length: 100 / count - GAP };
}

/** A section that goes all the way round is drawn solid: a dash that long leaves a visible seam where its ends meet. */
const dash = (start: number, length: number) => (length >= 100 - PRECISION.restDelta ? 'none' : `0 ${start} ${Math.max(0, length)} 200`);

/** Finishing aims past the end and stops at it, so the last few percent arrive at speed instead of creeping shut. */
export function createSegmentMotion(initial: Section, entering: boolean, draw: (track: string, fill: string) => void) {
  const paint = () => draw(dash(start.get(), length.get()), dash(start.get(), (length.get() * fill.get()) / 100));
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
    fillTo(progress: number | undefined, instant: boolean) {
      if (progress === undefined) {
        measured = false;
        fill.set(100);
        return;
      }
      if (!measured) fill.set(0);
      measured = true;
      if (instant || fill.get() === progress * 100) fill.set(progress * 100);
      else if (progress === 1) fill.to(CLOSE_AIM, { config: CLOSE_SPRING });
      else fill.to(progress * 100, { config: FILL_SPRING });
    },
    stop() {
      for (const value of [start, length, fill]) value.stop();
    },
  };
}
