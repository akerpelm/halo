import { toast } from 'halo-ui-react/toast';
import type { ReactNode } from 'react';
import { Button } from '../components/button';
import { CodeBlock } from '../components/code-block';
import { Link } from '../components/link';
import { DemoDrawer } from '../components/demo-drawer';
import { MaterialSample } from '../components/material-sample';
import { SpringCurve } from '../components/spring-curve';
import { WhySprings } from '../components/why-springs';
import { coats, motions, springChoices } from '../lib/build';
import { demos, newDemos } from '../lib/demo-toasts';
import { defaultDrawerConfig } from '../lib/config';
import { reactPeer, sizes } from '../lib/package-facts';
import { worlds } from '../lib/worlds';
import { drawerParts, drawerRootProps, selectors, toastFunctions, toastOptions, toasterGroups, tokens } from './api';
import { Plaque } from './plaque';
import { PropTable } from './prop-table';
import { activityPage } from './pages-activity';
import { requestsPage } from './pages-requests';
import { popoverPage, swipePage } from './pages-components';
import { accessibilityPage, nextjsPage } from './pages-guides';
import { migrateSonnerPage, migrateVaulPage } from './pages-migrate';
import { recipes } from './recipes';
import { C, H2, H3, List, Note, P } from './prose';

export type DocPage = {
  slug: string;
  title: string;
  lede: string;
  sections: ReadonlyArray<{ id: string; title: string }>;
  body: () => ReactNode;
};

const docLink = 'text-ink underline decoration-line underline-offset-4 hover:decoration-ink';

function Try({ children }: { children: ReactNode }) {
  return <div className="my-4 flex flex-wrap gap-2">{children}</div>;
}

const gettingStarted: DocPage = {
  slug: 'getting-started',
  title: 'Getting started',
  lede: 'Install the package, then show your first background job.',
  sections: [
    { id: 'install', title: 'Install' },
    { id: 'first-job', title: 'Your first job' },
    { id: 'more', title: 'Add the other components' },
    { id: 'requirements', title: 'Requirements and sizes' },
  ],
  body: () => (
    <>
      <H2 id="install">Install</H2>
      <CodeBlock label="terminal" code="npm i halo-ui-react" />
      <H2 id="first-job">Your first job</H2>
      <P>
        Import the stylesheet and render <C>{'<ActivityCapsule />'}</C> once, near the root. It stays hidden until a job starts.
      </P>
      <CodeBlock
        label="app.tsx"
        code={`import { ActivityCapsule } from 'halo-ui-react/activity';
import 'halo-ui-react/styles.css';

export function App() {
  return (
    <>
      <Routes />
      <ActivityCapsule />
    </>
  );
}`}
      />
      <P>
        Then wrap some work in <C>activity.run()</C>. This one waits three seconds, so you can see the capsule before you connect anything real.
      </P>
      <CodeBlock
        label="export-button.tsx"
        code={`import { activity } from 'halo-ui-react/activity';

const wait = () => new Promise((resolve) => setTimeout(resolve, 3000));

const exportReport = () =>
  activity.run('Exporting report', wait, {
    done: 'Report ready',
    failed: 'Export stopped',
  });

export function ExportButton() {
  return <button onClick={exportReport}>Export</button>;
}`}
      />
      <P>
        Next, swap the wait for{' '}
        <Link href="/docs/requests" className={docLink}>
          your own request
        </Link>
        . A failed job offers Try again, so set <C>retry: false</C> for work that must not run twice. Jobs can also{' '}
        <Link href="/docs/activity" className={docLink}>
          report progress and ask questions
        </Link>
        .
      </P>
      <H2 id="more">Add the other components</H2>
      <List
        items={[
          <>
            <Link href="/docs/toast" className={docLink}>
              Toast
            </Link>
            : news that needs no answer.
          </>,
          <>
            <Link href="/docs/drawer" className={docLink}>
              Drawer
            </Link>
            : a sheet from any edge of the screen.
          </>,
          <>
            <Link href="/docs/popover" className={docLink}>
              Popover
            </Link>
            : a small panel attached to a button.
          </>,
          <>
            <Link href="/docs/swipe" className={docLink}>
              Swipe actions
            </Link>
            : list rows that slide to show their buttons.
          </>,
        ]}
      />
      <H2 id="requirements">Requirements and sizes</H2>
      <List
        items={[
          `React ${reactPeer} or newer. No other dependencies.`,
          <>
            Using Next.js? Read{' '}
            <Link href="/docs/nextjs" className={docLink}>
              Next.js and SSR
            </Link>
            .
          </>,
          <>
            Using Tailwind? Import the stylesheet{' '}
            <Link href="/docs/customize#tailwind" className={docLink}>
              into a layer
            </Link>
            .
          </>,
          `Each component has its own import: Activity ${sizes.activity} kB, Toast ${sizes.toast} kB, Drawer ${sizes.drawer} kB, Popover ${sizes.popover} kB, Swipe ${sizes.swipe} kB. Styles are ${sizes.styles} kB. All minified and gzipped.`,
        ]}
      />
    </>
  ),
};

