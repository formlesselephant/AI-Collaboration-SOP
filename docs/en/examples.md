# Interaction & Output Examples (Optional Reference)

**English** · [简体中文](../zh-CN/examples.md) · [← Prompt Cards](prompts.md) · [Handbook](README.md) · [Designing AI Updates](design-system.md) · [Design Principles](../../ai-sop/DESIGN.md)

> **Purpose:** Six complete, filled-in artifacts across different scenarios so projects can see what low-friction human-AI collaboration actually looks like in practice.
> **This page is non-normative reference only—it adds zero mandatory rules or templates.** All projects and numbers below are fictional; adapt freely or keep your existing doc style.

---

## Example 1: Minimal Three-File Setup for a Solo Single-Session Project

A small project with one long-lived session doesn't need task folders or dashboards—three ten-line files are enough to keep tomorrow's fresh window grounded.

#### `AGENTS.md` (stable entry, rarely edited)
```markdown
# Notes CLI · Collaboration Entry
- Lead: Current long-lived session owns planning, verifying edits, and updating project records.
- Standing limits: Explain impact before editing source code; never commit, push, or install global tools unasked; never read personal notes outside this repo.
- After compaction or in a new tab, re-read this file -> docs/ai/CONTROL.md -> docs/ai/DECISIONS.md, then check current Git status.
```

#### `docs/ai/CONTROL.md` (current index—links and live status only)
```markdown
# Control Index · Notes CLI
Last verified baseline: `a1b2c3d` (2026-12-19)

- Stage goal: Support same-name Markdown export without losing existing files on cancel or crash.
- Done: Static review of export path (see `notes/audit-export.md` — old unlink-then-rename leaves a loss window).
- In progress: Atomic replacement design (waiting on whether cross-drive moves on Windows must be supported).
- Next: Confirm platform scope, then decide between an isolated fault test first or direct implementation.
```

#### `docs/ai/DECISIONS.md` (what was chosen and what was ruled out)
```markdown
# Key Decisions · Notes CLI
- **2026-12-18 · Hold same-name overwrite export:** Based on `notes/audit-export.md`; revisit only after atomic replacement and non-author review.
- **2026-12-19 · Rejected adding SQLite indexing:** Directories hold < 500 notes and full scans run in < 20ms; revisit only past 5,000 notes.
```

---

## Example 2: Multi-Task Dashboard (Active, Quiet, and Urgent)

Following [Design Guide](../../ai-sop/DESIGN.md) and [Dashboard Template](../../ai-sop/templates/DASHBOARD.md):
1. **Lead with "What needs me right now?"**—collapse the action box when nothing needs you;
2. **Separate progress from human attention:** queued work and Lead reviews stay quiet; only items needing your decision or dispatch turn `🟡` / `🟢`;
3. **Keep denominators honest and consistent:** never count *submitted* work as *accepted*.

### View A: Active state (1 decision for you, 1 verified-open task ready to dispatch)

