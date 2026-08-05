#!/usr/bin/env python3
"""Score a description rewrite against eval/eval-suite.json's trigger prompts.

Adapted from wan-huiyan/agent-review-panel (scripts/score_trigger_coverage.py). The
one local addition is `source`-aware reporting: this suite tags every negative as
`routing` (names a sibling skill in the NOT-for list) or `offtopic` (no
portfolio-strategy content at all), and the two must be reported separately -- see
WHAT IT CANNOT MEASURE.

WHY THIS IS COMMITTED
    A PR that trims trigger text and then quotes coverage numbers is asking the
    reviewer to take those numbers on faith unless the harness and the prompt set
    ship with it. An earlier revision of this PR quoted a 4-decimal table produced by
    an ad-hoc suite that was never committed; nobody could re-derive it. This file and
    eval/eval-suite.json exist so that every figure in the PR body can be reproduced
    with one command from a clean checkout.

WHAT IT MEASURES
    For each prompt, the fraction of its content words that appear in the description
    the model can ACTUALLY see.

    The baseline is the crux: BEFORE is `old_description[:1535]`, NOT the full old
    text. The harness truncates at the cap, so scoring against the full oversized
    source compares the new description to text the model never read, and makes every
    honest trim look like a free win.

WHAT IT CANNOT MEASURE  (read this before trusting a green result)
    1. It is word overlap, not retrieval. A rising number means "more of the prompt's
       vocabulary is now visible", not "the skill fires more often".

    2. It is structurally BLIND to trigger-condition restructuring. Rewriting
       `trigger on X -- separately, watch for Y` into `trigger on X WHOSE Y` keeps the
       identical word set and scores identically, while the trigger now only fires for
       users who already satisfy Y. Use
       `check_skill_descriptions.py --compare OLD NEW` for that class and read the
       NARROWED / REWORDED rows yourself. Do not clear them with this number.

    3. It cannot tell "named as an exclusion" from "triggers on it". Restoring a
       NOT-for entry RAISES that negative's score even though the entry exists to
       suppress firing. That is why routing negatives and off-topic negatives are
       reported on separate lines: separation against the off-topic subset is the only
       one that means what it says.

USAGE
    python3 scripts/score_trigger_coverage.py \
        --old  main:plugins/skill-portfolio-existence-review/SKILL.md \
        --new  plugins/skill-portfolio-existence-review/SKILL.md \
        --eval eval/eval-suite.json
"""

from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys

CAP = 1536

# Deliberately small and explicit: a large stopword list is a free parameter that can
# be tuned until the numbers look good. Keep it to function words only, and keep it
# here in the repo so a reviewer can see exactly what was excluded.
STOP = set("""
a an the this that these those i my me you your can could do does did is are was were be
been am on in of to for with and or but if it its as at by from want need get got have has
make please before after so we our us they them then than about just really sure into out
up down over all any some no not
""".split())


def words(s: str) -> set:
    return {w for w in re.findall(r"[a-z][a-z-]{2,}", s.lower())} - STOP


def read_description(spec: str) -> str:
    """Read a SKILL.md description from a path or a `git-ref:path` spec."""
    if ":" in spec:
        ref, _, path = spec.partition(":")
        r = subprocess.run(["git", "show", f"{ref}:{path}"], capture_output=True, text=True)
        text = r.stdout if r.returncode == 0 else ""
    else:
        text = open(spec, encoding="utf-8").read()
    if not text.startswith("---"):
        sys.exit(f"no frontmatter in {spec}")
    fm = text[4:4 + re.search(r"^---\s*$", text[4:], re.M).start()]
    m = re.search(r"^description:\s*[|>]\s*\n((?:[ \t]+.*\n?)*)", fm, re.M)
    if not m:
        sys.exit(f"no folded/block description in {spec}")
    body = " ".join(l.strip() for l in m.group(1).splitlines() if l.strip())
    return re.sub(r"\s+", " ", body).strip()


