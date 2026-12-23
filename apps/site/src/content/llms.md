# Halo (halo-ui-react)

> Activity, Toast, Drawer, Popover and Swipe actions for React {{react}}+, in frosted glass. No dependencies besides React. Activity shows background work in one capsule, where a job can ask a question or offer a retry.

Install: `npm i halo-ui-react`
Styles: import `halo-ui-react/styles.css` once in the root layout or main entry.
Docs: https://haloui.dev/docs/getting-started. Add .md to any docs URL for Markdown (list at the end of this file). Agent recipes: https://haloui.dev/docs/agents.
Source: https://github.com/akerpelm/halo (MIT).
Sizes, min+gzip: activity {{activity}} kB, toast {{toast}} kB, drawer {{drawer}} kB, popover {{popover}} kB, swipe {{swipe}} kB (each on its own), spring engine {{spring}} kB, styles.css {{styles}} kB. {{method}}
Entry points: `halo-ui-react/activity`, `halo-ui-react/toast`, `halo-ui-react/drawer`, `halo-ui-react/popover`, `halo-ui-react/swipe`, `halo-ui-react/spring`, or everything from `halo-ui-react`.
All components are client components (the bundle starts with 'use client'). Every Drawer, Popover and Swipe part is also exported by name, without the dot (`Drawer.Root` is `DrawerRoot`). Use the named exports in a React Server Component: `<Drawer.Root>` there fails with "Element type is invalid".

## Activity

For work that takes more than a few seconds or may need a person: uploads, exports, imports, AI agents. Use a spinner on the button for work of about a second, and a toast for news that needs no answer.

Render `<ActivityCapsule />` once near the app root. Call `activity.run()` or `activity()` from anywhere, including outside React.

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
job.done(ok ? '3 reminders sent' : 'Reminders not sent', { action: { label: 'Open', onClick: open } });
```

- activity.run(title, work(job, signal), { done, failed, detail, retry, signal }) → Promise<T>. Finishes or fails the job by itself, and adds Cancel (aborts signal) and "Try again" (runs work again). done (required) and failed (default 'Something went wrong') take a string, an object, or a function of the result or error that returns either. done object: { title, detail, action }. failed object: { title, detail, retryLabel }. After a failure the promise stays pending: a later try that works resolves it, and dismissing or cancelling rejects it. retry: false (default true) rejects at once; use it for work that must not run twice, such as payments. options.signal cancels the job from your code. Inside work, job has update, progress, transfer, receive, ask and askText only.
- activity(title, { detail, onCancel }) → job. onCancel adds a Cancel button. Always end the job with done, fail or dismiss.
- job.update(title, { detail }). Rename the job as it moves to a new step.
- job.progress(value 0 to 1, detail?). Only pass real numbers. When the amount is unknown, omit it or pass undefined; the capsule then shows elapsed time after five seconds.
- job.ask(question, { detail, facts, confirm = 'Yes', deny = 'No', emphasis = 'confirm', signal }) → Promise<boolean>. Opens the capsule. Resolves false if the job ends or signal aborts before anyone answers. Ask before anything that sends, spends or deletes, and list exactly what will happen in facts ([{ label, value }]). emphasis: 'none' favours neither button. Aborting signal takes the question back and the job carries on.
- job.askText(question, { detail, facts, placeholder, suggestions, submit = 'Send', signal }) → Promise<string | null>. Opens a text field. Resolves null where ask() resolves false.
- job.fail(title, { detail, retry, retryLabel = 'Try again' }). Opens the capsule. Say why it failed, and name the button after what it does. Retrying returns the job to running; keep using the same job.
- job.done(title, { detail, action: { label, onClick } }). Stays until cleared.
- job.dismiss() removes a job. activity.clear() removes finished ones.
- ActivityCapsule props: defaultPosition (default 'bottom-center'; six positions), position with onPositionChange (controlled), positions (where it may be dragged; [] keeps it still), contained (inside the nearest positioned ancestor), offset (default 24 px), hotkey (default ['altKey', 'KeyJ']; [] turns it off), label (default 'Activity'), spring (default 'smooth'), world, theme, density.
- Look: shape ('pill' default, or 'circle', which grows into words when someone is needed), radius (preset or px, max 40), coat ([c1, c2, c3] edge colours), icons ({ running, asking, failed, done }), labels (translate every built-in word), classNames ({ capsule, closed, card, title, detail, button, primaryButton, input }), renderClosed((summary) => ReactNode; no controls inside; summary has status, text, note, elapsed, action, progress, running).
- CSS custom properties on `.halo-activity`: --halo-activity-size (46px), --halo-activity-width (388px), --halo-activity-radius (29px), --halo-activity-control-radius (999px, buttons and reply field), --halo-ring-width (2.5px), --halo-ring-track.

AI SDK: `useChatActivity(useChat(...), { title = 'Working on it', step, approval, done = { title: 'Finished' }, failed = 'Something went wrong' })` from 'halo-ui-react/activity' shows a chat as one job, including tool approvals. Tested against AI SDK 7.
- Call it in a component that stays mounted.
- Set sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithApprovalResponses on useChat, or the agent does not carry on after an answer.
- step(tool) → string | undefined names the job after the running tool. approval(tool) → { question, ...ask options } words an approval; by default it names the tool, lists its input and favours neither button. tool is { name, input }.
- done also shows when the agent finishes after a declined approval: word it to fit both. failed shows the error message below it, unless that is HTML or JSON.
- Decide which tools need approval on the server, with toolApproval on streamText(). "Try again" asks for the whole reply again, so tools that need no approval can run twice.

Connect requests like this. Do not write your own wrappers:
- fetch: `activity.run(title, async (job, signal) => job.receive(await fetch(url, { signal })).json(), { done, failed })`. job.receive throws on an error status, and shows download progress when Content-Length is sent and the response is not compressed. Read the body from what it returns. fetch does not report uploads; use axios or XMLHttpRequest.
- axios: pass `signal` and `onUploadProgress: job.transfer` (or onDownloadProgress) in the request config, inside activity.run.
- XMLHttpRequest: start a job with `activity(title, { onCancel: () => request.abort() })`, set `request.upload.onprogress = job.transfer`, and call job.done or job.fail yourself.
- TanStack Query mutations: call `connectQueryClient(queryClient)` once in the browser, then set `meta: mutationActivity<Data, Variables>({ title, done, failed, detail, retry })` on each useMutation. Leave mutationFn alone. No Cancel and no percentage; if you need them, use activity.run inside mutationFn and no meta. Never use both on one mutation: it would show two jobs. title can be a function of the variables. connectQueryClient returns a function that disconnects it. Queries are not connected.
- Server actions: `activity.run(title, () => action(input), { done, failed })`. Cancel does not stop the server. Write your own failed text: Next.js hides server error messages in production.
- Work that outlives the request: start it and poll its status inside one activity.run, passing real numbers to job.progress. Use retry: false if starting twice is unsafe: "Try again" runs the whole function.

For any other AI agent, start one job per run, call job.update() at each step in plain words, and pass its questions to job.ask(). confirm and deny can be any two choices, such as two dates. ask() also resolves false when the job is cancelled, so abort the agent in onCancel and check `controller.signal.aborted` before using the answer.

## Toast

Render `<Toaster />` once near the app root. Call `toast()` from anywhere, including outside React.

```tsx
import { Toaster, toast } from 'halo-ui-react/toast';

