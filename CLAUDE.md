@AGENTS.md
@.github/agents/pr-and-commit-rules.md

# Personal Fork: Read This First

This is James's personal fork of Actual Budget (`origin` = JamesThack/actual,
`upstream` = actualbudget/actual). Nothing here is contributed upstream. Where
this section conflicts with the imported upstream rules above, **this section
wins**.

## How the fork is used

- **Server:** the official, unmodified upstream sync-server distro. This fork
  never deploys a server.
- **Phone:** this fork's web build, installed as a PWA from Chrome. This is the
  only place the fork's code runs.
- **PC:** the official web app served by that same server. The fork is not used
  on desktop.

So the fork exists only to change **web/mobile frontend behaviour and looks**.

## Deployment (how the phone gets the fork)

The phone loads the fork from James's PC, over Tailscale:

1. `yarn start` on the PC (dev server on port 3001).
2. `tailscale serve` proxies **https://fedora-1.tail2390f4.ts.net:8443** to
   `127.0.0.1:3001`. The rule persists across reboots. Check it with
   `tailscale serve status`, remove it with `tailscale serve --https=8443 off`.
3. The phone opens that URL in Chrome and installs it as an app.

Things that must stay true for this to work:

- **HTTPS is required.** The app's SQLite backend needs `SharedArrayBuffer`,
  which only works on a secure, cross-origin-isolated page. Tailscale provides
  the HTTPS; Vite's dev server sends the COOP/COEP headers, and they pass
  through the proxy. A plain `http://100.x.x.x` address will not work.
- **`vite.config.mts` has `allowedHosts: ['.ts.net']`.** Without it Vite
  answers "Blocked request" for the Tailscale hostname. Keep it when merging
  upstream.
- **Don't touch the other serve rule.** The bare `https://fedora-1…ts.net`
  address (port 443) is a separate rule that points to port 5006.
- The phone app only works while the PC is on and `yarn start` is running.
  It's a dev build, so there's no offline service worker. Reloading the app
  picks up code changes.
- To check a change end to end, load the URL at phone size with
  `crossOriginIsolated === true`, not just `localhost:3001`.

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
- Make it feel like an installed app, not a website: handle safe areas, stop
  stray text selection and tap highlights, manage overscroll and back gestures,
  and add page transitions.

## Upstream rules that don't apply here

- No release notes (`upcoming-release-notes/`), no PR template, no "Proof"
  section, no 🤖 prefix for GitHub posts.

## Git is James's job

**Never run git commands that change anything**: no commit, add, stash,
checkout, restore, reset, branch, merge, rebase, push or PRs. James handles
all of it. Read-only commands like `git status`, `git diff` and `git log` are
fine for understanding the code. When work is done, leave the changes
uncommitted in the working tree and don't offer to commit.

- Keep the code-quality rules: TypeScript, i18n with `Trans`, lint, and
  typecheck. Keep diffs tidy so merging upstream later stays painless.
