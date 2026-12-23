# Halo

Activity, Toast, Drawer, Popover and Swipe actions for React, with a frosted-glass material and nine visual worlds. Activity (work that is still running) leads; the springs are how it moves, not the pitch.

- Site: https://haloui.dev (docs, playground, showcase)
- npm: `halo-ui-react` (0.1.0, MIT)
- Repo: https://github.com/akerpelm/halo (public)

Picking up work? `docs/handoff.md` has the current state and next items, and wins over the lists at the end of this file.

Read `DESIGN.md` before any visual change and `PRODUCT.md` for the brief. This file wins over any general conventions on conflict.

## Layout

```
packages/react   halo-ui-react, the library (tsup, no runtime dependencies besides React 18.2+)
  src/spring/      closed-form spring solver, spring values, one shared frame loop
  src/gesture/     velocity tracking (last 80 ms), rubber-banding, flick projection
  src/utils/       appearance tokens, media queries, scroll lock, controllable state
  src/drawer/      root/ trigger/ content/ handle/ title/ description/ close/ scroll/ + index.parts.ts
  src/toast/       store/ toaster/ toast-item/ icons/
  src/popover/     root/ trigger/ popup/ (placement, motion) title/ description/ close/ + index.parts.ts
  src/activity/    chat/ (useChatActivity for the AI SDK) look/ (labels, icons, class names) store/ (jobs, ask, retry) capsule/ (morph, move, positions, focus) ring/ views/
  src/swipe/       group/ (layout, focus) root/ (geometry, motion) content/ (drag) actions/ action/ + index.parts.ts
  src/styles.css   the material and all worlds as CSS custom properties
  test/            vitest + jsdom
apps/site        haloui.dev (Vite, React 19, Tailwind v4)
  src/sections/    home (activity story, several jobs, agent, position, look, code, components, worlds, get started) and the playground's five builders
  src/docs/        docs pages, search, prop tables, the mobile docs menu
  src/components/  capsule-glow (lights the page from the capsule's ring), demo-activity, demo-agent and demo-position (home and the Activity page), drawer-stage, nav, and the rest
  src/lib/         router, settings (world and theme), build config, code highlighting
  src/routes.ts    the route manifest: every path, title, description and OG image. Nav order, prerender, sitemap and llms.txt read it
  src/prerender/   head tags, sitemap, llms.txt, _headers and _redirects, and the HTML-to-Markdown converter
  src/content/     llms.md, the template for /llms.txt
wrangler.jsonc   Cloudflare deploy config (static assets, 404.html for unknown paths)
```

Entry points: `halo-ui-react`, `halo-ui-react/activity`, `halo-ui-react/toast`, `halo-ui-react/drawer`, `halo-ui-react/popover`, `halo-ui-react/swipe`, `halo-ui-react/spring`, `halo-ui-react/styles.css`. The public API is `activity()`, `<ActivityCapsule>`, `toast()`, `<Toaster>`, the `Drawer`, `Popover` and `Swipe` namespaces (plus a named export for every drawer, popover and swipe part, which is what works from a React Server Component), `useDrawer`, and the spring helpers. Do not change it without a version bump and a docs update.

## Commands

```sh
pnpm install
pnpm dev         # builds the library, then runs the site with library source aliased in
pnpm test        # 175 library tests (vitest)
pnpm typecheck
pnpm build
pnpm --filter haloui-site test:e2e   # 193 Playwright checks against a prerendered preview build
pnpm --filter halo-ui-react size     # after a library build: rewrite sizes.json and the size tables in both READMEs
pnpm --filter haloui-site og         # regenerate public/og/*.png after changing a route title
```

pnpm 10, Node 22 (`.node-version`; the publish workflow uses Node 24 because trusted publishing needs npm 11.5+). Run builds one after another: a stale `tsup --watch` from an earlier `pnpm dev` can empty `dist` mid-build. Restart `pnpm dev` after changing `tsup.config.ts`.

## Rules

- Never type a bundle size, the version or the React peer range by hand. Read them from `packages/react/sizes.json` and `package.json` (`apps/site/src/lib/package-facts.ts`). CI fails when `sizes.json` is stale.

