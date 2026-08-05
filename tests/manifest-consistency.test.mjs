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

// --- description-parity gate -------------------------------------------------------
// The version/name gates above existed; nothing gated DESCRIPTIONS, so the six
// published surfaces could drift apart silently — which is exactly what the 1.1.1
// description trim caused (SKILL.md dropped "existence-pinned" and the "the one
// question the other portfolio skills never ask" framing to get under the 1,536-char
// listing cap; the manifests and README did not, because they have no such cap).
//
// Deliberately NOT asserted: byte-equality between SKILL.md and the manifests. Those
// surfaces have different budgets and different audiences, so forcing them identical
// would push README prose through a cap that does not apply to it. What IS asserted is
// the set of invariants that should genuinely never drift.
const README = readFileSync(join(ROOT, 'README.md'), 'utf8');
const SKILL_DESC = (fm[1].match(/^description:\s*[|>]\s*\n((?:[ \t]+.*\n?)*)/m) || [])[1] || '';
const skillDesc = SKILL_DESC.split('\n').map((l) => l.trim()).filter(Boolean).join(' ');

test('plugin.json and marketplace.json advertise byte-identical descriptions', () => {
  assert.equal(
    plugin.description,
    mpPlugin.description,
    'the plugin manifest and the marketplace entry describe the same artifact to the same audience; they must not drift',
  );
});

test('the marketplace/plugin description fits the skill-listing cap', () => {
  // 1536 = skillListingMaxDescChars, the same constant scripts/check_skill_descriptions.py
  // gates SKILL.md on. A manifest description longer than this cannot be shown in full anywhere.
  assert.ok(
    plugin.description.length <= 1536,
    `plugin.json description is ${plugin.description.length} chars, past the 1536-char listing cap`,
  );
});

test('every published surface still carries the load-bearing claim vocabulary', () => {
  // These are the claims the product IS. A surface that loses one has drifted, whatever
  // its wording. Checked case-insensitively so SKILL.md's "WEB-VERIFIED" and the
  // README's "web-verified" both count.
  const surfaces = [
    ['SKILL.md description', skillDesc],
    ['plugin.json description', plugin.description],
    ['marketplace.json plugin-entry description', mpPlugin.description],
    // The marketplace's own top-level description is a SIXTH published surface carrying
    // the same load-bearing claims. It was unguarded until this line existed: dropping
    // "web-verified" from it left the whole suite green.
    ['marketplace.json top-level description', marketplace.description],
    ['package.json description', pkg.description],
    ['README lead', README.slice(0, README.indexOf('## The question it answers'))],
  ];
  for (const [label, text] of surfaces) {
    assert.ok(text && text.length > 80, `${label} is missing or too short to be a real description`);
    for (const tok of ['KEEP', 'CONSOLIDATE', 'KILL', 'PIVOT']) {
      assert.ok(text.includes(tok), `${label} no longer names the ${tok} verdict`);
    }
    assert.match(text, /web-verified/i, `${label} no longer claims web-verified differentiation`);
  }
});

test('bundled method reference and workflow template are present', () => {
  assert.ok(readFileSync(join(PLUGIN_DIR, 'references', 'method.md'), 'utf8').length > 200, 'references/method.md present');
  assert.ok(readFileSync(join(PLUGIN_DIR, 'scripts', 'existence_review_workflow.js'), 'utf8').includes('export const meta'), 'workflow template present');
});