<Toaster />

toast('Draft saved');
toast.success('Invite sent', { description: 'They will get an email shortly' });
toast.error('Upload failed', { action: { label: 'Retry', onClick: retry } });
toast.warning('Storage almost full'); // also toast.info
const id = toast.loading('Exporting…'); // never auto-dismisses
toast.update(id, 'Export ready', { type: 'success' }); // changes in place
toast.promise(save(), { loading: 'Saving…', success: 'Saved', error: 'Could not save' });
toast.dismiss(id); // or toast.dismiss() for all
toast.undo('Archived', { onUndo: restore, label: 'Undo' }); // the countdown sits on the button
await toast.stream(aiReply, { title: 'Summarising…', success: 'Summary ready' }); // AsyncIterable<string> or ReadableStream<string>
toast('Saved', { from: buttonRef }); // flies out of the trigger
toast.success('File uploaded', { group: 'uploads' }); // repeats collapse into one toast with a count
toast.isActive(id); // on screen and not leaving
```

toast(title, options) returns the toast id. title is a ReactNode. Options:
- id: string | number. Reusing an id updates that toast instead of adding one.
- type (default 'default'): 'default' | 'success' | 'error' | 'warning' | 'info' | 'loading'
- description, icon: ReactNode. icon replaces the type icon.
- action: { label: ReactNode; onClick(event) }. Closes the toast unless you call event.preventDefault().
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
- motion: 'rise' | 'fade' | 'drop' | 'hinge' | 'focus' | 'bloom' (default 'rise'). rise lifts from the edge, drop falls from above, hinge swings from its top edge, focus sharpens from a blur, bloom grows out of a capsule. Reduced-motion users always get fade.
- icons: boolean (default true). Show the type icons.
- intent: 'tint' | 'edge' | 'glow' | false (default false). Show each toast's type in colour: the glass, the edge, or cast light.
- coat: [string, string, string]. Override the three dichroic coat colours.
- world: any of these, or a custom world name (default 'dichroic'). dichroic: clear with a hue-shifting edge. partition: etched, neutral. smoked: bronze-tinted, always dark. vapor: most diffuse. crystal: clear and bevelled, little blur. ink: solid, no blur (cheapest to render). opal: iridescent as it moves. mercury: chrome edge. vellum: matte drafting film.
- theme: 'light' | 'dark' | 'system' (default 'system')
- density: 'compact' | 'comfortable' | 'spacious' (default 'comfortable').
- radius: 'square' (6px) | 'soft' (12px) | 'round' (18px, default) | 'pill' | number in px.
- hotkey: string[] (default ['altKey', 'KeyT']; none for a Toaster with an id). Focuses the newest toast.
- label: string (default 'Notifications', or 'Notifications: <id>'). Landmark name.
- closeButton: boolean (default true)
- timer: 'icon' | 'close' | 'edge' | false (default 'icon'). How time left is shown: around the icon (toasts with no icon use 'close'), around the close button, or along the edge.
- offset: number in px from the viewport edge (default 24)
- contained: boolean (default false). Position inside the nearest positioned ancestor instead of the viewport.
- classNames: { toast, body, icon, title, description, action, close }. Classes for each part.
- id: only show toasts sent with this toasterId.
- className, style

Behavior:
- Toasts past visibleToasts are hidden and inert, and do not count down.
- Timers pause while the stack is hovered, focused, or touched, and while the tab is hidden.
- To dismiss: swipe toward the nearest screen edge, or press Esc, Delete or Backspace on a focused toast.
- Screen readers: messages are announced politely, errors assertively, with the type first. toast.stream is announced once, when it finishes.
- Never put a permanent `view-transition-name` on an element that contains Halo's glass: it stops blurring the page. To keep the stack still during a transition, name it only while one runs: `html:active-view-transition .halo-toaster { view-transition-name: toaster; }`.

## Drawer

Parts on the native <dialog> element (top layer, focus trap, Esc). Do not add a portal or an overlay component.

```tsx
import { Drawer } from 'halo-ui-react/drawer';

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
- snapPoints: Array<number | `${number}px`>. Smallest first. Numbers are viewport fractions (0–1]. Omit to size to content.
- activeSnapPoint, defaultSnapPoint, onActiveSnapPointChange(snap): controlled or uncontrolled detent.
- dismissible: boolean (default true). When false: no swipe-to-close, no Esc, no overlay click.
- spring: same values as Toaster (default { duration: 0.38, bounce: 0.1 })
- world, theme, density: same as Toaster.
- radius: same as Toaster, for the open edge (default 28px, max 40px).
- recess: boolean | { depth?: number; bounce?: number } (default false; true means 0.06 and 0.42). Pushes back the element marked `data-halo-recess`: put it on the app's outermost wrapper, with the Toaster and ActivityCapsule outside it.