const toastPage: DocPage = {
  slug: 'toast',
  title: 'Toast',
  lede: 'Short messages for news that needs no answer.',
  sections: [
    { id: 'api', title: 'Calling toast()' },
    { id: 'options', title: 'Options' },
    { id: 'toaster', title: 'Toaster props' },
    { id: 'extra-types', title: 'Undo, stream, launch, group' },
    { id: 'accessibility', title: 'Pausing and dismissing' },
  ],
  body: () => (
    <>
      <H2 id="api">Calling toast()</H2>
      <P>
        Render <C>{'<Toaster />'}</C> once near the root, then call <C>toast()</C> from anywhere, including outside React.
      </P>
      <CodeBlock
        label="app.tsx"
        code={`import { Toaster, toast } from 'halo-ui-react/toast';
import 'halo-ui-react/styles.css';

<Toaster />

toast.success('Invite sent', { description: 'They will get an email shortly' });`}
      />
      <Try>
        <Button size="sm" tone="primary" onClick={(event) => demos.success(event.currentTarget)}>
          Show a toast
        </Button>
      </Try>
      <PropTable rows={toastFunctions} caption="toast functions" nameLabel="Function" />
      <CodeBlock
        label="examples.ts"
        code={`toast.promise(save(), {
  loading: 'Saving…',
  success: 'Saved',
  error: 'Could not save',
});

const id = toast.loading('Exporting');
toast.update(id, 'Export ready', { type: 'success' });`}
      />
      <Try>
        <Button size="sm" onClick={() => demos.promise()}>
          Promise
        </Button>
        <Button size="sm" onClick={() => demos.update()}>
          Update in place
        </Button>
        <Button size="sm" onClick={() => demos.error()}>
          Error with action
        </Button>
      </Try>
      <H2 id="options">Options</H2>
      <Plaque id="toast-options" title="Toast options" count={toastOptions.length}>
        <PropTable rows={toastOptions} caption="Toast options" nameLabel="Option" />
      </Plaque>
      <H2 id="toaster">Toaster props</H2>
      {toasterGroups.map((g) => (
        <Plaque key={g.id} id={`toaster-${g.id}`} title={g.title} count={g.rows.length}>
          <PropTable rows={g.rows} caption={`Toaster props: ${g.title}`} />
        </Plaque>
      ))}
      <Note title="Using view transitions?">
        Glass inside an element with a <C>view-transition-name</C> stops blurring the page. Don’t name an element that contains the Toaster. To hold the stack still during a
        transition, name it only while one runs: <C>{'html:active-view-transition .halo-toaster { view-transition-name: toaster; }'}</C>.
      </Note>
      <H2 id="extra-types">Undo, stream, launch, group</H2>
      <CodeBlock
        label="examples.tsx"
        code={`toast.undo('Conversation archived', { onUndo: restore });

await toast.stream(reply, { title: 'Summarising…', success: 'Summary ready' });

<button onClick={(e) => toast('Saved', { from: e.currentTarget })}>Save</button>

toast.success('File uploaded', { group: 'uploads' });`}
      />
      <Try>
        <Button size="sm" onClick={(event) => newDemos.launch(event.currentTarget)}>
          Launch
        </Button>
        <Button size="sm" onClick={() => newDemos.stream()}>
          Stream
        </Button>
        <Button size="sm" onClick={() => newDemos.undo()}>
          Undo
        </Button>
        <Button size="sm" onClick={() => newDemos.group()}>
          Group
        </Button>
      </Try>
      <H2 id="accessibility">Pausing and dismissing</H2>
      <P>
        Timers pause while someone hovers, focuses or touches the stack, and while the tab is hidden. People dismiss a toast by swiping it toward the nearest edge, with its close
        button, or with <C>Esc</C>. The shortcuts and announcements are on the{' '}
        <Link href="/docs/accessibility" className={docLink}>
          Accessibility
        </Link>{' '}
        page.
      </P>
    </>
  ),
};

