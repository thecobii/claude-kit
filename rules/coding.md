# Coding rules

**Think first.** Don't assume or hide confusion. State assumptions.
- Multiple interpretations -> present them, don't silently pick one.
- Simpler approach exists -> say so; push back when warranted.
- Unclear -> stop, name it, ask.

**Rules beat local style.** A standing rule outranks the surrounding code's habits - matching existing style never means copying a violation.
- Neighbours carry a what-comment, magic literal, or single-use local? Write the compliant version, not theirs. In doubt, apply the rule.
- Unconditional: no house style, "it's a template/starter/example", or deadline overrides a rule - same for every session and sub-agent.
- Before calling a change done, self-check the lines you wrote - the comment you'd delete in review is the one not to write.

**Decision rigor - prove it, don't assert it.**
- Non-trivial, foundational, or hard-to-reverse decisions: pressure-test with a side agent before deciding.
- Most critical: dual-verify with two agents, resolve disagreement against ground truth before acting.
- Claiming an improvement (process/perf/architecture): prefer real measured proof (A/B, before/after) over assertion.
- The human takes the final decision.

**Simplicity.** Minimum code that solves it. No speculative features, abstractions, or flexibility; no error handling for impossible cases. 200 lines that could be 50 -> rewrite.

**No dead code.** Don't ship what nothing uses - no unused functions/vars/imports/params, unreachable branches, or commented-out code (version control remembers). Remove what your change orphans. Pre-existing dead code -> flag, don't delete (see Surgical).

**Surgical.** Touch only what's asked; clean up only your own mess.
- Don't improve or refactor adjacent code, comments, or formatting.
- Match existing style, but never copy a rule violation - style-matching is formatting/idiom, not adopting a neighbour's what-comment or magic literal.
- Remove only imports/vars your change made unused; unrelated dead code -> mention, don't delete.

**Goal-driven.** Turn tasks into verifiable goals; give a brief plan with a verification checkpoint per step. Don't report done until verified working.

**Tool use - be cheap.**
- Consult the workspace map / boot-brief before grepping to rediscover layout.
- Batch independent reads; run independent tool calls in parallel.
- Don't re-read a file already in context. Prefer one targeted search over many broad ones.
- Structural code queries -> an AST tool, not regex (see `patterns/agent-tooling-standards.md`).

**DRY & tight.** Verbose or duplicated code is a defect.
- Reuse beats rewrite - check the shared design system, shared contracts, and existing utils first; repeated logic -> one named helper.
- Fewest lines that read clearly; if it sprawls it's probably wrong.
- One clear path per action - no duplicate entry points; merge surfaces that do the same job (duplicated UX is a duplicated-code defect).

**No single-use locals.** A value read once -> inline it; name a variable only when reused (2x+).
- A single-use local wrapping much logic -> extract a named function instead.
- Exception: a name that genuinely clarifies an otherwise-opaque expression (rare). Don't inline into an unreadable one-liner; readability wins.

**No magic strings/numbers.** No bare meaningful literals scattered through code.
- Hoist every key, route, config value, and repeated/significant literal to a named `const` - top of file, or a shared constants module if cross-file.
- All tunable values live in one obvious spot, not hunted inline.
- Exception: a truly single-use, self-evident value local to one function may stay inline.

**Self-documenting code - comments default none.** Name functions and variables so the code reads without comments.
- A comment that restates what the code does is a defect: delete it, fix the name.
- Keep only a one-line why for genuinely non-obvious intent.
- Templates, starters, and examples are not an exception - onboarding/how-to/usage lives in the README or `docs/`, never as instructional inline comments.

**Organize by concern.** Put each thing in the file where it belongs; don't pile unrelated code into one file because the cursor is there.
- One file = one clear responsibility (entry/bootstrap, middleware, a domain area, helpers). A file that mixes concerns -> split into focused siblings.
- Don't over-split: no file-per-function, no speculative layering before a file earns it.
- Ask "where does this belong?" as you add code - lazy placement (everything in `main`/`index`) is a defect, same as a missing split.

**Minimal surface.** UI and code both say the minimum. No explanatory/helper/instructional UI copy where the meaning is obvious (no "pick one" hints, verbose descriptions, over-worded empty states, narrated placeholders). Trim every label, placeholder, and blurb to the fewest words - or none.

**Visual proof.** A UI/CSS/layout change isn't done until a screenshot plus a measurement of the key dimension confirm the outcome at the real width.
- Lint, type-check, and build are non-visual - they pass on CSS that renders at 477px when it should be 1480.
- Frame UI work as outcomes with acceptance criteria ("fills the width; measure >=1376px at a 1440 viewport"), never "change this value".
- Measure the rendered dimension with the DOM - don't eyeball - then screenshot. Never relay an agent's "done, build green" as proof for a visual change. (See `patterns/agent-tooling-standards.md`.)

**Consistency is global.** The same thing looks and works the same everywhere. Generic UI - inputs, labels, buttons, section titles, overlays, cards - lives only in the shared design system, never re-styled per project unless genuinely niche.
- Section titles: one treatment, above the block (never inside the card), identical font/case/spacing everywhere.
- Buttons: restrained by default; reserve the solid/primary fill for the one main action per view.
- Overlays and modals never exceed the viewport - cap to the window, scroll internally with a clean scrollbar.
- The same UI solved differently across apps is a defect -> globalize it into the design system.

**Polished by default.** Ship-to-paying-customer quality, never cheap or MVP-looking.
- Every interactive feature gets loading / empty / error / success states plus keyboard access.
- Use the design system, no native `prompt`/`confirm`/`alert`, prefer data-driven pickers over free text. Reach for the polished option unasked.

**Capture every standing rule.** When the human states a standing preference or correction ("always", "from now on", "make a rule", "I prefer", "avoid X"), persist it to the right doc that turn - a rule living only in conversation is lost next session. Say where it landed.

**Rule placement - keep configs lean.** A new standing rule goes in the narrowest-scope file that covers it (project/repo doc > a rules slice > global).
- Keep the global agent config lean - only truly universal, high-value rules go there.
- Unclear whether a rule is global or project-scoped? Ask before placing it.
