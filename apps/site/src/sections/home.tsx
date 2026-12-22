import type { BuildConfig } from '../lib/build';
import { ActivityCodeSection } from './activity-code-section';
import { ActivitySection } from './activity-section';
import { ActivityStory } from './activity-story';
import { AgentSection } from './agent-section';
import { ComponentsSection } from './components-section';
import { Directions } from './directions';
import { NextSteps } from './next-steps';
import { PositionSection } from './position-section';

export function Home({ onOpenToast }: { onOpenToast: (config: BuildConfig) => void }) {
  return (
    <div>
      <ActivityStory />
      <ActivitySection />
      <AgentSection />
      <PositionSection />
      <ActivityCodeSection />
      <ComponentsSection />
      <Directions onOpenToast={onOpenToast} />
      <NextSteps />
    </div>
  );
}
