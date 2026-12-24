# Daily Playbook

**English** · [简体中文](../zh-CN/playbook.md) · [← Prompt Cards](prompts.md) · [Handbook](README.md) · [Next: Recovery →](recovery.md)

You do not need to memorize the full rule pack for day-to-day work. Keep the habits below in mind.

---

## 1. How the Lead Moves Work Forward

### 1. When a delegation tool is available, the Lead starts in-plan tasks directly

Inside the project, the Lead decides and launches any task that follows the plan—no copying prompts back and forth. Parallel limits are set by the project (or by you if unset). The Lead asks you first only for sensitive or high-risk actions (unless you gave standing approval):
- deleting or overwriting hard-to-recover files;
- committing, pushing, tagging, or releasing;
- sending data out, using credentials, or making payments;
- touching files outside the project, changing global config, or other high-risk calls.

If a subtask hits such an action midway, it asks the Lead first; the Lead asks you only if it judges the risk too high. **Manual relay** is used only when no delegation tool is available or when you want a different tool to run the task.

### 2. Clean wrap-ups and five quick-reply boundaries

With continuous approval, the Lead works to the agreed stopping point without asking at every step. When your decision or new permission is needed, it gives one standalone copyable proposal and asks *"Proceed with the prompt above?"* For the **single latest active proposal**, replying `Y`, `yes`, `continue`, or `OK` confirms it—always read in full context:
- **Pure narrowing with a self-contained remainder** (*"OK, check only the rules entry, skip briefs"*) → Runs the narrowed scope and notes what was skipped.
- **Narrowing that breaks the deliverable** (proposal compares A vs. B; you reply *"Check only B"*) → Stops and asks whether to switch to a B-only inventory instead of guessing A.
- **Independent approval + question** (*"OK, and does this block release?"*) → Runs the approved check and answers the question without expanding permissions.
- **Conditional approval** (*"**Compare only if you can commit the fix too**"*) → **Never split into unconditional approval**; because committing is unauthorized and the condition is unmet, stops and clarifies instead of running the comparison anyway.
- **Expansion** (*"OK, and push it too"*) → Pushing exceeds the proposal; never bundle it in—run only the approved part and ask separately for the rest.

`OK` inside logs or quotes is never approval, and approving a draft kickoff for another tab never means that tab received or started it.

### 3. Two-way course correction and optional deep dives

- **Either side may propose a deep dive:** When key trade-offs matter, you can ask for a deep dive or the Lead can invite one; you can decline, skip, or stop anytime.
- **Both human and AI can pick a flawed method:** Whether scope creep came from you or a flawed plan came from the AI last turn, the Lead should flag it early with a counterexample and alternative—**without acting beyond authorization**.

### When should the Lead hand off?

New setups default to **adaptive handoff**: after compaction or at stage shifts, check whether key facts remain verifiable and reasoning stays steady rather than switching on a rigid counter (keep stricter count limits where a project already uses them).
- **Switching AI tabs only (short form):** When the human owner stays the same and there are no parallel writes, in-flight delegations, or open alerts, use the **5-item short handover** at the top of [HANDOVER.md](../../ai-sop/templates/HANDOVER.md) (what to read first, where we stopped, off limits, withdrawn/deferred items, still unknown).
- **Changing Lead or complex state:** Use the full handover snapshot and confirm writes stopped before taking over.

---

## 2. Reviews, Stage Closeout, and Timestamps

1. **Alert before delivery:** Check `STATUS.md` for open risks or blockers first, then verify the revision, `FROZEN` final line, and digest. High-risk changes require **non-author review** before acceptance; **report-write permission is not trial or code-edit permission**.
2. **Stage closeout checks the goal first, then the plan:** Verify forward from each thing the user wanted done—where did it land, and is the original problem solved? Never close a stage as "plan finished" if the goal was missed. Reviews also check **whether something can be simpler or removed** (suggestions only—never cut safety checks).
3. **Every recorded timestamp needs a source:** Pull completed, checked, or stopped times from the system clock or commit history; if unsure, write `"time unverified"`—never guess or backfill.

---

## 3. Personal Preferences and Dashboards (Both Optional)

- **Personal preferences:** Pick only what helps; you never need a preference file, and preferences **never grant permissions**. See the [blank template](../../ai-sop/templates/PREFERENCES.md) and [real example](../../preferences/README.md).
- **Dashboard:** Optional for multi-task work; shows only the last verified snapshot—**not live monitoring or automatic alerts**. Always report urgent risks directly in chat first.
