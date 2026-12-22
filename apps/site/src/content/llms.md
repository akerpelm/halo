# Halo (halo-ui-react)

> Activity, Toast, Drawer, Popover and Swipe actions for React {{react}}+, in frosted glass. No dependencies besides React. Activity shows background work in one capsule and lets a job ask a question or offer a retry; toasts announce through polite and assertive live regions and dismiss from the keyboard; the drawer is a native <dialog>; the popover uses the native popover attribute and CSS anchor positioning; swipe actions are real buttons with a keyboard path. Nine visual worlds: "dichroic" (default), "partition", "smoked", "vapor", "crystal", "ink", "opal", "mercury", "vellum", plus any you define in CSS.

Install: `npm i halo-ui-react`
Styles: import `halo-ui-react/styles.css` once (e.g. in your root layout or main entry).
Human docs: https://haloui.dev/docs/getting-started. Every docs page is also served as Markdown at its URL plus .md (for example https://haloui.dev/docs/toast.md); the full list is at the end of this file. Agent recipes: https://haloui.dev/docs/agents.
Source: https://github.com/akerpelm/halo (MIT).
Sizes, min+gzip: activity {{activity}} kB, toast {{toast}} kB, drawer {{drawer}} kB, popover {{popover}} kB, swipe {{swipe}} kB (each on its own), spring engine {{spring}} kB, styles.css {{styles}} kB. {{method}}
Entry points: `halo-ui-react/activity`, `halo-ui-react/toast`, `halo-ui-react/drawer`, `halo-ui-react/popover`, `halo-ui-react/swipe`, `halo-ui-react/spring`, or everything from `halo-ui-react`.
All components are client components (the bundle starts with 'use client').

## Activity

For work that is still running: uploads, exports, imports, AI agents. Render `<ActivityCapsule />` once near the app root. Wrap async work in `activity.run()` from anywhere, including outside React. Not for work of about a second: use a spinner on the button.

```tsx
import { ActivityCapsule, activity } from 'halo-ui-react/activity';

<ActivityCapsule />

const report = await activity.run('Exporting Q4 report', (job, signal) => exportReport({ signal }), {
  done: 'Q4 report ready',
  failed: 'Export stopped',
});

// When the work is not one function, finish the job yourself:
const job = activity('Writing 3 reminders', { onCancel: stop });
job.progress(0.4, '2 of 5 invoices read');
const ok = await job.ask('Send reminders to 3 clients?', { detail: 'They owe $4,135.', confirm: 'Send reminders', deny: 'Don’t send' });
if (ok) await sendAll();
job.done(ok ? '3 reminders sent' : 'Reminders not sent');
```

- activity.run(title, work(job, signal), { done, failed, detail, retry, signal }) → Promise<T>. Finishes or fails the job by itself and adds Cancel (aborts signal) and "Try again". done (required) and failed take a string, { title, detail, … }, or a function of the result or error. After a failure the promise stays pending until a later try works (resolves) or someone dismisses or cancels (rejects). Use retry: false for work that must not run twice, such as payments: it rejects at once. Inside work, job has update, progress, transfer, receive, ask and askText only.
- job.update(title, { detail }?). Rename the job as it moves to a new step.
- job.progress(value 0 to 1, detail?). Omit it, or pass undefined, when progress is unknown: the capsule then shows that it is working, and after five seconds how long it has been going.
- job.ask(question, { detail, facts, confirm, deny, emphasis, signal }) → Promise<boolean>. Opens the capsule. Resolves false if the job ends before anyone answers. facts ([{ label, value }]) lists exactly what is being approved. emphasis 'none' favours neither button. Aborting signal takes the question back.
- job.askText(question, { detail, facts, placeholder, suggestions, submit, signal }) → Promise<string | null>. Opens a text field. Resolves null if the job ends before anyone answers.
- job.fail(title, { detail, retry, retryLabel }). Opens the capsule. Retrying returns the job to running; keep using the same job.
- job.done(title, { detail, action: { label, onClick } }). Stays until cleared. job.dismiss() removes a job; activity.clear() clears finished ones.
- ActivityCapsule props: defaultPosition (default 'bottom-center'; six positions), position with onPositionChange (controlled), positions (where it may be dragged; [] keeps it still), contained (inside the nearest positioned ancestor), offset, hotkey (default Alt+J), label, spring, world, theme, density.
- Look: shape ('pill' default, or 'circle', which grows into words when someone is needed), radius (preset or px, max 40), coat ([c1, c2, c3] edge colours), icons ({ running, asking, failed, done }), labels (translate every built-in word), classNames ({ capsule, closed, card, title, detail, button, primaryButton, input }), renderClosed((summary) => ReactNode; no controls inside).
- CSS custom properties on `.halo-activity`: --halo-activity-size (46px), --halo-activity-width (388px), --halo-activity-radius (29px), --halo-activity-control-radius (999px, buttons and reply field), --halo-ring-width (2.5px), --halo-ring-track.
With the AI SDK, useChatActivity(chat, { title, step, approval, done, failed }) from 'halo-ui-react/activity' shows a useChat() result as one job, including tool approvals. Set sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithApprovalResponses on useChat so the agent carries on after an answer.

