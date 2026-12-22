import { useState } from 'react';
import { Button, buttonClass } from '../components/button';
import { Link } from '../components/link';
import { LookStage } from '../components/look-stage';
import { Section } from '../components/section';
import { lookPresets } from '../lib/activity-look';
import { cn } from '../lib/cn';

export function LookSection() {
  const [preset, setPreset] = useState(lookPresets[1] ?? lookPresets[0]);
  if (!preset) return null;

  return (
    <Section
      id="look"
      title="Make it look like yours"
      lede="Pill or circle, any size, colour, corner or font. Change every word and icon, or draw the inside yourself."
      wide
    >
      <LookStage look={preset.look} world={preset.world} label="Look preview" className="min-h-[500px] sm:min-h-[380px]">
        <div role="group" aria-label="Look" className="flex flex-wrap gap-1.5">
          {lookPresets.map((option) => (
            <Button
              key={option.name}
              size="sm"
              aria-pressed={option === preset}
              className={cn(option !== preset && 'bg-transparent text-ink-soft dark:bg-transparent')}
              onClick={() => setPreset(option)}
            >
              {option.name}
            </Button>
          ))}
        </div>
      </LookStage>
      <Link href="/playground" className={cn(buttonClass({ tone: 'outline', size: 'md' }), 'mt-6')}>
        Design your own
      </Link>
    </Section>
  );
}
