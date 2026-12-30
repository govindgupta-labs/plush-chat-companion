# Contributing to AI Creative Hub

Start with [Storyboard Studio](public/storyboard.html). Save the file and open it locally. The planner needs no sign-in, server or paid AI credits. Try the [sample briefs](CREATIVE-BRIEFS.md) with invented data.

## Before proposing a change

1. Create a topic branch. The main branch syncs with Lovable. Preserve shared history.
2. Keep the change focused. Explain which creator task improves and how you verified it.
3. For Studio changes, run `node storyboard-check.cjs` from the project root with Node 20 or newer. Review changes to the HTML before running the check because it executes the embedded script.
4. Check keyboard navigation and a narrow phone screen. Expand a prompt, copy the plan and open the downloaded TXT. Confirm the last shot ends at the selected duration.
5. For dashboard changes, follow the README setup. Run `bun run test`, `bun run lint` and `bun run build` in a configured development environment. Record skipped checks and why.

## What to include

Provide a short reproduction, expected result and actual result. For prompt templates include a fictional brief, five distinct shots and one clear closing message. Use only assets you can redistribute. Never include client briefs, personal information, credentials or production exports. Review [security guidance](SECURITY.md) before sharing logs.
