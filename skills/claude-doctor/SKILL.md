---
name: claude-doctor
description: Checks a Claude Code setup - CLAUDE.md, rules, skills, agents, memories - for what makes Claude slower or worse, such as bloat, tricks for older models, contradictions, dead paths, secrets and unused skills. Use when someone wants to audit or clean up their Claude, says it got worse or bloated, or after a new model came out.
---

# Claude doctor

A script finds what can be measured. Your judgment finds the rest.

## 1. Measure

`doctor.mjs` is in this skill's folder. It needs Node, installs nothing and only reads.

```bash
node doctor.mjs                      # the personal setup in ~/.claude
node doctor.mjs --project <folder>   # one project
```

"Fix" is wrong for certain, "Worth a look" needs a decision. A line that is right as it is gets `<!-- doctor:ok reason -->` at its end. "No recorded use" is weak evidence, because a skill read as a file is not counted.

Two reports from Anthropic go further, and the person can type them in a chat: `/skill-doctor` shows what every skill costs, plugins included, and `/doctor prompt-audit` checks instructions against the current model.

## 2. Judge

Read all instruction files as one text, the way the model sees them, and ask of each line: could Claude know this without being told? `patterns/writing-instructions.md` in claude-kit has the reasoning. Look for what a script cannot see:

- two files that say different things about the same case
- rules that fight a habit an older model had
- facts that were true once: names, versions, commands, who decides
- a rule without a reason where the reason would change how it is applied

Keep what only this person could have known, however long it is. Approval rules, limits, privacy and safety rules are theirs to change: name them, don't edit them.

## 3. Report

A short table: what, why, your recommendation. Change files after a yes, or right away if the request was to clean up. Archive what nobody used for months instead of deleting it, then run the script again. Finding nothing is a good result.
