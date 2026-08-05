// Vendored-copy drift gate.
//
// scripts/check_skill_descriptions.py is a VENDORED copy of the upstream gate in
// wan-huiyan/context-police. Its own docstring says "do not edit locally -- fix it
// upstream and re-vendor, so every repo gates on the same rules", but until this test
// existed nothing enforced that: the vendored copy could silently be edited in place,
// or drift into a stale fork, and every claim about "the same rules everywhere" would
// quietly stop being true. (That is exactly what happened once already -- the first
// vendored copy here was an older revision missing find_wrap_corruption() and --compare.)
//
// WHAT THIS CAN AND CANNOT SEE, stated precisely:
//   CAN  -- any local edit to the vendored file. The note block is stripped, the rest is
//           hashed, and the digest is compared to the pinned upstream sha256.
//   CANNOT -- upstream moving on. CI has no access to the upstream repo, so a newer
//           upstream revision does not turn this red. Re-vendoring stays a deliberate act;
//           this test only guarantees that what is here is what was vendored.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const GATE = join(ROOT, 'scripts', 'check_skill_descriptions.py');

// Pinned digest of upstream wan-huiyan/context-police@c413fd4 (version 2.3.0)
// scripts/check_skill_descriptions.py, before the local vendoring note was inserted.
const UPSTREAM_SHA256 = 'f72dcfabcca18c6936153c6d5c117f0f982ae649ea468b11a52d2b57e99d079c';

const OPEN = '--8<-- vendoring note (local addition; stripped before the parity hash) --8<--\n';
const CLOSE = '--8<-- end vendoring note --8<--\n\n';

test('the vendored gate is byte-identical to the upstream revision it was vendored from', () => {
  const local = readFileSync(GATE, 'utf8');

  const start = local.indexOf(OPEN);
  assert.notEqual(start, -1, 'vendoring note opening marker is missing from scripts/check_skill_descriptions.py');
  const end = local.indexOf(CLOSE, start);
  assert.notEqual(end, -1, 'vendoring note closing marker is missing from scripts/check_skill_descriptions.py');

  const stripped = local.slice(0, start) + local.slice(end + CLOSE.length);
  const digest = createHash('sha256').update(stripped, 'utf8').digest('hex');

  assert.equal(
    digest,
    UPSTREAM_SHA256,
    'scripts/check_skill_descriptions.py has diverged from the vendored upstream revision.\n' +
      'Do not patch it here. Fix it in wan-huiyan/context-police, re-vendor the whole file, ' +
      'and update UPSTREAM_SHA256 + the commit reference in the vendoring note.',
  );
});

test('the vendored gate ships the capabilities this repo depends on', () => {
  const local = readFileSync(GATE, 'utf8');
  // Named explicitly so a re-vendor that silently regresses to an older upstream
  // revision fails here with a readable message rather than only as a hash mismatch.
  for (const capability of ['def find_wrap_corruption(', 'def compare_descriptions(', '"--compare"']) {
    assert.ok(local.includes(capability), `vendored gate is missing ${capability} — it is an older upstream revision`);
  }
  // The dead-tail off-by-one fix: the harness keeps full[:cap-1], so the discarded
  // tail is desc - (cap - 1). An older copy computed desc - cap and under-reported by 1.
  assert.ok(
    local.includes('self.desc_chars - (MAX_DESC_CHARS - 1)'),
    'vendored gate still computes the discarded tail as desc - cap; it under-reports by one char',
  );
});
