import { type RefObject, useEffect, useRef } from 'react';
import { useSettings } from '../lib/settings';

export function CapsuleGlow({ hostRef }: { hostRef: RefObject<HTMLElement | null> }) {
  const { world, theme } = useSettings();
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    let drawn = '';
    const follow = () => {
      frame = requestAnimationFrame(follow);
      const glow = glowRef.current;
      const host = hostRef.current;
      if (!glow || !host) return;
      const capsule = host.querySelector<HTMLElement>('.halo-activity-capsule');
      const ring = capsule?.querySelector('.halo-activity-ring');
      const next = capsule && ring && capsule.dataset.view !== 'list' ? ring.outerHTML : '';
      if (capsule && next) {
        const from = host.getBoundingClientRect();
        const at = capsule.getBoundingClientRect();
        const scale = from.width / host.offsetWidth || 1;
        glow.style.transform = `translate(${(at.left - from.left) / scale}px, ${(at.top - from.top) / scale}px)`;
      }
      if (next === drawn) return;
      drawn = next;
      glow.dataset.lit = String(next !== '');
      if (!capsule || !next) return;
      glow.style.width = `${capsule.offsetWidth}px`;
      glow.style.height = `${capsule.offsetHeight}px`;
      for (const layer of glow.children) layer.innerHTML = next;
    };
    follow();
    return () => cancelAnimationFrame(frame);
  }, [hostRef]);

  return (
    <div ref={glowRef} className="halo capsule-glow" data-halo-world={world} data-theme={theme} aria-hidden>
      <div className="capsule-glow-far" />
      <div className="capsule-glow-near" />
    </div>
  );
}
