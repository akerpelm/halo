export type PropRow = { name: string; type: string; default?: string; description: string };

export const toastFunctions: PropRow[] = [
  { name: 'toast(title, options?)', type: 'id', description: 'Show a toast. Works anywhere, including outside React.' },
  { name: 'toast.success / error / warning / info', type: 'id', description: 'Typed shortcuts. Errors announce assertively.' },
  { name: 'toast.loading(title, options?)', type: 'id', description: 'Never auto-dismisses. Update it when the work ends.' },
  { name: 'toast.promise(promise, { loading, success, error })', type: 'Promise', description: 'One toast that morphs from loading to the result.' },
  { name: 'toast.stream(source, { title, success?, error? })', type: 'Promise<string> & { id }', description: 'Writes streaming text (AsyncIterable or ReadableStream of strings) live, then settles into success.' },
  { name: 'toast.undo(title, { onUndo, label? })', type: 'id', description: 'An undoable action. The countdown ring sits on the Undo button.' },
  { name: 'toast.update(id, title, options?)', type: 'id', description: 'Change a toast in place. Restarts its clock without replaying the entrance.' },
  { name: 'toast.dismiss(id?)', type: 'void', description: 'Dismiss one toast, or all of them.' },
  { name: 'toast.isActive(id)', type: 'boolean', description: 'Whether a toast is on screen and not on its way out.' },
];

export const toastOptions: PropRow[] = [
  { name: 'id', type: 'string | number', description: 'Reusing an id updates that toast instead of adding one.' },
  { name: 'type', type: "'default' | 'success' | 'error' | 'warning' | 'info' | 'loading'", default: "'default'", description: 'Sets the icon, the colour for intent, and how it is announced.' },
  { name: 'description', type: 'ReactNode', description: 'Secondary line under the title.' },
  { name: 'action', type: '{ label, onClick(event) }', description: 'A button. The toast closes after the click unless onClick calls event.preventDefault().' },
  { name: 'duration', type: 'number', default: 'Toaster duration', description: 'Milliseconds before auto-dismiss. Infinity keeps it open.' },
  { name: 'from', type: 'Element | Ref<Element>', description: 'Launch the toast out of the element that caused it.' },
  { name: 'group', type: 'string', description: 'Repeats with the same group update one toast and bump its count.' },
  { name: 'dismissible', type: 'boolean', default: 'true', description: 'When false: no swipe, close button, or keyboard dismiss.' },
  { name: 'important', type: 'boolean', default: 'errors only', description: 'Announce assertively, interrupting the screen reader.' },
  { name: 'icon', type: 'ReactNode', description: 'Replace the type icon.' },
  { name: 'toasterId', type: 'string', description: 'Send to a specific <Toaster id>.' },
  { name: 'className', type: 'string', description: 'Classes for this toast, e.g. Tailwind utilities.' },
  { name: 'onDismiss / onAutoClose', type: '(toast) => void', description: 'Called when the user dismisses it, or when its timer runs out.' },
];