def mean(xs: list) -> float:
    return sum(xs) / len(xs) if xs else 0.0


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__,
                                 formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--old", required=True, help="path or git-ref:path of the pre-trim SKILL.md")
    ap.add_argument("--new", required=True, help="path of the post-trim SKILL.md")
    ap.add_argument("--eval", required=True, help="path to eval-suite.json")
    ap.add_argument("--json", action="store_true")
    a = ap.parse_args()

    old_full, new = read_description(a.old), read_description(a.new)
    # The whole point: compare against what was VISIBLE, not what was authored.
    old = old_full if len(old_full) <= CAP else old_full[:CAP - 1]

    suite = json.load(open(a.eval, encoding="utf-8"))
    triggers = suite.get("triggers", [])
    pos = [t for t in triggers if t.get("should_trigger")]
    neg = [t for t in triggers if not t.get("should_trigger")]
    offtopic = [t for t in neg if t.get("source") == "offtopic"]
    routing = [t for t in neg if t.get("source") == "routing"]
    ow, nw = words(old), words(new)

    def cov(t, w):
        pwords = words(t["prompt"])
        return len(pwords & w) / len(pwords) if pwords else 0.0

    rows = [(t["prompt"], cov(t, ow), cov(t, nw)) for t in pos]
    better = sum(1 for _, o, n in rows if n > o + 1e-3)
    worse = sum(1 for _, o, n in rows if n < o - 1e-3)
    same = len(rows) - better - worse

    pm_o, pm_n = mean([o for _, o, _ in rows]), mean([n for _, _, n in rows])
    nm_o, nm_n = mean([cov(t, ow) for t in neg]), mean([cov(t, nw) for t in neg])
    om_o, om_n = mean([cov(t, ow) for t in offtopic]), mean([cov(t, nw) for t in offtopic])
    rm_o, rm_n = mean([cov(t, ow) for t in routing]), mean([cov(t, nw) for t in routing])

    r4 = lambda x: round(x, 4)
    result = {
        "old_chars_authored": len(old_full),
        "old_chars_visible": len(old),
        "new_chars": len(new),
        "counts": {"positives": len(pos), "negatives": len(neg),
                   "routing_negatives": len(routing), "offtopic_negatives": len(offtopic)},
        "positives": {"better": better, "same": same, "worse": worse},
        "positive_mean": {"before": r4(pm_o), "after": r4(pm_n)},
        "negative_mean_all": {"before": r4(nm_o), "after": r4(nm_n)},
        "negative_mean_routing": {"before": r4(rm_o), "after": r4(rm_n)},
        "negative_mean_offtopic": {"before": r4(om_o), "after": r4(om_n)},
        "separation_vs_all_negatives": {"before": r4(pm_o - nm_o), "after": r4(pm_n - nm_n)},
        "separation_vs_offtopic": {"before": r4(pm_o - om_o), "after": r4(pm_n - om_n)},
        "regressions": [{"prompt": p, "before": round(o, 3), "after": round(n, 3)}
                        for p, o, n in rows if n < o - 1e-3],
    }

    if a.json:
        print(json.dumps(result, indent=2))
        return 0

    print(f"authored {len(old_full):,} chars, but only {len(old):,} were VISIBLE "
          f"(cap {CAP})  ->  now {len(new):,}\n")
    print(f"  positives ({len(pos)}):  {better} better · {same} same · {worse} worse")
    print(f"  positive mean coverage        {pm_o:.4f} -> {pm_n:.4f}")
    print(f"  negatives, all ({len(neg):>2})          {nm_o:.4f} -> {nm_n:.4f}   (lower is better)")
    print(f"    of which routing ({len(routing)})      {rm_o:.4f} -> {rm_n:.4f}   "
          f"(rises when a NOT-for entry is RESTORED -- see docstring note 3)")
    print(f"    of which off-topic ({len(offtopic)})    {om_o:.4f} -> {om_n:.4f}")
    print(f"  separation vs all negatives   {pm_o - nm_o:+.4f} -> {pm_n - nm_n:+.4f}")
    print(f"  separation vs off-topic       {pm_o - om_o:+.4f} -> {pm_n - om_n:+.4f}   "
          f"<- the one that means what it says")
    if result["regressions"]:
        print("\n  regressions:")
        for r in result["regressions"]:
            print(f"    {r['before']:.3f} -> {r['after']:.3f}  {r['prompt'][:70]}")
    print("\n  NOTE: word overlap cannot see trigger-condition restructuring. Run\n"
          "  check_skill_descriptions.py --compare and read the NARROWED rows too.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
