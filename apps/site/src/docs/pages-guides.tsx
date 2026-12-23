import { CodeBlock } from '../components/code-block';
import { Link } from '../components/link';
import { GITHUB_URL } from '../lib/site';
import type { DocPage } from './pages';
import { C, H2, List, Note, P } from './prose';

const link = 'text-ink underline decoration-line underline-offset-4 hover:decoration-ink';

export const nextjsPage: DocPage = {
  slug: 'nextjs',
  title: 'Next.js and SSR',
  lede: 'Halo works in the App Router. Put the capsule and Toaster in the root layout, and call activity() and toast() from client code.',
  sections: [
    { id: 'layout', title: 'The root layout' },
    { id: 'drawers', title: 'Drawers in server components' },
    { id: 'server-actions', title: 'Toasts after a server action' },
    { id: 'recess', title: 'Pushing the page back' },
    { id: 'theme', title: 'Following your dark mode' },
  ],
  body: () => (
    <>
      <H2 id="layout">The root layout</H2>
      <P>
        A server component can render <C>{'<ActivityCapsule />'}</C> and <C>{'<Toaster />'}</C> directly. Import the stylesheet once, in the same file.
      </P>
      <CodeBlock
        label="app/layout.tsx"
        code={`import { ActivityCapsule } from 'halo-ui-react/activity';
import { Toaster } from 'halo-ui-react/toast';
import 'halo-ui-react/styles.css';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div data-halo-recess>{children}</div>
        <ActivityCapsule />
        <Toaster />
      </body>
    </html>
  );
}`}
      />
      <H2 id="drawers">Drawers in server components</H2>
      <P>
        In a server component, use the named parts.
      </P>
      <CodeBlock
        label="app/page.tsx"
        code={`import { DrawerRoot, DrawerTrigger, DrawerContent, DrawerHandle, DrawerTitle, DrawerScroll } from 'halo-ui-react/drawer';

export default function Page() {
  return (
    <DrawerRoot snapPoints={[0.45, 0.92]}>
      <DrawerTrigger>Share</DrawerTrigger>
      <DrawerContent>
        <DrawerHandle />
        <DrawerTitle>Share project</DrawerTitle>
        <DrawerScroll>https://haloui.dev</DrawerScroll>
      </DrawerContent>
    </DrawerRoot>
  );
}`}
      />
      <Note title="Seeing “Element type is invalid … got: undefined”?">
        That is <C>{'<Drawer.Root>'}</C> in a server component. Use the named parts above, or move the drawer into a file marked <C>'use client'</C>, where both forms work. Checked with
        Next.js 16.4.
      </Note>
      <H2 id="server-actions">Toasts after a server action</H2>
      <P>
        <C>toast()</C> runs in the browser, so call it from the client code that starts the action. If the action takes more than a few seconds, use{' '}
        <Link href="/docs/requests#server-actions" className={link}>
          activity
        </Link>{' '}
        instead.
      </P>
      <CodeBlock
        label="app/invite-button.tsx"
        code={`'use client';

import { toast } from 'halo-ui-react/toast';
import { sendInvite } from './actions';

export function InviteButton({ email }: { email: string }) {
  return (
    <button
      onClick={() =>
        toast.promise(sendInvite(email), {
          loading: 'Sending invite…',
          success: 'Invite sent',
          error: 'Could not send the invite',
        })
      }
    >
      Invite
    </button>
  );
}`}
      />
      <H2 id="recess">Pushing the page back</H2>
      <P>
        If you use the drawer’s <C>recess</C>, put <C>data-halo-recess</C> on the element that wraps your page, as in the layout above. Keep the capsule and Toaster outside it.
      </P>
      <H2 id="theme">Following your dark mode</H2>
      <P>
        Halo follows the system setting by default. If your app has its own switch, pass its resolved value as <C>theme</C>, from a client component. The capsule, popovers, drawers and
        swipe lists take the same prop.
      </P>
      <CodeBlock
        label="app/toaster.tsx"
        code={`'use client';

import { useTheme } from 'next-themes';
import { Toaster as HaloToaster } from 'halo-ui-react/toast';

export function Toaster() {
  const { resolvedTheme } = useTheme();
  return <HaloToaster theme={resolvedTheme === 'dark' ? 'dark' : 'light'} />;
}`}
      />
    </>
  ),
};

