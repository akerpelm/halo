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
import { sizes } from '../lib/package-facts';
import { worlds } from '../lib/worlds';
import { releaseSteps } from './comparisons';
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
  lede: 'Install the package, render one capsule, and show your first background job. Then add the other components as you need them.',
  sections: [
    { id: 'install', title: 'Install' },
    { id: 'styles', title: 'Add the styles' },
    { id: 'first-job', title: 'Your first job' },
    { id: 'first-toast', title: 'Your first toast' },
    { id: 'first-drawer', title: 'Your first drawer' },
    { id: 'requirements', title: 'Requirements' },
  ],
  body: () => (
    <>
      <H2 id="install">Install</H2>
      <CodeBlock label="terminal" code="npm i halo-ui-react" />
      <H2 id="styles">Add the styles</H2>
      <P>Import the stylesheet once, in your root layout or entry file.</P>
      <CodeBlock label="main.tsx" code={`import 'halo-ui-react/styles.css';`} />
      <Note title="Using Tailwind?">
        Import it into a cascade layer so your utilities win over the material: <C>@import 'halo-ui-react/styles.css' layer(components);</C>
      </Note>
      <H2 id="first-job">Your first job</H2>
      <P>
        Render <C>{'<ActivityCapsule />'}</C> once near the root. It stays hidden until a job starts.
      </P>
      <CodeBlock
        label="app.tsx"
        code={`import { ActivityCapsule } from 'halo-ui-react/activity';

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
        Then call <C>activity()</C> wherever the work happens. It does not need to be inside React.
      </P>
      <CodeBlock
        label="upload.ts"
        code={`import { activity } from 'halo-ui-react/activity';

export async function upload(files: File[]) {
  const job = activity('Uploading photos');
  for (const [i, file] of files.entries()) {
    await send(file);
    job.progress((i + 1) / files.length);
  }
  job.done('Photos uploaded');
}`}
      />
      <P>
        Jobs can also ask a question or offer a retry. See{' '}
        <Link href="/docs/activity" className={docLink}>
          Activity
        </Link>
        .
      </P>
      <H2 id="first-toast">Your first toast</H2>
      <P>
        For news that needs no answer, render <C>{'<Toaster />'}</C> once near the root, then call <C>toast()</C> from anywhere, including outside React.
      </P>
      <CodeBlock
        label="app.tsx"
        code={`import { Toaster, toast } from 'halo-ui-react/toast';

export function App() {
  return (
    <>
      <Routes />
      <Toaster />
    </>
  );
}

toast.success('Invite sent', { description: 'They will get an email shortly' });`}
      />
      <Try>
        <Button size="sm" tone="primary" onClick={(event) => demos.success(event.currentTarget)}>
          Show a toast
        </Button>
      </Try>
      <H2 id="first-drawer">Your first drawer</H2>
      <P>A drawer is a native dialog with a handle and detents. Always include a title; it labels the dialog.</P>
      <CodeBlock
        label="share-sheet.tsx"
        code={`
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
      <H2 id="requirements">Requirements</H2>
      <List
        items={[
          'React 18.2 or newer. No other dependencies.',
          'Every module starts with "use client", so it works in the Next.js App Router.',
          `Each component has its own import: Activity is ${sizes.activity} kB, Toast ${sizes.toast} kB and Drawer ${sizes.drawer} kB, minified and gzipped. Styles are ${sizes.styles} kB.`,
        ]}
      />
    </>
  ),
};

