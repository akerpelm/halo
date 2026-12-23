# Changelog

All notable changes to `halo-ui-react`. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/).

## 0.2.1 (2026-12-23)

### Fixed

- `useChatActivity()` no longer shows a raw HTML or JSON response in the capsule when a chat request fails. The job still says what `failed` says.

## 0.2.0 (2026-12-23)

### Added

- `halo-ui-react/activity`: `activity()` and `<ActivityCapsule>` for work that is still running. A job reports `progress`, can `ask` a question and await the answer, `askText` for a typed reply, and ends with `fail` (with an optional retry) or `done`. The capsule stays on screen, stays small until a job needs someone, then opens by itself with the buttons that settle it, and gives each job its own section of its edge, so one job starting or finishing never moves another's progress. A job that reports no progress, or passes `undefined`, shows a short light travelling along its section instead of a percentage. People can drag or flick the capsule to any of six positions, or press Move in its list, and every place it can go is marked while they drag; `positions` limits where it can go, and `position` with `onPositionChange` lets an app remember the choice, and the capsule glides when the app changes it. `shape="circle"` shrinks it to a circle until someone is needed. `radius`, `coat`, `icons`, `labels`, `classNames`, `renderClosed` and CSS custom properties change its size, colours, words and contents.
- `activity.run()`: wrap async work and the job finishes, fails, retries and cancels by itself. The promise waits through a failure, so a retry that works still returns its result; `retry: false` rejects at once. Jobs without a percentage say how long they have been going after five seconds.
- Connections for requests in `halo-ui-react/activity`: `job.receive(response)` checks a `fetch()` response and shows its download, `job.transfer` takes progress events from axios and `XMLHttpRequest`, and `connectQueryClient()` with `mutationActivity()` shows TanStack Query mutations. None of them adds a dependency.
- `useChatActivity()` in `halo-ui-react/activity`: pass it an AI SDK `useChat()` result and the capsule shows the run as one job, with each tool that needs approval. `ask()` and `askText()` take `facts` (labelled rows for exactly what is being decided) and a `signal` that takes the question back, and `ask()` takes `emphasis: 'none'` for choices where neither answer should stand out.
- `halo-ui-react/popover`: `Popover` parts (`Root`, `Trigger`, `Popup`, `Title`, `Description`, `Close`) on the native popover attribute and CSS anchor positioning, with a measured fallback where anchor positioning is missing. The popup grows out of its trigger on a spring, its edge gradient radiates from where it meets the trigger, and it closes back into the trigger when the trigger scrolls away or is covered.
- `halo-ui-react/swipe`: `Swipe` parts (`Group`, `Root`, `Content`, `Actions`, `Action`). A flick-projected release opens the row or runs its `commit` action; every action is a real button that Tab reveals; `Swipe.Group` keeps one row open, closes the gap a removed row leaves with transforms, moves focus on, and announces results. `fullSwipe={false}` makes every swipe stop with the actions showing.
- Named exports for every drawer, popover and swipe part (`DrawerRoot`, `PopoverRoot`, `SwipeGroup` and so on) beside the namespaces. The named drawer parts render from a Next.js server component, where `<Drawer.Root>` fails with "Element type is invalid".

### Changed

- README: claims replaced with the behaviour behind them, and a size table generated from the build (toast 8.5 kB, drawer 5.9 kB, min+gzip).
- The drawer handle is 44px across on touch screens. A later rule had kept it at 32px.
- Package description rewritten, and `bottom-sheet`, `notifications` and `snackbar` added to keywords.

## 0.1.0 (2026-11-15)

### Added

- `toast()` with `success`, `error`, `warning`, `info`, `loading`, `promise`, `update`, `dismiss` and `isActive`, plus `toast.undo()`, `toast.stream()`, `from` (launch from the trigger) and `group` (collapse repeats).
- `<Toaster>` with six positions, six spring-driven entrances, three time-left indicators, `intent` colouring, density, radius, and polite and assertive live regions.
- `Drawer` parts (`Root`, `Trigger`, `Content`, `Handle`, `Title`, `Description`, `Close`, `Scroll`) and `useDrawer`, on the native `<dialog>`, with snap points chosen by flick projection and an optional page `recess`.
- The spring engine on its own: `halo-ui-react/spring`.
- Nine worlds (`dichroic`, `partition`, `smoked`, `vapor`, `crystal`, `ink`, `opal`, `mercury`, `vellum`) and custom worlds in plain CSS.
