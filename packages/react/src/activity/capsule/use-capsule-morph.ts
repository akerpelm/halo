import { type RefObject, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { clamp } from '../../gesture/projection';
import { type SpringInput, resolveSpring } from '../../spring/spring-config';
import { PIXEL_PRECISION, createSpringValue } from '../../spring/spring-value';
import { type ActivityPosition, sidesOf } from './positions';

const RADIUS = 29;
const REVEAL_FROM = 0.6;
const REVEAL_SPAN = 0.35;

type Parts = {
  capsuleRef: RefObject<HTMLDivElement | null>;
  glassRef: RefObject<HTMLDivElement | null>;
  contentRef: RefObject<HTMLDivElement | null>;
  ringRef: RefObject<SVGSVGElement | null>;
};

/**
 * The capsule takes its next size in layout at once. The glass is scaled back to the size it had and springs to
 * its new one, with its corners corrected for the scale; the ring is redrawn at the size the glass appears to be.
 */
export function useCapsuleMorph({ capsuleRef, glassRef, contentRef, ringRef }: Parts, spring: SpringInput, reducedMotion: boolean, position: ActivityPosition) {
  const config = useMemo(() => resolveSpring(spring), [spring]);
  const live = useRef({ config, reducedMotion, position });
  live.current = { config, reducedMotion, position };

  const [morph] = useState(() => {
    let layout = { width: 0, height: 0 };

    const paint = () => {
      const [glass, content, ring] = [glassRef.current, contentRef.current, ringRef.current];
      if (!glass || !content || !ring || layout.width === 0) return;
      const w = Math.max(1, width.get());
      const h = Math.max(1, height.get());
      const [sx, sy] = [w / layout.width, h / layout.height];
      const radius = Math.min(RADIUS, h / 2);
      const { y, along } = sidesOf(live.current.position);
      glass.style.transform = sx === 1 && sy === 1 ? '' : `scale(${sx}, ${sy})`;
      glass.style.borderRadius = `${radius / sx}px / ${radius / sy}px`;
      content.style.opacity = String(clamp((Math.min(sx, sy) - REVEAL_FROM) / REVEAL_SPAN, 0, 1));
      ring.style.setProperty('--halo-ring-x', `${(layout.width - w) * along}px`);
      ring.style.setProperty('--halo-ring-y', `${y === 'bottom' ? layout.height - h : 0}px`);
      ring.style.setProperty('--halo-ring-w', `${w}px`);
      ring.style.setProperty('--halo-ring-h', `${h}px`);
      ring.style.setProperty('--halo-ring-r', `${radius}px`);
    };

    const width = createSpringValue(0, config, paint, PIXEL_PRECISION);
    const height = createSpringValue(0, config, paint, PIXEL_PRECISION);

    return {
      measure() {
        const capsule = capsuleRef.current;
        if (!capsule) return;
        const next = { width: capsule.offsetWidth, height: capsule.offsetHeight };
        if (next.width === 0 || (next.width === layout.width && next.height === layout.height)) return;
        const appearing = layout.width === 0;
        layout = next;
        if (appearing || live.current.reducedMotion) {
          width.set(next.width);
          height.set(next.height);
          return;
        }
        paint();
        width.to(next.width, { config: live.current.config });
        height.to(next.height, { config: live.current.config });
      },
      reset() {
        layout = { width: 0, height: 0 };
        width.stop();
        height.stop();
      },
    };
  });

  useLayoutEffect(() => {
    morph.measure();
  });

  useLayoutEffect(() => {
    const capsule = capsuleRef.current;
    if (!capsule) return;
    const observer = new ResizeObserver(morph.measure);
    observer.observe(capsule);
    return () => {
      observer.disconnect();
      morph.reset();
    };
  }, [morph, capsuleRef]);
}