export const toasterProps: PropRow[] = [
  { name: 'position', type: "'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right'", default: "'bottom-right'", description: 'Where the stack sits.' },
  { name: 'world', type: 'HaloWorld | string', default: "'dichroic'", description: 'A built-in world or the name of one you define in CSS.' },
  { name: 'motion', type: "'rise' | 'fade' | 'drop' | 'hinge' | 'focus' | 'bloom'", default: "'rise'", description: 'How toasts enter and leave. Reduced-motion users always get fade.' },
  { name: 'spring', type: 'preset | { duration, bounce } | { stiffness, damping, mass }', default: "'snappy'", description: 'Drives entering, stacking, and springing back.' },
  { name: 'timer', type: "'icon' | 'close' | 'edge' | false", default: "'icon'", description: 'How time left is shown. Every style freezes while paused.' },
  { name: 'intent', type: "'tint' | 'edge' | 'glow' | false", default: 'false', description: 'Show the type in colour, so success and error read apart without icons.' },
  { name: 'icons', type: 'boolean', default: 'true', description: 'Show the type icons.' },
  { name: 'closeButton', type: 'boolean', default: 'true', description: 'Show a close button on each toast.' },
  { name: 'density', type: "'compact' | 'comfortable' | 'spacious'", default: "'comfortable'", description: 'Padding, gaps, and type size, together.' },
  { name: 'radius', type: "'square' | 'soft' | 'round' | 'pill' | number", default: "'round'", description: 'Corner radius. pill gives capsule toasts.' },
  { name: 'coat', type: '[string, string, string]', description: 'Recolour the dichroic edge.' },
  { name: 'theme', type: "'light' | 'dark' | 'system'", default: "'system'", description: 'Colour scheme for the toasts.' },
  { name: 'expand', type: 'boolean', default: 'false', description: 'Keep the stack fanned out.' },
  { name: 'visibleToasts', type: 'number', default: '3', description: 'Toasts past this are hidden and inert until they move up.' },
  { name: 'duration', type: 'number', default: '5000', description: 'Default auto-dismiss, in ms.' },
  { name: 'gap', type: 'number', default: '12', description: 'Space between fanned toasts, in px.' },
  { name: 'offset', type: 'number', default: '24', description: 'Distance from the viewport edge, in px.' },
  { name: 'contained', type: 'boolean', default: 'false', description: 'Position inside the nearest positioned ancestor, for previews and panels.' },
  { name: 'hotkey', type: 'string[]', default: "['altKey', 'KeyT']", description: 'Focuses the stack. Toasters with an id get none unless you pass one.' },
  { name: 'label', type: 'string', default: "'Notifications'", description: 'Landmark name for screen readers.' },
  { name: 'id', type: 'string', description: 'Only show toasts sent with this toasterId.' },
  { name: 'classNames', type: '{ toast, body, icon, title, description, action, close }', description: 'Classes for each part of every toast.' },
];

const pick = (names: string[]) => names.map((n) => toasterProps.find((r) => r.name === n)).filter((r): r is PropRow => Boolean(r));

export const toasterGroups: ReadonlyArray<{ id: string; title: string; rows: PropRow[] }> = [
  { id: 'placement', title: 'Placement', rows: pick(['position', 'offset', 'contained', 'expand', 'visibleToasts', 'gap']) },
  { id: 'look', title: 'Look', rows: pick(['world', 'theme', 'density', 'radius', 'intent', 'coat', 'icons', 'closeButton', 'classNames']) },
  { id: 'motion', title: 'Motion', rows: pick(['motion', 'spring']) },
  { id: 'timing', title: 'Timing', rows: pick(['duration', 'timer']) },
  { id: 'access', title: 'Accessibility and targeting', rows: pick(['label', 'hotkey', 'id']) },
];

export const drawerRootProps: PropRow[] = [
  { name: 'open / defaultOpen / onOpenChange', type: 'boolean / boolean / (open) => void', description: 'Controlled or uncontrolled.' },
  { name: 'side', type: "'bottom' | 'top' | 'left' | 'right'", default: "'bottom'", description: 'The edge it comes from.' },
  { name: 'snapPoints', type: "Array<number | `${number}px`>", description: 'Detents, smallest first. Numbers are viewport fractions. Omit to fit content.' },
  { name: 'activeSnapPoint / defaultSnapPoint / onActiveSnapPointChange', type: 'SnapPoint', description: 'Controlled or uncontrolled detent.' },
  { name: 'dismissible', type: 'boolean', default: 'true', description: 'When false: no swipe-to-close, Esc, or overlay click.' },
  { name: 'recess', type: 'boolean | { depth?, bounce? }', default: 'false', description: 'Zoom the element marked data-halo-recess out behind the drawer, on its own spring.' },
  { name: 'spring', type: 'SpringInput', default: '{ duration: 0.38, bounce: 0.1 }', description: 'Drives opening, dragging, and settling.' },
  { name: 'world / theme / density', type: 'same as Toaster', description: 'Material, colour scheme, and spacing.' },
  { name: 'radius', type: 'preset | number', default: '28px', description: 'Corner radius of the open edge, capped at 40px.' },
];