- No comments in code. The only exception is JSDoc on the library's public API.
- TypeScript strict. `type` over `interface`, named exports, one component per file, kebab-case file names. No `any`, no non-null `!`.
- Library structure follows Base UI: a folder per part, `index.parts.ts` naming the parts, and a named hook beside a component for any behaviour that would crowd it (`use-drawer-drag.ts`, `use-toast-swipe.ts`).
- Tailwind v4 with tokens in `@theme`; no raw hex in components. `cn()` for conditional classes.
- Animate transform and opacity only. Every animation honours `prefers-reduced-motion`.
- Accessibility is required: WCAG AA contrast, a visible `:focus-visible` ring on everything interactive, 44px targets on coarse pointers, semantic HTML first.
- Smallest change that solves the problem. Plan multi-file changes in a few bullets before building.
- Small commits, imperative subject (`add`, `fix`, `remove`). Ask before pushing, force-pushing, or publishing to npm. A push to `main` deploys the site at the same time CI starts, so a failing check does not stop the deploy: run the checks yourself before pushing.
- No absolute claims in copy ("fully accessible", "no other library", "drop-in"). State the behaviour and link the proof.

## Verifying a change

Typecheck, test and build before every commit. CI runs those plus the Playwright checks (`apps/site/e2e`) on every pull request and every push to `main`. The Playwright suite covers axe, overflow, the keyboard walk (including each playground builder), page transitions, reduced motion, every builder at six widths, and text contrast on glass in all ten worlds and both themes (`e2e/worlds.spec.ts`, because axe skips text on translucent, blurred backgrounds) in Chromium. For anything visual, still open the page in a browser and check:

- widths 320, 375, 640, 768, 1024, 1440: no horizontal overflow, nothing clipped;
- light and dark, in Dichroic and at least one other world (Ink, Smoked and Midnight catch the most bugs);
- axe with zero violations on `/`, `/playground`, and a docs page;
- a keyboard walk where every stop shows a focus ring;
- page transitions between Home, Docs and Playground, and between docs pages, with nothing flickering;
- reduced motion.

Bring a library change's behaviour under test: break the code on purpose and confirm a test fails.

## Deploying and releasing

- Site: automatic. Cloudflare Workers Builds deploys every push to `main` (`pnpm run build`, then `npx wrangler deploy`) and reports a check on the GitHub commit.
- Library: move the `## Unreleased` notes in `packages/react/CHANGELOG.md` under `## x.y.z (date)`, bump `version` in `packages/react/package.json`, commit, then push a `vx.y.z` tag. `.github/workflows/publish.yml` checks the tag, changelog and sizes, builds, tests, publishes with npm trusted publishing (provenance included, no token), and creates the GitHub Release from the changelog. The owner pushes release tags; agents prepare the commit.

## Gotchas

- The site is prerendered (`vite build --ssr` + `scripts/prerender.mjs`) and hydrated. Never read `window`, `document`, `localStorage`, `navigator` or `matchMedia` at module level or during render: use `useSyncExternalStore` with a server snapshot, or an effect. A hydration mismatch shows up as React error #418 and fails `e2e/seo.spec.ts`.
- During hydration, settings and media queries return their server values (Dichroic, dark, motion allowed), then update. Effects that run once on mount must read the live value. `html[data-booting]` hides panes until the saved world and theme have rendered.
- A new page needs an entry in `src/routes.ts`. Docs pages also need a `docPages` entry with the same slug.

- A `view-transition-name` makes its element a backdrop root, so frosted glass inside stops blurring the page. Persistent chrome is named only during transitions: `html:active-view-transition [style*='--vt-name']` in `apps/site/src/styles.css`.
- Text inside a Halo pane uses `--halo-fg` and `--halo-fg-muted`, never the site's `text-ink*` tokens: those follow the page theme, while dark-only worlds (Smoked, Midnight) stay dark on a light page.
- A world that sets `color-scheme: dark` (Smoked, Midnight) resolves every `light-dark()` inside it to the dark value, so it cannot vary by page theme that way; Midnight's light-page override is a site selector on `html[data-theme='light']`.
- e2e helpers: `openPage` waits for the saved world and for CSS transitions to finish, and `lastTransition` waits for a transition newer than the last one it returned. Both fixed real flakes; keep them.
- Never define a world's `--halo-surface-solid` as `var(--halo-surface)`. Overrides built from it become a cycle and the pane turns transparent.
- Measure layout in `useLayoutEffect`, not `useEffect`, or view-transition snapshots capture unplaced elements.
- `apps/site/vite.config.ts` aliases `halo-ui-react/*` to library source, and `apps/site/tsconfig.json` `paths` does the same for types. A new or moved library entry needs both, or CI's typecheck (which runs before any build) cannot find it.
- The domain is `haloui.dev` but the package is `halo-ui-react`. When renaming, never touch `haloui.dev`.

## On the `home-concept` branch (pushed 2026-12-23, not merged)

