import { sizes } from './lib/package-facts';
import { SITE_URL } from './lib/site';

export type Route = {
  path: string;
  title: string;
  description: string;
  ogImage: string;
  ogAlt: string;
};

export type DocGroup = 'Start' | 'Migrate' | 'Components' | 'Style and motion' | 'More';

export type DocRoute = Route & { slug: string; name: string; group: DocGroup; markdown: string };

const doc = (group: DocGroup, slug: string, name: string, title: string, description: string): DocRoute => ({
  slug,
  name,
  group,
  path: `/docs/${slug}`,
  title,
  description,
  ogImage: `/og/docs-${slug.replace('/', '-')}.png`,
  ogAlt: title.replace(' · Halo', ''),
  markdown: `/docs/${slug}.md`,
});

export const homeRoute: Route = {
  path: '/',
  title: 'Halo: show people what’s still running, in React',
  description: 'A small React capsule for background work, such as uploads, exports and AI agents. It speaks up when a job finishes, fails or needs an answer.',
  ogImage: '/og/home.png',
  ogAlt: 'Halo: show people what’s still running, in React',
};

export const docsRoutes: readonly DocRoute[] = [
  doc(
    'Start',
    'getting-started',
    'Getting started',
    'Getting started · Halo',
    'Install halo-ui-react, render one ActivityCapsule, and show your first background job with activity.run().',
  ),
  doc(
    'Start',
    'nextjs',
    'Next.js and SSR',
    'Next.js App Router setup · Halo',
    "Where to put the capsule, Toaster and drawers in the App Router, how to show a toast after a server action, and how to follow your dark mode.",
  ),
  doc(
    'Migrate',
    'migrate/sonner',
    'Migrate from Sonner',
    'Sonner alternative: migrating to Halo · Halo',
    "Keep most of your toast() calls, change the import and a few Toaster props, and check the list of Sonner features that don't carry over.",
  ),
  doc(
    'Migrate',
    'migrate/vaul',
    'Migrate from Vaul',
    'Vaul alternative: migrating to Halo’s drawer · Halo',
    "Vaul is unmaintained. Halo's drawer keeps its part names and snap points: delete Portal and Overlay, rename three props, and check what doesn't carry over.",
  ),
  doc(
    'Components',
    'activity',
    'Activity',
    'Activity for React: progress, questions and retries · Halo',
    'Wrap async work in activity.run() to show it in one small capsule. Jobs can report progress, ask a question, wait for a typed reply and offer a retry.',
  ),
  doc(
    'Components',
    'requests',
    'Connect your requests',
    'Show fetch, axios and TanStack Query progress in React · Halo',
    'Code for showing requests from fetch, axios, TanStack Query and server actions in the capsule: working, finished, or failed with a retry.',
  ),
  doc(
    'Components',
    'toast',
    'Toast',
    'Toast for React: API and Toaster props · Halo',
    'Show short messages with toast(). Covers promises, undo, streaming text, and every option and Toaster prop.',
  ),
  doc(
    'Components',
    'drawer',
    'Drawer',
    'Drawer for React on the native dialog · Halo',
    'A bottom sheet or side panel built on the native dialog element, with snap points and no portal. Every prop and part.',
  ),
  doc(
    'Components',
    'popover',
    'Popover',
    'Popover for React on the native popover API · Halo',
    'A small panel that grows out of its trigger, on the native popover API with no positioning library. Props, parts and browser support.',
  ),
  doc(
    'Components',
    'swipe',
    'Swipe actions',
    'Swipe actions for React list rows · Halo',
    'Swipe a list row to show its actions, or all the way to run one. Every action is also a button, so it works from the keyboard.',
  ),
  doc(
    'Style and motion',
    'worlds',
    'Worlds',
    'Worlds: frosted-glass themes · Halo',
    'Nine glass themes for every Halo component. Pick one with a prop, colour toasts by type, or change the edge colours.',
  ),
  doc(
    'Style and motion',
    'motion',
    'Motion',
    'Motion: entrances, speed and reduced motion · Halo',
    `Pick one of six toast entrances, set speed and bounce, see what reduced motion changes, or use the ${sizes.spring} kB springs on their own.`,
  ),
  doc(
    'Style and motion',
    'customize',
    'Customize',
    'Customize: tokens, Tailwind and custom worlds · Halo',
    'Write your own theme in one CSS selector, change a built-in one, or style parts with Tailwind. Lists every token and selector.',
  ),
  doc(
    'More',
    'accessibility',
    'Accessibility',
    'Accessibility: keyboard, screen readers and reduced motion · Halo',
    'What each component announces, what the keyboard does, where focus moves, what reduced motion changes, and how it is tested.',
  ),
  doc(
    'More',
    'agents',
    'For agents',
    'For AI agents: llms.txt and prompts · Halo',
    'One llms.txt file with the whole API, and prompts to copy for background work, AI agents, toasts, drawers, and moving from Sonner or Vaul.',
  ),
];

export const docGroups = docsRoutes.reduce<{ group: DocGroup; routes: DocRoute[] }[]>((groups, route) => {
  const last = groups.at(-1);
  if (last?.group === route.group) last.routes.push(route);
  else groups.push({ group: route.group, routes: [route] });
  return groups;
}, []);

export const playgroundRoute: Route = {
  path: '/playground',
  title: 'Playground: design a capsule, toast or drawer · Halo',
  description: 'Design an activity capsule, toast, drawer, popover or swipe row, then copy the code or a prompt for your agent.',
  ogImage: '/og/playground.png',
  ogAlt: 'The Halo playground',
};

export const notFoundRoute: Route = {
  path: '/404',
  title: 'Page not found · Halo',
  description: 'This page does not exist. Try the docs or the playground.',
  ogImage: '/og/home.png',
  ogAlt: 'Halo',
};

export const routes: readonly Route[] = [homeRoute, ...docsRoutes, playgroundRoute];

export const absoluteUrl = (path: string) => (path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`);

export const docsSlugFor = (path: string): string | null => {
  if (path === '/docs' || path === '/docs/') return 'getting-started';
  return docsRoutes.find((r) => r.path === path)?.slug ?? null;
};

export const routeFor = (path: string): Route => {
  const slug = docsSlugFor(path);
  if (slug) return docsRoutes.find((r) => r.slug === slug) ?? notFoundRoute;
  return routes.find((r) => r.path === path) ?? notFoundRoute;
};