const toastPage: DocPage = {
  slug: 'toast',
  title: 'Toast',
  lede: 'Short messages for news that needs no answer. They stack, pause while someone is reading, and leave when flicked away.',
  sections: [
    { id: 'api', title: 'Calling toast()' },
    { id: 'options', title: 'Options' },
    { id: 'toaster', title: 'Toaster props' },
    { id: 'extra-types', title: 'Undo, stream, launch, group' },
    { id: 'accessibility', title: 'Keyboard and screen readers' },
  ],
  body: () => (
    <>
      <H2 id="api">Calling toast()</H2>
      <P>Every call returns the toast's id, so you can update or dismiss it later.</P>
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
      <P>Grouped by what they change. Every prop has its own link.</P>
      {toasterGroups.map((g) => (
        <Plaque key={g.id} id={`toaster-${g.id}`} title={g.title} count={g.rows.length}>
          <PropTable rows={g.rows} caption={`Toaster props: ${g.title}`} />
        </Plaque>
      ))}
      <Note title="Using view transitions?">
        A <C>view-transition-name</C> turns its element into a backdrop root, so frosted glass inside it stops blurring the page and toasts look see-through. Don’t name an
        element that contains the Toaster. If the stack must stay put during a transition, name it only while one runs:{' '}
        <C>{"html:active-view-transition .halo-toaster { view-transition-name: toaster; }"}</C>.
      </Note>
      <H2 id="extra-types">Undo, stream, launch, group</H2>
      <H3>Launch from the trigger</H3>
      <P>
        Pass <C>from</C> and the toast flies out of the element that caused it, then lands in the stack.
      </P>
      <CodeBlock label="save-button.tsx" code={`<button onClick={(e) => toast('Saved', { from: e.currentTarget })}>Save</button>`} />
      <H3>Streaming text</H3>
      <P>
        <C>toast.stream</C> accepts an AsyncIterable or a ReadableStream of strings, such as a model's reply. Screen readers hear it once, when it finishes.
      </P>
      <CodeBlock label="summary.ts" code={`await toast.stream(reply, { title: 'Summarising…', success: 'Summary ready' });`} />
      <H3>Undo with a countdown</H3>
      <CodeBlock label="archive.ts" code={`toast.undo('Conversation archived', { onUndo: restore });`} />
      <H3>Grouped repeats</H3>
      <CodeBlock label="upload.ts" code={`toast.success('File uploaded', { group: 'uploads' });`} />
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
      <H2 id="accessibility">Keyboard and screen readers</H2>
      <List
        items={[
          <>
            <C>Alt</C> + <C>T</C> focuses the newest toast. Tab moves through toasts and their buttons.
          </>,
          <>
            <C>Esc</C> dismisses the focused toast, and so do <C>Delete</C> and <C>Backspace</C> on the toast itself.
          </>,
          'Messages go through separate polite and assertive live regions, prefixed with their type. Errors interrupt.',
          'Timers pause while the stack is hovered, focused, or touched, and while the tab is hidden. Hidden toasts never count down.',
          'Toasts past the visible count are inert: they never block clicks or take focus.',
        ]}
      />
      <P>
        Everything else, from announcements to target sizes, is on the{' '}
        <Link href="/docs/accessibility" className={docLink}>
          Accessibility
        </Link>{' '}
        page. Coming from Sonner? See{' '}
        <Link href="/docs/migrate/sonner" className={docLink}>
          Migrate from Sonner
        </Link>
        , with how the two behave side by side.
      </P>
    </>
  ),
};

const drawerPage: DocPage = {
  slug: 'drawer',
  title: 'Drawer',
  lede: 'A sheet from any edge, built on the native <dialog>: top layer, focus trap, and Esc come from the platform.',
  sections: [
    { id: 'anatomy', title: 'Anatomy' },
    { id: 'root', title: 'Root props' },
    { id: 'parts', title: 'Parts' },
    { id: 'detents', title: 'Detents' },
    { id: 'recess', title: 'Pushing the page back' },
  ],
  body: () => (
    <>
      <H2 id="anatomy">Anatomy</H2>
      <CodeBlock
        label="anatomy.tsx"
        code={`<Drawer.Root>
  <Drawer.Trigger />
  <Drawer.Content>
    <Drawer.Handle />
    <Drawer.Title />
    <Drawer.Description />
    <Drawer.Scroll />
    <Drawer.Close />
  </Drawer.Content>
</Drawer.Root>`}
      />
      <P>
        Each part is also exported by name: <C>DrawerRoot</C>, <C>DrawerTrigger</C>, <C>DrawerContent</C>, <C>DrawerHandle</C>, <C>DrawerTitle</C>,{' '}
        <C>DrawerDescription</C>, <C>DrawerScroll</C> and <C>DrawerClose</C>. Use those in a Next.js server component; see{' '}
        <Link href="/docs/nextjs" className={docLink}>
          Next.js and SSR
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
      <H2 id="detents">Detents</H2>
      <P>
        Snap points are viewport fractions or pixel strings, smallest first. When you let go, Halo picks the detent nearest where your flick would coast to, and keeps moving at the speed you let go.
      </P>
      <CodeBlock label="detents.tsx" code={`<Drawer.Root snapPoints={[0.28, 0.6, '720px']} defaultSnapPoint={0.6}>`} />
      <List items={releaseSteps.map(([title, body]) => <><strong>{title}.</strong> {body}</>)} />
      <Try>
        <DemoDrawer trigger="Two detents" size="sm" />
        <DemoDrawer trigger="Three detents" size="sm" config={{ ...defaultDrawerConfig, snapPoints: 'three' }} />
        <DemoDrawer trigger="Side panel" size="sm" config={{ ...defaultDrawerConfig, side: 'right', snapPoints: 'none', recess: false }} />
        <DemoDrawer trigger="Must choose" size="sm" tone="outline" config={{ ...defaultDrawerConfig, snapPoints: 'none', dismissible: false }} />
      </Try>
      <H2 id="recess">Pushing the page back</H2>
      <P>
        Mark your app's outermost wrapper with <C>data-halo-recess</C> and pass <C>recess</C>. The page zooms out around the middle of the viewport on its own, bouncier spring.
      </P>
      <CodeBlock
        label="layout.tsx"
        code={`<div data-halo-recess>{children}</div>

<Drawer.Root recess={{ depth: 0.06, bounce: 0.42 }}>`}
      />
      <Note title="Why there is no portal">
        The native dialog renders in the browser's top layer, above everything, wherever it sits in your tree. No z-index fights, and focus is trapped by the platform.
      </Note>
      <P>
        Coming from Vaul? See{' '}
        <Link href="/docs/migrate/vaul" className={docLink}>
          Migrate from Vaul
        </Link>
        , with a prop-by-prop mapping and how the two behave side by side.
      </P>
    </>
  ),
};