export const accessibilityPage: DocPage = {
  slug: 'accessibility',
  title: 'Accessibility',
  lede: 'What each component does for people who use a keyboard, a screen reader or reduced motion, and how it is tested.',
  sections: [
    { id: 'activity', title: 'Activity' },
    { id: 'toast', title: 'Toast' },
    { id: 'drawer', title: 'Drawer' },
    { id: 'popover', title: 'Popover' },
    { id: 'swipe', title: 'Swipe actions' },
    { id: 'preferences', title: 'Motion, transparency, contrast' },
    { id: 'targets', title: 'Touch targets' },
    { id: 'your-part', title: 'Your part' },
    { id: 'testing', title: 'How it is tested' },
  ],
  body: () => (
    <>
      <H2 id="activity">Activity</H2>
      <List
        items={[
          <>
            <C>Alt</C> + <C>J</C> moves focus to the capsule. <C>Esc</C> closes it, or puts a question aside.
          </>,
          'A question opens the capsule without moving focus, so it does not interrupt typing.',
          'Starts, questions and results are announced politely, and failures at once. Progress is not announced.',
          'To move the capsule without dragging, open the list and press Move.',
        ]}
      />
      <H2 id="toast">Toast</H2>
      <List
        items={[
          <>
            <C>Alt</C> + <C>T</C> moves focus to the newest toast. Change it with <C>hotkey</C>. Tab moves through toasts and their buttons.
          </>,
          <>
            <C>Esc</C> dismisses the focused toast, and so do <C>Delete</C> and <C>Backspace</C> when the toast itself has focus.
          </>,
          'Timers pause while the stack is hovered, focused or touched, and while the tab is hidden.',
          <>
            Messages are announced with their type first, such as “Error. Upload failed”. Errors interrupt. Use <C>important</C> to change that for one toast.
          </>,
          <>
            <C>toast.stream()</C> is announced once, when the text finishes. Repeats in a <C>group</C> are announced with their count.
          </>,
          <>
            Toasts past <C>visibleToasts</C> never block clicks or take focus.
          </>,
        ]}
      />
      <H2 id="drawer">Drawer</H2>
      <List
        items={[
          <>
            It is a native modal <C>{'<dialog>'}</C>. The browser keeps focus inside, and <C>Esc</C> closes it.
          </>,
          <>
            Focus moves into the panel, or to an element with <C>autofocus</C> or <C>data-autofocus</C>. It returns to the trigger on close.
          </>,
          <>
            <C>Drawer.Handle</C> is a button. Press it to open to the next snap point, or use the arrow keys to step toward open or closed.
          </>,
          <>
            With <C>dismissible={'{false}'}</C>, swiping, <C>Esc</C> and the overlay no longer close it. Add a button that does.
          </>,
        ]}
      />
      <H2 id="popover">Popover</H2>
      <P>
        It is a non-modal dialog. Focus moves into it on open. <C>Esc</C> or a click outside closes it, and <C>Esc</C> returns focus to the trigger.
      </P>
      <H2 id="swipe">Swipe actions</H2>
      <List
        items={[
          'Every action is a button. Tab reaches it without a swipe, and the row slides open to show it.',
          <>
            Inside <C>Swipe.Group</C>, focus moves to the next row when the focused one is removed. An action’s <C>announce</C> text is read out politely.
          </>,
        ]}
      />
      <H2 id="preferences">Motion, transparency, contrast</H2>
      <List
        items={[
          <>
            <C>prefers-reduced-motion</C>: toasts and popovers fade. The drawer, the capsule and swipe rows change place without animating.
          </>,
          <>
            <C>prefers-reduced-transparency</C> and <C>prefers-contrast: more</C>: the glass becomes solid. Browsers without <C>backdrop-filter</C> get the same solid surface.
          </>,
        ]}
      />
      <H2 id="targets">Touch targets</H2>
      <P>On touch screens, toast, activity and swipe buttons and the drawer handle respond over an area at least 44 px high, even where they look smaller. On a side drawer, the handle is 44 px wide.</P>
      <H2 id="your-part">Your part</H2>
      <List
        items={[
          'Never put information in a toast that exists nowhere else. Toasts disappear.',
          'Keep a Drawer.Title in every drawer, even if you hide it visually. It names the dialog.',
          <>
            Give <C>Popover.Popup</C> an <C>aria-label</C> if it has no title.
          </>,
          'Name the item in each swipe action’s label, such as “Archive invoice 1042”.',
          'Do not override transform, opacity or transition on Halo’s elements, or its reduced-motion, transparency and contrast handling.',
        ]}
      />
      <H2 id="testing">How it is tested</H2>
      <P>Every pull request runs these checks in Chromium:</P>
      <List
        items={[
          'axe-core (WCAG 2.2 AA and best practices) on the home page, the playground, and the Activity, Toast, Popover and Swipe pages, in light and dark. It also runs with an activity question open and with a popover open.',
          'A Tab walk through the same pages, which checks that every stop shows a focus ring.',
          'Text contrast on glass, in the nine built-in worlds and one custom world, in light and dark.',
          'Moving the capsule, opening and closing a popover, and reaching swipe actions, all from the keyboard.',
          'The capsule opening without animation under reduced motion.',
        ]}
      />
      <P>The library’s own tests run in a simulated browser. They cover:</P>
      <List
        items={[
          <>
            <strong>Activity:</strong> what is announced, and that a question does not take focus.
          </>,
          <>
            <strong>Toast:</strong> the type label screen readers get, and dismissing with <C>Esc</C>.
          </>,
          <>
            <strong>Drawer:</strong> its name and description, focus on open and close, closing on <C>Esc</C>, and the handle.
          </>,
          <>
            <strong>Popover:</strong> its name, and where focus goes.
          </>,
          <>
            <strong>Swipe:</strong> labelled buttons, what is announced, and focus after a row is removed.
          </>,
        ]}
      />
      <Note title="Not tested yet">
        Safari itself, real phones, and anyone using a screen reader. The only browser test that opens a drawer measures its handle. Firefox and WebKit are not part of the automatic checks: only Activity has been run
        in them, by hand.
      </Note>
      <Note title="Found a problem?">
        Open an issue on{' '}
        <a href={`${GITHUB_URL}/issues`} className={link}>
          GitHub
        </a>{' '}
        with the browser, the assistive technology, and what you expected to hear or reach. Accessibility bugs are fixed first.
      </Note>
    </>
  ),
};
