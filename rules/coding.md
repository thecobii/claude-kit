---
paths:
  - "**/*.{ts,tsx,js,jsx,mjs,cjs,py,go,rs,java,kt,swift,c,cpp,h,cs,css,scss,html,vue,svelte,astro,sql,ps1,sh,json,yml,yaml,toml}"
---
# Coding rules

## Before building

- **Unclear request.** If the readings lead to different results, ask once with concrete choices. Otherwise take the best guess, build it and say which one you took. If a simpler way exists, say so.
- **Big or hard to undo.** Get one independent opinion on the shape first, then let the human decide. Where opinions disagree, settle it with the code or a measurement. Skip this for anything small or reversible.
- **Finding code.** Use the workspace map before searching for where things live. For questions about structure (who calls this, what has this shape) use an AST tool, not regex. See `patterns/agent-tooling-standards.md`.

## The code

- **Simplicity.** The minimum that solves it: no speculative features, options or layers, no handling for cases that cannot happen. 200 lines that could be 50 get rewritten.
- **Reuse.** Check the shared design system, contracts and helpers first. Repeated logic becomes one named helper, and one action has one path through the UI.
- **Surgical.** Touch what was asked and clean up your own leftovers. Mention unrelated problems instead of fixing them on the way.
- **Rules beat local style.** Match the surrounding formatting and idiom, but don't copy a violation because the neighbours have it.
- **No dead code.** No unused functions, variables, imports or parameters, no commented-out blocks. Version control remembers.
- **No single-use locals.** Read once: inline it. Keep the name when it makes an opaque expression readable.
- **No magic literals.** Keys, routes, config and meaningful numbers get a name in one obvious place. A self-evident one-off may stay inline.
- **Names over comments.** A comment that says what the code does means the name is wrong. Keep one line for a reason nobody could guess. How-to text belongs in the README.
- **Organize by concern.** One file, one responsibility. Split a file that mixes them, but no file per function.
- **Dependencies.** A new one needs a yes. Saving a few lines is not a reason.

## User interface

- **Say the minimum.** No text that explains the obvious, no wordy empty states. Cut labels to the fewest words that still work.
- **Consistent everywhere.** Generic parts (inputs, buttons, titles, overlays, cards) come from the shared design system. Something missing gets added there, not restyled in one app.
- **Finished by default.** Loading, empty, error and success states, plus keyboard access. No native `prompt`, `confirm` or `alert`.
- **Visual proof.** Lint, types and build all pass on a page that renders at 477px instead of 1480. State the outcome first ("fills the width at 1440"), then measure the element in a browser and take a screenshot.

## Done

- **Done means it ran.** Say up front how you will know that it works, and report done after seeing exactly that.
- **Claims need proof.** "Faster" or "better" comes with a before and an after.

## Keeping rules

- **Write down standing preferences.** "Always", "from now on", "avoid X" goes into the right file in the same turn. Say where it landed.
- **Narrowest place that covers it.** Project doc before rule file before global config. Everything global costs every session.
