import type { BuildConfig } from '../lib/build';
import { ActivitySection } from './activity-section';
import { ActivityStory } from './activity-story';
import { ComponentsSection } from './components-section';
import { Directions } from './directions';
import { NextSteps } from './next-steps';

export function Home({ onOpenToast }: { onOpenToast: (config: BuildConfig) => void }) {
  return (
    <div>
      <ActivityStory />
      <ActivitySection />
      <ComponentsSection />
      <Directions onOpenToast={onOpenToast} />
      <NextSteps />
    </div>
  );
}
