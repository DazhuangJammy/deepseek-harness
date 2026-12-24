---
name: dsh-update-fork
description: Use when the user asks to update this DeepSeek Harness fork to the latest upstream, resolve the resulting conflicts, and push to their fork — including the sentence 「帮我把这个项目更新到最新版，然后解决下冲突，然后推送到我的 fork 分支」.
---

# Update this fork from upstream

This checkout keeps the local changes as a rebase-managed patch stack on `master` over
`upstream-clean`. Do not `git merge upstream/master`. Full workflow and conflict rules:
`.workbuddy/upstream-sync/README.md`.

1. Check `git status --short` and `git branch --show-current` (must be `master`).
2. Run `.workbuddy/upstream-sync/sync-upstream.sh` (same as `git sync-upstream`).
   - It fetches upstream, writes a `backup/pre-upstream-sync-*` branch, rebases the local
     commits with `git rebase --onto`, and advances `upstream-clean` only after success.
   - "无事可做" means `master` is already on the newest upstream. Do not invent a merge.
3. On a conflict, `git diff --name-only --diff-filter=U` then follow the README:
   - `pnpm-lock.yaml` -> `git checkout --ours pnpm-lock.yaml && pnpm install && git add pnpm-lock.yaml`
   - docs / i18n / snapshots / generated catalogs -> take the new upstream side and rerun
     the generator instead of resolving line by line
   - upstream source -> resolve against the new upstream semantics
   - `git add <file> && git rebase --continue`; after it finishes rerun the sync script so
     it fast-forwards the `upstream-clean` marker.
4. After a successful rebase run:
   `export PATH="$HOME/.nvm/versions/node/v24.22.3/bin:$PATH"`, then
   `pnpm install`, `pnpm run typecheck`, `pnpm run test:snapshot`; run `pnpm run doc-sync`
   when generated docs changed. Fix failures before pushing.
5. Push only with `git push --force-with-lease origin master` (history is rewritten; never
   plain `--force`).
6. Report the upstream commit range, any conflicts resolved, checks run, and whether the
   push happened. When upstream had no new commits, say so; still push when local `master`
   is ahead of `origin/master`.
