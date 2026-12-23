export type PropRow = { name: string; type: string; default?: string; description: string };

export const toastFunctions: PropRow[] = [
  { name: 'toast(title, options?)', type: 'id', description: 'Shows a toast.' },
  { name: 'toast.success / error / warning / info', type: 'id', description: 'Shows a toast of that type.' },
  { name: 'toast.loading(title, options?)', type: 'id', description: 'Stays until you update or dismiss it.' },
  { name: 'toast.promise(promise, { loading, success, error })', type: 'Promise', description: 'Shows loading, then the result. Returns your promise.' },
  { name: 'toast.stream(source, { title, success?, error? })', type: 'Promise<string> & { id }', description: 'Writes text as it arrives, from an AsyncIterable or ReadableStream of strings.' },
  { name: 'toast.undo(title, { onUndo, label? })', type: 'id', description: 'Adds an Undo button with a countdown on it. Lasts 6 seconds by default.' },
  { name: 'toast.update(id, title, options?)', type: 'id', description: 'Changes a toast in place and restarts its timer.' },
  { name: 'toast.dismiss(id?)', type: 'void', description: 'Dismisses one toast, or all of them.' },
  { name: 'toast.isActive(id)', type: 'boolean', description: 'Whether a toast is still showing.' },
];

export const toastOptions: PropRow[] = [
  { name: 'id', type: 'string | number', description: 'Reusing an id updates that toast.' },
  { name: 'type', type: "'default' | 'success' | 'error' | 'warning' | 'info' | 'loading'", default: "'default'", description: 'Sets the icon, the intent colour and how it is announced.' },
  { name: 'description', type: 'ReactNode', description: 'A second line under the title.' },
  { name: 'action', type: '{ label, onClick(event) }', description: 'Adds a button. The toast closes after the click unless onClick calls event.preventDefault().' },
  { name: 'duration', type: 'number', default: 'Toaster duration', description: 'Milliseconds before it closes. Infinity keeps it open.' },
  { name: 'from', type: 'Element | Ref<Element>', description: 'The toast flies out of this element.' },
  { name: 'group', type: 'string', description: 'Repeats with the same group update one toast and raise its count.' },
  { name: 'dismissible', type: 'boolean', default: 'true', description: 'When false, people cannot swipe, close or dismiss it from the keyboard.' },
  { name: 'important', type: 'boolean', default: 'errors only', description: 'Interrupts the screen reader.' },
  { name: 'icon', type: 'ReactNode', description: 'Replaces the type icon.' },
  { name: 'toasterId', type: 'string', description: 'Sends it to the <Toaster> with this id.' },
  { name: 'className', type: 'string', description: 'Classes for this toast.' },
  { name: 'onDismiss / onAutoClose', type: '(toast) => void', description: 'Called when someone dismisses it, or when its time runs out.' },
];

