# Trae's Agent Plugins

My plugins, published from this repository as a marketplace named `thelunchtrae`. The plugins share skills, references and scripts, with separate manifests for each host.

## Install

### Codex app

Add `https://github.com/TheLunchTrae/ai-marketplace-plugins` as a marketplace in the app's Plugins settings. The marketplace appears as **Trae's Agent Plugins** (`thelunchtrae`). Install the plugins from the [list below](#plugins).

When moving from cloud installs, reinstall these plugins from the `thelunchtrae` marketplace, remove the old cloud installations, and start a new session so the skills load once.

### Claude Code

```
/plugin marketplace add TheLunchTrae/ai-marketplace-plugins
/plugin install repo-standards@thelunchtrae
/plugin install visual-deliverables@thelunchtrae
```

Plugins update when their `version` in `plugin.json` changes. Turn on auto-update for this marketplace in `/plugin`, or run `/plugin marketplace update thelunchtrae`.

If you have a plugin that is no longer listed here, see [Removed plugins](#removed-plugins).

### Codex

Use a Codex release with native plugin marketplace support (`codex plugin --help`). The repository is now `ai-marketplace-plugins`; the marketplace name remains `thelunchtrae`.

```sh
codex plugin marketplace add TheLunchTrae/ai-marketplace-plugins
codex plugin add repo-standards@thelunchtrae
codex plugin add visual-deliverables@thelunchtrae
```

Start a new session after installing. Ask for a skill in plain words or select it with `$` in Codex's skill picker, for example `$repo-standards:repo-standards`.

To update the Git marketplace, run `codex plugin marketplace upgrade thelunchtrae`, then `codex plugin add <plugin>@thelunchtrae` for each plugin you want to refresh and start a new session.

## Plugins

- [Repo Standards](plugins/repo-standards) (`repo-standards`): sets up formatting, linting, tests and CI gates in a repo from the KrishRVH/standards catalog.
- [Visual Deliverables](plugins/visual-deliverables/skills/visual-deliverables/SKILL.md) (`visual-deliverables`): shares mock-ups, screenshots and videos of visual changes in chat (mp4, never webm) without committing them.

## Removed plugins

I removed `draft-review-ready` (originally `pr-workflow`), `my-skills`, `dependency-alerts`, `state-machine-audit`, `ci-cleanup`, `native-ui-conventions` and `pr-merge-hygiene`. `visual-deliverables` used to be part of `my-skills`.

Claude Code disables installed copies when the marketplace updates, and Codex keeps them on. To uninstall the leftovers:

```sh
claude plugin marketplace update thelunchtrae
codex plugin marketplace upgrade thelunchtrae
for p in draft-review-ready my-skills dependency-alerts state-machine-audit ci-cleanup native-ui-conventions pr-merge-hygiene; do
  claude plugin uninstall $p@thelunchtrae
  codex plugin remove $p@thelunchtrae
done
```

`draft-review-ready`'s saved review state in `~/.claude/pr-workflow/` and `~/.codex/pr-workflow/` can be deleted too.

## Host differences

| Component | Claude Code | Codex |
| --- | --- | --- |
| Marketplace | `.claude-plugin/marketplace.json` | `.agents/plugins/marketplace.json` |
| Plugin metadata | `plugins/<name>/.claude-plugin/plugin.json` | `plugins/<name>/.codex-plugin/plugin.json` |
| Skills | Shared `skills/<name>/SKILL.md`; `/plugin:skill` | Same files; select with `$` or ask in plain words |

The plugins otherwise behave the same on both hosts. Node 18+ is needed for the repo standards helper and the repository checks.

## Plugins by others

I didn't write these. They're listed here so everything I use installs from one marketplace, and each one still comes from its author's repository.

- [Untangle Codebase](https://github.com/caldoai/skills/blob/main/skills/untangle-codebase/SKILL.md) (`untangle-codebase`): refactors a whole codebase in one pass so agents read less per change and break less. By Maze, from [caldoai/skills](https://github.com/caldoai/skills), MIT.
- [Prune Tests](https://github.com/caldoai/skills/blob/main/skills/prune-tests/SKILL.md) (`prune-tests`): removes tests that guard no behavior. Also by Maze, from the same repository, MIT.

Install with `/plugin install <plugin>@thelunchtrae` in Claude Code or `codex plugin add <plugin>@thelunchtrae` in Codex.

Claude Code and Codex fetch the author's latest version when the plugin is installed or updated. claude.ai keeps the copy it synced until this repository gets a new commit and I use Check for updates ([anthropics/claude-code#101242](https://github.com/anthropics/claude-code/issues/101242)).

To add another, give it an entry in `.claude-plugin/marketplace.json` with a `git-subdir` source and one skill, like `untangle-codebase`, then run the commands under [Maintain and publish](#maintain-and-publish).

## Maintain and publish

The existing Claude marketplace and plugin manifests remain the source of identity, versions, display names, descriptions, author and license. Codex's marketplace and manifests are generated and committed, so users can install directly from Git without a build step:

```sh
node scripts/sync-plugins.mjs
node scripts/sync-plugins.mjs --check
node --test
```

1. Edit a plugin's shared skills or scripts. Keep supporting files inside that plugin and resolve script paths from the loaded skill's absolute path, not the user's working directory or a host-specific environment variable.
2. Bump that plugin's version in `.claude-plugin/plugin.json`. For a new skill, make a plugin of its own with the skill in `plugins/<name>/skills/<name>/SKILL.md`. For any new plugin, also add it to `.claude-plugin/marketplace.json`, give it a short Codex subtitle in `scripts/sync-plugins.mjs`, and add it to `personalPlugins` in `tests/plugins.test.mjs`.
3. Run the commands above. When Claude Code is available, also run `claude plugin validate .` and `claude plugin validate plugins/<name>` for each changed plugin. CI checks metadata sync and runs the tests.
4. Commit the source and generated metadata together, then push the reviewed changes to the repository's default branch. That publishes the same revision to both Git marketplaces; no repository rename or separate source copy is needed.

For a local Codex smoke test before publishing, register this checkout with `codex plugin marketplace add /absolute/path/to/ai-marketplace-plugins`, then install using the same plugin names. The test suite also exercises Codex discovery and installation in a temporary profile when the CLI is available, without changing your own installations.

These are native Git marketplace packages. Codex uses `.codex-plugin/plugin.json` deliberately: its current loader skips bundled hooks for a root Agent Plugins 1.0 `plugin.json`. A public OpenAI directory submission is a separate packaging and review process; pushing this repository doesn't submit a directory listing.