export const drawerParts: PropRow[] = [
  { name: 'Drawer.Trigger', type: '<button>', description: 'Opens the drawer. Sets aria-expanded and aria-haspopup.' },
  { name: 'Drawer.Content', type: '<dialog> + panel', description: 'The native dialog: top layer, focus trap, Esc. overlay={false} hides the dim layer.' },
  { name: 'Drawer.Handle', type: '<button>', description: 'Press to cycle detents. The arrow keys step toward open or closed.' },
  { name: 'Drawer.Title', type: '<h2>', description: 'Required. It labels the dialog.' },
  { name: 'Drawer.Description', type: '<p>', description: 'Describes the dialog.' },
  { name: 'Drawer.Close', type: '<button>', description: 'Closes the drawer.' },
  { name: 'Drawer.Scroll', type: '<div>', description: 'A scroll area that hands off to dragging at its start.' },
  { name: 'useDrawer()', type: '{ open, setOpen, activeSnap, setActiveSnap }', description: 'For custom triggers, inside Drawer.Root.' },
];

export const tokens: PropRow[] = [
  { name: '--halo-surface', type: 'colour', description: 'Pane fill. Keep it translucent for glass.' },
  { name: '--halo-surface-solid', type: 'colour', description: 'Fallback for reduced transparency and no backdrop-filter.' },
  { name: '--halo-fg / --halo-fg-muted', type: 'colour', description: 'Text and secondary text.' },
  { name: '--halo-blur / --halo-saturate', type: 'length / number', description: 'The frost.' },
  { name: '--halo-world-edge', type: 'colour | gradient', description: 'The edge ring.' },
  { name: '--halo-coat-a / -b / -c', type: 'colour', description: 'Dichroic coat colours, used by the default edge.' },
  { name: '--halo-shadow', type: 'box-shadow', description: 'Depth.' },
  { name: '--halo-radius', type: 'length', description: 'Corner radius.' },
  { name: '--halo-popover-width', type: 'length', description: 'Popover max width. Defaults to 320px.' },
  { name: '--halo-control / --halo-control-fg', type: 'colour', description: 'Action button fill and text.' },
  { name: '--halo-success / error / warning / info', type: 'colour', description: 'Type colours for icons, timers, and intent.' },
];

export const selectors: PropRow[] = [
  { name: '.halo-toast', type: 'class', description: 'Each toast. Parts: -body, -icon, -title, -description, -action, -close.' },
  { name: '[data-type]', type: 'attribute', description: 'default, success, error, warning, info, loading.' },
  { name: '[data-front]', type: 'attribute', description: 'The toast at the front of the stack.' },
  { name: '[data-intent]', type: 'attribute', description: 'tint, edge, or glow.' },
  { name: '[data-hidden]', type: 'attribute', description: 'Past the visible count. Inert, never blocks the page.' },
  { name: '[data-swiping] / [data-streaming]', type: 'attribute', description: 'Mid-swipe; text still arriving.' },
  { name: '.halo-drawer-panel[data-dragging]', type: 'attribute', description: 'A drawer mid-drag.' },
  { name: '.halo-popover[data-side]', type: 'attribute', description: 'The side the popover landed on, after any flip.' },
  { name: '.halo-swipe[data-showing] / [data-armed]', type: 'attribute', description: 'Which side’s actions are uncovered; a full swipe will run the commit action.' },
];

export const popoverRootProps: PropRow[] = [
  { name: 'open / defaultOpen / onOpenChange', type: 'boolean', description: 'Controlled or uncontrolled. Esc, outside clicks and the trigger report through onOpenChange.' },
  { name: 'side', type: "'top' | 'bottom' | 'left' | 'right'", default: "'bottom'", description: 'The side it prefers. It flips to the opposite side when there is no room.' },
  { name: 'align', type: "'start' | 'center' | 'end'", default: "'center'", description: 'How it lines up with the trigger along that side.' },
  { name: 'offset', type: 'number', default: '8', description: 'Gap to the trigger, in px.' },
  { name: 'spring', type: 'SpringInput', default: '{ duration: 0.32, bounce: 0.14 }', description: 'Drives the growth out of the trigger.' },
  { name: 'world / theme / density', type: 'same as Toaster', description: 'Material, colour scheme, and spacing.' },
  { name: 'radius', type: 'preset | number', default: '18px', description: 'Corner radius.' },
];

