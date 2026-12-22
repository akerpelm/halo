import { type RefObject, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { clamp } from '../../gesture/projection';
import { type SpringInput, resolveSpring } from '../../spring/spring-config';
import { PIXEL_PRECISION, createSpringValue } from '../../spring/spring-value';
import { type ActivityPosition, sidesOf } from './positions';

const REVEAL = { growing: { from: 0.6, span: 0.35 }, shrinking: { from: 0.32, span: 0.4 } } as const;

const isClosedView = (view: string | undefined) => view === 'pill' || view === 'circle';

type Parts = {
  capsuleRef: RefObject<HTMLDivElement | null>;
  glassRef: RefObject<HTMLDivElement | null>;
  contentRef: RefObject<HTMLDivElement | null>;
  ringRef: RefObject<SVGSVGElement | null>;
};

/**
 * The capsule takes its next size in layout at once. The glass is scaled back to the size it had and springs to
 * its new one, with its corners corrected for the scale; the ring is redrawn at the size the glass appears to be. The
 * content grows with the glass, and what does not fit yet is clipped.
 */
export function useCapsuleMorph({ capsuleRef, glassRef, contentRef, ringRef }: Parts, spring: SpringInput, reducedMotion: boolean, position: ActivityPosition) {
  const config = useMemo(() => resolveSpring(spring), [spring]);
  const live = useRef({ config, reducedMotion, position });
  live.current = { config, reducedMotion, position };

  const [morph] = useState(() => {
    let layout = { width: 0, height: 0 };
    let corner = 0;
    let view: string | undefined;
    let swapped = false;

    const paint = () => {
      const [glass, content, ring] = [glassRef.current, contentRef.current, ringRef.current];
      if (!glass || !content || !ring || layout.width === 0) return;
      const w = Math.max(1, width.get());
      const h = Math.max(1, height.get());
      const [sx, sy] = [w / layout.width, h / layout.height];
      const radius = Math.min(corner, w / 2, h / 2);
      const { y, along } = sidesOf(live.current.position);
      glass.style.transform = sx === 1 && sy === 1 ? '' : `scale(${sx}, ${sy})`;
      glass.style.borderRadius = `${radius / sx}px / ${radius / sy}px`;
      const { from, span } = sx < 1 || sy < 1 ? REVEAL.growing : REVEAL.shrinking;
      content.style.opacity = swapped ? String(clamp((Math.min(sx, sy, 1 / sx, 1 / sy) - from) / span, 0, 1)) : '';
      const left = (layout.width - w) * along;
      const top = y === 'bottom' ? layout.height - h : 0;
      const fit = Math.min(1, sx);
      const hidden = Math.max(0, layout.height - h / fit);
      const growing = sx < 1 || sy < 1;
      const lift = isClosedView(view) && sy > 1 ? top + (h - layout.height) / 2 : Math.max(0, top);
      content.style.transform = growing || lift !== 0 ? `translate(${Math.max(0, left)}px, ${lift}px) scale(${fit})` : '';
      content.style.clipPath = growing ? `inset(0 0 ${hidden}px 0 round ${radius / fit}px)` : '';
      ring.style.setProperty('--halo-ring-x', `${left}px`);
      ring.style.setProperty('--halo-ring-y', `${top}px`);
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
        const nextCorner = Number.parseFloat(getComputedStyle(capsule).borderTopLeftRadius) || 0;
        const reshaped = nextCorner !== corner;
        corner = nextCorner;
        if (reshaped) paint();
        if (next.width === 0 || (next.width === layout.width && next.height === layout.height)) return;
        const appearing = layout.width === 0;
        layout = next;
        swapped = capsule.dataset.view !== view;
        view = capsule.dataset.view;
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
