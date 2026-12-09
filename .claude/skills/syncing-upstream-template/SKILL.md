---
name: syncing-upstream-template
description: Use when Mark asks to check for, pull, or adopt updates from the upstream template (mldangelo/personal-site), asks whether the site is behind or "on the latest version", or when `upstream/main` has commits that `main` lacks.
---

# Syncing the upstream template

## Overview

markhovs.com is built on mldangelo/personal-site through an `upstream` git remote (not a GitHub fork). **Take upstream's engine; never its personal content.** Mark wants the latest tech, but every feature upstream adds or removes is his decision. His standing decisions are in the **This Fork** section of `AGENTS.md`. Read it first and keep every item.

## Workflow

1. **Triage (read-only):** `node .claude/skills/syncing-upstream-template/triage.mjs`. If it says nothing to sync, or lists only dependency bumps, report that and stop.
2. **Classify every non-dependency commit** as engine (take it), design (take it, re-apply the brand), upstream's own content (skip it), or a **feature added or removed**. Ask Mark about each feature change with AskUserQuestion: what it is, a recommendation, and which "This Fork" item it touches. Record his answers in "This Fork" and in memory.
3. **Merge on a branch:** `git switch -c chore/sync-upstream-YYYY-MM`, then `git merge --no-ff --no-commit upstream/main`.
4. **Resolve** with the playbook below.
5. **Sweep for identity** (below), then regenerate: `npm run og` whenever `profile.json`, tokens, a post, or any file under `scripts/` changed, even only a comment.
6. **Run the full gate:** `npm run format:check && npm run lint && npx tsc --noEmit && npm test && npm run og:check && npm run build && npm run verify-export && npm run measure-export && npm run check-reflow`
7. **Do a visual pass** in Chrome, light and dark: `python -m http.server 4173 --directory out`, run from the repo root.
8. **Open a PR**, and wait for Mark's review. Merge with **Create a merge commit, never squash**: a squash drops upstream's history, and the next sync re-conflicts on everything. Afterwards, check `git merge-base --is-ancestor upstream/main main`, watch the deploy, and check markhovs.com.

## Resolution playbook

| What                                                             | Resolution                                                                                                                                     |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Workflows, tooling, `scripts/`, styles, components, `lib/`       | Theirs, then re-apply our change. List ours first with `git diff <last-sync>..main -- <file>`.                                                 |
| `content/writing/`, `public/images/`, `public/og/`, `src/data/*` | Ours. Upstream's new files here arrive **without conflicts**; triage lists them. Delete them, or fill them with Mark's facts (`profile.json`). |
| Data whose shape changed upstream                                | Keep our values in their new shape. `tsc` and the tests point to every mismatch.                                                               |
| `package.json` and lockfile                                      | Theirs, plus our `name`, `homepage` and `repository`. Then `npm install <every dep>@latest` and `npm audit fix`.                               |
| Tests that assert upstream's data                                | Retarget them to our data. Delete only tests for features we removed.                                                                          |
| Files we deleted that upstream changed                           | Keep them deleted, unless a decision changes.                                                                                                  |
| `README.md`, the icon set, `app/manifest.json`                   | Ours. The icons are hand-drawn from the MH logo; there is no `npm run icons`.                                                                  |
| `AGENTS.md`                                                      | Theirs, then restore "This Fork" and its fork-specific edits.                                                                                  |

## Identity sweep

Upstream hardcodes identity in short strings that a name search misses:

```bash
git grep -n -I -iE "michael|mldangelo|dangelo|openai|promptfoo|san francisco|hi@|36559a|['\">]md['\"<]" -- ':!docs' ':!LICENSE' ':!README.md' ':!package-lock.json'
```

Tests and code comments that use upstream's data as generic examples can stay; so can the `'md'` file extension in `PostContent.tsx`. The template credit in `LICENSE` and `README.md` must stay.

## Common mistakes

| Mistake                                                                        | Instead                                                                               |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------- |
| Merging upstream's content because it didn't conflict                          | Delete every file in triage's "would ADD" list                                        |
| Taking a nav, page or section change silently (e.g. Stats moved to the footer) | Ask Mark; check "This Fork"                                                           |
| Rewording Mark's prose to fit a parser or layout                               | Extend the parser; the prose is his                                                   |
| Squash-merging the sync PR                                                     | Create a merge commit                                                                 |
| Treating a Windows-only test failure as our bug                                | Make the test portable (path separators, symlinks); upstream runs tests only on Linux |
| Serving `out/` with the server's working directory inside it                   | Use `--directory out`; a working directory inside `out/` locks it on Windows (EBUSY)  |
| Skipping the gate because the merge "looks clean"                              | The export checks have caught real bugs every sync                                    |
