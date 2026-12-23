import { CodeBlock } from '../components/code-block';
import { DemoPopover, PlacementPopovers } from '../components/demo-popover';
import { SwipePlayground } from '../components/demo-swipe';
import { popoverParts, popoverRootProps, swipeGroupProps, swipeParts } from './api';
import type { DocPage } from './pages';
import { Plaque } from './plaque';
import { PropTable } from './prop-table';
import { C, H2, List, P } from './prose';

export const popoverPage: DocPage = {
  slug: 'popover',
  title: 'Popover',
  lede: 'A small panel that grows out of the button that opens it. The page behind it stays usable.',
  sections: [
    { id: 'anatomy', title: 'Anatomy' },
    { id: 'root', title: 'Root props' },
    { id: 'parts', title: 'Parts' },
    { id: 'placement', title: 'Placement' },
    { id: 'platform', title: 'Closing and focus' },
    { id: 'support', title: 'Browser support' },
  ],
  body: () => (
    <>
      <H2 id="anatomy">Anatomy</H2>
      <CodeBlock
        label="share.tsx"
        code={`import { Popover } from 'halo-ui-react/popover';

<Popover.Root side="bottom" align="center">
  <Popover.Trigger>Share</Popover.Trigger>
  <Popover.Popup>
    <Popover.Title>Share “Spring launch”</Popover.Title>
    <Popover.Description>Anyone with the link can view.</Popover.Description>
    <button data-autofocus>Copy link</button>
    <Popover.Close>Done</Popover.Close>
  </Popover.Popup>
</Popover.Root>`}
      />
      <div className="my-4">
        <DemoPopover trigger="Share" />
      </div>
      <H2 id="root">Root props</H2>
      <Plaque id="popover-root" title="Popover.Root" count={popoverRootProps.length}>
        <PropTable rows={popoverRootProps} caption="Popover.Root props" />
      </Plaque>
      <H2 id="parts">Parts</H2>
      <Plaque id="popover-parts" title="Parts">
        <PropTable rows={popoverParts} caption="Popover parts" nameLabel="Part" />
      </Plaque>
      <H2 id="placement">Placement</H2>
      <P>
        Pick a <C>side</C> and an <C>align</C>. The popover flips to the opposite side when there is no room, and follows its trigger as the page scrolls. There is no arrow: the light
        on the edge marks where it attaches.
      </P>
      <div className="my-4">
        <PlacementPopovers />
      </div>
      <H2 id="platform">Closing and focus</H2>
      <List
        items={[
          <>
            <C>Esc</C>, a click outside, the trigger, or opening another popover closes it. A popover opened from inside another keeps its parent open.
          </>,
          'It also closes when its trigger scrolls out of view or behind something, such as a sticky header, unless someone is typing in it.',
          'Opening moves focus inside. Closing returns it to the trigger if it was inside.',
          <>
            Give every popover a name: a <C>Popover.Title</C>, or an <C>aria-label</C> on the popup.
          </>,
          'It opens above everything, so it needs no portal or z-index.',
        ]}
      />
      <H2 id="support">Browser support</H2>
      <P>
        Popover needs Chrome or Edge 114, Firefox 125, or Safari 17. In older browsers the trigger does nothing, so offer another way to anything important inside. Some newer browsers
        close it without the exit animation.
      </P>
    </>
  ),
};

export const swipePage: DocPage = {
  slug: 'swipe',
  title: 'Swipe actions',
  lede: 'Swipe a row to show its actions, or all the way to run one. Every action is also a button.',
  sections: [
    { id: 'anatomy', title: 'Anatomy' },
    { id: 'release', title: 'What a swipe does' },
    { id: 'group', title: 'Group props' },
    { id: 'parts', title: 'Parts' },
    { id: 'undo', title: 'Undo with a toast' },
    { id: 'access', title: 'Keyboard and screen readers' },
  ],
  body: () => (
    <>
      <H2 id="anatomy">Anatomy</H2>
      <CodeBlock
        label="inbox.tsx"
        code={`import { Swipe } from 'halo-ui-react/swipe';

<Swipe.Group aria-label="Invoices">
  {invoices.map((invoice) => (
    <Swipe.Root key={invoice.id}>
      <Swipe.Content>{invoice.client}</Swipe.Content>
      <Swipe.Actions side="end">
        <Swipe.Action aria-label={\`Flag invoice \${invoice.id}\`} onClick={() => flag(invoice)}>
          Flag
        </Swipe.Action>
        <Swipe.Action commit aria-label={\`Archive invoice \${invoice.id}\`} onClick={() => archive(invoice)}>
          Archive
        </Swipe.Action>
      </Swipe.Actions>
    </Swipe.Root>
  ))}
</Swipe.Group>`}
      />
      <div className="my-6 max-w-[440px]">
        <SwipePlayground />
      </div>
      <H2 id="release">What a swipe does</H2>
      <List
        items={[
          'A swipe or flick opens the row and shows its actions. A short one slides it closed again.',
          <>
            Keep swiping past the actions to run the one marked <C>commit</C>. The edge lights up when letting go will run it. A flick on a closed row only opens it.
          </>,
          <>
            With <C>fullSwipe={'{false}'}</C>, a swipe never runs an action. Use it when a mistake would be costly.
          </>,
          'A mostly vertical drag scrolls the page, and closes an open row.',
        ]}
      />
      <H2 id="group">Group props</H2>
      <Plaque id="swipe-group" title="Swipe.Group" count={swipeGroupProps.length}>
        <PropTable rows={swipeGroupProps} caption="Swipe.Group props" />
      </Plaque>
      <H2 id="parts">Parts</H2>
      <Plaque id="swipe-parts" title="Parts">
        <PropTable rows={swipeParts} caption="Swipe parts" nameLabel="Part" />
      </Plaque>
      <H2 id="undo">Undo with a toast</H2>
      <P>Swipes are easy to make by mistake. Remove the item straight away, then offer it back.</P>
      <CodeBlock
        label="archive.ts"
        code={`const archive = (invoice) => {
  setInvoices((all) => all.filter((item) => item.id !== invoice.id));
  toast.undo(\`Invoice \${invoice.id} archived\`, {
    onUndo: () => setInvoices((all) => restore(all, invoice)),
  });
};`}
      />
      <H2 id="access">Keyboard and screen readers</H2>
      <List
        items={[
          <>
            Name the item in each action's label, like <C>aria-label="Archive invoice 1042"</C>, so a list of Archive buttons can be told apart.
          </>,
          <>
            Set <C>announce</C> on an action to have its result read out.
          </>,
          <>
            Tab reaches every action, and the row slides open to show it. <C>Esc</C> closes the row and keeps focus on it.
          </>,
          <>
            A swipe, a click and the keyboard all run the same <C>onClick</C>.
          </>,
          'When the focused row is removed, focus moves to the row that takes its place, or to the last row.',
        ]}
      />
    </>
  ),
};
