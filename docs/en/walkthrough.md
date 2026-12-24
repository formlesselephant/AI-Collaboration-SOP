# Walkthrough: One Complete Independent Review

**English** · [简体中文](../zh-CN/walkthrough.md) · [← Quick Start](start.md) · [Handbook](README.md) · [Next: Prompt Cards →](prompts.md)

This fictional example (`Notes CLI`, checking whether cancelling a same-name export can lose the user's existing file) shows one full review from start to finish. **All names, IDs, and paths below are fictional—do not copy and execute them.**

> **Check how tasks are started first:** When the Lead has a delegation tool, it launches in-plan project reviews directly—you relay nothing. Below is a quick look at that, followed by the four steps of **manual relay**, for when no delegation tool exists or you want a different AI tool to run the review.

---

## What you see when the Lead starts the task itself

```text
You: Check whether cancelling a same-name export can lose the old file. Don't change code yet.

Lead: I'll start a subtask that didn't write this code. It only reads the source; I'll report back.

(The subtask works in the background. The Lead receives its alert and report and checks the evidence.)

Lead: Done: yes, it can. The old code deletes the existing file before moving the new one,
so a failed move loses it. The review is complete, but the problem is not fixed, so I suggest
holding the release. To fix it, I would write the new file first and then swap it in.
Proceed with that fix?
```

Compared with the manual steps below, only your copying back and forth disappears. The brief is still written, alerts still come first, the Lead still checks alerts before the report, and shipping is still your call.

---

## Step 1: The Lead prepares the brief and kickoff prompt

**Story summary:** The Lead writes `handoffs/AUD-01/BRIEF.md`, pins revision `a1b2c3d`, and limits the reviewer to reading source code and writing only its own status and report under `handoffs/AUD-01/r1/`—no source edits and no running code.

**Actual copyable first message for a brand-new tab** (a fresh session must see its role, exact revision, read-only first check, and failure exit right here—never hide entry rules inside files it is not yet allowed to read):

```text
You are delegated as the sole Auditor (AUD) for AUD-01 / r1 (project Notes CLI, Lead: LEAD-01, target revision: a1b2c3d).
Step 1 is strictly read-only: confirm this is the Notes CLI repo root at revision a1b2c3d, and read the rules entry plus handoffs/AUD-01/BRIEF.md. Do not create folders or write any files until all checks pass.
Once verified, create handoffs/AUD-01/r1/ (if it already exists, stop immediately—never reclaim or rename) and write only STATUS.md and REPORT.md inside it. Source code is read-only; never edit code, execute programs, go online, or delegate subtasks.
If the revision mismatches, r1/ exists, permissions are unclear, or work is interrupted, report in chat and stop. If you find urgent data-loss risk, alert in chat immediately before finishing the report (alert before delivery). Freeze REPORT.md (with the FROZEN final line), record its digest and Submitted in STATUS.md, and stop writing.
```

---

## Step 2: The reviewer spots risk—alert before delivery

**Story summary:** After verifying the revision, the fresh tab finds that the old code deletes the existing file before moving the new file into place—if the move fails, the user's file is gone.

The reviewer follows **alert before delivery**:
1. **Alerts you right away in chat:** names issue `AUD-01/r1/E01`, the action to stop (do not test overwrite export on real notes), and why—asking you to relay to the Lead immediately.
2. **Logs the alert in `STATUS.md`**, finishes read-only evidence gathering, writes `REPORT.md` (with a counterexample and uncovered gaps) plus the `FROZEN` final line, records the digest in `STATUS.md`, and stops writing.

---

## Step 3: The Lead checks alerts first, then separates two questions

You do not need to paste the long report—just tell the Lead:

```text
AUD-01 / r1 is submitted and raised urgent alert E01. Check STATUS.md first, then review REPORT.md.
```

The Lead checks and answers **two separate questions**:
- **Did the review task succeed?** `Accepted` (evidence and counterexample are solid).
- **Is the original problem solved / safe to ship?** **No—hold release.**

The Lead then recommends the next move (without silently starting code edits just because the review was accepted).

---

## Step 4: Clean closeout

Once the Lead confirms receipt of `REPORT.md`, the reviewer confirmed writes stopped with no background jobs, and no unique unsaved conclusions remain in chat, you can close the reviewer tab—while **keeping `handoffs/AUD-01/` intact** for the fix and follow-up non-author review.
