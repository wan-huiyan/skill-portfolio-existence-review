> **This repo is retired. The skill now lives in [agent-review-panel](https://github.com/wan-huiyan/agent-review-panel/tree/main/skills/skill-portfolio-existence-review), inside the `roundtable` plugin.**
> The new copy covers any set of projects, launches at most 9 agents and works without the optional specialist agent type.
>
> ```bash
> claude plugin marketplace add wan-huiyan/agent-review-panel
> claude plugin install roundtable@agent-review-panel
> ```
>
> Installed from this repo before? Remove the old copy so the two do not both answer: `claude plugin uninstall skill-portfolio-existence-review@wan-huiyan-skill-portfolio-existence-review`, or delete `~/.claude/skills/skill-portfolio-existence-review` if you cloned it.

# skill-portfolio-existence-review

[![Tests](https://github.com/wan-huiyan/skill-portfolio-existence-review/actions/workflows/test.yml/badge.svg)](https://github.com/wan-huiyan/skill-portfolio-existence-review/actions/workflows/test.yml) [![Claude Code](https://img.shields.io/badge/Claude_Code-skill-orange)](https://claude.com/claude-code) [![license](https://img.shields.io/github/license/wan-huiyan/skill-portfolio-existence-review)](LICENSE)

**An existence/strategy audit for a portfolio of published Claude Code skills, plugin bundles, or adjacent repos — answering the one question the other portfolio skills never ask: _should each of these exist at all?_**

It renders a per-artifact **KEEP / CONSOLIDATE / KILL / PIVOT** verdict — each with a concrete **Recommended Fix** — backed by an existence-pinned adversarial panel, **web-verified differentiation** against competitor/external tools ("is this a skin on a solved problem?"), and redundancy / maintenance-cost / coherence analysis.

> 🙏 **Built on [agent-review-panel](https://github.com/wan-huiyan/agent-review-panel).** This skill is a specialization of that engine for the existence axis — see [Built on agent-review-panel](#built-on-agent-review-panel) below.

## The question it answers (and the ones it doesn't)

Most "audit my skills" tooling grades *quality*, *placement*, or *usage*. None asks whether a thing should exist. A flawlessly-built skill that duplicates a free incumbent still shouldn't exist — and this is the skill that will say so.

| If the question is… | Use | Not this skill because… |
|---|---|---|
| **Should this exist at all? Is it redundant / a reskin / worth my time?** | **skill-portfolio-existence-review** | — |
| Is each skill *well-built*? (READMEs, badges, factual errors) — and fix them | [`skill-portfolio-audit`](https://github.com/wan-huiyan/skill-portfolio-audit) | that's *quality*, not existence |
| Which repo should a skill *live in*? | `skill-portfolio-repo-placement-scan` (not published) | that's *placement*, not existence |
| Which skills are *unused / dormant*? | [`ecosystem-audit`](https://github.com/wan-huiyan/claude-ecosystem-hygiene) | that's *usage*, not existence |
| How structurally good is *one* skill? | `schliff` | single-skill quality, not portfolio strategy |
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

The commands below install this old, unmaintained copy.

**Claude Code (plugin install):**
```bash
claude plugin marketplace add wan-huiyan/skill-portfolio-existence-review
claude plugin install skill-portfolio-existence-review@wan-huiyan-skill-portfolio-existence-review
```

**Claude Code (git clone):**
```bash
git clone --depth 1 https://github.com/wan-huiyan/skill-portfolio-existence-review.git /tmp/skill-portfolio-existence-review
mkdir -p ~/.claude/skills && cp -R /tmp/skill-portfolio-existence-review/plugins/skill-portfolio-existence-review ~/.claude/skills/skill-portfolio-existence-review
```

## What you get

The verdict vocabulary — decisive, not hedged:

| Verdict | Meaning |
|---|---|
| **KEEP** | Earns its existence as-is. |
| **CONSOLIDATE** | Merge into / absorb another artifact, or collapse a duplicate publication surface (e.g. retire a second marketplace, keep the repo). |
| **KILL** | Should not exist; a better tool or a one-liner makes it unnecessary. |
| **PIVOT** | Has a reason to exist but is aimed wrong; reframe / refocus / rename / re-scope. |

**Recommended Fix per verdict (v1.1)** — a verdict you can't act on is half a deliverable. Every non-KEEP verdict (and any KEEP with a hardening action) ships a fix block: ordered **steps** (commands/files, not "consolidate it"), the **executor** (this skill is recommendation-only, so it names who runs it — `skill-portfolio-audit` / `skill-sync` / `git`/`gh` / manual), the **blast radius** (cross-repo citations, install paths, dependents that could break), an **effort** estimate, and a **verification** check that proves the fix landed. The consolidation plan sequences these across the portfolio — cheapest-safest first, anything dependent-breaking gated behind its verification.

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

## Built on agent-review-panel

This skill stands on [**agent-review-panel**](https://github.com/wan-huiyan/agent-review-panel) — it is a *specialization* of that engine, not a from-scratch build. What it inherits:

- **The adversarial panel pipeline** — independent review → private reflection → debate rounds → completeness audit → claim/severity verification → supreme judge, with sycophancy/groupthink detection.
- **The persona system** — agreement intensities + per-persona reasoning strategies (systematic enumeration, backward reasoning, adversarial simulation, …).
- **The Live-State Claim Discipline** — agent-review-panel's rule that a claim about live/external reality needs live evidence, that consensus over the same source doesn't compound to verified, and that a finding promotable by one cheap check must be verified first. This skill ports it directly into **discipline D1 (web-verified differentiation)** and the competitive fact-check phase.
- **The Fix Recommendation card** — the v1.1 Recommended-Fix block here mirrors agent-review-panel's per-finding fix output (steps + blast radius + effort + verification).

What this skill adds on top: the **existence axis** itself — the KEEP/CONSOLIDATE/KILL/PIVOT verdict vocabulary, the differentiation-grounding pre-step, the five existence personas, and the public-vs-private / revealed-preference reframes. If you want a general-purpose multi-perspective review (code, plans, docs), use agent-review-panel directly.

## Related skills

- [`skill-portfolio-audit`](https://github.com/wan-huiyan/skill-portfolio-audit) — quality pass across many skills (READMEs, badges, factual errors) — and implements the fixes.
- `skill-portfolio-repo-placement-scan` (not published) — which repo each skill should live in.
- [`ecosystem-audit`](https://github.com/wan-huiyan/claude-ecosystem-hygiene) — HOT vs DORMANT usage of your installed skills.
- `skill-creator` — build & publish a new skill.

## Version history

- **1.1.2** (2026-08-05) — **Accuracy pass over the 1.1.1 release.** Four corrections, each with a negative control:
  - The collapse-priority formula quoted below said `usageCount × 0.5^(days/7)`, *floored at 0.1*. The floor is on the **decay term**, not the product — re-extracted verbatim from the current `2.1.222` binary as `usageCount * Math.max(Math.pow(0.5, days/7), 0.1)`. A skill used 5 times 100 days ago scores `0.5`, not the `0.1` the old wording implied.
  - The marketplace's own **top-level** `description` was a sixth published surface carrying the same KEEP/CONSOLIDATE/KILL/PIVOT and `web-verified` claims, and nothing gated it — dropping `web-verified` from it left the suite 12/12 green. It is now in the description-parity loop, and the comment above that loop said "four" surfaces while iterating five.
  - `SKILL.md` frontmatter carried `date: 2026-06-01` against `version: 1.1.1`, whose release date this file gives as 2026-08-04; `date` had tracked the release date for every prior entry. Now `2026-08-05` for 1.1.2.
  - The vendored gate is re-vendored from `context-police@eedad0f` (v2.2.1), whose `find_wrap_corruption()` no longer reports a bogus `BROKEN BY LINE-WRAP` on skills written `description: >-`. The pinned parity digest moves to `f210ccd2…`.
- **1.1.1** (2026-08-04) — **Description-cap fix.** The `SKILL.md` frontmatter description was 1,621 chars against Claude Code's 1,536-char per-skill listing cap (`skillListingMaxDescChars`), so since the very first commit the harness had been keeping `full[:1535]` and **discarding the last 86 characters** — cutting mid-word and deleting the tail of the "do NOT use for" list (`skill-sync`, `skill-creator`) from everything the model could see. Trimmed to **1,497 chars** by cutting prose scaffolding, not trigger vocabulary: all 11 quoted trigger phrases survive verbatim and now sit inside the cap, and `--compare` reports **no trigger dropped and none narrowed**. Added a CI gate (`scripts/check_skill_descriptions.py`, wired by `tests/skill-description-cap.test.mjs`) that fails the build on any over-cap description, any trigger phrase past the cut, any hyphenated token broken by a folded-scalar line wrap, or less than 30 chars of headroom; a description-parity gate in `tests/manifest-consistency.test.mjs`; and `tests/vendored-gate-parity.test.mjs`, which pins the vendored gate to its upstream digest. The coverage claims ship with the harness and prompt set that produced them (`scripts/score_trigger_coverage.py`, `eval/eval-suite.json`).
  > **What "under the cap" does and does not buy.** It means this description is no longer *truncated*. It does **not** mean it is *visible*. A second limit, `skillListingBudgetFraction` (default 0.01 — 1% of the context window), caps the whole skill listing, and when it is exceeded the harness collapses entries to bare names. It picks what to collapse by **usage**, not by length: priority is `usageCount × max(0.5^(days_since_last_use / 7), 0.1)`. The `0.1` floors the **decay term**, not the product — a skill used 5 times but not for 100 days still scores `5 × 0.1 = 0.5`, not `0.1` — and a skill that has never been used scores **0** and is collapsed first. Measured on this maintainer's own install (43 plugins, 103 model-invocable skills): the listing needs 92,511 chars against a 40,000-char budget at 1M context (~41% of descriptions survive) and an 8,000-char budget at the 200k default (~5%). A perfectly trimmed description on a rarely-used skill can still show up as a bare name.
- **1.1.0** (2026-06-01) — Added a **Recommended Fix** block per verdict (steps · executor · blast radius · effort · verification) and sequenced consolidation plan. Documented the **agent-review-panel** lineage and credit.
- **1.0.0** (2026-06-01) — Initial release. Existence-pinned 5-reviewer panel + web-verified differentiation + forced per-artifact verdict table; bundled reusable Workflow template; seven disciplines distilled from a real four-artifact portfolio review.

## License

MIT — see [LICENSE](LICENSE).
