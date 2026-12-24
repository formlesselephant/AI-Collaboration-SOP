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

**At 75% or more, run `/smart-compact run balanced` before you start.** By default you press `a` to apply it; with approval turned off, it applies directly. Usage is shown in Pi's status bar.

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
2. In the project where you want it, run `/ensemble on` and enter how many subtasks this project may run at once.
3. To let subtasks use other models, run `/ensemble models` and tick them. If you skip this, they use the Lead's own model. For how to choose, see [Which model should a subtask use?](../playbook.md#which-model-should-a-subtask-use).
4. State what you need as usual. Run `/ensemble` whenever you want to see progress.

Sensitive or high-risk actions pause and go to the Lead, which asks you only if it judges the risk too high. For what triggers a question, how to stop tasks, and settings, see the [plugin guide](ensemble-plugin.md). Ensemble works without it: use another delegation tool if you have one, or relay by hand.

Two things to know before you use it:

- **The reminder after compaction works only if the project has `docs/ai/CONTROL.md`.** It asks the Lead to re-read `AGENTS.md`, `docs/ai/CONTROL.md`, and `docs/ai/DECISIONS.md`. If you use other file names, state in your project rules what to re-read after compaction.
- **The plugin may not stop overwriting files inside the project, or payments.** For these, the Lead must ask you first, following your project rules.

**What has been verified** (2026-12-24):

- **Used for real:** starting, delivering, checking, and continuing subtasks in one small, brand-new project with one low-cost model; also opening the floating window, continuing an interrupted task, and then stopping it. All of this was with earlier versions. `v4.0.0` then ran three subtasks in another small project: one accepted, one rejected, one stopped, with at most two at a time. The prompts guard against mistakes; they are not a security sandbox.
- **Tried with a real model only in made-up projects:** questions from subtasks, alerts, the prompt that asks you to decide, and reviewing results after a manual compaction.
- **Automated tests only:** changing a task midway, waiting for an earlier task to finish, queuing when two tasks write the same file, the spending limit, and checking state after compaction before starting new tasks.
- **Automated tests and non-author review only:** the short notice while the Lead is busy, reconsidering a check when you add a request, asking you before the Lead reopens a task you stopped, and the project total cost; also what was added after `v4.0.0`: choosing models and thinking levels, ticking models in a list, and not counting a cut-off reply as delivered. The author has opened the model list in their own Pi, without starting any subtask. **The current version has not been used to start subtasks with a real model.**
- **Automated tests only, not checked by anyone else:** small fixes to the text color and the selected-row background in the two windows.
- **Not tried:** Claude or Gemini as the plugin's model, existing projects with history, and whether the Lead really re-reads the rules after a natural compaction in Pi.
- For rare missed questions and display issues, see [known limits](ensemble-plugin.md#known-limits).
