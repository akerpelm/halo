import { type RefObject, useEffect, useRef } from 'react';

export function Glow({ hostRef }: { hostRef: RefObject<HTMLElement | null> }) {
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    let drawn = '';
    const copy = () => {
      frame = requestAnimationFrame(copy);
      const glow = glowRef.current;
      const host = hostRef.current;
      if (!glow || !host) return;
      const capsule = host.querySelector<HTMLElement>('.halo-activity-capsule');
      const ring = capsule?.querySelector('.halo-activity-ring');
      const next = capsule && ring && capsule.dataset.view !== 'list' ? ring.outerHTML : '';
      if (next === drawn) return;
      drawn = next;
      glow.dataset.lit = String(next !== '');
      if (!capsule || !next) return;
      glow.style.width = `${capsule.offsetWidth}px`;
      glow.style.height = `${capsule.offsetHeight}px`;
      for (const layer of glow.children) layer.innerHTML = next;
    };
    copy();
    return () => cancelAnimationFrame(frame);
  }, [hostRef]);

  return (
    <div className="halo glow-anchor" aria-hidden>
      <div ref={glowRef} className="glow">
        <div className="glow-far" />
        <div className="glow-near" />
      </div>
    </div>
  );
}
