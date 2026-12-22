import { useState } from 'react';
import { BuilderOutput, type BuilderOutputKind } from '../components/builder-output';
import { Button } from '../components/button';
import { ColorField } from '../components/color-field';
import { LookStage } from '../components/look-stage';
import { Segmented } from '../components/segmented';
import { Slider } from '../components/slider';
import { SpringControls } from '../components/spring-controls';
import { type Coat, type LookConfig, STANDARD_COAT, defaultLook, lookCode, lookPresets, lookPrompt } from '../lib/activity-look';
import { densityOptions } from '../lib/config';
import { useSettings } from '../lib/settings';

const px = (value: number) => `${value} px`;

export function ActivityBuilder({ output, onOutput }: { output: BuilderOutputKind; onOutput: (output: BuilderOutputKind) => void }) {
  const { world, setWorld } = useSettings();
  const [look, setLook] = useState<LookConfig>(defaultLook);
  const set = (patch: Partial<LookConfig>) => setLook((current) => ({ ...current, ...patch }));
  const [start, middle, end] = look.coat ?? STANDARD_COAT;
  const setCoat = (coat: Coat) => set({ coat });

  return (
    <div className="flex flex-col lg:grid lg:grid-cols-[320px_1fr]">
      <form className="grid content-start gap-6 border-line p-5 max-lg:border-b lg:border-r" onSubmit={(event) => event.preventDefault()} aria-label="Activity settings">
        <div role="group" aria-label="Start from" className="flex flex-wrap gap-1.5">
          {lookPresets.map((preset) => (
            <Button
              key={preset.name}
              size="sm"
              tone="outline"
              onClick={() => {
                setLook(preset.look);
                setWorld(preset.world);
              }}
            >
              {preset.name}
            </Button>
          ))}
        </div>
        <Segmented
          label="Shape"
          value={look.shape}
          onChange={(shape) => set({ shape })}
          options={[
            { value: 'pill', label: 'Pill' },
            { value: 'circle', label: 'Circle' },
          ]}
        />
        <Slider label="Height when closed" value={look.size} min={36} max={80} step={1} format={px} onChange={(size) => set({ size })} />
        <Slider label="Width when open" value={look.width} min={280} max={560} step={4} format={px} onChange={(width) => set({ width })} />
        <Slider label="Corners" value={look.radius} min={0} max={40} step={1} format={px} onChange={(radius) => set({ radius })} />
        <Slider label="Edge" value={look.ring} min={1} max={8} step={0.5} format={px} onChange={(ring) => set({ ring })} />
        <fieldset className="min-w-0">
          <legend className="mb-2 text-label text-ink-soft">Edge colours</legend>
          <div className="grid grid-cols-3 gap-2">
          <ColorField label="First" value={start} onChange={(color) => setCoat([color, middle, end])} />
          <ColorField label="Second" value={middle} onChange={(color) => setCoat([start, color, end])} />
          <ColorField label="Third" value={end} onChange={(color) => setCoat([start, middle, color])} />
          </div>
        </fieldset>
        <Segmented
          label="Font"
          value={look.font}
          onChange={(font) => set({ font })}
          options={[
            { value: 'page', label: 'Yours' },
            { value: 'mono', label: 'Mono' },
            { value: 'serif', label: 'Serif' },
          ]}
        />
        <Segmented label="Density" value={look.density} onChange={(density) => set({ density })} options={densityOptions} />
        <SpringControls value={look.spring} onChange={(spring) => set({ spring })} />
        <Button tone="outline" size="sm" className="justify-self-start" onClick={() => setLook(defaultLook)}>
          Reset to defaults
        </Button>
      </form>
      <div className="min-w-0 max-lg:contents lg:flex lg:flex-col lg:gap-5 lg:p-5">
        <LookStage look={look} world={world} label="Activity preview" className="h-[clamp(360px,calc(100svh-240px),560px)] rounded-2xl max-lg:order-first max-lg:m-3 max-lg:h-[400px]" />
        <BuilderOutput output={output} onOutput={onOutput} code={lookCode(look, world)} prompt={lookPrompt(look, world)} file="app.tsx" />
      </div>
    </div>
  );
}