> #### Exporter v1.2 · Stability Dashboard
> **Data-loss risk identified; isolated test ready to assign, not yet started** · **1 / 5** accepted in this group · No open red alerts
> *Last verified: 2026-12-20 18:30 (+08:00) · Updated on events, not live telemetry*
>
> **What needs you right now**
> 1. 🟡 **Decision (`EXP-003 / r1`):** Must we stay compatible with the legacy reader? Two compatibility requirements conflict; paused until you decide.
> 2. 🟢 **Ready to dispatch (`VAL-004 / r1`):** Prerequisites verified and confirmed un-dispatched. Launch from repo root using the single prompt in Task Details below.
>
> **Stage overview:** Static audit → **Isolated verification & fix (current)** → Integration regression
>
> | Task / Round | Problem being solved | Last verified state & evidence | Next action & owner |
> |---|---|---|---|
> | `AUD-001 / r1` | Could mid-write interruption lose originals? | ✅ Accepted (`handoffs/AUD-001/REVIEW.md`) | Logged in risk register |
> | `DOC-002 / r1` | Review export error copy | 🔵 Under Lead review (`r1` frozen report seen, receipt pending) | Lead reviewing; keep tab open |
> | `EXP-003 / r1` | Alternate export format compatibility | 🟡 Blocked by conflicting compatibility spec (`r1/E01`) | **Waiting on your decision** |
> | `VAL-004 / r1` | Simulate mid-write failure on temp files | 🟢 Approved open, confirmed un-dispatched (`demo-17`) | **Copy kickoff prompt below** |
> | `INT-005` | Merge fix & full regression | ⚪ Not started | Depends on `VAL-004` + fix |
>
> ---
> **Task Details · `VAL-004 / r1` (sole open dispatch prompt; remove once sent)**
> - Goal: Using disposable files under `/tmp/export-trial/` only, simulate move failure during replacement and check original content integrity.
> - Brief: `handoffs/VAL-004/BRIEF.md` · Load: `LOAD-1` (light script, no exclusive hardware lock)
>
> ```text
> Act as Validator (VAL) for VAL-004/r1 against baseline demo-17.
> First, verify in read-only mode the repo path, rules entry, and handoffs/VAL-004/BRIEF.md, then confirm baseline demo-17 using allowed read-only checks. Do not create folders or write files before checks pass.
> Once verified, exclusively create handoffs/VAL-004/r1/ and write only STATUS.md and REPORT.md; run fault tests only on disposable files inside /tmp/export-trial/. Never touch real user documents or edit source code.
> Stop and report in chat only if the baseline mismatches, the folder already exists, or permissions are unclear; flag any escalating risk immediately. Freeze REPORT.md, log its digest and Submitted in STATUS.md, and stop.
> ```

### View B: Quiet state (nothing needs you—drop the tutorial clutter)

> #### Exporter v1.2 · Stability Dashboard
> **Two verification tasks moving ahead; nothing needs your action right now** · **2 / 5** accepted in this group · No open red alerts
> *Last verified: 2026-12-20 19:20 (+08:00) · Updated on events, not live telemetry*
>
> **What needs you right now:** Nothing. Once `VAL-004 / r1` submits and is verified, the Lead will summarize the outcome for your call.

### View C: Urgent red alert (pinned right after title, before summary)

> #### Exporter v1.2 · Stability Dashboard
>
> > 🔴 **STOP NOW: Do not run "legacy-reader compatible export" on real documents**
> > - **Reason:** `EXP-003 / r1` found that the legacy reader strips attachment chunks over 64 KB when writing back metadata.
> > - **Contact:** Lead session (already alerted you directly in chat—this banner never replaces a direct alert).
> > - **Confirm stopped:** Confirm neither your local workspace nor `VAL-004` is running that path against real documents.
>
> **Verification paused while evaluating legacy-reader data risk** · **1 / 5** accepted in this group · **1 open red alert**
> *Last verified: 2026-12-20 18:45 (+08:00)*

---

## Example 3: Lead Wrap-Up, Quick Confirmation & Constructive Pushback

### 3A: Three reading depths (answer what was asked, expand only on demand)

- **You ask:** *"Can I close `AUD-001`'s tab now?"*
  - **Lead:** *"Yes. The frozen report and digest are confirmed received, the reviewer stopped writing, and no background process remains. Please keep the handoff folder intact."*
- **You follow up:** *"Can I delete the old dev worktree while I'm at it?"*
  - **Lead:** *"Hold off for now. Code commits are merged, but `git status` won't show `.gitignore`d failure logs. Let's inventory open handles and back up any unique logs outside the tree before deciding."*
- **You ask:** *"How do we check it?"* → Only then expand the worktree checklist or link to [Recovery](recovery.md).

### 3B: Clean wrap-up and handling narrowed vs. expanded replies

