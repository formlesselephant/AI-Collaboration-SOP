# Optional Integration: Pi Context & Session Setup

**English** · [简体中文](../../zh-CN/integrations/pi.md) · [← Daily Playbook](../playbook.md) · [Handbook](../README.md)

This optional guide targets projects running on **Pi** (tested against Pi `1.10.0`, `pi-smart-compact` `11.1.0`, and `pi-smart-session` `0.1.1`). Settings are shared across projects under the same Pi user environment and **never change roles, permissions, file limits, or release rules**. Examples below are reference configurations, not installation commands. The settings in Sections 1–4 were tried on Pi `1.10.0`; the Ensemble plugin in Section 5 needs Pi `1.11.0`.

---

## 1. Recommended `smartCompact` global settings

**Merge** the snippet below into the `smartCompact` key of `~/.pi/agent/settings.json`—do not overwrite the entire file. Verify your actual agent directory and back up the file first; keep settings and backups out of project Git repos, and keep native compaction enabled as a fallback.

```json
{
  "smartCompact": {
    "mode": "thorough",
    "autoTrigger": true,
    "autoTriggerStrategy": "settled",
    "contextHygieneEnabled": true,
    "prepareContextPercent": 70,
    "minContextPercent": 78,
    "summaryModel": "openai/gpt-6.2-sol",
    "segmentationModel": "openai/gpt-6.2-sol",
    "summaryThinkingLevel": "medium",
    "segmentationThinkingLevel": "low",
    "toolLoading": "eager",
    "pinPaths": [
      "AGENTS.md",
      "docs/ai/CONTROL.md",
      "docs/ai/DECISIONS.md"
    ],
    "profiles": {
      "light": {
        "summaryBudgetTokens": 10000,
        "keepRecentTokens": 30000,
        "singlePassMaxTokens": 80000,
        "batchMaxTokens": 50000
      }
    }
  }
}
```

### Three details easy to misunderstand
- **`pinPaths` are hints, not automatic reads or permissions:** Globs are not supported; use exact casing on disk. `Pinned` or `Always-kept files` in summaries can list unread or nonexistent files. The Lead still re-reads the three entries in order, and workers still follow their own minimal read sets. Never put private paths or task-specific files in global `pinPaths`.
- **Thresholds are guidelines, not guarantees:** `thorough` maps to `profiles.light`; `70%` is the preparation threshold and `78%` is the settled trigger threshold, affected by caches, cooldowns, budgets, and timeouts. Verify model availability, pricing, and runtime behavior on your machine.
- **Verify read-back after edits:** Confirm valid JSON with no duplicate keys and unchanged file permissions; run `/reload` at a safe pause point and check `/smart-compact status`. If a change proves incompatible, roll back only the edited keys once authorized rather than overwriting newer settings with an old backup.

### Check context usage before a long task

**At 80% or more, run `/smart-compact run balanced` before you start.** By default you press `a` to apply it; with approval turned off, it applies directly. Usage is shown in Pi's status bar.

- **Why:** The plugin waits until Pi is idle before compacting on its own. During a long task, usage keeps climbing and a fallback to Pi's native compaction becomes more likely. With mostly Chinese content, automatic compaction may also be skipped because "the estimated result misses this preset's target"; a manual run does not apply that check.
- **Limits:** This makes the fallback less likely, not impossible. If the run is skipped or cancelled, your context is unchanged: carry on, or try another mode.

---

## 2. Asking questions without excessive interruption

- Plain language like *"dig into requirements first, don't implement"* works without registering slash commands. Keep open-ended motivation in conversation; when `ask_user_question` is available and allowed, batch independent finite choices into one turn with brief pros and cons. Skipping or cancelling never grants permission.
- Avoid interrupting continuous editing or checks with routine anchor prompts—wait until a natural stopping point, delivery, or an actual user decision (unless critical recovery info is at risk of loss; urgent alerts never wait).
- To save anchors without confirming each one, you can set `"requireApproval": false` under `smartCompact`. The switch is shared. With it off, manual compaction applies directly instead of showing you the summary first (backups are on by default, so `/smart-compact undo` can restore), and project memory, if installed, saves without asking. An anchor saved while usage is low is then only a return point and triggers no cleanup. Turning it off is your choice: the AI never does so on its own, and never answers a prompt for you.

