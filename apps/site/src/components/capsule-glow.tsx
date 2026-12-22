import { type RefObject, useEffect, useRef } from 'react';

/** Moves the light on a copy that is already drawn. False when the copy no longer has the same jobs, look or size. */
function moveLight(ring: Element, copy: Element | null) {
  const from = ring.querySelectorAll('rect');
  const to = copy?.querySelectorAll('rect');
  if (to?.length !== from.length) return false;
  for (const [i, rect] of from.entries()) {
    const target = to[i];
    if (!target || target.style.strokeDasharray === rect.style.strokeDasharray) continue;
    target.style.strokeDasharray = rect.style.strokeDasharray;
    target.style.strokeLinecap = rect.style.strokeLinecap;
  }
  return true;
}

const withoutLight = (svg: string) => svg.replace(/stroke-(dasharray|linecap):[^;"]*;?/g, '');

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
      const drawing = next && `${look.join()}${withoutLight(next)}`;
      if (drawing === drawn && (!ring || !next || [...glow.children].every((layer) => moveLight(ring, layer.firstElementChild)))) return;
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
