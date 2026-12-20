# Recovery, Paused Batches & Safe Worktree Cleanup

**English** · [简体中文](../zh-CN/recovery.md) · [← Daily Playbook](playbook.md) · [Handbook](README.md) · [Next: Adopt & Upgrade →](adopt-and-upgrade.md)

A tab crashed, a startup check failed, a batch sat paused for a week, or you're ready to remove old worktrees—jump straight to the section that matches what happened.

---

## 1. Quick symptom lookup: protect state before acting

| What happened | What to tell the Lead | What the Lead should do |
|---|---|---|
| A worker tab closed with half a report left | *"Verify where `001` stopped; don't re-run yet."* | Inspect actual files, last completed step, processes, and active writers. A partial draft is never a submission. |
| Two tabs accidentally took the same task ID | *"Pause the duplicate task and keep both folders intact."* | Never overwrite or hijack a folder. Confirm which writer stopped before picking a valid round or opening a new one. |
| Status says submitted, but report is missing or digest mismatches | *"Verify the original artifact; don't accept on status alone."* | Check path, baseline, and digest. Never edit a digest to make a check pass. |
| Two reviews reach opposite conclusions | *"Find the smallest evidence that separates the two explanations."* | Align revision, metrics, and trigger conditions—never settle by majority vote. Ask authorization before running new experiments. |
| Code changed after a review finished | *"Which prior conclusions still hold?"* | Re-check only affected areas and boundaries; keep earlier conclusions tagged to their original baseline. |
| You want every active task to stop now | *"Pause everything and report which tasks haven't stopped yet."* | Notify each running worker tab yourself first, then have the Lead verify receipts and remaining processes. Never kill processes based on file timestamps. |

---

## 2. How blocked starts and mid-task blockers close the loop

- **Before admission passes (standard mode):** If a worker hits a wrong repo, mismatched revision, existing round folder, or missing permission, it creates no folders, writes no files, and tells you in chat to notify the Lead.
- **Blocked after file handoff starts (`Blocked`):** The worker stops the affected work, records the blocker in `STATUS.md` with a unique issue ID (e.g., `DEMO/AUD-01/r1/E01`), and immediately asks you to send a short ping to the Lead—**never write to disk and silently wait to be discovered.**
- **Receipt vs. resuming:** The Lead checks evidence and logs receipt plus a ruling, but **receipt does not authorize resuming.** Once a formal blocker is resolved, confirm the old round stopped writing, preserve old evidence and open issue IDs, and issue a complete new round (e.g., `r2`) instead of reusing `r1/`. Close old issue IDs only after the new round reports its first actual result satisfying the original unblock criteria.

---

## 3. Resuming a batch paused for days or weeks

**Never broadcast "continue all" to old tabs.** And you don't need to upgrade your SOP version first—start with a read-only inventory using [Prompt Cards · Paused-Batch Inventory](prompts.md#inventorying-and-resuming-a-paused-batch) (see a finished inventory table in [Output Examples · Example 6](examples.md#example-6-one-screen-paused-batch-inventory)):

| Verified state | Right next move |
|---|---|
| Dispatched, no receipt or lost contact | Verify whether it was actually claimed and check for side effects or lingering processes. Never re-dispatch or clean up while unknown. |
| Frozen (`Submitted`) or under review | Check alerts, verify digest under the original round's rules, and finish review—don't re-run just because SOP versions changed. |
| Only `Paused`, **never formally `Blocked`** | In-place resume is allowed *only* if all four conditions below hold. `v3.0.2` paused tasks don't support resume tokens; delegate a new round referencing valid prior work. |
| Formally `Blocked` (even if paused later), new worker, or changed baseline/scope | Pausing never erases a formal blocker. Confirm the prior writer stopped, then issue a complete new round or successor brief carrying forward issue IDs and breakpoints. |
| Partial draft or half-finished code | Pin the breakpoint and actual diff; separate reusable work, items needing re-verification, remaining work, and do-not-overwrite areas before deciding how to resume. |
| `Cancelled` or `Rejected` | Keep the rationale and useful failure evidence; never revive automatically on restart or upgrade. |

### All 4 conditions required for an in-place single-use resume token
The Lead may issue a single-use numbered resume token to the original worker **only** when every condition holds (see [Collaboration SOP §3.4–3.5](../../ai-sop/COLLABORATION_SOP.md)):
1. The round's original rules support resume tokens (never retroactively added to `v3.0.2` rounds);
2. You have explicitly lifted the pause;
3. The original worker still holds the round with the exact same scope and baseline;
4. The round never entered a formal `Blocked` state.

> **Two subtle traps to avoid:**
> - **Disconnected after acknowledging a resume token, before reporting a result:** Never assume "nothing ran" and replay the same token. Verify actual side effects, processes, and breakpoints first; if uncertain, let the Lead re-rule.
> - **Decide outputs and environments separately:** Reusing a verified commit or partial finding does **not** mean the old worktree is safe to reuse (and never reuse the old handoff folder `r1/`). Reusing a worktree requires verifying paths, diffs, stopped writers, and untracked/ignored files; reusing outputs never transfers prior permissions, write locks, resume tokens, or compute windows.

---

## 4. A worktree looks clean—is it safe to delete?

**Never trust a clean `git status` alone.** A real failure mode: all code commits are merged, yet the only raw failure log sits inside a `.gitignore`d build folder. Deleting the worktree destroys that evidence permanently.

Closing a session, accepting a task, or archiving a report **never authorizes deleting a worktree.** Follow three steps with explicit authorization (see [Collaboration SOP §4](../../ai-sop/COLLABORATION_SOP.md)):

1. **Inventory first, don't delete:** Have the Lead identify the exact temporary worktree, commit/branch, active holders (background processes, editors, open terminals), and anything worth preserving across staged, unstaged, untracked, and **ignored** paths.
2. **Back up outside and verify independently:** Have a single authorized cleaner back up protected files outside the worktree, restore them independently, and verify the manifest and checksums. If anything mismatches, remains in use, or has unclear ownership, keep the tree.
3. **Re-check right before removal:** Confirm nothing changed since the inventory, remove only the approved temporary worktree (keep branches by default; never force-clean), and verify preserved branches and backups remain independently recoverable.

---

## 5. Handing off a long-lived Lead session

When replacing the Lead, first have the outgoing Lead stop delegating and writing, leave a [Handover Snapshot](../../ai-sop/templates/HANDOVER.md) when available, and provide a **read-only startup prompt** for its successor (if using a handoff tool, label the tool note and startup prompt separately—never substitute one for the other). Ready-to-use prompts live in [Prompt Cards · Lead Handoff](prompts.md#handing-off-the-lead-session).

Three safeguards apply during a Lead handoff:
- **Verify stopped writing before taking over:** The incoming Lead recovers in read-only mode against the full roadmap first and does not delegate or write until you designate it and confirm the prior Lead stopped.
- **Freeze unused resume tokens:** Pause any unused or uncertain resume tokens issued by the outgoing Lead until the new Lead verifies usage and explicitly re-confirms or replaces them in an entry workers can verify.
- **Urgent risk during the gap:** If a serious risk surfaces after the old Lead stops and before the new Lead takes over, report the task ID, action to stop, and reason directly to you so you (or your designated contact) can track stop confirmations until takeover finishes.