export const toasterProps: PropRow[] = [
  { name: 'position', type: "'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right'", default: "'bottom-right'", description: 'Where the stack sits.' },
  { name: 'world', type: 'HaloWorld | string', default: "'dichroic'", description: 'A built-in world, or one you define in CSS.' },
  { name: 'motion', type: "'rise' | 'fade' | 'drop' | 'hinge' | 'focus' | 'bloom'", default: "'rise'", description: 'How toasts enter and leave. Always fade under reduced motion.' },
  { name: 'spring', type: 'preset | { duration, bounce } | { stiffness, damping, mass }', default: "'snappy'", description: 'How fast and bouncy the movement is.' },
  { name: 'timer', type: "'icon' | 'close' | 'edge' | false", default: "'icon'", description: 'Shows the time left on the icon, the close button or the edge.' },
  { name: 'intent', type: "'tint' | 'edge' | 'glow' | false", default: 'false', description: 'Colours each toast by its type.' },
  { name: 'icons', type: 'boolean', default: 'true', description: 'Shows the type icons.' },
  { name: 'closeButton', type: 'boolean', default: 'true', description: 'Shows a close button on each toast.' },
  { name: 'density', type: "'compact' | 'comfortable' | 'spacious'", default: "'comfortable'", description: 'Padding, gaps and type size.' },
  { name: 'radius', type: "'square' | 'soft' | 'round' | 'pill' | number", default: "'round'", description: 'Corner radius.' },
  { name: 'coat', type: '[string, string, string]', description: 'The three colours of the Dichroic edge.' },
  { name: 'theme', type: "'light' | 'dark' | 'system'", default: "'system'", description: 'Light or dark, or follow the system.' },
  { name: 'expand', type: 'boolean', default: 'false', description: 'Keeps the stack fanned out.' },
  { name: 'visibleToasts', type: 'number', default: '3', description: 'How many show at once. The rest wait, hidden.' },
  { name: 'duration', type: 'number', default: '5000', description: 'Milliseconds before a toast closes.' },
  { name: 'gap', type: 'number', default: '12', description: 'Space between fanned-out toasts, in px.' },
  { name: 'offset', type: 'number', default: '24', description: 'Distance from the edge of the viewport, in px.' },
  { name: 'contained', type: 'boolean', default: 'false', description: 'Keeps it inside the nearest positioned ancestor instead of the viewport.' },
  { name: 'hotkey', type: 'string[]', default: "['altKey', 'KeyT']", description: 'Moves focus to the newest toast. A Toaster with an id has none unless you set it.' },
  { name: 'label', type: 'string', default: "'Notifications'", description: 'Landmark name for screen readers.' },
  { name: 'id', type: 'string', description: 'Shows only toasts sent with this toasterId.' },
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
  { name: 'open / defaultOpen / onOpenChange', type: 'boolean / boolean / (open) => void', description: 'Control it yourself, or let it keep its own state.' },
  { name: 'side', type: "'bottom' | 'top' | 'left' | 'right'", default: "'bottom'", description: 'The edge it comes from.' },
  { name: 'snapPoints', type: "Array<number | `${number}px`>", description: 'Sizes it can rest at, smallest first. Numbers are fractions of the viewport. Leave out to fit the content.' },
  { name: 'activeSnapPoint / defaultSnapPoint / onActiveSnapPointChange', type: 'SnapPoint', description: 'Set or follow the current snap point.' },
  { name: 'dismissible', type: 'boolean', default: 'true', description: 'When false, swiping, Esc and the overlay don’t close it. Add a Drawer.Close.' },
  { name: 'recess', type: 'boolean | { depth?, bounce? }', default: 'false', description: 'Pushes the element marked data-halo-recess back while open. Depth defaults to 0.06 and bounce to 0.42.' },
  { name: 'spring', type: 'SpringInput', default: '{ duration: 0.38, bounce: 0.1 }', description: 'How fast and bouncy the movement is.' },
  { name: 'world / theme / density', type: 'same as Toaster', description: 'The same as on Toaster.' },
  { name: 'radius', type: 'preset | number', default: '28px', description: 'Corner radius of the open edge, up to 40px.' },
];

export const drawerParts: PropRow[] = [
  { name: 'Drawer.Trigger', type: '<button>', description: 'Opens the drawer.' },
  { name: 'Drawer.Content', type: '<dialog> + panel', description: 'The sheet. overlay={false} hides the dim layer behind it.' },
  { name: 'Drawer.Handle', type: '<button>', description: 'Press to open to the next snap point. The arrow keys step both ways.' },
  { name: 'Drawer.Title', type: '<h2>', description: 'Required. Names the dialog.' },
  { name: 'Drawer.Description', type: '<p>', description: 'Describes the dialog.' },
  { name: 'Drawer.Close', type: '<button>', description: 'Closes the drawer.' },
  { name: 'Drawer.Scroll', type: '<div>', description: 'Wrap long content in it. Dragging at its start moves the drawer.' },
  { name: 'useDrawer()', type: '{ open, setOpen, activeSnap, setActiveSnap }', description: 'For your own controls inside Drawer.Root.' },
];

export const tokens: PropRow[] = [
  { name: '--halo-surface', type: 'colour', description: 'Glass colour. Keep it see-through.' },
  { name: '--halo-surface-solid', type: 'colour', description: 'Used when transparency is reduced or blur is not supported.' },
  { name: '--halo-fg / --halo-fg-muted', type: 'colour', description: 'Main and secondary text.' },
  { name: '--halo-blur / --halo-saturate', type: 'length / number', description: 'How much the glass blurs and saturates what is behind it.' },
  { name: '--halo-world-edge', type: 'colour | gradient', description: 'The edge.' },
  { name: '--halo-coat-a / -b / -c', type: 'colour', description: 'The three colours of the Dichroic edge.' },
  { name: '--halo-shadow', type: 'box-shadow', description: 'The shadow.' },
  { name: '--halo-radius', type: 'length', description: 'Corner radius.' },
  { name: '--halo-popover-width', type: 'length', description: 'Widest a popover can be. Defaults to 320px.' },
  { name: '--halo-control / --halo-control-fg', type: 'colour', description: 'Action button and its text.' },
  { name: '--halo-success / error / warning / info', type: 'colour', description: 'Colours for each type.' },
];

