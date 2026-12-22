import { type CSSProperties, useCallback, useRef, useState, useSyncExternalStore } from 'react';
import type { SpringInput } from '../../spring/spring-config';
import { useLiveAnnouncer } from '../../toast/toaster/use-live-announcer';
import { hotkeyLabel } from '../../toast/toaster/use-toaster-hotkey';
import type { HaloDensity, HaloTheme, HaloWorldName } from '../../utils/appearance';
import { cx } from '../../utils/cx';
import { type ActivityQuestion, activityStore } from '../store/activity-store';
import { Capsule } from './capsule';
import { useActivityAnnouncements } from './use-activity-announcements';
import { useActivityFocus } from './use-activity-focus';

export type ActivityCapsuleProps = {
  position?: 'top-center' | 'bottom-center';
  spring?: SpringInput;
  world?: HaloWorldName;
  theme?: HaloTheme;
  /** Padding and type size. */
  density?: HaloDensity;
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

/** Shows every job started with `activity()`. Render it once, near the root of the app. */
export function ActivityCapsule({
  position = 'bottom-center',
  spring = 'smooth',
  world = 'dichroic',
  theme = 'system',
  density = 'comfortable',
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
  const [postponed, setPostponed] = useState<ActivityQuestion>();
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

  const open = wantsOpen && jobs.length > 0;
  const asking = jobs.find((job) => job.question && job.question !== postponed);

  const setOpen = (next: boolean) => {
    remember();
    setWantsOpen(next);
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
      data-y={position === 'top-center' ? 'top' : 'bottom'}
      style={{ '--halo-offset': `${offset}px`, ...style } as CSSProperties}
      onFocus={onFocus}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || (!open && !asking)) return;
        event.stopPropagation();
        if (!open) setPostponed(asking?.question);
        setOpen(false);
      }}
    >
      <div ref={politeRef} className="halo-sr-only" aria-live="polite" aria-atomic="true" />
      <div ref={assertiveRef} className="halo-sr-only" aria-live="assertive" aria-atomic="true" />
      {jobs.length > 0 && (
        <Capsule
          jobs={jobs}
          open={open}
          asking={asking}
          onOpenChange={setOpen}
          panelRef={panelRef}
          spring={spring}
          anchor={position === 'top-center' ? 'top' : 'bottom'}
          label={label}
        />
      )}
    </section>
  );
}
