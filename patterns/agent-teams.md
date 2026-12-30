# Agent teams

What several weeks of running a team of agents on one large code project taught: a lead that plans, builders that write code, reviewers that did not write it, and scripts that merge. The numbers come from that one project, so read them as a hint, not a law.

## When a team pays off

Use one when there are many independent tasks over days. For one feature or a small project, a short spec, one session and one independent review are faster and cheaper. Work that does not split gets slower with every helper.

## Splitting the work

- **One task, one small change.** Aim for 400 changed lines without tests. Agents guess 40 to 70 % too low, so plan the split before the code and count again halfway.
- **Tasks that run together touch different files.** Files everybody needs, such as a backlog or a shared table, get one owner. The others hand in their text. Before that rule these files caused most merge conflicts.
- **The spec decides.** An agent only knows what is written. Give every open question a default, so nobody waits, and have the agent name the default it used.
- **One folder per builder, reused.** A fresh checkout with its own build cache for every task filled a 2 TB drive.
- **Three builders were the limit** on one good desktop PC that also ran CI. Memory ran out first, not the processor.

## Reviewing

- **The reviewer gets the task, the spec and the diff,** never the builder's reasoning. Otherwise it repeats the same mistake with the same confidence.
- **Depth follows risk.** Shared types, hot paths and anything the next tasks build on get a full review before the merge. Docs and code nobody depends on get a quick scan and a batched check afterwards.
- **Don't drop reviews.** About a quarter of them asked for changes, mostly for a misread spec, unchecked input and tests that could not fail.
- **A test counts once it has failed.** Take out the line it protects, see it go red, and name that line in the pull request.
- **Two rounds at most.** After that the lead decides or splits the task.

## Merging

- **The reviewed commit is the merged commit.** The verdict names the SHA. A later push needs another look, unless it is a pure rebase.
- **No checks is not green.** Right after a push the list of checks is empty. Count finished runs on that exact commit.
- **Test approved changes together.** CI was the bottleneck, not writing code. One run for three approved changes saves two.
- **Names come from the source.** Read the branch and title from the pull request. Typed ones were wrong again and again.
- **Check where you are before you push.** A failed branch switch once pushed the main branch over somebody's work.

## Nothing fails silently

This cost more hours than any bug.

- **Every report starts with a result:** `RESULT: done`, `partial` or `blocked`. In one count 17 % of agents ended without saying how it went.
- **"I did not do X because Y"** is part of the report, for skipped tests as much as for a missing tool.
- **A script that refuses says why and when to try again.** One guard held builders back all day without a word, because it measured a processor that CI kept busy anyway.
- **Nobody ends a turn on "waiting for CI".** Either one command that blocks until there is a result, or push, report and stop.
- **Alive is not the same as slow.** Look at a job's output within a minute of starting it, and check separately that it still runs.

## Every lesson needs a guard

Six of the ten most expensive problems came back after they had been written down. A sentence in a file is a request. What must not happen again needs a script, a test, a CI check or a hook, and the written line then names it. If there is no guard yet, say so next to the line, so the next audit starts there.

Two traps:

- **A tool nobody calls saves nothing.** Make the good way the default command instead of an option.
- **A guard can be wrong.** When a problem comes back or work stands still, question the guard before you add a second one.

## Running without you

- **Decide what can be changed later,** name the choice in the next summary, and go on. Publishing, spending, deleting and anything that reaches other people still wait for a yes.
- **No command that opens a permission prompt.** One delete stops everything until somebody clicks. Move files aside and ask once at the end.
- **Send a short summary at a fixed interval:** done, running, held back and why, next.
- **Make stopping safe.** Before a limit or a shutdown, every agent commits and pushes unfinished work, and the lead writes down where each one was.