Connect requests like this. Do not write your own wrappers:
- fetch: `activity.run(title, async (job, signal) => job.receive(await fetch(url, { signal })).json(), { done, failed })`. job.receive throws on an error status and shows download progress when Content-Length is known. Read the body from what it returns.
- axios: pass `signal` and `onUploadProgress: job.transfer` (or onDownloadProgress) in the request config, inside activity.run.
- XMLHttpRequest: `request.upload.onprogress = job.transfer`.
- TanStack Query mutations: call `connectQueryClient(queryClient)` once in the browser, then set `meta: mutationActivity<Data, Variables>({ title, done, failed, detail, retry })` on each useMutation. Leave mutationFn alone. No Cancel and no percentage; if you need them, use activity.run inside mutationFn and no meta. Never use both on one mutation: it would show two jobs. Queries are not connected.
- Server actions: `activity.run(title, () => action(input), { done, failed })`. Cancel does not stop the server.
- Work that outlives the request: start it and poll its status inside one activity.run, passing real numbers to job.progress. Use retry: false if starting twice is unsafe.

For any other AI agent, start one job per run, update() at each step, and pass its questions to ask(). confirm and deny can be any two choices:

```ts
const job = activity('Searching the web', { onCancel: () => controller.abort() });
job.update('Reading 6 pages');
const first = await job.ask('Two dates are free. Which one?', { confirm: 'May 12', deny: 'May 19', emphasis: 'none' });
if (controller.signal.aborted) return; // ask() resolves false when a job is cancelled
job.done('Plan ready', { action: { label: 'Read the plan', onClick: open } });
```

Do not invent progress: leave progress() out when the amount of work is unknown. Ask before anything that sends, spends or deletes.
Always end a job with done, fail or dismiss. Name buttons after what they do, and say why a job failed. Use a toast for news that needs no answer.

## Toast

Render `<Toaster />` once near the app root. Call `toast()` from anywhere, including outside React.

```tsx
import { Toaster, toast } from 'halo-ui-react/toast';
import 'halo-ui-react/styles.css';

<Toaster />

toast('Draft saved');
toast.success('Invite sent', { description: 'They will get an email shortly' });
toast.error('Upload failed', { action: { label: 'Retry', onClick: retry } });
toast.warning('Storage almost full');
toast.info('New version available');
const id = toast.loading('Exporting…');          // never auto-dismisses
toast.update(id, 'Export ready', { type: 'success' }); // morphs in place
toast.promise(save(), { loading: 'Saving…', success: 'Saved', error: 'Could not save' });
toast.dismiss(id);   // or toast.dismiss() for all
toast.undo('Archived', { onUndo: restore });   // the countdown ring sits on the Undo button
await toast.stream(aiReply, { title: 'Summarising…', success: 'Summary ready' }); // AsyncIterable<string> or ReadableStream<string>
toast('Saved', { from: buttonRef });            // flies out of the trigger and lands in the stack
toast.success('File uploaded', { group: 'uploads' }); // repeats collapse into one toast with a springing count
toast.isActive(id);
```

toast(title, options) returns the toast id. `title` and `description` accept any ReactNode.

Toast options:
- id: string | number. Reusing an id updates that toast instead of adding one.
- type: 'default' | 'success' | 'error' | 'warning' | 'info' | 'loading'
- description: ReactNode
- icon: ReactNode (overrides the type icon)
- action: { label: ReactNode; onClick(event) }. The toast closes after the click unless you call event.preventDefault().
- duration: ms. Infinity keeps it open. Defaults to the Toaster's duration.
- dismissible: boolean (default true). When false: no swipe, no close button, no keyboard dismiss.
- important: boolean. Announce assertively. Defaults to true for errors only.
- toasterId: string. Target a specific <Toaster id="...">.
- className: string
- from: Element | Ref<Element>. Launch the toast out of the element that caused it.
- group: string. Repeats with the same group update one toast and bump its count.
- onDismiss(toast): user dismissed it (swipe, close button, keyboard, action).
- onAutoClose(toast): its timer ran out.

