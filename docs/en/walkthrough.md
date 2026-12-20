# Walkthrough: Two Accurate Reviews That Still Held a Release

**English** · [简体中文](../zh-CN/walkthrough.md) · [← Quickstart](start.md) · [Handbook](README.md) · [Next: Daily Playbook →](playbook.md)

> **Note:** This walkthrough uses a fictional local document exporter (baseline `demo-17`) to show a two-session review from start to finish. No specific programming language is required.

---

## 1. Setup and files on disk

Your desktop tool is adding support for overwriting an existing PDF with the same filename. Before shipping, you want a straight answer: **"If a user hits Cancel mid-export, could they lose the original file?"**

You ask the Lead to split the question across two independent reviewers inspecting `demo-17`. When the round finishes, only a handful of plain-text files exist in the handoff area—each owned by one writer:

```text
handoffs/
├── DEMO-AUD-001/
│   ├── BRIEF.md          ← Lead writes: question, baseline demo-17, permission limits
│   ├── REVIEW.md         ← Lead writes: verification notes & verdict
│   └── r1/               ← Reviewer A exclusively creates after admission checks pass
│       ├── STATUS.md     ← Progress, alerts, report digest & submission status (A writes)
│       └── REPORT.md     ← Frozen report (A writes, ending with FROZEN footer)
└── DEMO-AUD-002/
    ├── BRIEF.md          ← Lead writes
    ├── REVIEW.md         ← Lead writes
    └── r1/               ← Reviewer B exclusively creates after admission checks pass
        ├── STATUS.md
        └── REPORT.md
```

---

## 2. Five acts, start to finish

### Act 1: Turning a vague worry into two focused questions

**You tell the Lead:**
> If someone overwrites an existing report and clicks Cancel, could the old file vanish? Split this into two static reviews against `demo-17`—source code read-only, each writing only its own status and report, no touching real user files.

The Lead drafts two briefs (now `Ready`) and gives you two short kickoff prompts:
- **`DEMO-AUD-001`**: Trace every step of saving and replacing the destination file; identify when the original can change and what happens on interruption.
- **`DEMO-AUD-002`**: Check when the Cancel button is enabled, what existing tests actually guarantee, and which failures they miss.

### Act 2: Two clean tabs start independently

You paste each prompt into a separate clean tab. Both reviewers first confirm the repo path, applicable rules, brief, and baseline `demo-17` in read-only mode. Only after checks pass does each exclusively create `r1/`, record `Running`, and read the code without sharing notes.

### Act 3: An urgent risk surfaces mid-review

Halfway through, Reviewer A finds a dangerous write sequence. Instead of waiting until the full report is ready, A alerts you in chat immediately:

> 🔴 **Urgent warning (DEMO-AUD-001/r1):** Recommend pausing same-name overwrite exports right away. Steps 3–4 of the save path **delete the old file before moving the temp file into place**—an interruption between those two steps leaves no file at the destination. Please notify the Lead immediately.
> My remaining work is strictly static reading with no file writes or execution, so I will continue finishing the isolated evidence.

Because file handoffs are authorized for this round, A also records the alert in `STATUS.md` and keeps the unresolved warning upon submission (in strictly read-only mode, alerts stay in chat only).

**Two important details here:**
- **Writing to a file does not mean the Lead has seen it.** You still relay the warning to the Lead right away (**do not forward it to Reviewer B**, preserving B's independence), and pause any related runs directly if needed.
- Reviewer A may keep reading only because the remaining work is authorized, isolated, and adds zero risk. If the next step required touching real files or if project rules required stopping on any critical finding, A would stop and report `Blocked`.

### Act 4: Frozen delivery, one-line relay

Minutes later, both reviewers finalize `REPORT.md`. A solid report stays crisp and direct:

```markdown
# Task Report · DEMO-AUD-001 / r1 / demo-17

## One-Screen Summary
- Finding (E2 source evidence): Save path deletes the existing file before moving the temp file; interruption between the two steps loses the original.
- Action to pause: Same-name overwrite export.
- Uncovered scope: No fault-injection run performed; filesystem-specific behavior not tested.
- Next step: Simulate move failure on disposable temp files and check original byte integrity.

FROZEN DEMO-AUD-001 r1 demo-17
```

Each reviewer computes the digest of its final `REPORT.md` and writes the relative path, digest, and `Submitted` into `STATUS.md` (keeping the digest outside the hashed report body).

You go back to the Lead—**zero copy-pasting of long reports**—and send one line:

> 001 and 002 are submitted. Take a look.

### Act 5: The Lead's verdict

The Lead checks alerts in both `STATUS.md` files first, verifies task IDs, baseline, `FROZEN` footers, and digests to confirm receipt, and separates the two seemingly conflicting findings:

| Question | What we know | What we cannot claim |
|---|---|---|
| Clicking Cancel normally | Cancel exits cleanly before replacement starts, and the button is disabled during replacement | Tested across every OS and device |
| Unexpected interruption mid-write | Code order exposes a window where the old file is deleted before the new one moves in | Exact trigger probability, or that clicking Cancel can trigger it |
| Are current tests enough? | They cover cancellation before writing starts | That green tests prove interruption safety |

The Lead replies with a decision-ready wrap-up:

> **Technical acceptance:** Both 001 and 002 are well-supported and marked `Accepted`.
> **Release call:** Hold same-name overwrite exports—clicking Cancel and suffering a mid-write interruption are different failure modes.
>
> **Suggested next step:** Run an isolated fault test using disposable temp files to simulate failure during replacement and check original content integrity (no real user files, no code edits).
> **Proceed with preparing that verification task?** Reply `continue`, or tell me to log the risk and pause here.

With both frozen reports confirmed received and no background processes running, you can safely close both reviewer tabs while keeping the handoff files.

---

## 3. Follow-up: catching a "false green" test after the fix

Suppose you later authorize a developer session to switch to atomic replacement and add a regression test. Under `v3.1.0`'s [Review & Evidence SOP](../../ai-sop/REVIEW_SOP.md), data-safety fixes are **high-risk increments** requiring a **non-author review** of the actual diff and new assertions, including one sharp counterexample check:

> **"If the original file were overwritten with a 0-byte empty file, would the new test (e.g., checking only `file.exists()`) still pass?"**

Only when expected content is stored independently for comparison—and paper reasoning is kept clearly distinct from an actual test run—should the fix be accepted.

---

## 4. The same habit in research & ML work

Now imagine comparing candidate models: you pick higher-scoring `Model-B`, while an older training run `Job-A` happens to finish a few minutes later during export. Rather than trusting a single summary metric, the Lead splits the review into three non-interchangeable checks:

1. **Data & checkpoint safety:** Are raw datasets and prior checkpoints intact?
2. **Valid performance gain:** On an **independent held-out set** never used for tuning, does the pre-agreed metric still improve?
3. **Last valid user intent:** Does the exported artifact actually come from your final choice `Model-B`? (Use swapping candidate IDs as the minimal counterexample to test whether your verification catches a mismatch—never let the same script generate both the label and the expected value.)

See a full finished ML review artifact in [Output Examples · Example 5](examples.md#example-5-three-question-review-for-research-and-ml).
