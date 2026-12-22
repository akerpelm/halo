import { useEffect, useRef } from 'react';
import type { ActivityRecord } from '../store/activity-store';

const sentence = (...parts: Array<string | undefined>) => parts.filter((part) => part !== undefined && part !== '').map((part) => (/[.?!…]$/.test(part ?? '') ? part : `${part}.`)).join(' ');

/** Reads out each job when it starts, asks, fails or finishes. Progress is left to the list, so it never interrupts. */
export function useActivityAnnouncements(jobs: readonly ActivityRecord[], announce: (message: string, important: boolean) => void) {
  const heard = useRef(new Map<number, string>());

  useEffect(() => {
    const changed = jobs.filter((job) => heard.current.get(job.id) !== job.status);
    heard.current = new Map(jobs.map((job) => [job.id, job.status]));
    const message = (job: ActivityRecord) => (job.question ? sentence(job.question.text, job.question.detail, ...job.question.facts.map(({ label, value }) => `${label}: ${value}`)) : sentence(job.title, job.detail));
    const urgent = changed.filter((job) => job.status === 'failed');
    const calm = changed.filter((job) => job.status !== 'failed');
    if (urgent.length > 0) announce(sentence(...urgent.map(message)), true);
    if (calm.length > 0) announce(sentence(...calm.map(message)), false);
  }, [jobs, announce]);
}