Parts:
- Drawer.Trigger: a <button>.
- Drawer.Content: the dialog and its panel. Accepts div props, and overlay={false} to hide the dim layer.
- Drawer.Handle: a <button>. Press it to open to the next snap point; the arrow keys step toward open or closed.
- Drawer.Title: required. It labels the dialog.
- Drawer.Description. Drawer.Close: a <button> that closes.
- Drawer.Scroll: a scroll area that hands off to dragging at its start. Use it for any long content.
- useDrawer(): { open, setOpen, activeSnap, setActiveSnap } for custom triggers, inside Drawer.Root.

Focus moves into the panel on open (or to an element with autofocus or data-autofocus) and returns to the trigger on close. Page scroll is locked while open.

## Popover

A non-modal dialog on the native popover attribute. The browser handles Esc, outside clicks, tab order and focus return. It closes when its trigger scrolls out of view or is covered, for example by a sticky header. Needs Chrome or Edge 114, Firefox 125, Safari 17 or later; in older browsers the popup stays hidden and the trigger does nothing.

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
- open, defaultOpen, onOpenChange(open): controlled or uncontrolled.
- side: 'bottom' | 'top' | 'left' | 'right' (default 'bottom'). Flips when there is no room.
- align: 'start' | 'center' | 'end' (default 'center').
- offset: px gap to the trigger (default 8).
- spring (default { duration: 0.32, bounce: 0.14 }), world, theme, density, radius: same as Toaster.

Parts:
- Popover.Trigger: a <button>.
- Popover.Popup: <div popover="auto" role="dialog">. Focus moves to [autofocus] or [data-autofocus] inside, or to the popup. Width: max 320px, or set --halo-popover-width.
- Popover.Title: labels the popup. Without one, pass aria-label to Popover.Popup.
- Popover.Description, Popover.Close.
Do not use it for hover tooltips or for menus with arrow-key navigation.

