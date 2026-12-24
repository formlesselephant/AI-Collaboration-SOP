# Interaction & Output Examples (Optional Reference)

**English** · [简体中文](../zh-CN/examples.md) · [← Prompt Cards](prompts.md) · [Handbook](README.md) · [Designing AI Updates](design-system.md) · [Design Principles](../../ai-sop/DESIGN.md)

> **Purpose:** Six complete reference examples. **Not mandatory templates and adds zero new rules.** All names, IDs, and numbers are fictional—**do not copy and execute them**.

---

## Example 1: Minimal Three-File Setup for a Solo Project

One owner plus one AI session needs no task folders or dashboards—three short files keep tomorrow's fresh tab grounded.

#### `AGENTS.md` (stable entry)
```markdown
# Notes CLI · Entry
- Lead owns planning, checking edits, and updating records.
- Limits: explain impact before editing code; never commit, push, or install tools unasked; never read personal notes outside this repo.
- After compaction or in a new tab, re-read this file -> docs/ai/CONTROL.md -> docs/ai/DECISIONS.md, then check Git status.
```

#### `docs/ai/CONTROL.md` (current status)
```markdown
# Control · Notes CLI
Last verified baseline: `a1b2c3d` (2026-12-19)
- Goal: Same-name overwrite export without losing old files on cancel or crash.
- Done: Static review (`notes/audit-export.md` — delete-then-move leaves a loss window).
- In progress: Atomic replace design (confirming whether Windows cross-drive moves are in scope).
```

#### `docs/ai/DECISIONS.md` (key decisions)
```markdown
# Decisions · Notes CLI
- **2026-12-18 · Hold overwrite export:** Based on `notes/audit-export.md`; revisit after atomic replace + non-author review.
- **2026-12-19 · Skip SQLite indexing:** < 500 notes scan in < 20ms; revisit past 5,000 notes.
```

---

## Example 2: Multi-Task Dashboard (Active, Quiet, and Urgent)

A dashboard is an **optional point-in-time snapshot**, not live monitoring or automatic alerts. Always send urgent alerts directly in chat first (alert before delivery); submitted work is never counted as accepted.

### View A: Active state (1 decision for you, 1 manual-relay task)

> #### Exporter v1.2 · Stability Dashboard
> **Data-loss risk found; isolated test ready** · **1 / 5** accepted · No open red alerts
> *Last verified: 2026-12-20 18:30 (+08:00) · Updated on events, not live telemetry*
>
> **What needs you right now**
> 1. 🟡 **Decision (`EXP-003 / r1`):** Must we support the legacy reader? Two specs conflict; paused until you decide.
> 2. 🟢 **Manual relay (`VAL-004 / r1`):** If the Lead has no delegation tool or you are switching tools, copy the standalone prompt below to a fresh tab (with a delegation tool, the Lead launches it directly).
>
> | Task / Round | Problem | Last verified state | Next step |
> |---|---|---|---|
> | `AUD-001 / r1` | Could mid-write failure lose originals? | ✅ Accepted (`handoffs/AUD-001/REVIEW.md`) | Logged in risk register |
> | `DOC-002 / r1` | Review export error copy | 🔵 Under Lead review (frozen report seen, receipt pending) | Lead reviewing |
> | `EXP-003 / r1` | Legacy reader compatibility | 🟡 Blocked (`r1/E01`) | **Waiting on your decision** |
> | `VAL-004 / r1` | Simulate failure on temp files | 🟢 Approved open, confirmed unsent (`demo-17`) | **Copy prompt below** |
> | `INT-005` | Merge fix & regression | ⚪ Not started | Waiting on `VAL-004` + fix |

Standalone copyable kickoff prompt (no `>` bars; fictional—**do not execute**):