- `halo-ui-react/activity`, its docs page, and a new home page that leads with it. The section below still describes what is live.
- The home story pins one enlarged capsule and drives a real job from the scroll position (`lib/story-job.ts`). `capsule-glow.tsx` copies the capsule's ring each frame and blurs it, so the page is only lit by what the job is doing. Its height is one screen per chapter.
- Every `ActivityCapsule` shows the same jobs, so only one may be mounted at a time on a page: the home sections mount theirs while in view.
- Springs are not a selling point here (owner, 2026-12-22): keep them to the Motion page and the `spring` prop. The cable-hung docs panes were removed.
- The agent demo is scripted (`lib/agent-job.ts`) and says so on the page. The site has no model or search behind it.
- Search and the docs and playground chunks load on demand. After a deploy an open tab can ask for a file that is gone: search offers a reload, and pages reload once by themselves (`lib/lazy-surfaces.ts`).
- Do not deploy it before a release that contains activity: the home page tells people to `npm i halo-ui-react` for it.
- Activity's browser tests also pass in Playwright's Firefox and WebKit (2026-12-22). Nothing has been tried in Safari itself or on a real phone.
- The site opens dark unless someone picked light (owner, 2026-12-22); it does not follow the system setting. The OG cards are dark too.
- The capsule's look is props (`shape`, `radius`, `coat`, `icons`, `labels`, `classNames`, `renderClosed`) plus the `--halo-activity-*` and `--halo-ring-*` custom properties. Every built-in word lives in `activity/look/labels.ts`: never type one into a view.
- `shape="circle"` applies only while nobody is needed; a waiting job always gets words.
- The pitch is "start it, carry on, Halo speaks up", not a progress bar (owner, 2026-12-22). Most work has no percentage: `activity.run()` leads the docs, and the home story shows none.
- A job without progress shows a travelling light, drawn from the shared frame loop, and its elapsed time after 5 seconds. Reduced motion gets a still, dim edge.
- `activity.run()` stays pending after a failure, so a retry can still return its result. `retry: false` rejects at once.
- Requests connect by shape, with no dependency (`activity/requests/`): `job.receive` for fetch, `job.transfer` for axios and XHR, `connectQueryClient` + `mutationActivity` for TanStack Query. `test/requests.test.ts` runs the real libraries against a local server. The same mapping is written in `/docs/requests`, `llms.md` and the agent recipe: change all three together.
- Chrome leaves a hairline gap where a dashed outline begins and ends, so the light gets square ends while it crosses that point (`isSplit`).
- A finishing ring aims past the end and stops there (`CLOSE_AIM`), because a spring that settles on 100% creeps through the last few percent.
- `capsule-glow.tsx` holds a second copy of the ring, so scope selectors in tests to `.halo-activity-capsule`.
- Halo is for any work still running, and agent work is a big reason to use it, not the only one (owner, 2026-12-22). Keep the hero general. The browser extension and desktop app ideas are off the site.
- `useChatActivity` reads the AI SDK by shape, so the library has no dependency on it. `ai`, `@ai-sdk/react` and `zod` are dev dependencies: the tests run the real `useChat`. It must never send an answer nobody gave: `ask()` also resolves false when a job goes away.
- `ask()` favours the confirm button by default. When the options are equal, or the answer approves something an agent will do, use `emphasis: 'none'` so the design does not push people to one answer; `useChatActivity` does this by default.
- The home page ends once, on "Put your first job on screen." (`get-started.tsx`), and the footer is one row of links on every page. The owner asked for less text (2026-12-22): say each thing once, and keep the ideas list and the toast and drawer setups off the page.
- Software-rendered Chromium (the Playwright default) draws a sharp ghost of the page near the edges of blurred glass. GPU rendering does not. Do not chase it.

## Current state (2026-11-25)

Live at haloui.dev, `main` at the latest commit, all checks green.

- Four components: Toast, Drawer, Popover (native `popover` attribute, CSS anchor positioning with a measured fallback) and Swipe actions (rows over real buttons; a full swipe clicks the commit button). Sizes come from `sizes.json`.
- Every route is prerendered (`docs/toast.html`, served without a trailing slash) with its own title, description, canonical, Open Graph tags and a 1200x630 image (`public/og/`). Real 404s, `robots.txt`, `sitemap.xml`, `/docs` 301s to `/docs/getting-started`, every docs page has a `.md` twin, and `/llms.txt` follows the llms.txt spec.
- Home: eyebrow "An alternative to Sonner and Vaul", headline "Components that keep the speed of your flick.", a facts strip read from the package, the toast section (Why springs, four extra toast types, the spec card), "Three more on the same spring" (live drawer, popover and swipe demos), Worlds, and a "Get started" close.
- Docs (13 pages, grouped): Getting started, Next.js and SSR, Migrate from Sonner, Migrate from Vaul, Toast, Drawer, Popover, Swipe actions, Worlds, Motion, Customize, Accessibility, For agents. The Accessibility page still covers only the toast and drawer.
- Playground: Toast, Drawer, Popover and Swipe builders, each with live preview and code or an agent prompt.
- CI on pull requests and pushes to `main`: typecheck, tests, build, the size check, and the Playwright suite. Tag pushes (`v*`) run `publish.yml`.
- npm: 0.1.0 is `latest`, without Popover, Swipe or the named drawer exports. 0.2.0 is prepared on `home-concept` (2026-12-23) and publishes when the owner pushes the `v0.2.0` tag.