## Swipe actions

Swipe a list row to uncover actions; swipe all the way to run the commit action. A full swipe, a click and the keyboard all run the same onClick.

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

- Swipe.Group: a <ul> plus a polite status region. One open row at a time. When the focused row is removed, focus moves to the next. Props: hint (default false; nudge the first row once when the list scrolls into view), fullSwipe (default true; false makes every swipe stop with the actions showing, so the commit action needs a tap), world, theme, density, radius. Gap: --halo-swipe-gap (8px).
- Swipe.Root: an <li>. Props: disabled (gesture off, actions still reachable by Tab), fullSwipe (overrides the Group), spring (default { duration: 0.36, bounce: 0.12 }). Outside a Group it also takes world, theme, density and radius.
- Swipe.Content: the sliding part. Links and buttons inside keep working.
- Swipe.Actions: side 'end' (default, uncovered by swiping toward the start) or 'start'. Mirrors in right-to-left text.
- Swipe.Action: a <button>. commit: a full swipe clicks it (one per side). announce: text read out after it runs (needs Swipe.Group). Tab slides the row open; Esc closes it.
Name the item in each action's label. For removals, offer undo with toast.undo() instead of a confirmation.

## Styling and custom worlds

A world is one CSS selector of custom properties. ActivityCapsule, Toaster, Drawer.Root, Popover.Root and Swipe.Group accept any world name, such as `<Toaster world="midnight" />`:

```css
[data-halo-world='midnight'] {
  color-scheme: dark;
  --halo-surface: oklch(24% 0.06 278 / 0.74);
  --halo-surface-solid: oklch(21% 0.06 278);
  --halo-fg: oklch(96% 0.02 280);
  --halo-fg-muted: oklch(80% 0.05 280);
  --halo-blur: 24px;
  --halo-world-edge: linear-gradient(to bottom, oklch(82% 0.12 290 / 0.65), oklch(62% 0.16 305 / 0.18));
}
```
Halo's token selectors have zero specificity, so any selector you write wins. If you import Halo's stylesheet into a cascade layer, put your world in the same layer after it, or leave it unlayered.
Change a built-in world with the same selector, e.g. `[data-halo-world='dichroic'] { --halo-radius: 12px; }`, or one instance with `style` or a Tailwind arbitrary property: `className="[--halo-blur:8px]"`.
State hooks for CSS: toast `[data-type]`, `[data-front]`, `[data-intent]`, `[data-hidden]`, `[data-swiping]`, `[data-streaming]`, `[data-dismissed]`; drawer: `.halo-drawer-panel[data-dragging]`; popover: `.halo-popover[data-side]`; swipe: `.halo-swipe[data-showing]`, `[data-armed]`.

CSS custom properties on `.halo` and `.halo-surface`:
--halo-surface, --halo-surface-solid, --halo-fg, --halo-fg-muted, --halo-radius, --halo-blur, --halo-saturate, --halo-coat-a, --halo-coat-b, --halo-coat-c, --halo-world-edge, --halo-edge, --halo-shadow, --halo-focus, --halo-control, --halo-control-fg, --halo-success, --halo-error, --halo-warning, --halo-info, --halo-toast-width, --halo-drawer-width, --halo-popover-width, --halo-swipe-gap.
With Tailwind, import the stylesheet into a layer so utilities win: `@import 'halo-ui-react/styles.css' layer(components);`

Do not:
- Override `transform`, `opacity`, or `transition` on Halo's elements. JavaScript drives them.
- Put information that exists nowhere else in a toast. Toasts disappear.
- Disable prefers-reduced-motion, prefers-reduced-transparency, or prefers-contrast handling.

## Spring engine (halo-ui-react/spring)

- resolveSpring(input) and fromDuration(duration, bounce) → { stiffness, damping, mass }
- springPresets: the named springs. scaleSpring(config, k): the same spring, k times slower.
- solveSpring(config, from, to, velocity, t) → { position, velocity } after t seconds. sampleSpring(config, samples = 60, maxSeconds = 2) → positions from 0 to 1. settlingTime(config, maxSeconds = 3) → seconds.
- createSpringValue(initial, config, onChange, precision?) → { to(target, { velocity, config }), set, offset, stop, get, getVelocity }. Pass PIXEL_PRECISION for values in px.
- createVelocityTracker(), rubberband(overshoot, dimension), project(velocity), nearest(values, target), clamp(value, min, max), radiusPx(radius, cap?), useReducedMotion(), useMediaQuery(query)
