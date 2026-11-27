@AGENTS.md
@.github/agents/pr-and-commit-rules.md

# Personal Fork: Read This First

This is James's personal fork of Actual Budget (`origin` = JamesThack/actual,
`upstream` = actualbudget/actual). Nothing here is contributed upstream. Where
this section conflicts with the imported upstream rules above, **this section
wins**.

## How the fork is used

- **Server:** the official, unmodified upstream sync-server distro, running on
  James's Raspberry Pi. This fork never deploys a server.
- **Phone:** this fork's production web build, installed as an app from Chrome
  (see Deployment below). This is the only place the fork's code runs. It
  syncs with the Pi like any official client.
- **PC:** the official web app served by the Pi. The fork is not used on
  desktop. The PC also builds and hosts the fork's files for the phone.

So the fork exists only to change **web/mobile frontend behaviour and looks**.

## Deployment (how the phone gets the fork)

The phone runs a **production build** of the fork, served from James's PC over
Tailscale. Its service worker caches the app on the phone, so after the first
load it opens with the PC off and with no internet, like the official install.
The PC only needs to be up to install the app or pick up a new build.

`<pc>.ts.net` stands for the PC's full Tailscale (MagicDNS) name. It's kept
out of this file on purpose. Look it up with `tailscale serve status`, and
never write real hostnames, tailnet names or IPs into committed files.

| URL                       | Serves                         | Local port |
| ------------------------- | ------------------------------ | ---------- |
| https://<pc>.ts.net:8443  | Production build (installed)   | 3002       |
| https://<pc>.ts.net:8444  | Live dev server (`yarn start`) | 3001       |
| https://<pc>.ts.net (443) | Not ours: leave it alone       | 5006       |

**Shipping a change to the phone:**

1. `yarn build:browser --skip-translations` (about 20s). Always pass
   `--skip-translations`: without it the script clones and pulls a
   translations repo with git, and git is James's job.
2. If the server isn't already running: `node bin/serve-phone-build.mjs`
   (serves `packages/desktop-client/build` on port 3002). It reads files from
   disk on each request, so a rebuild doesn't need a restart.
3. Open the app on the phone while it can reach the PC. The service worker
   finds the new build and the app offers to update (`registerType: 'prompt'`).

The `tailscale serve` rules persist across reboots; `node
bin/serve-phone-build.mjs` does not and has to be started again after a
reboot. Check the rules with `tailscale serve status`.

Things that must stay true for this to work:

- **HTTPS is required.** The app's SQLite backend needs `SharedArrayBuffer`,
  which only works on a secure, cross-origin-isolated page. Tailscale provides
  the HTTPS. `bin/serve-phone-build.mjs` and Vite's dev server send the
  COOP/COEP headers, and they pass through the proxy. A plain
  `http://100.x.x.x` address will not work.
- **`bin/serve-phone-build.mjs`** also serves `index.html` for app routes like
  `/budget`, returns 404 for missing files, and only caches `/static/`
  (hashed) files long-term. Everything else is `no-cache` so updates land.
- **`vite.config.mts` has `allowedHosts: ['.ts.net']`**, so the dev server
  accepts the Tailscale hostname (otherwise it answers "Blocked request").
  Keep it when merging upstream.
- To check a change end to end, load the 8443 URL at phone size and check
  `crossOriginIsolated === true` and `navigator.serviceWorker.controller`, not
  just `localhost:3001`.

## Never break the server contract

The official server, and the official web app on the PC, share the same budget
files and sync data as this fork. Anything that changes what goes over the wire
or what gets stored breaks them. Do not:

- Change `packages/sync-server/` or `packages/crdt/`, or rely on server
  endpoints or behaviour that upstream doesn't have.
- Add or change database migrations, the schema, sync message formats, or the
  budget file format in `packages/loot-core/`.
- Store new data in synced tables. Fork-only preferences go in local or device
  storage, never in synced prefs that the official client would read.

If a feature seems to need any of these, stop and ask instead.

## Scope

- Most changes are mobile-only, under
  `packages/desktop-client/src/components/mobile/` plus theme tokens. Don't
  spend effort on desktop layouts, the Electron app, or the API package unless
  asked. Desktop only needs to keep building.
- Current work is the mobile "Midnight" redesign: a dark restyle that keeps
  features and layout where they are.
- Make it feel like an installed app, not a website. Already in place:
  - **Back gesture closes sheets:** `src/hooks/useCloseWatcher.ts`, used in
    `Modals.tsx`. It uses Chrome's `CloseWatcher` API. Don't go back to
    pushing extra history entries for open modals: reconcile, filters and the
    transaction pickers all rewrite history around their sheets, which broke
    that approach in several ways.
  - **Page slide/fade transitions:** `src/hooks/usePageTransition.ts`, used in
    `FinancesApp.tsx`. These are narrow screens only, and are skipped for
    reduced motion.
  - **Touch CSS:** a `(pointer: coarse)` block in
    `packages/desktop-client/index.html` (no tap highlight, no stray text
    selection or long-press callout, no double-tap delay) plus
    `overscroll-behavior: none`.
  - **Dark launch colours:** Midnight `#080811` in `site.webmanifest` and the
    `theme-color` meta tag.
  - Still to do: hover styles that stay lit after a tap, and more haptics
    (`#util/haptics` already exists).

## Testing

- Mobile e2e: `yarn workspace @actual-app/web run playwright test
  --browser=chromium mobile`. The Playwright test runner starts its own dev
  server.
- In those tests, Esc stands in for the Android back gesture: both are "close
  requests" in Chrome. Blur the focused element first so the sheet's own Esc
  handler can't be what closes it.
- `tags.mobile.test.ts` › "opens the transactions that use a tag from its
  swipe actions" was already failing before the back-gesture and transition
  work (Nov 2026). It isn't a regression.

## Upstream rules that don't apply here

- No release notes (`upcoming-release-notes/`), no PR template, no "Proof"
  section, no 🤖 prefix for GitHub posts.
- Keep the code-quality rules: TypeScript, i18n with `Trans`, lint, and
  typecheck. Keep diffs tidy so merging upstream later stays painless.

## Git is James's job

**Never run git commands that change anything**: no commit, add, stash,
checkout, restore, reset, branch, merge, rebase, push or PRs. James handles
all of it. Read-only commands like `git status`, `git diff` and `git log` are
fine for understanding the code. When work is done, leave the changes
uncommitted in the working tree and don't offer to commit.

This includes scripts that run git internally. `yarn build:browser` does,
unless you pass `--skip-translations`.
