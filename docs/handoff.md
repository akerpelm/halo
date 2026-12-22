# Handoff

Written 2026-12-22. This session made Activity useful without a percentage, and connected it to common request libraries.

## Where it stands
- Everything is on the `home-concept` branch, pushed to GitHub on 2026-12-22 without a pull request. `main` is unchanged, so haloui.dev still shows the old springs-led site.
- npm `latest` is 0.1.0, which has no Activity, Popover or Swipe. All of that is under Unreleased in the changelog for 0.2.0.
- The pitch is "start it, carry on, Halo speaks up". Most work has no percentage, so the home story shows none. Agent work is a big reason to use it, not the only one.
- Do not merge to `main` before 0.2.0 is on npm: merging deploys the site, and its home page tells people to `npm i halo-ui-react` for Activity.
- Checked on 2026-12-22: typecheck clean, 175 library tests, 190 Chromium tests, and Activity's 19 tests in Firefox and WebKit each. The Mac was overloaded, so four Chromium tests timed out in the full run and passed when run alone.

## Changed this session
- `activity.run()` wraps a request: working, done, failed, "Try again" and Cancel. Jobs without a percentage show a travelling light, and elapsed time after five seconds.
- `packages/react/src/activity/requests/`: `job.receive` (fetch), `job.transfer` (axios, XMLHttpRequest), `connectQueryClient` and `mutationActivity` (TanStack Query).
- New docs page `/docs/requests`, a new home opening, and matching guidance in `llms.md` and the agent recipe.
- Fixed: Cancel was lost after "Try again", playground sliders looked full in Firefox, and Chrome left a gap in the light.

## Findings
- `useChatActivity()` is tested with the real `useChat`, but with scripted replies. It has never run against a live model or server (`packages/react/test/chat-activity.test.tsx`).
- "Try again" after a failed run asks for the whole reply again, so a tool that needs no approval can run twice. The docs say so (`apps/site/src/docs/pages-activity.tsx`).
- Activity is 12.7 kB. Whether an app that skips `useChatActivity()` leaves its code out has not been measured.
- When the Mac is busy with other builds, Playwright tests time out. Check the load before treating a timeout as a bug.
- In Playwright, `waitForFunction` with an async predicate returns at once. The `atRest` helper in the e2e tests uses `page.evaluate` for that reason.

## Open questions and HUMAN gates
- Live-model test app: go ahead or not? It was offered on 2026-12-22 and not answered. It needs an API key from the owner and costs a little to run.
- npm trusted publisher for `halo-ui-react`: only the owner can add it (exact values in `CLAUDE.md`, "Waiting on the owner", item 1). It blocks the 0.2.0 release.
- Open a pull request for `home-concept`? It would run CI. Merging it deploys the site, so that waits for 0.2.0.
- Real iPhone and Android checks need the owner's devices.
- Showing it to about five people who build agents, before or after the release, is the owner's to arrange.

## Next session (at most 4 items)
1. Live-model test app, once the owner says yes and supplies a key: a small chat in its own local folder outside this public repo, with one tool that needs approval and one that does not. Done when approve, decline, stop, failure and "Try again" have each been seen working. Read `packages/react/src/activity/chat/use-chat-activity.ts`, `packages/react/src/activity/chat/chat-activity.ts`, `apps/site/src/lib/chat-code.ts`.
2. Extend "How it is tested" on the Accessibility page to cover all five components. Done when every statement there matches a test that exists. Read `apps/site/src/docs/pages-guides.tsx`, `apps/site/e2e/a11y.spec.ts`, `apps/site/e2e/keyboard.spec.ts`.
3. Prepare 0.2.0, once the trusted publisher is set up: move Unreleased under `## 0.2.0 (date)`, bump the version, run every check and commit. The owner pushes the tag. Read `packages/react/CHANGELOG.md`, `.github/workflows/publish.yml`.

## Later
- A `steps` option for jobs with known steps ("2 of 3"). Proposed on 2026-12-22 and put off.
- The popover test "stays on screen at 320px" failed once and then passed 20 repeats: it reads the side and the edge light at two moments.
- Non-modal drawer.
- Measure Activity's size without `useChatActivity()`.
- Ready-made connections for other agent tools.
- The rest of the 0.2 plan, the docs guides and the shadcn registry (`CLAUDE.md`, "Next for agents").

## Read first
1. `CLAUDE.md`, above all "On the `home-concept` branch"
2. `packages/react/src/activity/store/activity.ts`
3. `apps/site/src/docs/pages-activity.tsx`
4. `DESIGN.md`, before any visual change

## Running state
- A `vite preview` of the current build was serving http://localhost:4173 on 2026-12-22. It may stop when that session closes. If it is gone: `pnpm build`, then `npx vite preview --port 4173 --strictPort` in `apps/site`.
- Playwright reuses whatever is on port 4173, so rebuild before testing or it tests old code.
- Branches: `home-concept` (current work), `activity` (an earlier step, already contained in it), `main` (live).