```text
You are delegated as the sole Validator (VAL) for VAL-004 / r1 (target baseline demo-17, Lead: LEAD-01).
Step 1 is read-only only: verify repo root, rules entry, and handoffs/VAL-004/BRIEF.md, and confirm baseline demo-17. Do not create folders or write files until all checks pass.
Once verified, exclusively create handoffs/VAL-004/r1/. Report-write permission covers only STATUS.md and REPORT.md inside it; trial permission covers only temp files under /tmp/export-trial/. Never touch real user docs, edit source code, or delegate subtasks.
Stop and report in chat if baseline mismatches, r1/ exists, permissions are unclear, or work stops; alert immediately on escalating risk. Freeze REPORT.md (FROZEN final line), log digest and Submitted in STATUS.md, and stop writing.
```

### View B: Quiet state

> #### Exporter v1.2 · Stability Dashboard
> **Two tests moving ahead; nothing needs you right now** · **2 / 5** accepted · No open red alerts
> *Last verified: 2026-12-20 19:20 (+08:00)*

### View C: Urgent red alert (pinned above summary)

> #### Exporter v1.2 · Stability Dashboard
> > 🔴 **STOP NOW: Do not run "legacy-reader export" on real documents**
> > - **Reason:** `EXP-003 / r1` found the legacy reader drops attachments over 64 KB on metadata write-back.
> > - **Contact:** Lead (already alerted you in chat—this banner never replaces a direct alert).
> > - **Confirm stopped:** Verify neither you nor `VAL-004` is running that path on real files.

---

## Example 3: Wrap-Up, Quick-Reply Boundaries, and Two-Way Correction

### 3A: Answer what was asked while keeping safe-closing rules

- **You:** *"Can I close `AUD-001`'s tab?"*
  - **Lead:** *"Yes. Report and digest are received, writes stopped, no background jobs remain, and no unique unsaved conclusions live only in chat. Keep the handoff folder."*
- **You:** *"Can I close the old dev tab and delete its worktree too?"*
  - **Lead:** *"Hold off. **Closing a tab does not prove writes or background jobs stopped**, and `git status` hides `.gitignore`d failure logs. Confirm writes stopped and back up unique logs first."*

### 3B: Clean wrap-up and five reply types (including conditional approval)

**Lead wrap-up** (standalone code block, no `>` bars; fictional—**do not execute**):

Done: a read-only check showed our entry file and active briefs point to two different versions. Let's see which version active tasks use before changing anything.

```text
Check the approved rules entry and both active batches (Batch A and Batch B) in read-only mode, listing version mismatches and the smallest safe fix.
Do not write files or delegate; mark anything unverifiable as unknown.
```
**Proceed with the prompt above?** Reply `Y`, `continue`, or `OK`.

- **Direct approval** (`OK`) → Runs the read-only check and stops.
- **Self-contained narrowing** (*"OK, check only the rules entry"*) → Runs the narrowed check and notes briefs were skipped.
- **Deliverable-breaking narrowing** (*"Check only Batch B"* when comparing A vs. B) → Stops and asks whether to switch to a B-only inventory instead of guessing A.
- **Independent approval + question** (*"OK, does this block release?"*) → Runs the check and answers without expanding permissions.
- **Conditional approval** (*"Compare only if you can commit the fix too"*) → **Never splits into unconditional approval**; committing is unauthorized and the condition is unmet, so stops and clarifies.
- **Expansion** (*"OK, and commit + push the fix"*) → Exceeds scope; runs only the approved read-only check and asks separately before any write or push.

### 3C: Two-way course correction (human and AI)

- **Pushing back on scope creep:** *"Let's keep this release focused on the file-loss fix. Adding a new format reopens compatibility testing and drops our recovery drill. If users are blocked today, let's inspect one real failing file in read-only mode first."*
- **AI catching its own flawed plan:** *"Let's pause the plan I just suggested (picking the latest checkpoint by modification time). A counterexample shows an older run finishing 4 minutes later would export the wrong weights. Let's pin explicit `run_id` + byte digest instead. I haven't edited the script—switch to that?"*

---

## Example 4: Non-Author Review (Report-Write ≠ Trial Permission)

