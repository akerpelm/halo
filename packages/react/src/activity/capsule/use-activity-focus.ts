import { type FocusEvent, type RefObject, useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { isPressed } from '../../toast/toaster/use-toaster-hotkey';

/**
 * Keeps keyboard focus in the capsule when the control that held it goes away, and hands it back to where it
 * came from once the last job is cleared. Never moves focus that was outside.
 */
export function useActivityFocus(rootRef: RefObject<HTMLElement | null>, panelRef: RefObject<HTMLElement | null>, hotkey: string[]) {
  const held = useRef(false);
  const cameFrom = useRef<HTMLElement | null>(null);

  const remember = useCallback(() => {
    held.current = rootRef.current?.contains(document.activeElement) ?? false;
  }, [rootRef]);

  useLayoutEffect(() => {
    if (!held.current) return;
    held.current = false;
    if (rootRef.current?.contains(document.activeElement)) return;
    const target = panelRef.current ?? cameFrom.current;
    target?.focus({ preventScroll: true });
  });

  useEffect(() => {
    if (hotkey.length === 0) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (!isPressed(hotkey, event) || !panelRef.current) return;
      event.preventDefault();
      const field = panelRef.current.querySelector<HTMLElement>('.halo-activity-input');
      (field ?? panelRef.current).focus({ preventScroll: true });
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [hotkey, panelRef]);

  const onFocus = useCallback((event: FocusEvent<HTMLElement>) => {
    const from = event.relatedTarget as HTMLElement | null;
    if (from && !event.currentTarget.contains(from)) cameFrom.current = from;
  }, []);

  return { remember, onFocus };
}
