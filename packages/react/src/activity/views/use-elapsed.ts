import { useEffect, useState } from 'react';
import { useLook } from '../look/look';
import type { ActivityRecord } from '../store/activity-store';

const QUIET_SECONDS = 5;

/** How long a job has been going, once that is worth saying. Jobs with a percentage show that instead. */
export function useElapsed(job: ActivityRecord | undefined) {
  const { labels } = useLook();
  const since = job?.status === 'running' && job.progress === undefined ? job.since : undefined;
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    if (since === undefined) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [since]);

  const seconds = since === undefined ? 0 : Math.floor((now - since) / 1000);
  return seconds >= QUIET_SECONDS ? labels.elapsed(seconds) : undefined;
}
