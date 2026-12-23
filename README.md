# Trae's Agent Plugins

My plugins, published from this repository as a marketplace named `thelunchtrae`. The plugins share skills, references and scripts, with separate manifests and hook configuration for each host.

## Install

### Codex app

Add `https://github.com/TheLunchTrae/ai-marketplace-plugins` as a marketplace in the app's Plugins settings. The marketplace appears as **Trae's Agent Plugins** (`thelunchtrae`). Install these four existing plugins to get all eight of my personal cloud skills:

| Display name | Plugin ID | Included skills |
| --- | --- | --- |
| Draft-Review-Ready PR Workflow | `draft-review-ready` | PR workflow |
| State Machine Audit | `state-machine-audit` | State machine audit |
| Repo Standards | `repo-standards` | Repo standards |
| Trae's Skills | `my-skills` | CI cleanup, dependency alerts, native UI conventions, PR merge hygiene, visual deliverables |

The display names match my personal cloud plugins, and the existing plugin IDs stay the same. When moving from cloud installs, reinstall these plugins from the `thelunchtrae` marketplace, remove the old cloud installations, and start a new session so the skills and hooks load once. The repository's four plugins are the maintained source for these workflows.

### Claude Code

```
/plugin marketplace add TheLunchTrae/ai-marketplace-plugins
/plugin install draft-review-ready@thelunchtrae
/plugin install state-machine-audit@thelunchtrae
/plugin install repo-standards@thelunchtrae
/plugin install my-skills@thelunchtrae
```

Plugins update when their `version` in `plugin.json` changes. Turn on auto-update for this marketplace in `/plugin`, or run `/plugin marketplace update thelunchtrae`.

`pr-workflow` is now `draft-review-ready`. If you installed it under the old name, see [Renamed from pr-workflow](plugins/draft-review-ready/README.md#renamed-from-pr-workflow).

### Codex

Use a Codex release with native plugin marketplace and hook support (`codex plugin --help`). The repository is now `ai-marketplace-plugins`; the marketplace name remains `thelunchtrae`.

```sh
codex plugin marketplace add TheLunchTrae/ai-marketplace-plugins
codex plugin add draft-review-ready@thelunchtrae
codex plugin add state-machine-audit@thelunchtrae
codex plugin add repo-standards@thelunchtrae
codex plugin add my-skills@thelunchtrae
```

Start a new session after installing. Ask for a skill in plain words or select it with `$` in Codex's skill picker, for example `$draft-review-ready:pr-workflow` or `$state-machine-audit:state-machine-audit`. Review and enable the PR workflow's hooks in `/hooks` if Codex asks for trust; the workflow instructions still apply when hooks are disabled.

To update the Git marketplace, run `codex plugin marketplace upgrade thelunchtrae`, then `codex plugin add <plugin>@thelunchtrae` for each plugin you want to refresh and start a new session.

## Plugins

- [Draft-Review-Ready PR Workflow](plugins/draft-review-ready) (`draft-review-ready`): draft-first pull requests with an independent reviewer loop, and a Stop hook that keeps sessions from ending a turn mid-review.
- [State Machine Audit](plugins/state-machine-audit) (`state-machine-audit`): finds implicit state machines and their failure states, writes a state machines doc and agent guidance, and drafts one issue per confirmed failure.
- [Repo Standards](plugins/repo-standards) (`repo-standards`): sets up formatting, linting, tests and CI gates in a repo from the KrishRVH/standards catalog.
- [Trae's Skills](plugins/my-skills) (`my-skills`): my general-purpose skills, so they come with me to any session. See its README for how to add one.

## Host differences

| Component | Claude Code | Codex |
| --- | --- | --- |
| Marketplace | `.claude-plugin/marketplace.json` | `.agents/plugins/marketplace.json` |
| Plugin metadata | `plugins/<name>/.claude-plugin/plugin.json` | `plugins/<name>/.codex-plugin/plugin.json` |
| Skills | Shared `skills/<name>/SKILL.md`; `/plugin:skill` | Same files; select with `$` or ask in plain words |
| PR workflow hooks | `hooks/hooks.json`; automatic tracking of successful PR commands | `hooks/codex.json`; standalone `draft` marker after creation and `ready` or `closed` markers after verifying success |
| Audit verifier | Registered `state-machine-verifier` agent | General-purpose subagent given the same verifier instructions |

The PR workflow's [README](plugins/draft-review-ready/README.md#codex) explains Codex's payload limits and state directory. The other plugins share their behavior across hosts. Node 18+ is needed for the PR hooks, the repo standards helper and the repository checks.

## Plugins by others

I didn't write these. They're listed here so everything I use installs from one marketplace, and each one still comes from its author's repository.

- [Untangle Codebase](https://github.com/caldoai/skills/blob/main/skills/untangle-codebase/SKILL.md) (`untangle-codebase`): refactors a whole codebase in one pass so agents read less per change and break less. By Maze, from [caldoai/skills](https://github.com/caldoai/skills), MIT.

Install with `/plugin install untangle-codebase@thelunchtrae` in Claude Code or `codex plugin add untangle-codebase@thelunchtrae` in Codex.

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
2. Bump that plugin's version in `.claude-plugin/plugin.json`. For a new plugin, also add it to `.claude-plugin/marketplace.json` and give it a short Codex subtitle in `scripts/sync-plugins.mjs`.
3. Run the commands above. When Claude Code is available, also run `claude plugin validate .` and `claude plugin validate plugins/<name>` for each changed plugin. CI checks metadata sync and runs the tests.
4. Commit the source and generated metadata together, then push the reviewed changes to the repository's default branch. That publishes the same revision to both Git marketplaces; no repository rename or separate source copy is needed.

For a local Codex smoke test before publishing, register this checkout with `codex plugin marketplace add /absolute/path/to/ai-marketplace-plugins`, then install using the same plugin names. The test suite also exercises Codex discovery and installation in a temporary profile when the CLI is available, without changing your own installations.

These are native Git marketplace packages. Codex uses `.codex-plugin/plugin.json` deliberately: its current loader skips bundled hooks for a root Agent Plugins 1.0 `plugin.json`. A public OpenAI directory submission is a separate packaging and review process; pushing this repository doesn't submit a directory listing.