#### `handoffs/VAL-009/r1/REPORT.md`
```markdown
# Task Report · VAL-009 / r1 / commit-8f2a19c
- Scope: Non-author review of `commit-8f2a19c` (temp file + atomic replace + test).
- Finding 1 (E2): Write path uses same-dir temp file + `os.replace`, closing the delete-then-move window.
- Finding 2 (E2 gap): `test_cancel_keeps_old_file` checks only file existence, not content—a 0-byte file still passes.
- Uncovered: Authorized for report writes only (no test execution); static review only; cross-drive `EXDEV` unchecked.
- Writes & resources: Wrote only `STATUS.md` and `REPORT.md`; no background jobs; safe to exit.

FROZEN VAL-009 r1 commit-8f2a19c
```

#### `handoffs/VAL-009/REVIEW.md`
```markdown
# Lead Review · VAL-009 / r1
- Checked `STATUS.md` first (no alerts), then revision, `FROZEN` footer, and matching digest; non-author rule met.
- Technical verdict: **Accepted** (solid review deliverable).
- Against user goal: **Not yet met; hold merge and release** until byte-level assertions and isolated tests pass non-author review.
```

---

## Example 5: Three-Question Review for Research and ML

```markdown
# Review Summary · ML-EVAL-04 / r1 (Baseline: data-v4 / code-3d91b0)

## One-Screen Verdict (Three Separate Checks)
1. **Data & checkpoint safety:** ✅ Pass (E2/E4) — Raw audio corpus and baseline `ckpt-baseline-v3` checksums unchanged.
2. **Metric & generalization bounds:** ⚠️ Partial (E4 offline set, not E5 device run) — Held-out set (24 subjects, 1,440 samples) improved +3.2% (95% CI +1.1% to +5.3%); low-SNR subset (< 5 dB, n=210) regressed -1.8%; device latency unmeasured.
3. **Last valid intent (right model exported?):** ❌ Fail — You picked `Model-B` (run-412), but the export points to `Model-A` (run-398), which finished 4 minutes later; export script sorts only by modification time.

## Verdict & Your Call
- **Evaluation task itself:** `Accepted` (evidence and counterexample are solid and caught a blocker).
- **Model handoff / device trial:** **Hold.**
- **Recommended next step:** Freeze both checkpoints as-is, update export to pin explicit `run_id` + weight digest, and have a non-author verify the new export. This is only a recommendation; to start the fix, the Lead sends a separate proposal naming the executor, goal, scope, deliverable, and stopping point for you to confirm.
```

---

## Example 6: One-Screen Paused-Batch Inventory

Keep **"dispatch status unknown"** strictly separate from **"confirmed dispatched, claim unknown"**—**never re-dispatch either**:

```markdown
# Paused-Batch Read-Only Inventory · Batch B2 (Verified 2026-12-20)

**Open red alerts:** None. Unverified processes, unsaved transcripts, or editors are marked "unknown."

| Task / Round | Rules & stop point | Reusable? | Worktree / state | Recommendation |
|---|---|---|---|---|
| `B2-AUD-01 / r1` | v3.1.0 · Frozen report, unreviewed | ✅ Digest matches | No worktree | **Review now** (zero delegation needed) |
| `B2-DEV-02 / r1` | v3.0.2 · Halfway through edits | ⚠️ 2 commits + 3 unstaged | `wt-02`, stopped **unknown** | **New round `r2`** (old rules have no resume token; closing tab ≠ stopped) |
| `B2-DEV-03 / r1` | v3.1.0 · `Blocked (E01)` before pause | ⚠️ Draft needs re-check | `wt-03` clean, stopped | **New round `r2`** (pause never erases blocker; confirm E01 resolved) |
| `B2-RES-04 / r1` | v3.1.0 · **Dispatch status unknown** | Unknown | No folder seen | **Confirm if ever sent; never re-dispatch** |
| `B2-RES-05 / r1` | v3.1.0 · **Confirmed sent; claim unknown** | Unknown | No folder; old tab **unknown** | **Check original tab first; never re-dispatch** |
| `B2-VAL-06 / r1` | v3.1.0 · `Accepted`, main changed | ⚠️ Unchanged parts valid | No worktree | **Targeted re-check** (changed area + boundaries only) |

**First move:** Approve reviewing `B2-AUD-01 / r1` right away while confirming whether `B2-RES-04` was sent, checking `B2-RES-05`'s original tab, and confirming writes stopped in `wt-02`.
```
