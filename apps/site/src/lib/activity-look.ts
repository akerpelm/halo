import type { HaloDensity, HaloWorldName } from 'halo-ui-react';
import type { ActivityCapsuleProps, ActivityShape } from 'halo-ui-react/activity';
import type { CSSProperties } from 'react';
import { PRINCIPLES, type SpringSetting } from './config';
import { LLMS_URL } from './site';

export type Coat = readonly [string, string, string];

export type LookConfig = {
  shape: ActivityShape;
  size: number;
  width: number;
  radius: number;
  ring: number;
  coat: Coat | null;
  font: 'page' | 'mono' | 'serif';
  density: HaloDensity;
  spring: SpringSetting;
};

export const STANDARD_COAT: Coat = ['#00cedb', '#e14bd0', '#f8bd54'];

export const defaultLook: LookConfig = { shape: 'pill', size: 46, width: 388, radius: 29, ring: 2.5, coat: null, font: 'page', density: 'comfortable', spring: { duration: 0.34, bounce: 0 } };

export type LookPreset = { name: string; world: HaloWorldName; look: LookConfig };

export const lookPresets: readonly LookPreset[] = [
  { name: 'Standard', world: 'dichroic', look: defaultLook },
  { name: 'Circle', world: 'dichroic', look: { ...defaultLook, shape: 'circle', size: 52, ring: 3 } },
  { name: 'Candy', world: 'opal', look: { ...defaultLook, size: 58, ring: 5, radius: 34, coat: ['#ff6fcf', '#ffb454', '#6fd8ff'], spring: { duration: 0.45, bounce: 0.3 } } },
  { name: 'Terminal', world: 'ink', look: { ...defaultLook, size: 40, ring: 2, radius: 4, coat: ['#3ddc84', '#3ddc84', '#3ddc84'], font: 'mono', density: 'compact', spring: { duration: 0.2, bounce: 0 } } },
  { name: 'Paper', world: 'vellum', look: { ...defaultLook, ring: 1.5, radius: 10, coat: ['#c96f4a', '#8a5a44', '#c96f4a'], font: 'serif' } },
];

const FONTS = { page: undefined, mono: 'ui-monospace, monospace', serif: 'Georgia, serif' } as const;

function tokens(look: LookConfig): Record<string, string> {
  const list: Record<string, string> = {};
  if (look.size !== defaultLook.size) list['--halo-activity-size'] = `${look.size}px`;
  if (look.width !== defaultLook.width) list['--halo-activity-width'] = `${look.width}px`;
  if (look.ring !== defaultLook.ring) list['--halo-ring-width'] = `${look.ring}px`;
  if (look.radius < 16) list['--halo-activity-control-radius'] = `${look.radius}px`;
  return list;
}

export function lookProps(look: LookConfig): Pick<ActivityCapsuleProps, 'shape' | 'radius' | 'coat' | 'density' | 'spring' | 'style'> {
  return {
    shape: look.shape,
    radius: look.radius,
    coat: look.coat ?? undefined,
    density: look.density,
    spring: look.spring,
    style: { ...tokens(look), fontFamily: FONTS[look.font] } as CSSProperties,
  };
}

export function lookCode(look: LookConfig, world: HaloWorldName) {
  const { spring } = look;
  const styles = Object.entries(tokens(look)).map(([name, value]) => `    '${name}': '${value}',`);
  if (FONTS[look.font]) styles.push(`    fontFamily: '${FONTS[look.font]}',`);
  const attrs = [
    look.shape !== 'pill' && `shape="${look.shape}"`,
    world !== 'dichroic' && `world="${world}"`,
    look.density !== 'comfortable' && `density="${look.density}"`,
    look.radius !== defaultLook.radius && `radius={${look.radius}}`,
    look.coat && `coat={['${look.coat.join("', '")}']}`,
    (spring.duration !== defaultLook.spring.duration || spring.bounce !== 0) && `spring={{ duration: ${spring.duration}, bounce: ${spring.bounce} }}`,
    styles.length > 0 && `style={{\n${styles.join('\n')}\n  } as CSSProperties}`,
  ].filter((attr) => typeof attr === 'string');
  const element = attrs.length ? `<ActivityCapsule\n  ${attrs.join('\n  ')}\n/>` : '<ActivityCapsule />';
  const typeImport = styles.length > 0 ? "import type { CSSProperties } from 'react';\n" : '';
  return `${typeImport}import { ActivityCapsule } from 'halo-ui-react/activity';\nimport 'halo-ui-react/styles.css';\n\n${element}`;
}

export const lookPrompt = (look: LookConfig, world: HaloWorldName) => `Show this React app's background work with Halo Activity.

1. Install: npm i halo-ui-react
2. Render this once near the root of the app:

${lookCode(look, world)}

3. Where each long task starts, call const job = activity('Exporting report') from 'halo-ui-react/activity', then job.progress(), and end it with job.done(), job.fail() or job.dismiss().

${PRINCIPLES}

Full reference for agents: ${LLMS_URL}`;
