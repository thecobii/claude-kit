---
name: map-repo
description: Writes or refreshes an AGENTS.md map of a repo or a folder of repos, limited to the parts the person works on, so sessions stop searching for where things live. Use in a new repo, when the map is out of date, or for "map this repo".
---

# Map a repo

`scripts/map-repo.sh` in this skill's folder does the mechanical part. It needs bash and git, nothing else.

```bash
bash scripts/map-repo.sh --stdout <repo>   # preview
bash scripts/map-repo.sh <repo>            # write AGENTS.md
bash scripts/map-repo.sh --check <repo>    # exit 1 when it is out of date, for CI
```

It lists the folders the person has committed to (`--full` lists all) and leaves the block between the HAND markers alone. That block is your job, because no scan can know it: what the repo is for, where this person's part is, where to start reading, what it connects to. Take it from the README, the docs and the code, a handful of lines, and leave out what the table already shows.

- If the ownership looks wrong, use `--full` or correct the block by hand.
- For several repos that belong together, run it in the folder above them.
- Facts that now stand in the map can go from skills and docs that repeated them.

Claude Code loads `AGENTS.md` by itself while the project has no `CLAUDE.md`. If there is one, it needs the line `@AGENTS.md`. More: `patterns/workspace-map-playbook.md`.
