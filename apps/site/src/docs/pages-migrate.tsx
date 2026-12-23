import { CodeBlock } from '../components/code-block';
import { CompareTable } from '../components/compare-table';
import { vsSonner, vsVaul } from './comparisons';
import type { DocPage } from './pages';
import { C, H2, List, P } from './prose';
import { recipePrompt } from './recipes';

const sonnerMap: ReadonlyArray<readonly [string, string, string]> = [
  ['Calls', 'toast(), toast.success / error / warning / info / loading, toast.promise, toast.dismiss', 'The same. toast.promise returns your promise, not an id.'],
  ['Update in place', "toast('Done', { id })", "The same, or toast.update(id, 'Done', options)"],
  ['toast.message', "toast.message('Title', { description })", "toast('Title', { description })"],
  ['Per-toast options', 'description, action, duration, icon, id, dismissible, important, onDismiss, onAutoClose, toasterId, className', 'The same.'],
  ['Toaster props', 'position, expand, visibleToasts, gap, hotkey, id', 'The same.'],
  ['Colour by type', 'richColors', 'intent="tint", "edge" or "glow"'],
  ['Shared toast options', 'toastOptions={{ classNames, duration, className }}', 'classNames and duration on <Toaster>; className on each toast'],
  ['Offset', 'offset', 'offset, as a number of pixels'],
  ['Close button', 'closeButton', 'closeButton, on by default'],
  ['Theme', "theme (default 'light')", "theme (default 'system')"],
  ['Landmark name', 'containerAriaLabel', 'label'],
];

const sonnerGaps = [
  <>
    <C>toast.custom()</C> and <C>unstyled</C>. Title and description take any React node, and <C>classNames</C> styles each part.
  </>,
  <>
    The <C>cancel</C> button. A toast has one <C>action</C>. For undo, use <C>toast.undo()</C>.
  </>,
  <>
    <C>position</C> on a single toast. Send it to a second <C>{'<Toaster>'}</C> with <C>toasterId</C>.
  </>,
  <>
    <C>invert</C>, <C>dir</C>, <C>mobileOffset</C> and <C>swipeDirections</C>. Below 600px, toasts go full width. They always swipe toward the nearest edge.
  </>,
  <>
    The <C>icons</C> object. Halo's <C>icons</C> is on or off; use <C>icon</C> on a toast to replace one.
  </>,
  <>
    <C>toast.getHistory()</C>, <C>toast.getToasts()</C> and <C>useSonner()</C>. Use <C>toast.isActive(id)</C> to check one toast.
  </>,
];

const vaulMap: ReadonlyArray<readonly [string, string, string]> = [
  ['Parts', 'Root, Trigger, Content, Handle, Title, Description, Close', 'The same, plus Scroll for long content'],
  ['Portal and overlay', '<Drawer.Portal> and <Drawer.Overlay>', 'Delete both. The overlay is built in; <Drawer.Content overlay={false}> hides it.'],
  ['Root props', 'open, defaultOpen, onOpenChange, dismissible', 'The same.'],
  ['Edge', 'direction', 'side, with the same values'],
  ['Snap points', "snapPoints={[0.4, '355px', 1]}", 'The same, smallest first'],
  ['Active snap point', 'activeSnapPoint, setActiveSnapPoint', 'activeSnapPoint, onActiveSnapPointChange. Or defaultSnapPoint, to let the drawer keep track.'],
  ['Scale the page', 'shouldScaleBackground and [data-vaul-drawer-wrapper]', 'recess and [data-halo-recess]'],
];

const vaulGaps = [
  <>
    <C>modal={'{false}'}</C>. Halo's drawer is always modal, so the page behind it cannot be used while it is open.
  </>,
  <>
    <C>Drawer.NestedRoot</C> and <C>nested</C>. Nested drawers are not documented yet.
  </>,
  <>
    <C>handleOnly</C>, <C>closeThreshold</C>, <C>fadeFromIndex</C> and <C>snapToSequentialPoint</C>. Halo goes to the snap point nearest where the flick would coast to.
  </>,
  <>
    <C>onDrag</C>, <C>onRelease</C>, <C>onClose</C> and <C>onAnimationEnd</C>. Use <C>onOpenChange</C> and <C>onActiveSnapPointChange</C>.
  </>,
  <>
    <C>container</C>, <C>fixed</C>, <C>repositionInputs</C>, <C>noBodyStyles</C>, <C>setBackgroundColorOnScale</C>, <C>scrollLockTimeout</C> and{' '}
    <C>disablePreventScroll</C>. The page never scrolls while the drawer is open.
  </>,
];