const drawerPage: DocPage = {
  slug: 'drawer',
  title: 'Drawer',
  lede: 'A sheet from any edge, built on the native <dialog>. It opens above everything, so it needs no portal or z-index.',
  sections: [
    { id: 'anatomy', title: 'Anatomy' },
    { id: 'root', title: 'Root props' },
    { id: 'parts', title: 'Parts' },
    { id: 'detents', title: 'Snap points' },
    { id: 'recess', title: 'Pushing the page back' },
  ],
  body: () => (
    <>
      <H2 id="anatomy">Anatomy</H2>
      <CodeBlock
        label="share-sheet.tsx"
        code={`import { Drawer } from 'halo-ui-react/drawer';

<Drawer.Root snapPoints={[0.45, 0.92]}>
  <Drawer.Trigger>Share</Drawer.Trigger>
  <Drawer.Content>
    <Drawer.Handle />
    <Drawer.Title>Share project</Drawer.Title>
    <Drawer.Description>Anyone with the link can view.</Drawer.Description>
    <Drawer.Scroll>{/* long content */}</Drawer.Scroll>
    <Drawer.Close>Done</Drawer.Close>
  </Drawer.Content>
</Drawer.Root>`}
      />
      <Try>
        <DemoDrawer trigger="Open a drawer" size="sm" tone="primary" />
      </Try>
      <P>
        In a Next.js server component, <C>{'<Drawer.Root>'}</C> fails. Use the named exports instead: <C>DrawerRoot</C>, <C>DrawerTrigger</C> and so on.{' '}
        <Link href="/docs/nextjs#drawers" className={docLink}>
          See the example
        </Link>
        .
      </P>
      <H2 id="root">Root props</H2>
      <Plaque id="drawer-root" title="Drawer.Root" count={drawerRootProps.length}>
        <PropTable rows={drawerRootProps} caption="Drawer.Root props" />
      </Plaque>
      <H2 id="parts">Parts</H2>
      <Plaque id="drawer-parts" title="Parts">
        <PropTable rows={drawerParts} caption="Drawer parts" nameLabel="Part" />
      </Plaque>
      <H2 id="detents">Snap points</H2>
      <P>
        Snap points are the sizes the drawer can rest at: viewport fractions or pixel strings, smallest first. It opens at the first one unless you set <C>defaultSnapPoint</C>. A
        flick carries it to the snap point nearest where the flick would coast to.
      </P>
      <CodeBlock label="snap-points.tsx" code={`<Drawer.Root snapPoints={[0.28, 0.6, '720px']} defaultSnapPoint={0.6}>`} />
      <Try>
        <DemoDrawer trigger="Two sizes" size="sm" />
        <DemoDrawer trigger="Three sizes" size="sm" config={{ ...defaultDrawerConfig, snapPoints: 'three' }} />
        <DemoDrawer trigger="Side panel" size="sm" config={{ ...defaultDrawerConfig, side: 'right', snapPoints: 'none', recess: false }} />
        <DemoDrawer trigger="Must choose" size="sm" tone="outline" config={{ ...defaultDrawerConfig, snapPoints: 'none', dismissible: false }} />
      </Try>
      <H2 id="recess">Pushing the page back</H2>
      <P>
        Add <C>data-halo-recess</C> to your app's outermost wrapper and pass <C>recess</C>. The page shrinks back while the drawer is open.
      </P>
      <CodeBlock
        label="layout.tsx"
        code={`<div data-halo-recess>{children}</div>

<Drawer.Root recess={{ depth: 0.06, bounce: 0.42 }}>`}
      />
    </>
  ),
};

const worldsPage: DocPage = {
  slug: 'worlds',
  title: 'Worlds',
  lede: 'A world is a theme for the glass: its surface, blur, edge, shadow and text colours. Pick one with a prop.',
  sections: [
    { id: 'choosing', title: 'Choosing a world' },
    { id: 'all-worlds', title: 'All nine' },
    { id: 'intent', title: 'Colour by type' },
    { id: 'coats', title: 'Edge colours' },
  ],
  body: () => (
    <>
      <H2 id="choosing">Choosing a world</H2>
      <CodeBlock label="app.tsx" code={`<Toaster world="partition" />\n<Drawer.Root world="partition">`} />
      <H2 id="all-worlds">All nine</H2>
      <div className="my-6 grid gap-x-6 gap-y-8 sm:grid-cols-2">
        {worlds.map((w) => (
          <figure key={w.value} className="m-0">
            <MaterialSample world={w.value} />
            <figcaption className="mt-3">
              <span className="font-display text-title font-semibold">{w.name}</span>
              <code className="ml-2 text-label text-ink-faint">{w.value}</code>
              <span className="mt-1 block text-ui leading-[1.55] text-ink-soft">{w.line}</span>
            </figcaption>
          </figure>
        ))}
      </div>
      <H2 id="intent">Colour by type</H2>
      <P>
        <C>intent</C> colours each toast by its type. <C>tint</C> washes the glass, <C>edge</C> colours the edge, and <C>glow</C> casts coloured light.
      </P>
      <CodeBlock label="app.tsx" code={`<Toaster intent="edge" icons={false} />`} />
      <H2 id="coats">Edge colours</H2>
      <P>
        The Dichroic edge blends three colours. Change them with <C>coat</C>:
      </P>
      <CodeBlock label="app.tsx" code={`<Toaster coat={${JSON.stringify(coats.ember.colors)}} />`} />
    </>
  ),
};