**Lead wrap-up:**
> Done: a read-only check showed our rules entry and active briefs point to two different SOP versions. I recommend verifying which version active tasks still rely on before changing anything.
>
> Suggested next step (in this session only):
> ```text
> Check the approved rules entry and active task briefs in read-only mode, and list version mismatches, evidence, and the smallest safe adjustment.
> Do not write files, delegate tasks, or inspect other projects; mark anything unverifiable as unknown.
> ```
> **Proceed with the prompt above?** Reply `Y`, `continue`, or `OK` here—no need to copy-paste.

**How different replies behave:**
- `OK` → Runs the exact read-only check and stops.
- *"OK, but check only the rules entry for now"* → Remaining work is self-contained; runs the narrowed check and notes task briefs were skipped.
- *"OK, and commit + push the fix too"* → Commit and push exceed the proposal; runs only the authorized read-only check and asks separately before any write or remote action.

### 3C: Pushing back helpfully on scope creep

- **Weak pushback:** *"I'd push the new export format to the next release."* (No concrete trade-off.)
- **Useful pushback:** *"I recommend keeping this release focused on the file-loss fix. Adding a new export format reopens compatibility testing and displaces our planned recovery drill. If current users are blocked from opening files today, let's inspect one real failing sample in read-only mode first before changing scope."*

---

## Example 4: Independent Review & Non-Author Check (Software)

A compact finished report and Lead review showing **both reviewer independence and oracle independence**.

#### Worker deliverable: `handoffs/VAL-009/r1/REPORT.md`
```markdown
# Task Report · VAL-009 / r1 / commit-8f2a19c

## One-Screen Summary
- Scope: Non-author review of high-risk increment `commit-8f2a19c` (temp file + atomic replace + new regression test).
- Finding 1 (E2 source check): Write path now writes to a same-directory temp file and calls `os.replace`, removing the unlink-then-rename window.
- Finding 2 (E2 assertion gap): New test `test_cancel_keeps_old_file` asserts only `output_path.exists()` without verifying original file bytes.
- Release blocker: Current test would pass even if the original file were truncated to 0 bytes.
- Next step: Store an independent digest of the original bytes before running, assert byte equality after simulated failure, and run an isolated E3 test.

## Evidence & Counterexample
| Finding | Trigger & impact | Evidence & location | Counterexample / leak | Minimal fix |
|---|---|---|---|---|
| F1: Weak data-loss assertion | Truncating the original before replacement leaves a 0-byte file at the path | E2 · `tests/test_export.py:84-96` (`commit-8f2a19c`) | Zeroing the target file still passes the test | Compare target bytes against a separately saved pre-run digest |

- Uncovered scope: Static review only; test suite was not executed (not authorized), cross-filesystem `EXDEV` behavior not checked.
- Writes & resources: Wrote only `STATUS.md` and `REPORT.md`; no background processes; safe to exit.

FROZEN VAL-009 r1 commit-8f2a19c
```
*(Digest recorded outside the report body in `handoffs/VAL-009/r1/STATUS.md`, e.g. `sha256: 9c4e...`)*

#### Lead review: `handoffs/VAL-009/REVIEW.md`
```markdown
# Lead Review · VAL-009 / r1
- Integrity & independence: Checked `STATUS.md` (no alerts), baseline `commit-8f2a19c`, `FROZEN` footer, and matching SHA-256. Reviewer did not author `commit-8f2a19c` (non-author rule satisfied).
- Oracle independence: Reviewer constructed an independent 0-byte counterexample that caught the weak existence-only assertion.
- Criteria check:
  1. Code diff check -> Pass (E2)
  2. New assertion adequacy -> Exposes critical gap F1
  3. Isolated execution -> Not authorized this round; pending (E3)
- Technical verdict: **Accepted** (VAL-009 itself delivered solid, verified findings).
- Against original user goal: **Not yet met; hold merge and release** until content-integrity assertions are added, tested in isolation, and re-reviewed by a non-author.
```

