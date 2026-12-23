#!/usr/bin/env node
// Keep Codex's native marketplace and manifests in sync with the existing Claude metadata.
// Native manifests are intentional: Codex currently skips bundled hooks for root Agent Plugins manifests.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
if (args.some((arg) => arg !== '--check')) {
  console.error('Usage: node scripts/sync-plugins.mjs [--check]');
  process.exit(1);
}
const check = args.includes('--check');
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const marketplace = read('.claude-plugin/marketplace.json');
const presentation = {
  'state-machine-audit': 'Audit state machine failures',
  'repo-standards': 'Apply repository standards',
  'ci-cleanup': 'Find and fix CI pitfalls',
  'dependency-alerts': 'Fix vulnerable dependencies',
  'native-ui-conventions': 'Follow platform UI conventions',
  'pr-merge-hygiene': 'Keep pull requests mergeable',
  'visual-deliverables': 'Share visuals for UI changes',
};
let stale = false;

function write(file, value) {
  const text = `${JSON.stringify(value, null, 2)}\n`;
  const target = path.join(root, file);
  if (fs.existsSync(target) && fs.readFileSync(target, 'utf8') === text) return;
  if (check) {
    console.error(`Out of date: ${file}`);
    stale = true;
  } else {
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, text);
    console.log(`Updated ${file}`);
  }
}

const policy = { installation: 'AVAILABLE', authentication: 'ON_USE' };
const category = 'Developer Tools';

function linkedPlugin({ name, displayName, source, skills, description, author, homepage, license }) {
  if (source.source !== 'git-subdir' || skills?.length !== 1) {
    throw new Error(`Expected a git-subdir source with one skill for ${name}`);
  }
  return {
    name,
    // Codex doesn't load a skill whose folder is outside a skills/ directory, so it gets the whole repository.
    source: { source: 'url', url: source.url },
    skills: `./${path.posix.join(source.path, skills[0])}`,
    description,
    author,
    homepage,
    license,
    interface: { displayName, developerName: author.name },
    policy,
    category,
  };
}

const plugins = marketplace.plugins.map((entry) => {
  if (typeof entry.source === 'object') return linkedPlugin(entry);
  // My own plugins are self-contained in local subdirectories.
  if (entry.source !== `./plugins/${entry.name}`) {
    throw new Error(`Expected ./plugins/${entry.name} as the source of ${entry.name}`);
  }
  const source = entry.source.slice(2);
  const { displayName, ...metadata } = read(`${source}/.claude-plugin/plugin.json`);
  if (metadata.name !== entry.name) throw new Error(`Plugin name mismatch: ${entry.name}`);
  const shortDescription = presentation[entry.name];
  if (!shortDescription || shortDescription.length > 30) {
    throw new Error(`Add a Codex subtitle of at most 30 characters for ${entry.name}`);
  }
  const manifest = {
    ...metadata,
    skills: './skills/',
    interface: {
      displayName,
      shortDescription,
      longDescription: metadata.description,
      developerName: metadata.author.name,
      category,
      capabilities: [],
    },
  };
  write(`${source}/.codex-plugin/plugin.json`, manifest);
  return {
    name: entry.name,
    source: { source: 'local', path: entry.source },
    policy,
    category,
  };
});

write('.agents/plugins/marketplace.json', {
  name: marketplace.name,
  interface: { displayName: "Trae's Agent Plugins" },
  plugins,
});

if (stale) {
  console.error('Run node scripts/sync-plugins.mjs and commit the generated files.');
  process.exitCode = 1;
} else if (check) {
  console.log('Claude and Codex plugin metadata is in sync.');
}
