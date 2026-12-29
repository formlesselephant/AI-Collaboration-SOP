# Adopting, Upgrading, and Retiring Ensemble

**English** · [简体中文](../zh-CN/adopt-and-upgrade.md) · [Handbook](README.md) · [Prompt Cards →](prompts.md)

This workflow has **not yet been tested in an existing project with history**. Treat every adoption or upgrade the same way: **compare in read-only mode first, take small steps, keep a clean rollback, and never overwrite working local habits.**

---

## 1. Pick the Right Entry Path

| Your situation | What to do | Watch out for |
|---|---|---|
| **Adopt just 1–2 rules** | Don't copy the pack or fill out the full form. Add a few lines to your existing rules or decisions file: which rule, source version, who approved it, and that in-flight tasks keep their old rules | Never edit files inside the pack; when withdrawing later, keep the original line and mark when it stopped—don't just delete it |
| **Adopt the full pack** | Once approved, copy `ai-sop/` (15 files including `LICENSE`) to an agreed folder (e.g., `docs/standards/ai-sop/`) and record active scope & stricter limits outside the pack | Trial one low-risk read-only task first; don't rewrite old docs just to match templates |
| **Have in-flight or paused tasks** | Inventory status, evidence, and active writers under the old rules first; you can plan recovery without upgrading yet | Swapping docs is never a resume order; old rounds stay on their original entry and terms |

Minimal record & withdrawal lines for adopting just 1–2 rules (from `ai-sop/templates/PROJECT.md`):

```text
Effective [Date]: adopted "[Rule]" from [Version & file], approved by [User]; rest stays on [Old version]. In-flight [Task/Round] keeps original terms. Deferred: [Item]; Declined: [Item].

Effective [Date]: withdrew "[Rule]" and returned to [Old version] behavior; other items unchanged. Re-enabling requires a new decision.
```

---

## This version: From `v4.4.0` to `v4.5.0`

