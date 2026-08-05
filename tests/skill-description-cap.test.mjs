// Skill-listing description cap gate. Claude Code injects every model-invocable
// skill's name + description into context on EVERY turn, capped per skill by
// skillListingMaxDescChars (1536). Past the cap the harness keeps full[:1535] and
// appends an ellipsis -- it cuts mid-word. A description IS trigger text, so every
// phrase past the cut is already dead and nothing reports the loss. Verbatim from the
// 2.1.221 bundle, which is what this whole gate is modelled on:
//
//   function l7_(e){let t=fBt(e),r=dBt();return t.length>r?t.slice(0,r-1)+"…":t}
//
// Note `r-1`: at 1,621 chars this skill was 85 OVER the 1,536 cap but 86 chars were
// actually DISCARDED, because only full[:1535] survives. Those two numbers differ by
// one and are easy to conflate; the gate reports the discarded figure.
//
// This skill shipped over cap from its very first commit (97331e0), which silently
// truncated the skill-sync / skill-creator entries off the NOT-for list. This test
// exists so that can never happen again unnoticed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const GATE = join(ROOT, 'scripts', 'check_skill_descriptions.py');

// Land comfortably under the cap: a description sitting at cap-2 is one edit away
// from silently truncating again.
const MIN_HEADROOM = 30;

const python = ['python3', 'python'].find(
  (bin) => spawnSync(bin, ['--version'], { encoding: 'utf8' }).status === 0,
);

const run = (...args) => spawnSync(python, [GATE, ROOT, ...args], { encoding: 'utf8' });

test('python is available to run the skill-description gate', () => {
  assert.ok(python, 'python3 (or python) is required to run scripts/check_skill_descriptions.py');
});

test('no SKILL.md description exceeds the skill-listing cap', () => {
  const res = run('--no-color', '--triggers');
  assert.equal(res.status, 0, `skill-desc-gate failed:\n${res.stdout}${res.stderr}`);
});

test('no trigger phrase is lost to truncation, and every skill keeps headroom', () => {
  const res = run('--json');
  assert.ok(res.stdout, `gate produced no output:\n${res.stderr}`);
  const report = JSON.parse(res.stdout);

  assert.ok(report.counts.model_invocable > 0, 'gate found no model-invocable SKILL.md to check');
  assert.equal(report.counts.over_cap, 0, 'a SKILL.md description is over the listing cap');
  assert.equal(report.counts.lost_triggers, 0, 'a quoted trigger phrase falls past the truncation point');
  assert.ok(report.within_budget, 'the skill listing no longer fits its context budget');

  // `description: >` and `description: |` join their lines with a SPACE, and
  // textwrap.wrap() breaks on hyphens BY DEFAULT — so re-wrapping a folded scalar
  // silently turns "web-verified" into "web- verified". The character count does not
  // move, so no length assertion above can see it. Re-wrap with break_on_hyphens=False.
  assert.equal(
    report.counts.wrap_corruption,
    0,
    'a hyphenated token is split across lines of a folded scalar — run the gate for the exact tokens',
  );

  for (const skill of report.skills) {
    if (skill.disabled) continue;
    const headroom = report.cap - skill.desc_chars;
    assert.ok(
      headroom >= MIN_HEADROOM,
      `${skill.name} description is ${skill.desc_chars}/${report.cap} chars — only ${headroom} to spare, keep at least ${MIN_HEADROOM}`,
    );
  }
});
