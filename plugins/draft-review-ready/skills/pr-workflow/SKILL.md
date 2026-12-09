---
name: pr-workflow
description: Rules for opening, reviewing and handing over pull requests. Load before committing, pushing, opening or updating a PR, or when finishing work that ends in a PR.
---

# PR workflow

The user merges; you never merge, approve, or close a PR they didn't ask you to close.

## Before the PR

- **Issue first.** If the repo has Issues enabled (`gh repo view --json hasIssuesEnabled`, or `has_issues` from `gh api repos/{owner}/{repo}`), each PR has an issue. Reuse a matching open issue, otherwise create one. Apply only labels the repo already has (`gh label list`); never invent labels.
- **Commits.** A brief message saying what the commit changes, plus the reason when it isn't obvious. No work logs, no step-by-step history.

## Opening

- Open every PR as a draft.
- The description says what the branch changes overall: purpose, then the changes as they stand now. Use the repo's PR template for its headings, but these rules win over it: no commit-by-commit history, no "Validation steps", testing or validation section.
- Link the issue with `Closes #N` when the PR resolves it.
- When the branch changes later, rewrite the description so it stays accurate.

## Review loop (required before "ready")

1. Start a separate reviewer subagent: a fresh agent, not a fork of you and not yourself, so the review isn't anchored on your reasoning. Give it the PR URL or diff and the repo's standards, not your own conclusions. Ask it to check state machines too: for every flag, status field, nullable field, cache, async or timer lifecycle, or UI flow the diff adds or changes, look for states that can get stuck, be lost or race, and for paths that enter or leave a state while skipping its usual handling. A full audit of the codebase is out of scope here; suggest the State Machine Audit plugin (`state-machine-audit`) for that.
2. Fix every significant finding. Skip a finding only with a stated reason.
3. Have the reviewer re-check the fixes. Repeat 2 and 3 until it reports nothing significant.
4. Confirm the PR has no conflicts with the current default branch and the checks that run on drafts pass. If fixing either changes the diff, go back to step 3. Then mark it ready for review and report it.

Run the reviewer in the foreground, or in the background and end the turn only while it runs; it wakes you when it finishes. Don't end a turn with the loop open for any other reason unless you're blocked.

The plugin's Stop hook enforces this when the host supports and enables its hooks. It tracks PRs this session opens (as `draft`). Claude Code also sees successful commands that mark them ready, merged or closed. Report the steps in between by printing a marker line from the shell, with the PR's full URL:

```sh
echo "pr-workflow: reviewing <pr-url>"   # reviewer pass or fixes in progress
echo "pr-workflow: approved <pr-url>"    # reviewer approved; step 4, then ready
echo "pr-workflow: waiting <pr-url> <what you're waiting on>"
echo "pr-workflow: closed <pr-url>"      # closed, merged, or handed to someone else
```

- `waiting` is only for being blocked on the user or something external (their decision, a permission, a check you can't run). It ends at the user's next message; report it again if you're still blocked.
- Report a PR the hook missed as `draft` or `reviewing` to start tracking it.

### Codex

Use the same review loop and marker lines. Codex fires the shell hook only when a process completes, may pass it only the final output chunk, and gives it no exit status. So:

- Right after opening each PR, through any tool or integration, run `echo "pr-workflow: draft <pr-url>"` as its own short command and let it finish before starting a reviewer, checks watcher or other background work. A duplicate `draft` marker at that point is harmless, so do this even when the hook confirmed automatic tracking.
- Run the PR creation command and every marker each in its own short command, with no checks watcher or other slow work appended.
- The hook doesn't infer `ready` or `closed` from a `gh` command. Once you've confirmed the PR was marked ready, or merged, closed or handed off, print `echo "pr-workflow: ready <pr-url>"` or `echo "pr-workflow: closed <pr-url>"`.

Codex doesn't send Claude's background-task or scheduled-wakeup inventory to Stop hooks, so a background reviewer may draw one nudge before `stop_hook_active` lets the turn end; keep the reviewer in the foreground when you can. If hooks aren't available or enabled in the host, follow the workflow yourself and say that automatic enforcement didn't run.

## Writing about PRs

- Mention every PR and issue as its full URL.
- Never include Claude or Codex session links, session IDs, or trigger or run IDs in commits, PRs, comments, code or docs. A `Co-Authored-By` trailer and a plain tool attribution footer are fine.