---

## 3. Matching Pi tools to work units

Use the table below only when permitted by the current role, task brief, and environment. Skip unauthorized tool calls during strict whitelists, blind reviews, no-history tasks, or zero-write work; **tool availability never implies authorization.**

| Situation | Convention |
|---|---|
| Bounded read-only research, report check, or long log triage | Call `smart_context` `checkpoint` before starting (one active at a time, read-only inside). While still valid, call `rewind` before replying or acting, attaching the fixed report below. If invalidated, don't retry to recreate it—report gaps from available evidence. |
| Verifying an older user decision or raw tool output | Use `search` within authorized scope, then `read` minimal excerpts by returned source ID. Pass `scope: "lineage"` on both when needed (traces up to three parent sessions; may stop early on broken links, permissions, or parent files > 64 MiB—not finding something doesn't prove it never happened). Search is a literal match, so use one short term. **It only covers output that was trimmed; content removed by compaction cannot be found**—re-read the file, or restore the backup into a new session with `/smart-compact undo`. |
| Natural stopping point worth preserving | Once authorized, call `smart_navigation` `anchor` named `"Stage / Work unit / Outcome"` capturing completed items, baseline, real edits, open risks, and roadmap pointer; skip if it adds no recovery value. |
| Looking up an existing anchor | Run `{"action":"view"}` first, copy the exact entry ID, then call `{"action":"view","target":"<exact ID>"}`—never guess fuzzy aliases. |
| Returning to an earlier branch | Verify anchor and permissions, then call `pivot` with a `carryover` listing newer decisions, rejections, revocations, actual writes, baseline, and risks; re-verify live state after pivoting. |

> **Critical limit:** Neither `rewind` nor `pivot` **rolls back disk files, running processes, or external actions.** They never replace Git.

### Fixed `rewind` summary template

```text
Goal: What question was this read-only check answering?
Confirmed facts & evidence: Conclusions, files/entries, locations, revision, and scope.
Constraints & authorization: Allowed, prohibited, and unverified actions (never treat old notes as new permission).
Uncertainties & failed attempts: Missing evidence, failure reasons, and verification limits.
Side effects & live state: Actual writes, processes, and resources (write "unknown" if unknown; never hide errors with rewind).
Next step: Recommended action, prerequisites, and stopping point.
```

---

## 4. Handing off with `/smart-session handoff`

Follow the project's active [handoff policy](../playbook.md#when-should-the-lead-hand-off)—never let plugin thresholds trigger an automatic takeover.

1. Before handing off, verify open items, uncommitted changes, and active writers.
2. **Save an anchor first**, listing the rules in force, open items, and unresolved alerts, or compact once. If you do neither, the new session receives only your note.
3. Run `/smart-session handoff dry-run` to inspect paths, decision ledger entries, anchors, and notes, stripping sensitive data (**dry-run is not an actual handoff**). If `sources` lists only `note`, nothing else carried over; go back to the previous step.
4. Only after you confirm and verify the outgoing Lead stopped delegating and writing, run `/smart-session handoff -- <note>`. Provide a separate **read-only startup prompt for the incoming session**, clearly labeling where each belongs.

**Reference handoff note:**

```text
Recover in read-only mode first. Verify the project, role, latest user instructions, AGENTS.md, docs/ai/CONTROL.md, docs/ai/DECISIONS.md, and in-flight evidence. Check the full roadmap (original goal, completed/current/upcoming stages, deferred commitments, and scope impacts); report unknowns, authorization status, stopped-writing evidence, and the next step. Do not delegate, write files, or start compute before takeover is confirmed; summaries, paths, prior permissions, and this note do not grant authorization.
```

If the plugin is unavailable or fails to load, preserve the workspace and fall back to [manual handoff](../recovery.md#5-handing-off-a-long-lived-lead-session).

---

## 5. The Ensemble plugin: the Lead starts subtasks itself

Optional; needs Pi 1.11.0. With it, the Lead starts subtasks, collects results, checks them, and carries on without you relaying anything. It also reminds the Lead to re-read the project rules after compaction.

1. In a terminal, run `pi install git:github.com/formlesselephant/AI-Collaboration-SOP`, then reopen Pi. You only need to do this once. To update, uninstall, or install for one project only, see [Install](ensemble-plugin.md#install).
2. In the project where you want it, run `/ensemble` to open the window. Press `Enter` on `Ensemble  off`, type how many subtasks this project may run at once, and press `Enter` again to turn it on.
3. To let subtasks use other models, open `Models` on the same page and tick them. If you skip this, they use the Lead's own model. For how to choose, see [Which model should a subtask use?](../playbook.md#which-model-should-a-subtask-use).
4. State what you need as usual. Run `/ensemble` to see progress, change settings, or set budgets.

Sensitive or high-risk actions pause and go to the Lead, which asks you only if it judges the risk too high. For what triggers a question, how to stop tasks, and settings, see the [plugin guide](ensemble-plugin.md). Ensemble works without it: use another delegation tool if you have one, or relay by hand.

Two things to know before you use it:

- **The reminder after compaction works only if the project has `docs/ai/CONTROL.md`.** It asks the Lead to re-read `AGENTS.md`, `docs/ai/CONTROL.md`, and `docs/ai/DECISIONS.md`. If you use other file names, state in your project rules what to re-read after compaction.
- **The plugin may not stop overwriting files inside the project, or payments.** For these, the Lead must ask you first, following your project rules.

**What has been verified** (2026-12-29):

- **Used for real**, always by the same user in small, brand-new projects:
  - Earlier versions: starting, delivering, checking, and continuing subtasks with one low-cost model; opening the floating window, continuing an interrupted task, and then stopping it.
  - `v4.0.0`: three subtasks in another small project: one accepted, one rejected, one stopped, with at most two at a time.
  - `v4.1.0`: 17 subtasks in yet another small project, using four models from the list. Two replies were cut off and two could not reach the service; all four were recorded as failed instead of delivered. Instructions were added midway, and subtasks paused for the Lead's decision before high-risk actions.
  - The trial build before `v4.2.0`: four more subtasks in that same project, all accepted. This used the single window, per-model budgets, the reminder at 80%, and marking tasks as read. After the trial, two small things changed: how budget reminders appear in the terminal, and a task marked as read now shows up again if the Lead withdraws its review. The final build has not started real subtasks.
- **We cannot yet tell whether the Lead picks models by difficulty.** The prompts guard against mistakes; they are not a security sandbox.
- **Tried with a real model only in made-up projects:** questions from subtasks, alerts, the prompt that asks you to decide, and reviewing results after a manual compaction.
- **Automated tests only:** waiting for an earlier task to finish, queuing when two tasks write the same file, and checking state after compaction before starting new tasks.
- **The look-back instruction:** covered by automated tests and a non-author review. In each of two real projects, the Lead looked back on its own once. One used a trial build that had a second reminder, since removed; which version the other used has not been confirmed. Whether the resulting change helps is not yet verified.
- **Delegation and access:** Start with a verifiable outcome, delivery time and coordination costs. Keep required independent checks and trim sensitive material before sharing it. The new instructions in `v4.5.0`, directory read grants, grouped history and 80% context reminder have had offline tests by the author and independent static review. The author tested delegation, directory reads and revocation, reminders and recovery on Pi 1.11.0 and 1.12.0 with local fake models, and grouped history with simulated tasks. There are no independent test runs. Real-world savings, choosing models by difficulty and timing with live compaction remain unverified.
- **Automated tests and non-author review only:** working out variables in a command before judging it, asking only once about another worktree of the same repository, the budgets for the whole project and for all subtasks, the dialog shown once a budget is used up, the short notice while the Lead is busy, reconsidering a check when you add a request, and asking you before the Lead reopens a task you stopped.
- **Not tried:** Claude and Gemini have only been used for subtasks (Claude as one small model through a third-party service), and we have not verified either as the Lead; and whether the Lead really re-reads the rules after a natural compaction in Pi.
- **No conclusion yet:** existing projects with history. One has just started using the plugin and has run a few subtasks; which version it used has not been confirmed.
- For rare missed questions and display issues, see [known limits](ensemble-plugin.md#known-limits).
