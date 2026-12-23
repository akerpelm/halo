import type { HaloWorld, HaloWorldName } from 'halo-ui-react';

export const worlds: ReadonlyArray<{ value: HaloWorld; name: string; line: string }> = [
  { value: 'dichroic', name: 'Dichroic', line: 'Clear glass with a coloured edge that shifts as it moves.' },
  { value: 'partition', name: 'Partition', line: 'Etched glass with a thin grey edge and no colour. Suits dense tools.' },
  { value: 'smoked', name: 'Smoked', line: 'Bronze glass that stays dark on any page. Suits photos and video.' },
  { value: 'vapor', name: 'Vapor', line: 'The most blurred, with an edge you can barely see.' },
  { value: 'crystal', name: 'Crystal', line: 'Clear glass with a pale edge and little blur.' },
  { value: 'ink', name: 'Ink', line: 'Solid, with no blur. The cheapest to render.' },
  { value: 'opal', name: 'Opal', line: 'Milky glass whose whole surface changes colour as it moves.' },
  { value: 'mercury', name: 'Mercury', line: 'A chrome edge with a highlight that slides as it moves.' },
  { value: 'vellum', name: 'Vellum', line: 'Matte film with a thin line printed inside the edge.' },
];

export const customWorlds: ReadonlyArray<{ value: string; name: string; line: string }> = [
  { value: 'midnight', name: 'Midnight', line: 'An example written in this site’s CSS. It is not in the library.' },
];

export const allWorlds = [...worlds, ...customWorlds];

export const worldName = (world: HaloWorldName) =>
  allWorlds.find((w) => w.value === world)?.name ?? world;

export const themeFor = <T extends string>(world: HaloWorldName, theme: T): T | 'dark' =>
  customWorlds.some((w) => w.value === world) ? 'dark' : theme;