export const migrateSonnerPage: DocPage = {
  slug: 'migrate/sonner',
  title: 'Migrate from Sonner',
  lede: 'Most toast() calls stay the same. You change the import and a few Toaster props.',
  sections: [
    { id: 'steps', title: 'What to change' },
    { id: 'mapping', title: 'Prop by prop' },
    { id: 'gaps', title: 'What does not carry over' },
    { id: 'behaviour', title: 'What behaves differently' },
    { id: 'prompt', title: 'Hand it to an agent' },
  ],
  body: () => (
    <>
      <H2 id="steps">What to change</H2>
      <CodeBlock label="terminal" code="npm i halo-ui-react" />
      <CodeBlock
        className="mt-4"
        label="layout.diff"
        code={`- import { Toaster, toast } from 'sonner';
+ import { Toaster, toast } from 'halo-ui-react/toast';
+ import 'halo-ui-react/styles.css';

- <Toaster richColors position="top-center" toastOptions={{ duration: 5000 }} />
+ <Toaster intent="tint" position="top-center" duration={5000} />

  toast.success('Invite sent', { description: 'They will get an email shortly' });`}
      />
      <P>
        Import the stylesheet once, at the root. Delete any CSS that overrides the toast <C>transform</C> or <C>transition</C>. Then fire a success, an error and a promise toast to check,
        and remove <C>sonner</C>.
      </P>
      <H2 id="mapping">Prop by prop</H2>
      <CompareTable caption="Sonner’s API, and what to use in Halo." them="Sonner" rows={sonnerMap} />
      <H2 id="gaps">What does not carry over</H2>
      <P>Halo has no direct equivalent for these. Check them before you switch.</P>
      <List items={sonnerGaps} />
      <H2 id="behaviour">What behaves differently</H2>
      <CompareTable caption="Checked against Sonner’s source." them="Sonner" rows={vsSonner} />
      <H2 id="prompt">Hand it to an agent</H2>
      <CodeBlock label="migrate-sonner.md" wrap copyLabel="Copy prompt" code={recipePrompt('recipe-sonner')} />
    </>
  ),
};

export const migrateVaulPage: DocPage = {
  slug: 'migrate/vaul',
  title: 'Migrate from Vaul',
  lede: 'The part names and snap points stay the same. You delete the portal and overlay, and rename three props. Vaul’s README says it is unmaintained.',
  sections: [
    { id: 'steps', title: 'What to change' },
    { id: 'mapping', title: 'Prop by prop' },
    { id: 'gaps', title: 'What does not carry over' },
    { id: 'behaviour', title: 'What behaves differently' },
    { id: 'prompt', title: 'Hand it to an agent' },
  ],
  body: () => (
    <>
      <H2 id="steps">What to change</H2>
      <CodeBlock label="terminal" code="npm i halo-ui-react" />
      <CodeBlock
        className="mt-4"
        label="share-sheet.diff"
        code={`- import { Drawer } from 'vaul';
+ import { Drawer } from 'halo-ui-react/drawer';
+ import 'halo-ui-react/styles.css';

- <Drawer.Root snapPoints={[0.45, 0.92]} shouldScaleBackground>
+ <Drawer.Root snapPoints={[0.45, 0.92]} recess>
    <Drawer.Trigger>Share</Drawer.Trigger>
-   <Drawer.Portal>
-     <Drawer.Overlay />
      <Drawer.Content>
        <Drawer.Handle />
        <Drawer.Title>Share project</Drawer.Title>
-       {links}
+       <Drawer.Scroll>{links}</Drawer.Scroll>
      </Drawer.Content>
-   </Drawer.Portal>
  </Drawer.Root>`}
      />
      <P>
        Import the stylesheet once, at the root. Keep a <C>Drawer.Title</C> in every drawer, because it names the dialog. When everything works, remove <C>vaul</C>.
      </P>
      <H2 id="mapping">Prop by prop</H2>
      <CompareTable caption="Vaul’s API, and what to use in Halo." them="Vaul" rows={vaulMap} />
      <H2 id="gaps">What does not carry over</H2>
      <P>Halo has no direct equivalent for these. Check them before you switch.</P>
      <List items={vaulGaps} />
      <H2 id="behaviour">What behaves differently</H2>
      <CompareTable caption="Checked against Vaul’s source." them="Vaul" rows={vsVaul} />
      <H2 id="prompt">Hand it to an agent</H2>
      <CodeBlock label="migrate-vaul.md" wrap copyLabel="Copy prompt" code={recipePrompt('recipe-vaul')} />
    </>
  ),
};