No settings migration or form rewrite is needed. Preserve the old pack, active task references and local changes. [Check the source and switch](#4-how-to-switch-once-you-agree-on-a-plan) only for agreed new work. Old tasks keep their original terms; an upgrade does not resume paused work. If skipping versions, read every intervening section too.

- **Rules:** Organize work around the first verifiable outcome. Keep required independent checks. Assess correctness and direction separately, trace existing actions to their equivalents and confirm material reductions separately. Internal checks within existing authority do not add approval steps.
- **Optional plugin:** [Upgrade separately](integrations/ensemble-plugin.md#upgrade-and-roll-back). Finish tasks and confirm writes have stopped, then switch and reopen Pi. `allow_once` covers one operation; `read_directory` covers ordinary native reads in an authorized directory for this run. Plain `allow` can still enable reads and writes in another worktree of the same repository. Grouped history can be expanded. The context reminder moves from 75% to 80% without changing automatic compaction.
- **Rollback:** Revert the rules and plugin independently. Preserve later edits and versions needed by active tasks; verify the old pack as described in Section 7. Returning to `v4.4.0` removes the new approval choices and grouped history, and restores the 75% reminder. Do not substitute plain `allow` for read-only access.

---

## 2. From `v4.3.0` to `v4.4.0`

Nothing needs migrating. The pack still has 15 files, completed forms do not need redoing, and tasks already in progress finish under their original terms. You can also stay on `v4.3.0`. One thing changes in the rules, and it does not grant more permission:

- **Cut sensitive material down before giving it to a subtask** (§3.1 of the collaboration rules, plus half a sentence in the task brief template): if a subtask may see only part of something, the Lead puts that part straight into the task and does not give the path of the original file. Writing "read only this section" does not stop it from reading the rest. This reduces accidental reading; it is not isolation.

If you do not want it, say so in your project rules. To replace and check the pack, follow [the steps in Section 6](#4-how-to-switch-once-you-agree-on-a-plan). **If you use the [Ensemble plugin](integrations/ensemble-plugin.md), upgrade it separately**: it asks less often about other worktrees of the same Git repository, so read [Upgrade and roll back](integrations/ensemble-plugin.md#upgrade-and-roll-back) first.

---

## 3. From `v4.2.0` to `v4.3.0`

If you are going straight to `v4.4.0`, read both this section and the one above.

Nothing needs migrating. The pack still has 15 files, completed forms do not need redoing, and tasks already in progress finish under their original terms. You can also stay on `v4.2.0`. Three things change in the rules, and none of them grants more permission:

- **Looking back is spelled out more clearly** ("主动复盘与改进建议" in §4 of the collaboration rules): at most three points, each tied to something that really happened, plus a look at whether the last change helped. The Lead first works out whether a change belongs in the project rules, your personal preferences, or a tool setting; the last two are asked separately.
- **Two sentences are added to the review rules:** a review brief includes your original requirements and where they came from, not just the Lead's summary; and for anything that only works if an AI or a person remembers to use it, the reviewer checks each step to see whether it was really used, and writes "unverified" where there is no evidence.
- **Two templates each change in one place:** the retrospective entry in the control page now records what was proposed, what you decided, and whether the last change helped; the entry paragraph at the end of `PROJECT.md` gains a sentence on looking back.

**Projects that already use the pack do not get that sentence automatically.** If you want the Lead to look back without a reminder, add it to your entry file, such as `AGENTS.md`:

```text
Lead: when a piece of work is done, say without being asked what should change and what is worth keeping, or say there is nothing. Change rules only after the user agrees.
```

If you do not want one of them, say so in your project rules. To replace and check the pack, follow [the steps in Section 6](#4-how-to-switch-once-you-agree-on-a-plan). **If you use the [Ensemble plugin](integrations/ensemble-plugin.md), upgrade it separately**: what it asks you about has changed, so read [Upgrade and roll back](integrations/ensemble-plugin.md#upgrade-and-roll-back) first.

---

## 4. From `v4.1.0` to `v4.2.0`

If you are going straight to `v4.4.0`, read this section and the two above.

This release only adds to the rules; nothing needs migrating. The pack still has 15 files, completed forms do not need redoing, and tasks already in progress finish under their original terms. You can also stay on `v4.1.0`. Two things change in the collaboration rules:

- **The plan list follows the facts** (§2, item 6 under "主动分工与阶段队列"): the Lead updates its plan list after finishing a step, after starting or reviewing a subtask, when what you need changes, and before delivering to you, instead of waiting until the end. The list does not grant permission.
- **Deliveries include links you can open** (§1, half a sentence added under "主会话收尾与快捷确认").

If you do not want one of them, say so in your project rules. To replace and check the pack, follow [the steps in Section 6](#4-how-to-switch-once-you-agree-on-a-plan). **If you use the [Ensemble plugin](integrations/ensemble-plugin.md), that is where most of this release is.** It is upgraded separately from the rules; read [Upgrade and roll back](integrations/ensemble-plugin.md#upgrade-and-roll-back) first.

---

## 5. From `v4.0.0` to `v4.1.0`

If you are going straight to `v4.4.0`, read this section and the three above.

This release only adds rules; nothing needs migrating. The pack still has 15 files, completed forms do not need redoing, and tasks already in progress finish under their original terms. You can also stay on `v4.0.0`. There are two new rules:

- **Looking back without being asked** ("主动复盘与改进建议" in §4 of the collaboration rules): when a piece of work or a stage ends, the Lead looks back once without waiting for a reminder. Changing your project needs your approval; telling the maintainers is asked separately. The pack's home page and the control-page template each gained one line; a control page you have already filled in does not need changing.
- **Choosing a model and thinking level per task** (item 5 under "主动分工与阶段队列" in §2): the Lead weighs how hard the task is against the cost of a mistake, and asks you before using anything outside your list.

If you do not want one of them, say so in your project rules. To replace and check the pack, follow [the steps in the next section](#4-how-to-switch-once-you-agree-on-a-plan). **If you use the [Ensemble plugin](integrations/ensemble-plugin.md), upgrade it separately from the rules**, and read [Upgrade and roll back](integrations/ensemble-plugin.md#upgrade-and-roll-back) first.

---

## 6. What Changed from `v3.1.0` to `v4.0.0`

If you are going straight to `v4.4.0`, read this section and the four above.

Comparing the `v3.1.0` pack with `v4.0.0` (15 files), changes fall into three buckets—adopt all, pick specific items, or stay on `v3.1.0`. The optional [Ensemble plugin](integrations/ensemble-plugin.md) is also new, but it is not part of the pack: installing it is a separate choice, and upgrading the rules does not bring it in.

### 1. Added

- **Four-layer model & optional personal preferences:** New blank template `ai-sop/templates/PREFERENCES.md` (pack grows from 14 to **15 files**), separating general SOP, personal preferences, project rules, and tool setup. Preferences are opt-in per item, independently withdrawable, and grant zero permissions.
- **Lightest small-project setup & 1–2 rule notation:** Solo owner + one AI skips the adoption form and task folders—read §1 permissions and item 4 under "主动分工与阶段队列" in §2 (what always requires your approval), and note three things in existing files; partial adopters use the short lines above.
- **Short handover snapshot:** Five-item short handover at the top of `HANDOVER.md` for switching AI tabs only (same owner, no parallel writes, no in-flight delegations, no open alerts).
- **Verified timestamps only:** Completed, checked, or stopped timestamps must come from the system clock or commit history; if unsure, write `"time unverified"`—never guess or backfill.
- **Goal-first closeout & "can it be simpler?" review:** Closeout and review check first whether every user goal actually landed and solved the original problem, then check the plan; reviews also flag removable complexity as suggestions (never cutting safety checks).
- **Optional auto-notification limits & retirement checklist:** Only separately approved channels may auto-notify or wake sessions (waking is never a resume token or acceptance); `PROJECT.md` adds a retirement/hand-back checklist.

### 2. Changed

- **How tasks are delegated (key change):** When a delegation tool is available, the Lead decides and starts in-plan project tasks directly—no manual relay per task. It asks you first only for sensitive or high-risk actions (hard-to-recover deletes/overwrites, commit/push/release, external sending, credentials/payments, files outside the project, global config changes)—unless standing-approved. Subtasks hitting such actions midway ask the Lead first; the Lead asks you only if it judges the risk too high. Manual relay is now the fallback when no delegation tool exists or when switching tools. **To keep the old behavior, add "ask me before starting tasks" to your project rules.**
- **Concurrency ownership:** Parallel task limits are set by the project (and by the user if unset), rather than always "managed by the user."
- **Outcome-focused briefs:** Briefs specify outcomes, counterexamples, hard limits, and stopping points rather than micromanaging steps; inputs are split into must-read, read-as-needed, and checksum-only; before sending, verify at least one authorized path can gather evidence and deliver.
- **Two-way deep dives & course correction:** The Lead may also propose a deep dive (you can decline); either side should flag flawed approaches or scope crowding with a counterexample and alternative.
- **Adoption form: four new items, four groups:** The form grows from 18 to 22 items, adding local exceptions, automatic notifications, tools in use, and hand-back or retirement; nothing was removed. Items are now grouped into basics and hard limits, rules and preferences, delegation and delivery, and recovery and retirement, with some hard-to-read wording replaced. Small projects fill in only the first two groups. Forms already filled in do not need redoing.
- **Two points spelled out:** Conditional approval is never split into unconditional approval, and closing a tab does not prove that writes stopped. The requirements are the same as before; they are now stated outright.
- **Expanded upgrade check:** Before switching, check not only old rounds and new kickoffs, but also the Lead's own entry behavior (checking alerts first, distinguishing continue vs. ask vs. finish).

### 3. Unchanged from `v3.1.0`

- Core roles (`LEAD`, `RES`, `AUD`, `DEV`, `VAL`, `UX`, `DOC`, `INT`) and permission intersection rules;
- Main task states, independent review & non-author check for high-risk changes, `FROZEN` delivery, and alert-before-delivery;
- `LOAD-0` to `LOAD-5` resource levels, four-phase split (prep / compute / write / integrate), and per-worktree cleanup rules;
- New rounds required after formal blockers, reassignment, or baseline changes (never edit old reports); both `LICENSE` files untouched.

> **Required step for already-adopted projects:** If you upgrade an existing project and plan to use personal preferences, **you must add the "read adopted personal preferences" sentence to your project entry file (e.g., `AGENTS.md`)**—see the routing snippet at the bottom of `ai-sop/templates/PROJECT.md`—pointing the Lead to where your adopted items, exceptions, and withdrawals live before the first relevant action and after compaction or handoff. **Otherwise old copies will never discover your preferences automatically.**

You can copy this sentence and fill in the `[...]`:

```text
Lead: before the first relevant action, and after compaction or a handover, read [file with the preferences or adoption record]. For the current user, check which items are adopted, which exceptions apply, and what was withdrawn. Preferences never grant permissions.
```

### 4. How to switch once you agree on a plan

Both versions are on the [releases page](https://github.com/formlesselephant/AI-Collaboration-SOP/releases).

1. Commit or back up the current state and note the commit ID; you need it to roll back. Without Git, run the check in [版本与核对](../../ai-sop/README.md#版本与核对) (version and verification) first and note the value, so you can compare after a rollback.
2. Copy any locally edited rules into your project rules, outside the package.
3. Replace the whole package folder with the new version. In your project entry file, record the source, the version, and which tasks start using it. If older tasks are still open, keep a copy of the old version for them.
4. Commit, then check the files as described in [版本与核对](../../ai-sop/README.md#版本与核对) (version and verification), replacing `docs/standards/ai-sop` in the command with your own path. If the value differs, stop and find out why first.

---

## 7. Two Hard Safeguards: Same-ID Mismatch & Safe Rollback

### 1. Stop immediately on "same ID, different text"

**Example:** You inspect your repo's `ai-sop/COLLABORATION_SOP.md`: its header says `v3.1.0`, yet several permission lines differ from the official `v3.1.0` snapshot (someone edited it locally without bumping the version or logging local diffs). That is **same ID, different text**—never overwrite it with the new pack. Stop, list every local edit, confirm which ones are intentional stricter safeguards, and decide what to keep before migrating.

### 2. Roll back rules without hurting newer work

If an upgrade does not fit, roll back only with your approval:
- Restore only the designated rule files and entry pointers—**never reset the whole repo**;
- **Delete the files the upgrade added.** Restoring the old folder with `git checkout` leaves them behind, mixing the two versions;
- Protect business code edits and records created after the switch;
- If any in-flight task was started under the new version, keep its version entry accessible until it wraps up.

With Git, first make sure the package folder has no uncommitted changes you want to keep. This command then rolls it back completely, including the added files:

```bash
git restore --source=<commit ID before the upgrade> --staged --worktree -- docs/standards/ai-sop
```

Without Git, replace the whole package folder with your backup. Either way, use your own path. Commit the rollback, then run the check in [版本与核对](../../ai-sop/README.md#版本与核对) (version and verification) again; the value should match the one from before the upgrade. Also change the version in your entry file back.

---

## 8. Retiring or Handing Back the Workflow (Four Steps)

You can stop using Ensemble anytime:
1. **Stop new delegations:** Do not launch new tasks under the SOP.
2. **Close out in-flight tasks one by one:** Decide whether each finishes or cancels; confirm who receives reports, that writes stopped, and that deliverables are preserved.
3. **Remove entry pointers:** Drop SOP links from `AGENTS.md` (keep past reports and decisions intact as history).
4. **Approve cleanup separately:** Deleting the `ai-sop/` copy or old temporary worktrees requires a separate check and approval.
