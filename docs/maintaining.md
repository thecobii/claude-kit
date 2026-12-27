# Maintaining the kit

The kit is a hand-picked public copy of rules and skills that somebody really uses. It gets updated on purpose, never by a sync.

1. **Compare.** Go through the private setup and the kit side by side. Take what would help a stranger; leave what only makes sense with one person's projects.
2. **Rewrite, don't replace names.** A rule about one server or one app becomes the general point behind it, or stays out.
3. **Check.** Copy `.kit-scrub.example.json` to `.kit-scrub.local.json` (ignored by git) and list the names, hosts, addresses and projects that must never appear. Then:

   ```bash
   node scripts/check-private.mjs     # stops on anything from your list, plus keys and private addresses
   node --test
   claude plugin validate .
   ```

4. **Raise the version** in `.claude-plugin/plugin.json` and note the change in `CHANGELOG.md`.
5. **Read the diff yourself** before pushing. A public push cannot be taken back.
