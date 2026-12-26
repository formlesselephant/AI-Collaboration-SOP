# Recovery, Incidents, and Safe Cleanup

**English** · [简体中文](../zh-CN/recovery.md) · [← Daily Playbook](playbook.md) · [Handbook](README.md) · [Output Examples →](examples.md)

When something goes wrong, follow one rule: **stop the bleeding and verify first—never "just resend it" or assume closing a tab stopped the work.**

---

## 1. Urgent Risk: Alert Before Delivery

If you spot data loss, the wrong target, or escalating risk:
1. **Stop right away:** halt the risky action and keep the workspace intact.
2. **Alert directly in chat first:** name the task ID, action to stop, reason, and issue ID (e.g., `TASK/r1/E01`), and ask the user to relay to the Lead immediately.
3. **Log in status if still authorized:** record it in `STATUS.md` if you still have safe write access; if write permission was revoked or unavailable, alert in chat only—**do not backfill**.

> Files and dashboards **cannot remotely stop a running session** and never replace a direct alert in chat.

---

## 2. Disconnects, Dispatch Unknown, and Claim Unknown: Never Re-Dispatch

When a tab goes quiet or no receipt appears, keep these two cases strictly separate—**never re-dispatch either one**:

| Case | What to do | Never do |
|---|---|---|
| **Dispatch status unknown** (unsure whether the prompt was ever sent) | Confirm in your own chat history first; only if confirmed **never sent**, decide whether to dispatch fresh | Never resend just because no folder appeared |
| **Confirmed dispatched, claim & receipt unknown** | Check the original tab, folder, and processes first; do not open a duplicate round until confirmed unclaimed or safely stopped with no unsaved unique transcript | Never launch a second copy that could collide |

---

## 3. Resuming Paused Batches and Formal Blockers

**To pause, tell every window.** Saying "pause" to the Lead alone does not stop the other windows you opened; they may still be writing files. Have the Lead list the tasks still running, tell each window yourself, and confirm one by one that it has stopped writing; if you cannot confirm it, record "unknown". For subtasks started by the [Ensemble plugin](integrations/ensemble-plugin.md), ask the Lead to stop them or stop them yourself in `/ensemble`.

Have the Lead run a one-screen read-only inventory first (see [Output Examples · Example 6](examples.md#example-6-one-screen-paused-batch-inventory)):
- **Already frozen and submitted:** review these first—zero new delegation needed.
- **Formal `Blocked` (even if paused afterward):** pausing **never erases** a formal blocker. Confirm the blocker is resolved and the prior writer stopped, then open a **new round (e.g., `r2/`)**—never edit old reports or reply with a bare *"continue."*
- **Only paused, never formally `Blocked`:** the Lead may issue a single-use resume token so the original worker continues the same round, but only if all four hold: the round's own rules support resume tokens; you have explicitly lifted the pause; the worker, scope, and baseline are unchanged; and the round was never formally blocked. If the worker disconnects after accepting it and no result shows up, check actual changes and processes first—**never resend the same token**. See [Collaboration SOP §3.4–3.5](../../ai-sop/COLLABORATION_SOP.md).
- **Paused under older rules (e.g., `v3.0.2`):** re-delegate under original terms; never apply newer resume tokens automatically.
- **Timestamps:** pull check or stop times from the system clock or commits; write `"time unverified"` if unsure—never guess.

---

## 4. Stop Immediately on "Same ID, Different Text"

If a rule file, brief, or input carries the same version or task ID but its text differs from the expected snapshot (**same ID, different text**), **stop immediately—do not overwrite or guess**. List every difference for the Lead or user to decide.

---

## 5. Handing off a long-lived Lead session

Keep "switching AI tabs only" separate from "changing Lead":

| Case | What to do |
|---|---|
| **Same owner, switching AI tabs only** (no parallel writes, no in-flight delegations, no open alerts) | Use the **5-item short handover** at the top of [HANDOVER.md](../../ai-sop/templates/HANDOVER.md) + a read-only startup prompt; confirm the old tab stopped writing before the new one acts |
| **Changing Lead, or parallel writes / in-flight tasks / open alerts exist** | Confirm the outgoing Lead stopped delegating and writing, pause unused resume tokens, and fill the full handover snapshot; incoming Lead verifies live state in read-only mode before taking over |

Ready-to-copy cards: [Five-Item Short Handover](prompts.md#five-item-short-handover-switching-ai-tabs-only-same-owner), [Changing Lead: send to the outgoing Lead](prompts.md#changing-lead-send-to-the-outgoing-lead), and [Changing Lead: send to the incoming Lead](prompts.md#changing-lead-send-to-the-incoming-lead).

> **Two hard tab rules:** never close a tab holding an unsaved unique conclusion; **closing a tab does not prove writes or background jobs stopped**, and never authorizes takeover or cleanup.

---

## 6. Cleaning Up Temporary Worktrees

Closing a tab, accepting a report, or archiving a task **is never permission to delete directories**. Have one explicitly authorized person check **each worktree individually**:
1. Exclude long-lived branches and other people's folders; verify no running processes, shells, or editors still hold it.
2. Inventory unstaged edits, untracked files, and `.gitignore`d logs (a clean `git status` does not mean no unique logs exist); back up anything worth keeping outside the tree and verify recovery independently.
3. Re-check nothing changed, then remove only the named temporary tree while keeping branches by default; stop and report on any anomaly.

To start the read-only inventory, copy the [Cleaning up temporary worktrees](prompts.md#cleaning-up-temporary-worktrees) card.