const worldsPage: DocPage = {
  slug: 'worlds',
  title: 'Worlds',
  lede: 'A world is a complete material: surface, frost, edge, shadow, and type colours, in light and dark. Pick one with a prop.',
  sections: [
    { id: 'choosing', title: 'Choosing a world' },
    { id: 'all-worlds', title: 'All nine' },
    { id: 'intent', title: 'Colour by type' },
    { id: 'coats', title: 'Coat colours' },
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
        <C>intent</C> shows each toast's type in colour, so success and error read apart even with icons off: <C>tint</C> washes the glass, <C>edge</C> colours the edge ring, <C>glow</C> casts light in the type colour.
      </P>
      <CodeBlock label="app.tsx" code={`<Toaster intent="edge" icons={false} />`} />
      <H2 id="coats">Coat colours</H2>
      <P>
        The Dichroic edge is three coat colours. Recolour it with <C>coat</C>. The playground's palettes are a starting point:
      </P>
      <CodeBlock label="app.tsx" code={`<Toaster coat={${JSON.stringify(coats.ember.colors)}} />`} />
    </>
  ),
};

const motionPage: DocPage = {
  slug: 'motion',
  title: 'Motion',
  lede: 'Pick how toasts enter, tune how quickly things move, and see what changes for people who prefer less motion.',
  sections: [
    { id: 'entrances', title: 'Entrances and exits' },
    { id: 'springs', title: 'Speed and bounce' },
    { id: 'custom', title: 'Set your own' },
    { id: 'reduced', title: 'Reduced motion' },
    { id: 'why', title: 'Why not a fixed curve' },
    { id: 'engine', title: 'Using the engine' },
  ],
  body: () => (
    <>
      <H2 id="entrances">Entrances and exits</H2>
      <PropTable rows={motions.map((m) => ({ name: m.value, type: 'motion', description: m.line }))} caption="Motion styles" nameLabel="motion" />
      <P>Each exit plays its entrance in reverse, without bounce.</P>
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
        Describe a spring by how long it takes and how much it bounces, or by its physical constants.
      </P>
      <CodeBlock label="app.tsx" code={`<Toaster spring={{ duration: 0.3, bounce: 0.2 }} />\n<Toaster spring={{ stiffness: 520, damping: 30, mass: 1 }} />`} />
      <H2 id="reduced">Reduced motion</H2>
      <P>
        With <C>prefers-reduced-motion</C>, toasts fade instead of moving and the drawer jumps to its detents. Nothing is lost: every state change still happens.
      </P>
      <H2 id="why">Why not a fixed curve</H2>
      <P>
        Most interface motion runs a fixed curve over a fixed time, whatever your hand was doing. A spring starts from where things are and how fast they are moving. Throw the pane,
        then tap the lane while it is still moving.
      </P>
      <div className="my-6">
        <WhySprings />
      </div>
      <H2 id="engine">Using the engine</H2>
      <P>The spring solver is exported on its own, at {sizes.spring} kB.</P>
      <CodeBlock
        label="pane.ts"
        code={`import { createSpringValue, createVelocityTracker, resolveSpring } from 'halo-ui-react/spring';

const x = createSpringValue(0, resolveSpring('pop'), (v) => {
  el.style.transform = \`translateX(\${v}px)\`;
});
x.to(240, { velocity: tracker.velocity() });`}
      />
    </>
  ),
};

