import { LLMS_URL } from '../lib/site';

export const recipes: ReadonlyArray<{ id: string; title: string; when: string; prompt: () => string }> = [
  {
    id: 'recipe-activity',
    title: 'Show background work',
    when: 'Uploads, exports, imports, or anything that takes more than a moment.',
    prompt: () => `Show this app's background work with Halo Activity. Read ${LLMS_URL} first.
1. npm i halo-ui-react, and import 'halo-ui-react/styles.css' once in the root layout or entry file.
2. Render <ActivityCapsule /> once near the root, outside the router outlet.
3. Find the requests that take more than a few seconds and connect each one. fetch, axios and server actions go inside activity.run(). TanStack Query mutations get meta: mutationActivity({ title, done, failed }) after one connectQueryClient(queryClient) in the browser, or activity.run() inside mutationFn, never both. Leave quick requests and queries alone.
4. Name each job after what is happening. Show a percentage only from real numbers. Never invent progress.
5. Set retry: false on anything that must not run twice, such as payments. In failed, say what stopped in plain words.
6. Keep toasts for news that needs no answer.`,
  },
  {
    id: 'recipe-agent',
    title: 'Show an AI agent’s work',
    when: 'Your product runs an agent that searches, uses tools, or needs decisions.',
    prompt: () => `Show this app's AI agent in Halo Activity. Read ${LLMS_URL} first.
1. npm i halo-ui-react, import 'halo-ui-react/styles.css' once, and render <ActivityCapsule /> once near the root.
2. If the app uses the AI SDK's useChat(), pass its result to useChatActivity() from 'halo-ui-react/activity', set sendAutomaticallyWhen as ${LLMS_URL} shows, word the approvals with its options, and stop here.
3. Otherwise start one job per run: const job = activity('Searching the web', { onCancel }). Call job.update('Reading pages') when the agent moves to a new step. Use plain words, not tool names.
4. When it needs a decision, call await job.ask(question, { detail, confirm, deny, emphasis: 'none' }) and label the buttons with the two choices.
5. ask() resolves false if the job is cancelled, so abort the agent in onCancel and check the signal before using the answer.
6. Ask before anything that sends, spends or deletes, and list exactly what will happen in facts: [{ label, value }]. Finish with job.done(title, { action }), where action opens the result. If the run fails, call job.fail(title, { detail, retry }).`,
  },
  {
    id: 'recipe-toasts',
    title: 'Add toasts',
    when: 'A new app, or one with no notification system yet.',
    prompt: () => `Add Halo toasts to this React app. Read ${LLMS_URL} first.
1. npm i halo-ui-react, and import 'halo-ui-react/styles.css' once in the root layout or entry file.
2. Render <Toaster /> once near the root, inside providers and outside the router outlet.
3. Use toast.success / toast.error / toast.info / toast.warning for outcomes, toast.promise for async work, and toast.update(id, ...) to change a toast in place.
4. Give actions as { action: { label, onClick } }.
Keep messages short: a title, plus a description only when it adds something.`,
  },
  {
    id: 'recipe-sonner',
    title: 'Migrate from Sonner',
    when: 'The app imports from "sonner".',
    prompt: () => `Replace Sonner with Halo in this app. Read ${LLMS_URL} first.
- Change imports from 'sonner' to 'halo-ui-react/toast', and add import 'halo-ui-react/styles.css' once.
- toast(), toast.success/error/warning/info/loading, toast.promise, and toast.dismiss keep the same call shapes.
- <Toaster> props: position, expand, visibleToasts, and closeButton carry over unchanged.
- richColors becomes intent="tint". toastOptions.classNames becomes classNames on <Toaster>.
- Remove custom CSS that overrides Sonner's transform or transition.
Do not change message text. Run the app and confirm toasts appear, stack, and dismiss.`,
  },
  {
    id: 'recipe-drawer',
    title: 'Add a drawer',
    when: 'A mobile sheet, a share sheet, or a side panel.',
    prompt: () => `Add a Halo drawer. Read ${LLMS_URL} first.
Use Drawer.Root > Drawer.Trigger + Drawer.Content > Drawer.Handle, Drawer.Title (required), Drawer.Description, Drawer.Scroll around long content, and Drawer.Close.
Snap points are viewport fractions or '320px' strings, smallest first. For side panels use side="right" with no snap points.
Do not add a portal or an overlay component: Drawer.Content handles both.`,
  },
  {
    id: 'recipe-vaul',
    title: 'Migrate from Vaul',
    when: 'The app imports from "vaul".',
    prompt: () => `Replace Vaul with Halo's Drawer. Read ${LLMS_URL} first.
- Change imports from 'vaul' to 'halo-ui-react/drawer', and add import 'halo-ui-react/styles.css' once.
- Delete Drawer.Portal and Drawer.Overlay wrappers. Drawer.Content has its own overlay.
- snapPoints carries over. activeSnapPoint + setActiveSnapPoint become activeSnapPoint + onActiveSnapPointChange.
- direction becomes side.
- shouldScaleBackground becomes recess, and the [data-vaul-drawer-wrapper] element gets data-halo-recess instead.
- Keep Drawer.Title in every drawer; it labels the dialog.`,
  },
  {
    id: 'recipe-stream',
    title: 'Stream an AI reply',
    when: 'Long-running model output that should show progress.',
    prompt: () => `When the app streams a model reply, show it with toast.stream(source, { title: 'Summarising…', success: 'Summary ready' }).
The source must be an AsyncIterable<string> or ReadableStream<string> of text chunks. Await the returned promise for the full text.
Do not announce the text elsewhere. Halo announces it once, when it finishes.`,
  },
  {
    id: 'recipe-undo',
    title: 'Make destructive actions undoable',
    when: 'Archive, delete, remove, or move.',
    prompt: () => `For each destructive action, apply it optimistically, then call toast.undo('Conversation archived', { onUndo: restore }), where restore reverses it.
Do not add confirmation dialogs where undo is possible.`,
  },
];

export function recipePrompt(id: string): string {
  const recipe = recipes.find((r) => r.id === id);
  if (!recipe) throw new Error(`No recipe ${id}`);
  return recipe.prompt();
}
