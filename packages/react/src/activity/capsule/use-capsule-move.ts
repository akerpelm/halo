import { type MouseEvent, type PointerEvent, type RefObject, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { project } from '../../gesture/projection';
import { createVelocityTracker } from '../../gesture/velocity-tracker';
import { type SpringInput, resolveSpring } from '../../spring/spring-config';
import { PIXEL_PRECISION, createSpringValue } from '../../spring/spring-value';
import { type ActivityPosition, type Point, nearestPosition, sidesOf } from './positions';

type Size = { width: number; height: number };
type Drag = { pointerId: number; from: Point; grabbed: Point; moving: boolean };

type Options = {
  areaRef: RefObject<HTMLElement | null>;
  capsuleRef: RefObject<HTMLDivElement | null>;
  position: ActivityPosition;
  positions: readonly ActivityPosition[];
  onPositionChange: (position: ActivityPosition) => void;
  spring: SpringInput;
  reducedMotion: boolean;
};

const SLOP = 6;
const DECELERATION = 0.995;
const HANDLE = '.halo-activity-pill, .halo-activity-header';

/** Lets the capsule be dragged or flicked. It lands on the allowed position nearest to where the throw was heading. */
export function useCapsuleMove({ areaRef, capsuleRef, position, positions, onPositionChange, spring, reducedMotion }: Options) {
  const config = useMemo(() => resolveSpring(spring), [spring]);
  const drag = useRef<Drag | null>(null);
  const dragged = useRef(false);
  const rested = useRef(position);
  const leaving = useRef<{ at: Point; velocity: Point } | null>(null);
  const [target, setTarget] = useState<{ position: ActivityPosition; size: Size } | null>(null);
  const [moves, setMoves] = useState(0);
  const movable = positions.length > 1;

  const [motion] = useState(() => {
    const paint = () => {
      const capsule = capsuleRef.current;
      if (capsule) capsule.style.translate = x.get() === 0 && y.get() === 0 ? '' : `${x.get()}px ${y.get()}px`;
    };
    const x = createSpringValue(0, config, paint, PIXEL_PRECISION);
    const y = createSpringValue(0, config, paint, PIXEL_PRECISION);
    return { x, y, trackX: createVelocityTracker(), trackY: createVelocityTracker() };
  });

  const place = (at = position) => {
    const capsule = capsuleRef.current;
    const area = areaRef.current;
    if (!capsule || !area) return null;
    const { left, top, width, height } = area.getBoundingClientRect();
    const size = { width: capsule.offsetWidth, height: capsule.offsetHeight };
    const { y, along } = sidesOf(at);
    const home = { x: left + (width - size.width) * along, y: y === 'top' ? top : top + height - size.height };
    return { area: { left, top, width, height }, size, home };
  };

  const landing = (velocity: Point) => {
    const now = place();
    if (!now) return position;
    const centre = {
      x: now.home.x + motion.x.get() + now.size.width / 2 + project(velocity.x, DECELERATION),
      y: now.home.y + motion.y.get() + now.size.height / 2 + project(velocity.y, DECELERATION),
    };
    return nearestPosition(positions, centre, now.area, now.size) ?? position;
  };

  const moveTo = (next: ActivityPosition, velocity: Point = { x: 0, y: 0 }) => {
    const now = place();
    if (now) leaving.current = { at: { x: now.home.x + motion.x.get(), y: now.home.y + motion.y.get() }, velocity };
    if (next !== position) onPositionChange(next);
    setMoves((count) => count + 1);
  };

  useLayoutEffect(() => {
    const before = rested.current;
    rested.current = position;
    const now = place();
    const from = before === position ? null : place(before);
    const left = leaving.current ?? (from && { at: { x: from.home.x + motion.x.get(), y: from.home.y + motion.y.get() }, velocity: { x: 0, y: 0 } });
    leaving.current = null;
    if (!left || !now) return;
    if (reducedMotion) {
      motion.x.set(0);
      motion.y.set(0);
      return;
    }
    motion.x.set(left.at.x - now.home.x);
    motion.y.set(left.at.y - now.home.y);
    void motion.x.to(0, { velocity: left.velocity.x, config });
    void motion.y.to(0, { velocity: left.velocity.y, config });
  }, [moves, position]);

  useLayoutEffect(
    () => () => {
      motion.x.stop();
      motion.y.stop();
    },
    [motion],
  );

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    dragged.current = false;
    if (!movable || drag.current?.moving || (event.pointerType === 'mouse' && event.button !== 0)) return;
    const handle = event.target instanceof Element && !event.target.closest('.halo-activity-quiet') && event.target.closest(HANDLE);
    if (!handle) return;
    handle.setPointerCapture(event.pointerId);
    drag.current = { pointerId: event.pointerId, from: { x: event.clientX, y: event.clientY }, grabbed: { x: 0, y: 0 }, moving: false };
    motion.trackX.reset();
    motion.trackY.reset();
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;
    if (!current.moving) {
      if (Math.hypot(event.clientX - current.from.x, event.clientY - current.from.y) < SLOP) return;
      if (event.pointerType === 'mouse' && event.buttons === 0) {
        drag.current = null;
        return;
      }
      current.moving = true;
      current.from = { x: event.clientX, y: event.clientY };
      current.grabbed = { x: motion.x.get(), y: motion.y.get() };
      dragged.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    const next = { x: current.grabbed.x + event.clientX - current.from.x, y: current.grabbed.y + event.clientY - current.from.y };
    motion.x.set(next.x);
    motion.y.set(next.y);
    motion.trackX.add(next.x, event.timeStamp);
    motion.trackY.add(next.y, event.timeStamp);
    const { offsetWidth: width, offsetHeight: height } = event.currentTarget;
    const spot = landing({ x: 0, y: 0 });
    setTarget((shown) => (shown?.position === spot ? shown : { position: spot, size: { width, height } }));
  };

  const release = (event: PointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;
    drag.current = null;
    if (!current.moving) return;
    setTarget(null);
    const velocity = cancelled ? { x: 0, y: 0 } : { x: motion.trackX.velocity(event.timeStamp), y: motion.trackY.velocity(event.timeStamp) };
    moveTo(cancelled ? position : landing(velocity), velocity);
  };

  return {
    movable,
    target,
    moveTo,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: (event: PointerEvent<HTMLDivElement>) => release(event, false),
      onPointerCancel: (event: PointerEvent<HTMLDivElement>) => release(event, true),
      onLostPointerCapture: (event: PointerEvent<HTMLDivElement>) => {
        if (event.target === event.currentTarget) release(event, true);
      },
      onClickCapture: (event: MouseEvent<HTMLDivElement>) => {
        if (!dragged.current || event.detail === 0) return;
        dragged.current = false;
        event.preventDefault();
        event.stopPropagation();
      },
    },
  };
}
