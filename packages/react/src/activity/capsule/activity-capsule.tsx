import { type CSSProperties, type ReactNode, useCallback, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import type { SpringInput } from '../../spring/spring-config';
import { useLiveAnnouncer } from '../../toast/toaster/use-live-announcer';
import { hotkeyLabel } from '../../toast/toaster/use-toaster-hotkey';
import { type HaloDensity, type HaloRadius, type HaloTheme, type HaloWorldName, coatStyle, radiusStyle } from '../../utils/appearance';
import { cx } from '../../utils/cx';
import { useControllableState } from '../../utils/use-controllable-state';
import { type ActivityLabels, defaultLabels } from '../look/labels';
import { type ActivityClassNames, type ActivityIcons, LookContext } from '../look/look';
import { activityStore } from '../store/activity-store';
import { type ActivityShape, Capsule } from './capsule';
import { ALL_POSITIONS, type ActivityPosition, sidesOf } from './positions';
import { type ActivitySummary, nextInLine } from './summary';
import { useActivityAnnouncements } from './use-activity-announcements';
import { useActivityFocus } from './use-activity-focus';

export type ActivityCapsuleProps = {
  /** `circle` shows only a number or an icon while things go well, and grows into words when a job needs someone. */
  shape?: ActivityShape;
  /** Where the capsule rests. Pass it with `onPositionChange` to control it, or to restore a saved place. */
  position?: ActivityPosition;
  /** Where it rests at first when `position` is not controlled. */
  defaultPosition?: ActivityPosition;
  /** Called when someone drags the capsule, or moves it from the list. */
  onPositionChange?: (position: ActivityPosition) => void;
  /** The places it can be moved to. All six by default; pass one or none to keep it still. */
  positions?: readonly ActivityPosition[];
  spring?: SpringInput;
  world?: HaloWorldName;
  theme?: HaloTheme;
  /** Padding and type size. */
  density?: HaloDensity;
  /** Corner radius of the capsule and the open card: a preset or px, up to 40. */
  radius?: HaloRadius;
  /** The three colours of the edge, e.g. `['#3fd0c9', '#e06bd8', '#f2c14e']`. */
  coat?: readonly [string, string, string];
  /** Replace the icon for any status. */
  icons?: ActivityIcons;
  /** Add a class to any part. */
  classNames?: ActivityClassNames;
  /** Change or translate any built-in word. */
  labels?: Partial<ActivityLabels>;
  /** Draw the inside of the closed capsule yourself. It is placed in a button, so return text and images, not controls. */
  renderClosed?: (summary: ActivitySummary) => ReactNode;
  /** Distance from the viewport edge in px. */
  offset?: number;
  /** Position inside the nearest positioned ancestor instead of the viewport, for demos and panels. */
  contained?: boolean;
  /** `KeyboardEvent` modifier names plus a `code`, all pressed together. Moves focus to the capsule. */
  hotkey?: string[];
  /** Landmark name read by screen readers, and the heading of the list. */
  label?: string;
  className?: string;
  style?: CSSProperties;
};

const DEFAULT_HOTKEY = ['altKey', 'KeyJ'];
const NO_ICONS: ActivityIcons = {};
const NO_CLASSES: ActivityClassNames = {};
const NO_LABELS: Partial<ActivityLabels> = {};
const MAX_RADIUS = 40;

/** Shows every job started with `activity()`. Render it once, near the root of the app. */
export function ActivityCapsule({
  shape = 'pill',
  position: controlledPosition,
  defaultPosition = 'bottom-center',
  onPositionChange,
  positions = ALL_POSITIONS,
  spring = 'smooth',
  world = 'dichroic',
  theme = 'system',
  density = 'comfortable',
  radius,
  coat,
  icons = NO_ICONS,
  classNames = NO_CLASSES,
  labels = NO_LABELS,
  renderClosed,
  offset = 24,
  contained = false,
  hotkey = DEFAULT_HOTKEY,
  label = 'Activity',
  className,
  style,
}: ActivityCapsuleProps) {
  const rootRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const [wantsOpen, setWantsOpen] = useState(false);
  const [setAside, setSetAside] = useState(0);
  const [position, setPosition] = useControllableState(controlledPosition, defaultPosition, onPositionChange);
  const { politeRef, assertiveRef, announce } = useLiveAnnouncer();
  const { remember, onFocus } = useActivityFocus(rootRef, panelRef, hotkey);

  const subscribe = useCallback(
    (onChange: () => void) =>
      activityStore.subscribe(() => {
        remember();
        if (activityStore.getSnapshot().length === 0) setWantsOpen(false);
        onChange();
      }),
    [remember],
  );
  const jobs = useSyncExternalStore(subscribe, activityStore.getSnapshot, activityStore.getServerSnapshot);
  useActivityAnnouncements(jobs, announce);

  const look = useMemo(() => ({ labels: { ...defaultLabels, ...labels }, icons, classNames }), [labels, icons, classNames]);

  const open = wantsOpen && jobs.length > 0;
  const waiting = nextInLine(jobs, setAside);

  const setOpen = (next: boolean) => {
    remember();
    setWantsOpen(next);
  };
  const later = () => {
    remember();
    setSetAside(Math.max(0, ...jobs.map((job) => job.attention ?? 0)));
  };
  const resume = () => {
    remember();
    setSetAside(0);
  };

  return (
    <section
      ref={rootRef}
      aria-label={hotkey.length ? `${label} (${hotkeyLabel(hotkey)})` : label}
      className={cx('halo', 'halo-activity', className)}
      data-halo-world={world}
      data-theme={theme}
      data-density={density}
      data-contained={contained || undefined}
      data-x={sidesOf(position).x}
      data-y={sidesOf(position).y}
      style={{ '--halo-offset': `${offset}px`, ...radiusStyle('--halo-activity-radius', radius, MAX_RADIUS), ...coatStyle(coat), ...style } as CSSProperties}
      onFocus={onFocus}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || (!open && !waiting)) return;
        event.stopPropagation();
        if (waiting) later();
        setOpen(false);
      }}
    >
      <div ref={politeRef} className="halo-sr-only" aria-live="polite" aria-atomic="true" />
      <div ref={assertiveRef} className="halo-sr-only" aria-live="assertive" aria-atomic="true" />
      <LookContext.Provider value={look}>
        {jobs.length > 0 && (
          <Capsule
            jobs={jobs}
            open={open}
            waiting={waiting}
            onOpenChange={setOpen}
            onSetAside={later}
            onResume={resume}
            panelRef={panelRef}
            spring={spring}
            areaRef={rootRef}
            position={position}
            positions={positions}
            onPositionChange={(next) => {
              setPosition(next);
              announce(look.labels.movedTo(next), false);
            }}
            label={label}
            shape={shape}
            renderClosed={renderClosed}
          />
        )}
      </LookContext.Provider>
    </section>
  );
}
