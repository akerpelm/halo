import type { BuildConfig } from '../lib/build';
import { ActivityCodeSection } from './activity-code-section';
import { ActivitySection } from './activity-section';
import { ActivityStory } from './activity-story';
import { AgentSection } from './agent-section';
import { ComponentsSection } from './components-section';
import { Directions } from './directions';
import { FutureSection } from './future-section';
import { LookSection } from './look-section';
import { NextSteps } from './next-steps';
import { PositionSection } from './position-section';

export function Home({ onOpenToast }: { onOpenToast: (config: BuildConfig) => void }) {
  return (
    <div>
      <ActivityStory />
      <ActivitySection />
      <AgentSection />
      <PositionSection />
      <LookSection />
      <ActivityCodeSection />
      <ComponentsSection />
      <Directions onOpenToast={onOpenToast} />
      <FutureSection />
      <NextSteps />
    </div>
  );
}
