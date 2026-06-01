// Version + name drift gate. After a prior repo shipped a malformed semver with a
// red CI, every version-bearing file must agree before push. This test fails loudly
// when plugin.json / marketplace.json / package.json / SKILL.md frontmatter disagree.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const NAME = 'skill-portfolio-existence-review';
const PLUGIN_DIR = join(ROOT, 'plugins', NAME);

const readJSON = (p) => JSON.parse(readFileSync(p, 'utf8'));
const plugin = readJSON(join(PLUGIN_DIR, '.claude-plugin', 'plugin.json'));
const marketplace = readJSON(join(ROOT, '.claude-plugin', 'marketplace.json'));
const pkg = readJSON(join(ROOT, 'package.json'));

const skillMd = readFileSync(join(PLUGIN_DIR, 'SKILL.md'), 'utf8');
const fm = skillMd.match(/^---\n([\s\S]*?)\n---/);
assert.ok(fm, 'SKILL.md must start with YAML frontmatter');
const fmVersion = (fm[1].match(/^version:\s*["']?([^"'\n]+)["']?\s*$/m) || [])[1];
const fmName = (fm[1].match(/^name:\s*["']?([^"'\n]+)["']?\s*$/m) || [])[1];

const SEMVER = /^\d+\.\d+\.\d+$/;
const mpPlugin = marketplace.plugins.find((p) => p.name === NAME);

test('all version-bearing files declare the same valid semver', () => {
  for (const [label, v] of [
    ['plugin.json', plugin.version],
    ['marketplace.json plugin entry', mpPlugin?.version],
    ['package.json', pkg.version],
    ['SKILL.md frontmatter', fmVersion],
  ]) {
    assert.match(v ?? '', SEMVER, `${label} version "${v}" is not a clean MAJOR.MINOR.PATCH semver`);
  }
  const versions = new Set([plugin.version, mpPlugin.version, pkg.version, fmVersion]);
  assert.equal(versions.size, 1, `version drift across files: ${[...versions].join(' vs ')}`);
});

test('plugin name is consistent across manifests and SKILL.md', () => {
  assert.equal(plugin.name, NAME, 'plugin.json name');
  assert.equal(mpPlugin?.name, NAME, 'marketplace.json plugin name');
  assert.equal(fmName, NAME, 'SKILL.md frontmatter name');
  assert.equal(marketplace.plugins.length, 1, 'single-plugin marketplace');
  assert.equal(mpPlugin.source, `./plugins/${NAME}`, 'marketplace source path points at the plugin dir');
});

test('SKILL.md has a non-empty description and the four verdict tokens', () => {
  const desc = (fm[1].match(/description:\s*([\s\S]+?)(?:\n[a-z_]+:|\n*$)/) || [])[1] || '';
  assert.ok(desc.trim().length > 80, 'SKILL.md description should be substantive');
  for (const tok of ['KEEP', 'CONSOLIDATE', 'KILL', 'PIVOT']) {
    assert.ok(skillMd.includes(tok), `SKILL.md should document the ${tok} verdict`);
  }
});

test('bundled method reference and workflow template are present', () => {
  assert.ok(readFileSync(join(PLUGIN_DIR, 'references', 'method.md'), 'utf8').length > 200, 'references/method.md present');
  assert.ok(readFileSync(join(PLUGIN_DIR, 'scripts', 'existence_review_workflow.js'), 'utf8').includes('export const meta'), 'workflow template present');
});