<Toaster> props (all optional):
- position: 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right' (default 'bottom-right')
- expand: boolean (default false). Keep the stack fanned out.
- visibleToasts: number (default 3)
- gap: number in px (default 12)
- duration: ms (default 5000)
- spring: 'snappy' | 'smooth' | 'bouncy' | 'gentle' | 'stiff' | 'pop' | 'jelly' | 'lazy' | { duration, bounce } | { stiffness, damping, mass } (default 'snappy')
- motion: 'rise' | 'fade' | 'drop' | 'hinge' | 'focus' | 'bloom' (default 'rise'). How toasts enter and leave. rise lifts in from the edge, fade is opacity only, drop falls in from above, hinge swings down from its top edge, focus pulls in from a blur, bloom grows out of a capsule. Reduced-motion users always get fade.
- icons: boolean (default true). Show the type icons.
- intent: 'tint' | 'edge' | 'glow' | false (default false). Show each toast's type in colour, so success and error read apart even with icons off. tint washes the glass, edge colours the edge ring, glow casts light in the type colour.
- coat: [string, string, string]. Override the three dichroic coat colours.
- world: 'dichroic' | 'partition' | 'smoked' | 'vapor' | 'crystal' | 'ink' | 'opal' | 'mercury' | 'vellum', or any custom world name (default 'dichroic'). opal: the whole surface turns iridescent as it moves. mercury: a chrome edge whose highlight slides with motion. vellum: matte drafting film with a printed rule. dichroic: clear with a coated, hue-shifting edge. partition: etched, neutral. smoked: bronze-tinted, always dark. vapor: most diffuse. crystal: clear and bevelled, little blur. ink: solid, no blur (cheapest to render).
- theme: 'light' | 'dark' | 'system' (default 'system')
- density: 'compact' | 'comfortable' | 'spacious' (default 'comfortable'). Padding, gaps, and type size move together.
- radius: 'square' | 'soft' | 'round' | 'pill' | number in px (default 'round', 18px). 'pill' gives capsule toasts.
- hotkey: string[] (default ['altKey', 'KeyT']). Focuses the stack.
- label: string (default 'Notifications'). Landmark name.
- closeButton: boolean (default true)
- timer: 'icon' | 'close' | 'edge' | false (default 'icon'). How time left is shown: the status icon's outline empties like a timer (toasts with no icon use 'close'), a ring around the close button, or the pane edge draining. All freeze while paused.
- offset: number in px from the viewport edge (default 24)
- contained: boolean. Position inside the nearest positioned ancestor instead of the viewport.
- id, className, style

Behavior worth knowing:
- Toasts past visibleToasts are hidden and inert: they never block clicks on the page behind them or take keyboard focus.
- Timers pause while the stack is hovered, focused, or touched, and while the tab is hidden. Toasts tucked behind the deck do not count down until they are visible.
- Swipe toward the nearest screen edge to dismiss. Dismissal is decided by where the flick would land, so a short fast flick works.
- Keyboard: the hotkey focuses the newest toast. Tab moves through toasts and their buttons. Esc dismisses the focused toast, and so do Delete and Backspace when the toast itself has focus.
- Screen readers: messages are announced through separate polite and assertive live regions, prefixed with the type ("Error:", "Success:").
- View transitions: a `view-transition-name` makes its element a backdrop root, so frosted glass inside it stops blurring the page. Never put a permanent `view-transition-name` on an element that contains the Toaster or a drawer. To keep the stack still during a transition, name it only while one runs: `html:active-view-transition .halo-toaster { view-transition-name: toaster; }`.

## Drawer

Compound components on the native <dialog> element (top layer, focus trap, Esc). No portal is needed.

```tsx
import { Drawer } from 'halo-ui-react/drawer';
import 'halo-ui-react/styles.css';

<Drawer.Root snapPoints={[0.45, 0.92]} recess>
  <Drawer.Trigger>Share</Drawer.Trigger>
  <Drawer.Content>
    <Drawer.Handle />
    <Drawer.Title>Share project</Drawer.Title>
    <Drawer.Description>Anyone with the link can view.</Drawer.Description>
    <Drawer.Scroll>{/* long content */}</Drawer.Scroll>
    <Drawer.Close>Done</Drawer.Close>
  </Drawer.Content>
</Drawer.Root>
```