export const selectors: PropRow[] = [
  { name: '.halo-toast', type: 'class', description: 'Each toast. Parts add -body, -icon, -title, -description, -action or -close.' },
  { name: '[data-type]', type: 'attribute', description: 'default, success, error, warning, info or loading.' },
  { name: '[data-front]', type: 'attribute', description: 'The toast at the front of the stack.' },
  { name: '[data-intent]', type: 'attribute', description: 'tint, edge or glow.' },
  { name: '[data-hidden]', type: 'attribute', description: 'A toast past the visible count.' },
  { name: '[data-swiping] / [data-streaming]', type: 'attribute', description: 'A toast being swiped, or with text still arriving.' },
  { name: '.halo-drawer-panel[data-dragging]', type: 'attribute', description: 'A drawer being dragged.' },
  { name: '.halo-popover[data-side]', type: 'attribute', description: 'The side it opened on, after any flip.' },
  { name: '.halo-swipe[data-showing] / [data-armed]', type: 'attribute', description: 'The side whose actions show, and whether letting go will run the commit action.' },
];

export const popoverRootProps: PropRow[] = [
  { name: 'open / defaultOpen / onOpenChange', type: 'boolean', description: 'Control it yourself, or let it keep its own state.' },
  { name: 'side', type: "'top' | 'bottom' | 'left' | 'right'", default: "'bottom'", description: 'The side it opens on. Flips when there is no room.' },
  { name: 'align', type: "'start' | 'center' | 'end'", default: "'center'", description: 'How it lines up with the trigger.' },
  { name: 'offset', type: 'number', default: '8', description: 'Gap to the trigger, in px.' },
  { name: 'spring', type: 'SpringInput', default: '{ duration: 0.32, bounce: 0.14 }', description: 'How fast and bouncy the movement is.' },
  { name: 'world / theme / density', type: 'same as Toaster', description: 'The same as on Toaster.' },
  { name: 'radius', type: 'preset | number', default: '18px', description: 'Corner radius.' },
];

export const popoverParts: PropRow[] = [
  { name: 'Popover.Trigger', type: '<button>', description: 'Opens and closes the popover.' },
  { name: 'Popover.Popup', type: '<div popover role="dialog">', description: 'The panel. Focus moves to an element with autofocus or data-autofocus, or to the panel itself.' },
  { name: 'Popover.Title', type: '<h2>', description: 'Names the popover. Without one, give Popover.Popup an aria-label.' },
  { name: 'Popover.Description', type: '<p>', description: 'Describes the popover.' },
  { name: 'Popover.Close', type: '<button>', description: 'Closes the popover.' },
];

export const swipeGroupProps: PropRow[] = [
  { name: 'hint', type: 'boolean', default: 'false', description: 'Nudges the first row once when the list scrolls into view, to show that it swipes. Off under reduced motion.' },
  { name: 'fullSwipe', type: 'boolean', default: 'true', description: 'When false, a swipe only shows the actions and never runs one. Swipe.Root can override it.' },
  { name: 'world / theme / density', type: 'same as Toaster', description: 'The same as on Toaster.' },
  { name: 'radius', type: 'preset | number', default: '18px', description: 'Corner radius of each row.' },
  { name: '--halo-swipe-gap', type: 'CSS length', default: '8px', description: 'Space between rows.' },
];

export const swipeParts: PropRow[] = [
  { name: 'Swipe.Group', type: '<ul> + status region', description: 'The list. Keeps one row open at a time.' },
  { name: 'Swipe.Root', type: '<li>', description: 'One row. disabled turns swiping off and keeps the buttons. fullSwipe overrides the Group. spring sets the slide.' },
  { name: 'Swipe.Content', type: '<div>', description: 'The part that slides. Links and buttons inside it still work.' },
  { name: 'Swipe.Actions', type: '<div>', description: "side='end' (default) or 'start'. Mirrors in right-to-left text." },
  { name: 'Swipe.Action', type: '<button>', description: 'A button. commit lets a full swipe run it. announce is read out afterwards.' },
];

export const activityFunctions: PropRow[] = [
  { name: 'activity(title, options?)', type: 'ActivityJob', description: 'Starts a job and returns the calls below. Options: detail, a second line; onCancel, which adds a Cancel button.' },
  { name: 'activity.run(title, work, options)', type: 'Promise<T>', description: 'Runs work(job, signal) as a job and returns its result. Options: done (required) and failed, each a string, an object or a function; detail; retry (default true); signal, to cancel it from your code.' },
  { name: 'job.progress(value, detail?)', type: '0 to 1, or undefined', description: 'Fills the edge. Pass undefined when you don’t know how far along it is.' },
  { name: 'job.update(title, options?)', type: 'void', description: 'Changes the title. Options: detail.' },
  { name: 'job.ask(question, options?)', type: 'Promise<boolean>', description: 'Asks with two buttons and waits. Options: detail, facts, confirm, deny, emphasis and signal. Resolves false if the job ends first.' },
  { name: 'job.askText(question, options?)', type: 'Promise<string | null>', description: 'Asks for a typed reply and waits. Options: detail, facts, signal, placeholder, suggestions and submit. Resolves null if the job ends first.' },
  { name: 'job.fail(title, options?)', type: 'void', description: 'Marks it failed and opens the capsule. Options: detail, retry and retryLabel.' },
  { name: 'job.done(title, options?)', type: 'void', description: 'Finishes the job. It stays until someone clears it. Options: detail and action.' },
  { name: 'job.dismiss()', type: 'void', description: 'Removes the job without a result.' },
  { name: 'activity.clear()', type: 'void', description: 'Clears every finished job.' },
];