export const popoverParts: PropRow[] = [
  { name: 'Popover.Trigger', type: '<button>', description: 'The native invoker. The browser handles Esc, outside clicks, tab order and focus return. Sets aria-expanded and aria-controls.' },
  { name: 'Popover.Popup', type: '<div popover role="dialog">', description: 'A non-modal dialog in the top layer. Focus moves to [autofocus] or [data-autofocus] inside, or to the popup.' },
  { name: 'Popover.Title', type: '<h2>', description: 'Labels the popup. Without one, give Popover.Popup an aria-label.' },
  { name: 'Popover.Description', type: '<p>', description: 'Describes the popup.' },
  { name: 'Popover.Close', type: '<button>', description: 'Closes it. Focus returns to the trigger.' },
];

export const swipeGroupProps: PropRow[] = [
  { name: 'hint', type: 'boolean', default: 'false', description: 'Nudge the first row open a little, once, when the list scrolls into view. Off under reduced motion.' },
  { name: 'fullSwipe', type: 'boolean', default: 'true', description: 'When false, a swipe always stops with the actions showing, and the commit action needs a tap. A Root can override it.' },
  { name: 'world / theme / density', type: 'same as Toaster', description: 'Material, colour scheme, and spacing for every row.' },
  { name: 'radius', type: 'preset | number', default: '18px', description: 'Corner radius of each row.' },
  { name: '--halo-swipe-gap', type: 'CSS length', default: '8px', description: 'Space between rows.' },
];

export const swipeParts: PropRow[] = [
  { name: 'Swipe.Group', type: '<ul> + status region', description: 'One open row at a time. Closes the gap a removed row leaves, moves focus on, and reads out each action’s announce.' },
  { name: 'Swipe.Root', type: '<li>', description: 'One row. disabled turns the gesture off; the actions stay reachable by Tab. fullSwipe overrides the Group. spring tunes the slide.' },
  { name: 'Swipe.Content', type: '<div>', description: 'The glass that slides. Links and buttons inside still work; a drag swallows the click that ends it.' },
  { name: 'Swipe.Actions', type: '<div>', description: "side='end' (default) is uncovered by swiping toward the start; side='start' the other way. Mirrors in right-to-left text." },
  { name: 'Swipe.Action', type: '<button>', description: 'A real button. Tab to it and the row slides open. commit makes a full swipe click it. announce is read out after it runs.' },
];

export const activityFunctions: PropRow[] = [
  { name: 'activity(title, options?)', type: 'ActivityJob', description: 'Starts a job and returns the calls below. Options: detail, a second line; onCancel, which adds a Cancel button to the job in the list.' },
  { name: 'activity.run(title, work, options)', type: 'Promise<T>', description: 'Runs work(job, signal) as a job and returns its result. Options: done, required, and failed, each words or a function that returns them; detail; retry, true by default; signal, which cancels it from your code.' },
  { name: 'job.progress(value, detail?)', type: '0 to 1, or undefined', description: 'Fills this job’s section of the edge. Leave it out, or pass undefined, when you cannot tell how far along you are: a light travels along the edge instead.' },
  { name: 'job.update(title, options?)', type: 'void', description: 'Changes the title while the job runs.' },
  { name: 'job.ask(question, options?)', type: 'Promise<boolean>', description: 'Opens the capsule with two buttons and waits. Options: detail, facts, confirm, deny, emphasis and signal. Resolves false if the job ends first.' },
  { name: 'job.askText(question, options?)', type: 'Promise<string | null>', description: 'Opens the capsule with a field and waits. Options: detail, facts, signal, placeholder, suggestions and submit. Resolves null if the job ends first.' },
  { name: 'job.fail(title, options?)', type: 'void', description: 'Opens the capsule with the reason. Options: detail, retry and retryLabel. Retrying puts the job back to running.' },
  { name: 'job.done(title, options?)', type: 'void', description: 'Finishes the job. The result stays until someone clears it. Options: detail and action.' },
  { name: 'job.dismiss()', type: 'void', description: 'Takes the job away without a result.' },
  { name: 'activity.clear()', type: 'void', description: 'Clears every finished job.' },
];

