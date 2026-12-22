import { type ReactNode, createContext, useContext } from 'react';
import type { ActivityStatus } from '../store/activity-store';
import { type ActivityLabels, defaultLabels } from './labels';

export type ActivityClassNames = {
  /** The glass. */
  capsule?: string;
  /** The closed capsule, in either shape. */
  closed?: string;
  /** The open card. */
  card?: string;
  title?: string;
  detail?: string;
  button?: string;
  primaryButton?: string;
  /** The field for a typed reply. */
  input?: string;
};

export type ActivityIcons = Partial<Record<ActivityStatus, ReactNode>>;

export type ActivityLook = { labels: ActivityLabels; icons: ActivityIcons; classNames: ActivityClassNames };

export const LookContext = createContext<ActivityLook>({ labels: defaultLabels, icons: {}, classNames: {} });

export const useLook = () => useContext(LookContext);
