# Optional Integration: Pi Context & Session Setup

**English** · [简体中文](../../zh-CN/integrations/pi.md) · [← Daily Playbook](../playbook.md) · [Handbook](../README.md)

This optional guide targets projects running on **Pi** (tested against Pi `1.10.0`, `pi-smart-compact` `11.1.0`, and `pi-smart-session` `0.1.1`). Settings are shared across projects under the same Pi user environment and **never change roles, permissions, file limits, or release rules**. Examples below are reference configurations, not installation commands.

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

---

## 2. Asking questions without excessive interruption

- Plain language like *"dig into requirements first, don't implement"* works without registering slash commands. Keep open-ended motivation in conversation; when `ask_user_question` is available and allowed, batch independent finite choices into one turn with brief pros and cons. Skipping or cancelling never grants permission.
- Avoid interrupting continuous editing or checks with routine anchor prompts—wait until a natural stopping point, delivery, or an actual user decision (unless critical recovery info is at risk of loss; urgent alerts never wait).
- Early cleanup prompts may share `smartCompact.requireApproval` with manual compaction. Do not disable shared approvals just to cut prompts, and never auto-answer or bypass confirmations.

---

## 3. Matching Pi tools to work units

Use the table below only when permitted by the current role, task brief, and environment. Skip unauthorized tool calls during strict whitelists, blind reviews, no-history tasks, or zero-write work; **tool availability never implies authorization.**

| Situation | Convention |
|---|---|
| Bounded read-only research, report check, or long log triage | Call `smart_context` `checkpoint` before starting (one active at a time, read-only inside). While still valid, call `rewind` before replying or acting, attaching the fixed report below. If invalidated, don't retry to recreate it—report gaps from available evidence. |
| Verifying an older user decision or raw tool output | Use `search` within authorized scope, then `read` minimal excerpts by returned source ID. Pass `scope: "lineage"` on both when needed (traces up to three parent sessions; may stop early on broken links, permissions, or parent files > 64 MiB—not finding something doesn't prove it never happened). |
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
2. Run `/smart-session handoff dry-run` first to inspect paths, decision ledger entries, anchors, and notes, stripping sensitive data (**dry-run is not an actual handoff**).
3. Only after you confirm and verify the outgoing Lead stopped delegating and writing, run `/smart-session handoff -- <note>`. Provide a separate **read-only startup prompt for the incoming session**, clearly labeling where each belongs.

**Reference handoff note:**

```text
Recover in read-only mode first. Verify the project, role, latest user instructions, AGENTS.md, docs/ai/CONTROL.md, docs/ai/DECISIONS.md, and in-flight evidence. Check the full roadmap (original goal, completed/current/upcoming stages, deferred commitments, and scope impacts); report unknowns, authorization status, stopped-writing evidence, and the next step. Do not delegate, write files, or start compute before takeover is confirmed; summaries, paths, prior permissions, and this note do not grant authorization.
```

If the plugin is unavailable or fails to load, preserve the workspace and fall back to [manual handoff](../recovery.md#5-handing-off-a-long-lived-lead-session).