## Decisions not to undo

- The eyebrow says "An alternative to", not "Drop-in for": the Vaul migration removes Portal and Overlay and renames three props, and some Sonner features have no equivalent (see the Migrate pages).
- No GitHub star count in the facts strip until it helps rather than hurts.
- The old flick test was replaced because both sides looked the same on any normal drag. Why springs uses its own spring (0.5 s, bounce 0.12; the drawer's default is 0.38 s, 0.1) and docks at plus or minus 20% of the lane; longer trips or the stiffer toast spring made the two lines look alike again.
- Sizes are measured by `packages/react/scripts/size.mjs` (esbuild minify, React external, gzip -9, 1 kB = 1000 bytes). Toast is 8.5 kB, not the 8.4 once typed by hand.
- The Next.js guide is verified against Next.js 16.4.3: `<Drawer.Root>` in a server component fails the build ("Element type is invalid ... got: undefined") because a namespace cannot cross the `'use client'` boundary. The named drawer parts (`DrawerRoot`, `DrawerTrigger` and so on) do: a server-component `app/page.tsx` rendering them passed `next build` on 16.4.3 against the packed library. Keep both the namespace and the named exports.
- No popover arrow. One was built as a separate top-layer element (the popup's `backdrop-filter` makes it a backdrop root, so an arrow inside it cannot blur the page) and removed: keeping it in step with the popup's open, close and animation was fragile, and the owner prefers none to a janky one. A correct arrow would have to be part of the popup's own shape. DESIGN.md has the detail.
- Smoked and Midnight are dense (about 0.9 alpha) so they look the same on light and dark pages; at 0.7 a light page turned them muddy and pulled muted text under AA.
- The SEO brief (from a copy and SEO consultant) was applied with corrections: its flick-test verdict had Sonner backwards, it assumed Cloudflare Pages rather than Workers, and its `index.html`-per-route layout would add trailing-slash redirects.

## Waiting on the owner

1. Push the `v0.2.0` tag. The trusted publisher was added on 2026-12-23 and expires if nothing is published with it by 2026-12-25 14:21 UTC; after that, delete it on npmjs.com and add it again (user `akerpelm`, repository `halo`, workflow `publish.yml`, no environment, allow `npm publish`).
2. Run `npm login`, then `npm deprecate halo-ui-react@0.0.0-stage "Placeholder from staged publishing; install halo-ui-react@latest"`.
3. Test on a real iPhone in Safari (swipe versus scroll, popover placement, typing in a popover with the keyboard open) and in Firefox (no anchor positioning, so the popover's fallback placement; no exit animation). Nothing has been checked on a real device.
4. Cloudflare AI crawler settings (allow search and agent bots; decide on training bots), Search Console and Bing verification with the sitemap, GitHub topics, description and social preview image.
5. Decide: on phones the hero's pane sits below the facts strip, so the headline's claim has nothing to touch near it. Move the pane up, or change the button to "Fire a toast, then flick it".
6. Decide: keep or soften "Accessibility bugs are fixed first" on the Accessibility page.

## Next for agents, in priority order

1. Once 0.2.0 is `latest` on npm, push `home-concept` to `main`, check the live site, and update this file: the npm version at the top, and Current state.
2. The rest of the 0.2 plan: drawer handling when the on-screen keyboard opens (`visualViewport`), nested and non-modal drawers, `toast.custom()` and a toast `cancel` button, `halo-ui-react/testing`.
3. Docs P2: guides (custom content, async and promises, streaming, undo, multiple toasters, a drawer with a form, nested drawers, testing) and reference pages (types, browser support, troubleshooting, the spring engine, a worlds comparison with render cost). Each needs a `routes.ts` entry, a `docPages` entry and an OG image (`pnpm --filter haloui-site og`).
4. Publish the shadcn registry (`/r/toast.json`, `/r/drawer.json`, and popover and swipe), then submit to the shadcn directory and 21st.dev.
5. A demo GIF for the README and a short loop of Why springs.
6. Analytics events need a tool choice first: Cloudflare Web Analytics has no custom events.
7. Consider trimming the toast bundle.