Drawer.Root props:
- open, defaultOpen, onOpenChange(open): controlled or uncontrolled.
- side: 'bottom' | 'top' | 'left' | 'right' (default 'bottom')
- snapPoints: Array<number | `${number}px`>. Numbers are viewport fractions (0–1]. Omit to size to content.
- activeSnapPoint, defaultSnapPoint, onActiveSnapPointChange(snap): controlled or uncontrolled detent.
- dismissible: boolean (default true). When false: no swipe-to-close, no Esc, no overlay click.
- spring: same values as Toaster (default { duration: 0.5, bounce: 0.12 })
- world, theme, density: same as Toaster.
- radius: same presets or px, for the open edge. Capped at 40px (default 28px).
- recess: boolean | { depth?: number; bounce?: number } (defaults 0.06 and 0.32). Pushes back the element marked with the `data-halo-recess` attribute (put it on your app's outermost wrapper). The page rides its own spring, so it settles with a little bounce.

Parts:
- Drawer.Trigger: a <button>. Sets aria-expanded and aria-haspopup.
- Drawer.Content: the dialog and its panel. Accepts div props, plus overlay={false} to hide the dim layer.
- Drawer.Handle: a real <button>. Press it to cycle detents; the arrow keys step toward open or closed.
- Drawer.Title: required for accessibility. It labels the dialog.
- Drawer.Description: describes the dialog.
- Drawer.Close: a <button> that closes.
- Drawer.Scroll: a scroll area that cooperates with dragging. Use it for any long content.
- useDrawer(): { open, setOpen, activeSnap, setActiveSnap } for custom triggers, inside Drawer.Root.
Named exports also exist (DrawerRoot, DrawerTrigger, DrawerContent, DrawerHandle, DrawerTitle, DrawerDescription, DrawerClose, DrawerScroll). Use them in a React Server Component: `<Drawer.Root>` from a server component fails with "Element type is invalid".

Focus moves into the panel on open (or to an element with autofocus or data-autofocus) and returns to the trigger on close. Page scroll is locked while open.

## Popover

A non-modal dialog on the native popover attribute. The browser handles the top layer, Esc, outside clicks, tab order and focus return. CSS anchor positioning places it (Halo measures and places it in browsers without anchor positioning). It grows out of its trigger on a spring; the coat ring's gradient radiates from where it meets the trigger. It closes when its trigger scrolls out of view or is covered (e.g. by a sticky header).

```tsx
import { Popover } from 'halo-ui-react/popover';

<Popover.Root side="bottom" align="center">
  <Popover.Trigger>Share</Popover.Trigger>
  <Popover.Popup>
    <Popover.Title>Share project</Popover.Title>
    <Popover.Description>Anyone with the link can view.</Popover.Description>
    <button data-autofocus>Copy link</button>
    <Popover.Close>Done</Popover.Close>
  </Popover.Popup>
</Popover.Root>
```

Popover.Root props:
- open, defaultOpen, onOpenChange(open): controlled or uncontrolled. Esc, outside clicks and the trigger report through onOpenChange.
- side: 'bottom' | 'top' | 'left' | 'right' (default 'bottom'). Flips when there is no room.
- align: 'start' | 'center' | 'end' (default 'center').
- offset: px gap to the trigger (default 8).
- spring: default { duration: 0.32, bounce: 0.14 }.
- world, theme, density, radius: same as Toaster.

Parts:
- Popover.Trigger: a <button>, the native invoker. Sets aria-haspopup="dialog", aria-expanded and aria-controls.
- Popover.Popup: <div popover="auto" role="dialog">. Focus moves to [autofocus] or [data-autofocus] inside, or to the popup. Width: max 320px, or set --halo-popover-width.
- Popover.Title: labels the popup. Without one, pass aria-label to Popover.Popup.
- Popover.Description, Popover.Close.
Named exports also exist (PopoverRoot, PopoverTrigger, PopoverPopup, PopoverTitle, PopoverDescription, PopoverClose).
Do not use it for hover tooltips or for menus with arrow-key navigation.

## Swipe actions

Swipe a list row to uncover actions; swipe all the way to run the commit action. Every action is a real <button>, so keyboard, screen reader and click run the same onClick as the swipe.

```tsx
import { Swipe } from 'halo-ui-react/swipe';

<Swipe.Group aria-label="Invoices">
  {invoices.map((invoice) => (
    <Swipe.Root key={invoice.id}>
      <Swipe.Content>{invoice.client}</Swipe.Content>
      <Swipe.Actions side="end">
        <Swipe.Action aria-label={`Flag invoice ${invoice.id}`} onClick={() => flag(invoice)}>Flag</Swipe.Action>
        <Swipe.Action commit aria-label={`Archive invoice ${invoice.id}`} onClick={() => archive(invoice)}>Archive</Swipe.Action>
      </Swipe.Actions>
    </Swipe.Root>
  ))}
</Swipe.Group>
```

- Swipe.Group: a <ul> plus a polite status region. One open row at a time. When a row is removed, the rows below close the gap on a spring and focus moves to the row now in its place. Props: hint (nudge the first row once when the list scrolls into view), fullSwipe (default true; false makes every swipe stop with the actions showing, so the commit action needs a tap), world, theme, density, radius. Gap: --halo-swipe-gap.
- Swipe.Root: an <li>. Props: disabled (gesture off, actions still reachable by Tab), fullSwipe (overrides the Group), spring.
- Swipe.Content: the sliding glass. Links and buttons inside keep working; the click that ends a drag is swallowed. While a row is open, its contents stay nearly still so the item's name stays readable.
- Swipe.Actions: side 'end' (default, uncovered by swiping toward the start) or 'start'. Mirrors in right-to-left text.
- Swipe.Action: a <button>. commit: a full swipe clicks it (one per side). announce: text read out after it runs (needs Swipe.Group). Tab to it and the row slides open; Esc closes.
Release rules: opens if the flick would coast past half the actions; runs the commit action only if the actions were already uncovered and the flick carries past the commit point; otherwise closes. A mostly vertical drag scrolls the page.
Name the item in each action's label. For removals, offer undo with toast.undo() instead of a confirmation.

## Styling and custom worlds

A world is one CSS selector of custom properties. Define your own and pass its name:

```css
[data-halo-world='midnight'] {
  color-scheme: dark;
  --halo-surface: oklch(24% 0.06 278 / 0.74);
  --halo-surface-solid: oklch(21% 0.06 278);
  --halo-fg: oklch(96% 0.02 280);
  --halo-fg-muted: oklch(80% 0.05 280);
  --halo-blur: 24px;
  --halo-world-edge: linear-gradient(to bottom, oklch(82% 0.12 290 / 0.65), oklch(62% 0.16 305 / 0.18));
  --halo-shadow: 0 22px 44px -22px oklch(22% 0.12 285 / 0.75);
}
```
Halo's token selectors use :where(), so they have zero specificity: any selector you write wins. If you import Halo's stylesheet into a cascade layer, put your world in the same layer after it, or leave it unlayered.
`<Toaster world="midnight" />`, `<Drawer.Root>`, `<Popover.Root>` and `<Swipe.Group>` accept any world name.
Extend a built-in world with the same selector, e.g. `[data-halo-world='dichroic'] { --halo-radius: 12px; }`, or one instance with `style` or a Tailwind arbitrary property: `className="[--halo-blur:8px]"`.
Toaster `classNames={{ toast, body, icon, title, description, action, close }}` adds classes to every toast part. Per toast: `toast('x', { className })`.
State hooks for CSS: `[data-type]`, `[data-front]`, `[data-tint]`, `[data-swiping]`, `[data-dismissed]`; drawer: `.halo-drawer-panel[data-dragging]`; popover: `.halo-popover[data-side]`; swipe: `.halo-swipe[data-showing]`, `[data-armed]`.


Everything is CSS custom properties on `.halo` and `.halo-surface`:
--halo-surface, --halo-surface-solid, --halo-fg, --halo-fg-muted, --halo-radius, --halo-blur, --halo-saturate, --halo-coat-a, --halo-coat-b, --halo-coat-c, --halo-edge, --halo-shadow, --halo-focus, --halo-success, --halo-error, --halo-warning, --halo-info, --halo-toast-width, --halo-drawer-width.
Add `className` for layout tweaks. With Tailwind, import the stylesheet into a layer so utilities win: `@import 'halo-ui-react/styles.css' layer(components);`

Do not:
- Override `transform`, `opacity`, or `transition` on toasts or drawer panels. Motion is driven by springs in JavaScript.
- Remove Drawer.Title.
- Put information that exists nowhere else in a toast. Toasts disappear.
- Disable prefers-reduced-motion, prefers-reduced-transparency, or prefers-contrast handling. It is built in.

## Spring engine (halo-ui-react/spring)

- resolveSpring(input) → { stiffness, damping, mass }
- fromDuration(duration, bounce) → config
- solveSpring(config, from, to, velocity, t) → { position, velocity }: closed-form solution.
- createSpringValue(initial, config, onChange) → { to(target, { velocity }), set, offset, stop, get, getVelocity }: one shared rAF loop.
- createVelocityTracker(), rubberband(overshoot, dimension), project(velocity), useReducedMotion()
