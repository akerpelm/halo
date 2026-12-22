import { type RefObject, useEffect, useState } from 'react';

export function useInView(ref: RefObject<HTMLElement | null>, rootMargin = '-50% 0px -50% 0px') {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry?.isIntersecting ?? false), { rootMargin });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref, rootMargin]);
  return inView;
}