export const requestFunctions: PropRow[] = [
  { name: 'job.receive(response)', type: 'Response', description: 'Throws on an error status, with the response as the error’s cause. Shows progress while you read the body, if its size is known.' },
  { name: 'job.transfer(event)', type: 'void', description: 'Takes a progress event with loaded and total, such as the ones from axios and XMLHttpRequest. No total means no percentage.' },
  { name: 'connectQueryClient(queryClient)', type: '() => void', description: 'Shows every mutation described with mutationActivity(). Call it once, in the browser. Returns a function that disconnects it.' },
  { name: 'mutationActivity(options)', type: 'meta for a mutation', description: 'Options: title, words or a function of the variables; done, required; failed; detail; retry, true by default.' },
];

export const activityProps: PropRow[] = [
  { name: 'defaultPosition', type: "'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right'", default: "'bottom-center'", description: 'Where it rests until someone moves it.' },
  { name: 'position / onPositionChange', type: 'ActivityPosition', description: 'Control the position yourself, for example to remember it.' },
  { name: 'positions', type: 'ActivityPosition[]', default: 'all six', description: 'The places it can be moved to. Pass an empty array to keep it still.' },
  { name: 'contained', type: 'boolean', default: 'false', description: 'Keep it inside the nearest positioned ancestor, such as an editor panel, instead of the viewport.' },
  { name: 'offset', type: 'number', default: '24', description: 'Distance from the edges, in px.' },
  { name: 'hotkey', type: 'string[]', default: "['altKey', 'KeyJ']", description: 'Moves focus to the capsule. Pass an empty array to turn it off.' },
  { name: 'label', type: 'string', default: "'Activity'", description: 'Landmark name for screen readers, and the heading of the list.' },
  { name: 'spring', type: 'SpringInput', default: "'smooth'", description: 'Drives opening, closing and moving.' },
  { name: 'shape', type: "'pill' | 'circle'", default: "'pill'", description: 'A circle shows only a number or an icon, and grows into words when a job needs someone.' },
  { name: 'world / theme / density', type: 'same as Toaster', description: 'Material, colour scheme, and spacing.' },
  { name: 'radius', type: "'square' | 'soft' | 'round' | 'pill' | number", description: 'Corners of the capsule and the open card, up to 40 px. A circle stays round.' },
  { name: 'coat', type: '[string, string, string]', description: 'The three edge colours. Any CSS colour.' },
  { name: 'icons', type: '{ running, asking, failed, done }', description: 'Replace the icon for any status.' },
  { name: 'labels', type: 'Partial<ActivityLabels>', description: 'Change or translate every built-in word, including the ones only screen readers hear.' },
  { name: 'classNames', type: '{ capsule, closed, card, title, detail, button, primaryButton, input }', description: 'Add a class to any part, such as Tailwind utilities.' },
  { name: 'renderClosed', type: '(summary) => ReactNode', description: 'Draw the inside of the closed capsule. You get status, text, note, elapsed, action, progress and running.' },
];

export const chatActivityOptions: PropRow[] = [
  { name: 'title', type: 'string', default: "'Working on it'", description: 'What the job is called while the agent works.' },
  { name: 'step', type: '(tool) => string | undefined', description: 'Name the job after the running tool, in plain words. You get its name and input.' },
  { name: 'approval', type: '(tool) => { question, … }', description: 'Word an approval. Takes the same options as ask().' },
  { name: 'done', type: '{ title, detail, action }', default: "{ title: 'Finished' }", description: 'What the finished job says.' },
  { name: 'failed', type: 'string', default: "'Something went wrong'", description: 'What a failed job says. The error message goes below it.' },
];

export const activityTokens: PropRow[] = [
  { name: '--halo-activity-size', type: 'length', default: '46px', description: 'Height when closed, and the width of a circle.' },
  { name: '--halo-activity-width', type: 'length', default: '388px', description: 'Width of the open card.' },
  { name: '--halo-activity-radius', type: 'length', default: '29px', description: 'Corners. The radius prop sets it.' },
  { name: '--halo-activity-control-radius', type: 'length', default: '999px', description: 'Corners of the buttons and the reply field.' },
  { name: '--halo-ring-width', type: 'length', default: '2.5px', description: 'Thickness of the edge.' },
  { name: '--halo-ring-track', type: 'colour', description: 'The part of the edge that is not filled yet.' },
  { name: '--halo-success / error / warning', type: 'colour', description: 'Finished, failed and waiting.' },
];