export const requestFunctions: PropRow[] = [
  { name: 'job.receive(response)', type: 'Response', description: 'Throws on an error status, with the response as the error’s cause. Shows download progress when the size is known.' },
  { name: 'job.transfer(event)', type: 'void', description: 'Shows progress from an event with loaded and total, such as those from axios and XMLHttpRequest.' },
  { name: 'connectQueryClient(queryClient)', type: '() => void', description: 'Shows every mutation that has mutationActivity(). Call it once, in the browser. Returns a function that disconnects it.' },
  { name: 'mutationActivity(options)', type: 'meta for a mutation', description: 'Options: title, a string or a function of the variables; done (required); failed; detail; retry (default true).' },
];

export const activityProps: PropRow[] = [
  { name: 'defaultPosition', type: "'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right'", default: "'bottom-center'", description: 'Where it starts.' },
  { name: 'position / onPositionChange', type: 'ActivityPosition', description: 'Control the position yourself, for example to remember it.' },
  { name: 'positions', type: 'ActivityPosition[]', default: 'all six', description: 'Where people can move it. Pass an empty array to keep it still.' },
  { name: 'contained', type: 'boolean', default: 'false', description: 'Keeps it inside the nearest positioned ancestor instead of the viewport.' },
  { name: 'offset', type: 'number', default: '24', description: 'Distance from the edges, in px.' },
  { name: 'hotkey', type: 'string[]', default: "['altKey', 'KeyJ']", description: 'Moves focus to the capsule. Pass an empty array to turn it off.' },
  { name: 'label', type: 'string', default: "'Activity'", description: 'Landmark name for screen readers, and the heading of the list.' },
  { name: 'spring', type: 'SpringInput', default: "'smooth'", description: 'How fast and bouncy the movement is.' },
  { name: 'shape', type: "'pill' | 'circle'", default: "'pill'", description: 'A circle shows only a number or an icon until a job needs someone.' },
  { name: 'world / theme / density', type: 'same as Toaster', description: 'The same as on Toaster.' },
  { name: 'radius', type: "'square' | 'soft' | 'round' | 'pill' | number", description: 'Corners of the capsule and card, up to 40px. A circle stays round.' },
  { name: 'coat', type: '[string, string, string]', description: 'The three edge colours. Any CSS colour.' },
  { name: 'icons', type: '{ running, asking, failed, done }', description: 'Replaces the icon for any status.' },
  { name: 'labels', type: 'Partial<ActivityLabels>', description: 'Changes or translates every built-in word, including those only screen readers hear.' },
  { name: 'classNames', type: '{ capsule, closed, card, title, detail, button, primaryButton, input }', description: 'Classes for each part.' },
  { name: 'renderClosed', type: '(summary) => ReactNode', description: 'Draws the inside of the closed capsule. The summary has status, text, note, elapsed, action, progress and running.' },
];

export const chatActivityOptions: PropRow[] = [
  { name: 'title', type: 'string', default: "'Working on it'", description: 'The job’s name while the agent works.' },
  { name: 'step', type: '(tool) => string | undefined', description: 'Names the job after the running tool. You get the tool’s name and input.' },
  { name: 'approval', type: '(tool) => { question, … }', description: 'Words an approval. Takes the same options as ask().' },
  { name: 'done', type: '{ title, detail, action }', default: "{ title: 'Finished' }", description: 'What the finished job says.' },
  { name: 'failed', type: 'string', default: "'Something went wrong'", description: 'What a failed job says. The error message goes below it, unless it is HTML or JSON.' },
];

export const activityTokens: PropRow[] = [
  { name: '--halo-activity-size', type: 'length', default: '46px', description: 'Height when closed, and the width of a circle.' },
  { name: '--halo-activity-width', type: 'length', default: '388px', description: 'Width of the open card.' },
  { name: '--halo-activity-radius', type: 'length', default: '29px', description: 'Corners. The radius prop also sets it.' },
  { name: '--halo-activity-control-radius', type: 'length', default: '999px', description: 'Corners of the buttons and reply field.' },
  { name: '--halo-ring-width', type: 'length', default: '2.5px', description: 'Thickness of the edge.' },
  { name: '--halo-ring-track', type: 'colour', description: 'The unfilled part of the edge.' },
  { name: '--halo-success / error / warning', type: 'colour', description: 'Finished, failed and waiting.' },
];