const motionPage: DocPage = {
  slug: 'motion',
  title: 'Motion',
  lede: 'Pick how toasts enter, and how fast and bouncy everything moves.',
  sections: [
    { id: 'entrances', title: 'Entrances and exits' },
    { id: 'springs', title: 'Speed and bounce' },
    { id: 'custom', title: 'Set your own' },
    { id: 'reduced', title: 'Reduced motion' },
    { id: 'why', title: 'Why not a fixed curve' },
    { id: 'engine', title: 'Use springs in your own code' },
  ],
  body: () => (
    <>
      <H2 id="entrances">Entrances and exits</H2>
      <PropTable rows={motions.map((m) => ({ name: m.value, type: 'motion', description: m.line }))} caption="Motion styles" nameLabel="motion" />
      <P>Each exit is its entrance in reverse, without bounce.</P>
      <H2 id="springs">Speed and bounce</H2>
      <P>
        Every component takes a <C>spring</C> prop. Start with a preset.
      </P>
      <div className="my-6 grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-4">
        {springChoices.map((s) => (
          <figure key={s.value} className="m-0">
            <SpringCurve spring={s.value} />
            <figcaption className="mt-1 font-mono text-label text-ink">{s.value}</figcaption>
          </figure>
        ))}
      </div>
      <H2 id="custom">Set your own</H2>
      <P>
        Give a duration in seconds and a bounce from 0 to about 0.5, or the physical constants.
      </P>
      <CodeBlock label="app.tsx" code={`<Toaster spring={{ duration: 0.3, bounce: 0.2 }} />\n<Toaster spring={{ stiffness: 520, damping: 30, mass: 1 }} />`} />
      <H2 id="reduced">Reduced motion</H2>
      <P>
        You don't need to do anything. With <C>prefers-reduced-motion</C>, toasts and popovers fade, and everything else changes place without animating.
      </P>
      <H2 id="why">Why not a fixed curve</H2>
      <P>
        A spring starts from the speed things are already moving at; a fixed curve ignores it.
      </P>
      <div className="my-6">
        <WhySprings />
      </div>
      <H2 id="engine">Use springs in your own code</H2>
      <P>The springs have their own import, at {sizes.spring} kB.</P>
      <CodeBlock
        label="pane.ts"
        code={`import { createSpringValue, createVelocityTracker, resolveSpring } from 'halo-ui-react/spring';

const tracker = createVelocityTracker();
const x = createSpringValue(0, resolveSpring('pop'), (v) => {
  el.style.transform = \`translateX(\${v}px)\`;
});

el.onpointermove = (event) => tracker.add(event.clientX);
el.onpointerup = () => x.to(240, { velocity: tracker.velocity() });`}
      />
    </>
  ),
};

