# skill-portfolio-existence-review

[![Tests](https://github.com/wan-huiyan/skill-portfolio-existence-review/actions/workflows/test.yml/badge.svg)](https://github.com/wan-huiyan/skill-portfolio-existence-review/actions/workflows/test.yml) [![Claude Code](https://img.shields.io/badge/Claude_Code-skill-orange)](https://claude.com/claude-code) [![license](https://img.shields.io/github/license/wan-huiyan/skill-portfolio-existence-review)](LICENSE)

**An existence/strategy audit for a portfolio of published Claude Code skills, plugin bundles, or adjacent repos — answering the one question the other portfolio skills never ask: _should each of these exist at all?_**

It renders a per-artifact **KEEP / CONSOLIDATE / KILL / PIVOT** verdict, backed by an existence-pinned adversarial panel, **web-verified differentiation** against competitor/external tools ("is this a skin on a solved problem?"), and redundancy / maintenance-cost / coherence analysis.

## The question it answers (and the ones it doesn't)

Most "audit my skills" tooling grades *quality*, *placement*, or *usage*. None asks whether a thing should exist. A flawlessly-built skill that duplicates a free incumbent still shouldn't exist — and this is the skill that will say so.

| If the question is… | Use | Not this skill because… |
|---|---|---|
| **Should this exist at all? Is it redundant / a reskin / worth my time?** | **skill-portfolio-existence-review** | — |
| Is each skill *well-built*? (READMEs, badges, factual errors) — and fix them | [`skill-portfolio-audit`](https://github.com/wan-huiyan/skill-portfolio-audit) | that's *quality*, not existence |
| Which repo should a skill *live in*? | `skill-portfolio-repo-placement-scan` | that's *placement*, not existence |
| Which skills are *unused / dormant*? | [`ecosystem-audit`](https://github.com/wan-huiyan/claude-ecosystem-hygiene) | that's *usage*, not existence |
| How structurally good is *one* skill? | [`schliff`](https://github.com/wan-huiyan/schliff) | single-skill quality, not portfolio strategy |
| Build or publish a *new* skill | `skill-creator` | creation, not audit |

## Quick Start

```
You: i've got 8 skills published on github and i'm not sure half of them should still exist.
     help me figure out which to kill or merge.

Claude: [enumerates the repos, reconciles published vs local state, web-verifies the
         competitor tools each one overlaps, runs a 5-reviewer existence panel +
         fact-check + judge]

        ## Portfolio Existence Review — should these exist at all?
        Existence-coherence: 6.5/10

        | Artifact   | Verdict     | One line                                            |
        |------------|-------------|-----------------------------------------------------|
        | tool-a     | PIVOT       | cost-dashboard half is table-stakes vs <incumbent>… |
        | tool-b     | CONSOLIDATE | byte-identical in two marketplaces; retire one      |
        | bundle-c   | PIVOT       | name no longer matches contents; split the track    |
        | daily-d    | KEEP        | settled by daily use; only the coupling is live     |
```

```
You: is my new token-cost dashboard just a reskin of ccusage, or actually different?
You: should i keep building this skill or is it pointless because <tool> already does it?
You: are memory-hygiene and ecosystem-audit redundant? should one absorb the other?
```

All trigger the same existence review — even without the word "existence".

## Installation

**Claude Code (plugin install — recommended):**
```bash
claude plugin marketplace add wan-huiyan/skill-portfolio-existence-review
claude plugin install skill-portfolio-existence-review@wan-huiyan-skill-portfolio-existence-review
```

**Claude Code (git clone):**
```bash
git clone https://github.com/wan-huiyan/skill-portfolio-existence-review.git ~/.claude/skills/skill-portfolio-existence-review
```

## What you get

The verdict vocabulary — decisive, not hedged:

| Verdict | Meaning |
|---|---|
| **KEEP** | Earns its existence as-is. |
| **CONSOLIDATE** | Merge into / absorb another artifact, or collapse a duplicate publication surface (e.g. retire a second marketplace, keep the repo). |
| **KILL** | Should not exist; a better tool or a one-liner makes it unnecessary. |
| **PIVOT** | Has a reason to exist but is aimed wrong; reframe / refocus / rename / re-scope. |

…and the disciplines that make a verdict trustworthy rather than a vibe:

- **Web-verified differentiation** — every "this is unique" / "this is just X" claim is checked against the *current* feature set of the real competitor tool, never asserted from a model's stale memory. *This is where most existence verdicts are won or lost.*
- **Pin to existence, not quality** — README polish is a different skill's job.
- **Public-vs-private reframe** — a private/personal/WIP tool is judged by "worth my build time," not "beats the incumbent."
- **Asymmetric weighting** — un-sunk / in-progress decisions get the deepest scrutiny; daily-used artifacts are existence-settled (review their coupling instead).
- **Published state is ground truth** — reconcile the remote manifest before any "contains N / is missing X" finding.
- **"Demote or delete," not just delete** — a commodity feature that re-skins an incumbent often just needs to stop *leading*; aesthetic is delight, not a moat.

## How it works

A multi-agent adversarial panel (run via the bundled Workflow template or `agent-review-panel`):

1. **Gather & ground** — enumerate artifacts, reconcile published-vs-local, and **pre-verify the competitor facts** before reviewers opine.
2. **Existence-pinned panel** (parallel) — Product Strategist · Portfolio/Architecture Critic · Sustainability/Maintenance Risk · Devil's-Advocate (explicit kill mandate) · Competitive Analyst (web-verifies).
3. **Debate & groupthink check** — scrutinize easy unanimous KEEPs hardest.
4. **Completeness audit + competitive fact-check** — verify the discriminating external claims; reverse any that rest on memory.
5. **Supreme judge** — a forced per-artifact verdict table + consolidation plan + preserved dissent.

The skill is **read-only / recommendation**: it renders verdicts and a plan; it does not implement the consolidations.

## Limitations

- **Strategic, not deterministic.** Existence verdicts are judgment calls; the skill makes the *reasoning* and *evidence* explicit so you can overrule it. It does not auto-delete or auto-merge anything.
- **Shared base model → correlated blind spots.** All reviewers share a base model, so they can be wrong the same way. The completeness audit + independent web fact-check exist to counter this, but a human should sanity-check KILL verdicts.
- **Differentiation is only as fresh as the web check.** Competitor tools change weekly; the skill verifies at run time, but re-confirm a load-bearing competitor claim before you act on a KILL.
- **Cost.** It runs a multi-agent panel with web search — heavier than a single-pass review. Use it for real keep/kill decisions, not routine hygiene.

<details>
<summary><b>Quality checklist — what this skill guarantees</b></summary>

- Every artifact gets an explicit KEEP / CONSOLIDATE / KILL / PIVOT verdict + confidence + a single key action.
- Every competitor/external claim is tagged with its basis; memory-only claims are routed to a web fact-check before the judge rules.
- The judge weights verified facts over reviewer consensus, and preserves dissent rather than averaging it away.
- Published (remote) state is reconciled against the local checkout before any count/missing finding.
- Output is a structured report (verdict table + consensus + dissent + consolidation plan), with the full panel transcript preserved for audit.

</details>

## Related skills

- [`skill-portfolio-audit`](https://github.com/wan-huiyan/skill-portfolio-audit) — quality pass across many skills (READMEs, badges, factual errors) — and implements the fixes.
- `skill-portfolio-repo-placement-scan` — which repo each skill should live in.
- [`ecosystem-audit`](https://github.com/wan-huiyan/claude-ecosystem-hygiene) — HOT vs DORMANT usage of your installed skills.
- `skill-creator` — build & publish a new skill.

## Version history

- **1.0.0** (2026-06-01) — Initial release. Existence-pinned 5-reviewer panel + web-verified differentiation + forced per-artifact verdict table; bundled reusable Workflow template; seven disciplines distilled from a real four-artifact portfolio review.

## License

MIT — see [LICENSE](LICENSE).
