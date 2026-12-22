import { type RefObject, useEffect, useRef } from 'react';

const COATS = ['--halo-coat-a', '--halo-coat-b', '--halo-coat-c'] as const;

export function CapsuleGlow({ hostRef }: { hostRef: RefObject<HTMLElement | null> }) {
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
      const source = capsule?.closest<HTMLElement>('.halo-activity');
      const next = capsule && ring && capsule.dataset.view !== 'list' ? ring.outerHTML : '';
      if (capsule && next) {
        const from = host.getBoundingClientRect();
        const at = capsule.getBoundingClientRect();
        const scale = from.width / host.offsetWidth || 1;
        glow.style.transform = `translate(${(at.left - from.left) / scale}px, ${(at.top - from.top) / scale}px)`;
      }
      const look = source ? [source.dataset.haloWorld, source.dataset.theme, ...COATS.map((coat) => source.style.getPropertyValue(coat))] : [];
      const drawing = next && `${look.join()}${next}`;
      if (drawing === drawn) return;
      drawn = drawing;
      glow.dataset.lit = String(next !== '');
      if (!capsule || !source || !next) return;
      glow.dataset.haloWorld = source.dataset.haloWorld;
      glow.dataset.theme = source.dataset.theme;
      for (const coat of COATS) glow.style.setProperty(coat, source.style.getPropertyValue(coat));
      glow.style.width = `${capsule.offsetWidth}px`;
      glow.style.height = `${capsule.offsetHeight}px`;
      for (const layer of glow.children) layer.innerHTML = next;
    };
    follow();
    return () => cancelAnimationFrame(frame);
  }, [hostRef]);

  return (
    <div ref={glowRef} className="halo capsule-glow" aria-hidden>
      <div className="capsule-glow-far" />
      <div className="capsule-glow-near" />
    </div>
  );
}