---

## Example 5: Three-Question Review for Research and ML

When comparing trained models, a single summary score can hide data leakage or an overwritten export. Here is a finished Lead review keeping **all three checks strictly separate**:

```markdown
# Review Summary · ML-EVAL-04 / r1 (Baseline: data-v4 / code-3d91b0)

## One-Screen Verdict (Three Separate Checks)
1. **Data & checkpoint safety:** ✅ Pass (E2/E4)
   - Raw audio corpus and baseline checkpoint `ckpt-baseline-v3` checksums are unchanged; no overwrites detected.
2. **Metric & generalization bounds:** ⚠️ Partial (E4 offline held-out set, not E5 device run)
   - On the held-out set never used during tuning (24 held-out subjects, 1,440 samples, split by subject),
     the pre-agreed primary metric improved by +3.2% (95% CI: +1.1% to +5.3%).
   - **Negative result & limits:** Low-SNR subset (< 5 dB, n = 210) regressed by -1.8%; target-device latency has not been measured.
3. **Last valid intent (right model exported?):** ❌ Fail
   - Your final choice was `Model-B` (run-412), but metadata on the exported artifact points to older run `Model-A` (run-398), which finished 4 minutes later.
   - Minimal counterexample: the export script picks the most recently modified file; swapping the two filenames still passes the existing check.

## Verdict & Your Call
- **Evaluation task itself:** `Accepted` (evidence and counterexample are solid and caught a blocker).
- **Model handoff / device trial:** **Hold.**
- **Recommended next step:** Freeze both checkpoints as-is, update export to pin explicit `run_id` + weight digest, and have a non-author verify the new export. Authorize the fix?
```

---

## Example 6: One-Screen Paused-Batch Inventory

After a five-task batch sits paused for a week, the Lead returns one scannable read-only inventory so you can approve next moves item by item—without re-reading five old chat histories:

```markdown
# Paused-Batch Read-Only Inventory · Batch B2 (Verified 2026-12-20)

**Open red alerts:** None. Based strictly on authorized docs and observable workspace state; unverified processes or editors are marked "unknown."

| Task / Round | Rules & stopping point | Reusable output? | Worktree / environment | Recommendation & minimal prerequisite |
|---|---|---|---|---|
| `B2-AUD-01 / r1` | v3.1.0 · Frozen report submitted, unreviewed | ✅ `r1/REPORT.md` digest matches | Static only, no worktree | **Review now** (top priority: zero new delegation needed) |
| `B2-DEV-02 / r1` | v3.0.2 · Halfway through code edits when paused | ⚠️ 2 commits reusable; 3 unstaged files | Dedicated `wt-02`; open editor status **unknown** | **New round `r2`** (`v3.0.2` has no resume tokens; confirm stopped writing + protect unstaged diffs; write new delivery in `r2/`, never reuse `r1/`) |
| `B2-DEV-03 / r1` | v3.1.0 · Hit `Blocked (E01)` before batch pause | ⚠️ Draft interface reusable after check | `wt-03` clean; prior writer confirmed stopped | **New round `r2`** (pause never erases a formal blocker; confirm E01 resolved first) |
| `B2-RES-04 / r1` | v3.1.0 · Dispatched, zero receipt | Unknown | No folder or commit seen; claimed status **unknown** | **Verify first; do not re-dispatch** (confirm whether you actually sent it and closed the tab) |
| `B2-VAL-05 / r1` | v3.1.0 · `Accepted` earlier, but main branch changed | ⚠️ 2 unchanged areas still valid | No worktree | **Targeted re-check** (new round covering changed module + boundaries only) |

**Recommended first move:** Approve reviewing the already-frozen `B2-AUD-01 / r1` right away while you confirm whether `B2-RES-04` was ever sent and whether any editor is still open in `wt-02`.
```
