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
  section, no 🤖 prefix for GitHub posts. Commit directly on branches in this
  fork unless asked otherwise.
- Keep the code-quality rules: TypeScript, i18n with `Trans`, lint, and
  typecheck. Keep diffs tidy so merging upstream later stays painless.