const customizePage: DocPage = {
  slug: 'customize',
  title: 'Customize',
  lede: 'Write your own world, change a built-in one, or style any part with Tailwind.',
  sections: [
    { id: 'write', title: 'Write a world' },
    { id: 'extend', title: 'Change a built-in world' },
    { id: 'tailwind', title: 'Tailwind' },
    { id: 'tokens', title: 'Tokens' },
    { id: 'selectors', title: 'Selectors and states' },
  ],
  body: () => (
    <>
      <H2 id="write">Write a world</H2>
      <P>
        A world is one CSS selector. Pick a name, set the tokens, and pass the name to <C>world</C>. Your selector wins over Halo's.
      </P>
      <CodeBlock
        label="midnight.css"
        code={`[data-halo-world='midnight'] {
  color-scheme: dark;
  --halo-surface: oklch(24% 0.06 278 / 0.74);
  --halo-surface-solid: oklch(21% 0.06 278);
  --halo-fg: oklch(96% 0.02 280);
  --halo-fg-muted: oklch(80% 0.05 280);
  --halo-blur: 24px;
  --halo-radius: 14px;
  --halo-world-edge: linear-gradient(to bottom,
    oklch(82% 0.12 290 / 0.65), oklch(62% 0.16 305 / 0.18));
  --halo-shadow: 0 22px 44px -22px oklch(22% 0.12 285 / 0.75);
}`}
      />
      <Try>
        <Button size="sm" tone="primary" onClick={() => toast.success('Midnight, from plain CSS', { toasterId: 'custom', description: 'One selector in this site’s stylesheet' })}>
          Fire a Midnight toast
        </Button>
      </Try>
      <H2 id="extend">Change a built-in world</H2>
      <CodeBlock
        label="extend.css"
        code={`[data-halo-world='dichroic'] {
  --halo-coat-a: oklch(78% 0.16 150);
  --halo-radius: 12px;
}`}
      />
      <P>Or change one instance:</P>
      <CodeBlock label="app.tsx" code={`<Toaster className="[--halo-blur:8px]" />`} />
      <H2 id="tailwind">Tailwind</H2>
      <P>
        Import the stylesheet into a layer so your utilities win. Then use <C>classNames</C> for parts of every toast, or <C>className</C> for one toast.
      </P>
      <CodeBlock
        label="app.css"
        code={`@import 'tailwindcss';
@import 'halo-ui-react/styles.css' layer(components);`}
      />
      <CodeBlock
        label="app.tsx"
        code={`<Toaster
  classNames={{
    title: 'tracking-tight',
    action: 'bg-emerald-600 text-white',
  }}
/>

toast('Saved', { className: 'ring-2 ring-emerald-500/40' });`}
      />
      <H2 id="tokens">Tokens</H2>
      <Plaque id="token-list" title="Tokens">
        <PropTable rows={tokens} caption="Design tokens" nameLabel="Token" />
      </Plaque>
      <H2 id="selectors">Selectors and states</H2>
      <P>
        Don't override <C>transform</C>, <C>opacity</C> or <C>transition</C> on toasts or drawer panels. Halo sets them while things move.
      </P>
      <Plaque id="selector-list" title="Selectors and states">
        <PropTable rows={selectors} caption="Selectors" nameLabel="Selector" />
      </Plaque>
    </>
  ),
};

const agentsPage: DocPage = {
  slug: 'agents',
  title: 'For agents',
  lede: 'Give your coding agent one file, or paste a prompt.',
  sections: [
    { id: 'llms', title: 'llms.txt' },
    { id: 'markdown', title: 'Any page as Markdown' },
    { id: 'recipes', title: 'Prompts' },
    { id: 'your-agent', title: 'Show your own agent’s work' },
  ],
  body: () => (
    <>
      <H2 id="llms">llms.txt</H2>
      <P>
        <a href="/llms.txt" className={docLink}>
          /llms.txt
        </a>{' '}
        has the whole API and the rules to follow, in plain text.
      </P>
      <H2 id="markdown">Any page as Markdown</H2>
      <P>
        Add <C>.md</C> to the address of any docs page, or press Copy page at the top.
      </P>
      <H2 id="recipes">Prompts</H2>
      <P>
        Copy the one that matches the job. The{' '}
        <Link href="/playground" className={docLink}>
          playground
        </Link>{' '}
        also writes a prompt for whatever you design there.
      </P>
      {recipes.map((r) => (
        <section key={r.id} id={r.id} className="scroll-mt-32 lg:scroll-mt-24">
          <H3>{r.title}</H3>
          <P className="mt-0 mb-3">{r.when}</P>
          <CodeBlock label={`${r.id.replace('recipe-', '')}.md`} wrap copyLabel="Copy prompt" code={r.prompt()} />
        </section>
      ))}
      <H2 id="your-agent">Show your own agent’s work</H2>
      <P>
        If your product runs an agent, show its steps, questions and results{' '}
        <Link href="/docs/activity#agents" className={docLink}>
          as an activity job
        </Link>
        .
      </P>
    </>
  ),
};

export const docPages: readonly DocPage[] = [
  gettingStarted,
  nextjsPage,
  migrateSonnerPage,
  migrateVaulPage,
  activityPage,
  requestsPage,
  toastPage,
  drawerPage,
  popoverPage,
  swipePage,
  worldsPage,
  motionPage,
  customizePage,
  accessibilityPage,
  agentsPage,
];