const customizePage: DocPage = {
  slug: 'customize',
  title: 'Customize',
  lede: 'A world is one CSS selector. Write your own, extend a built-in one, or style any part with Tailwind. No config file.',
  sections: [
    { id: 'write', title: 'Write a world' },
    { id: 'extend', title: 'Extend a world' },
    { id: 'tailwind', title: 'Tailwind' },
    { id: 'tokens', title: 'Tokens' },
    { id: 'selectors', title: 'Selectors and states' },
  ],
  body: () => (
    <>
      <H2 id="write">Write a world</H2>
      <P>Pick a name, set the tokens, and pass the name to <C>world</C>. Halo's own token rules have zero specificity, so your selector always wins.</P>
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
        <Button size="sm" tone="primary" onClick={() => toast.success('Midnight, from plain CSS', { toasterId: 'custom', description: 'One selector, nothing in the library' })}>
          Fire a Midnight toast
        </Button>
      </Try>
      <H2 id="extend">Extend a world</H2>
      <CodeBlock
        label="extend.css"
        code={`/* Change a built-in world everywhere */
[data-halo-world='dichroic'] {
  --halo-coat-a: oklch(78% 0.16 150);
  --halo-radius: 12px;
}`}
      />
      <P>Or change one instance with a Tailwind arbitrary property:</P>
      <CodeBlock label="app.tsx" code={`<Toaster className="[--halo-blur:8px]" />`} />
      <H2 id="tailwind">Tailwind</H2>
      <P>
        Import the stylesheet into a layer, then use <C>classNames</C> for every toast part, or <C>className</C> per toast.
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
      <Plaque id="selector-list" title="Selectors and states">
        <PropTable rows={selectors} caption="Selectors" nameLabel="Selector" />
      </Plaque>
    </>
  ),
};

const agentsPage: DocPage = {
  slug: 'agents',
  title: 'For agents',
  lede: 'Point your coding agent at one file, paste a recipe, and it has the whole API. Building an agent of your own? Show its work with Activity.',
  sections: [
    { id: 'llms', title: 'llms.txt' },
    { id: 'markdown', title: 'Any page as Markdown' },
    { id: 'recipes', title: 'Recipes' },
    { id: 'your-agent', title: 'Show your own agent’s work' },
    { id: 'nextjs', title: 'Next.js and SSR' },
    { id: 'rules', title: 'Rules for agents' },
    { id: 'playground', title: 'Prompts from the playground' },
  ],
  body: () => (
    <>
      <H2 id="llms">llms.txt</H2>
      <P>
        The whole API in one plain-text file: install, every prop, every rule. Every recipe below starts by pointing your agent at{' '}
        <a href="/llms.txt" className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink">
          /llms.txt
        </a>
        .
      </P>
      <H2 id="markdown">Any page as Markdown</H2>
      <P>
        Add <C>.md</C> to the address of any docs page, or press Copy page at the top of it, to give a model just that part.
      </P>
      <H2 id="recipes">Recipes</H2>
      <P>Copy the one that matches the job.</P>
      {recipes.map((r) => (
        <section key={r.id} id={r.id} className="scroll-mt-32 lg:scroll-mt-24">
          <H3>{r.title}</H3>
          <P className="mt-0 mb-3">{r.when}</P>
          <CodeBlock label={`${r.id.replace('recipe-', '')}.md`} wrap copyLabel="Copy prompt" code={r.prompt()} />
        </section>
      ))}
      <H2 id="your-agent">Show your own agent’s work</H2>
      <P>
        If your product has an agent in it, its searches, questions and results fit one activity job.{' '}
        <Link href="/docs/activity#agents" className={docLink}>
          See the example
        </Link>
        .
      </P>
      <H2 id="nextjs">Next.js and SSR</H2>
      <P>
        Put <C>{'<ActivityCapsule />'}</C> and <C>{'<Toaster />'}</C> in the root layout, compose drawers inside client components, and call <C>toast()</C> from client code. The{' '}
        <Link href="/docs/nextjs" className={docLink}>
          Next.js guide
        </Link>{' '}
        has the code.
      </P>
      <H2 id="rules">Rules for agents</H2>
      <List
        items={[
          'End every activity job with done, fail or dismiss. Say why it failed, and name buttons after what they do.',
          'Import the stylesheet once. Never restyle transform, opacity, or transition on Halo’s elements.',
          'Customize through CSS custom properties, classNames, or a world. Never through !important.',
          'Keep Drawer.Title in every drawer. Use Drawer.Description when there is supporting text.',
          'Never put information that exists nowhere else in a toast. Toasts disappear.',
          'Leave the reduced-motion, reduced-transparency, and higher-contrast handling alone. It is built in.',
        ]}
      />
      <H2 id="playground">Prompts from the playground</H2>
      <P>
        Every playground state turns into a prompt with exact code. Build the toast you want, switch the output to Agent prompt, and copy.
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
