import { ActivityCodeSection } from './activity-code-section';
import { ActivitySection } from './activity-section';
import { ActivityStory } from './activity-story';
import { AgentSection } from './agent-section';
import { ComponentsSection } from './components-section';
import { GetStarted } from './get-started';
import { LookSection } from './look-section';
import { PositionSection } from './position-section';
import { WorldsSection } from './worlds-section';

export function Home() {
  return (
    <div>
      <ActivityStory />
      <ActivitySection />
      <AgentSection />
      <PositionSection />
      <LookSection />
      <ActivityCodeSection />
      <ComponentsSection />
      <WorldsSection />
      <GetStarted />
    </div>
  );
}
