# Daily Playbook

**English** · [简体中文](../zh-CN/playbook.md) · [← Prompt Cards](prompts.md) · [Handbook](README.md) · [Next: Recovery →](recovery.md)

You do not need to memorize the full rule pack for day-to-day work. Keep the habits below in mind.

---

## 1. How the Lead Moves Work Forward

### 1. When a delegation tool is available, the Lead starts in-plan tasks directly

Start with the first outcome you can verify. Delegate when it shortens delivery, reduces risk or supplies needed independent judgment. If everyone waits on one interface, agree on it first or keep the implementation together. Internal checks within existing authority do not add approval steps. Inside the project, the Lead decides and launches any task that follows the plan—no copying prompts back and forth. Parallel limits are set by the project (or by you if unset). The Lead asks you first only for sensitive or high-risk actions (unless you gave standing approval):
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
- **Switching AI tabs only (short form):** When the human owner stays the same and there are no parallel writes, in-flight delegations, or open alerts, use the **5-item short handover** at the top of [HANDOVER.md](../../ai-sop/templates/HANDOVER.md) (in Chinese; what to read first, where we stopped, off limits, withdrawn/deferred items, still unknown).
- **Changing Lead or complex state:** Use the full handover snapshot and confirm writes stopped before taking over.

### Which model should a subtask use?

You decide which models are allowed; the Lead picks from them each time. It looks at how hard the task is and what a mistake would cost, uses a cheaper model when that is good enough, and prefers a different model for checking someone else's work. It asks you before using anything outside your list. You can also skip the list: subtasks then use the Lead's own model by default, so an expensive Lead means expensive subtasks.

With the Ensemble plugin, run `/ensemble` and tick your choices under `Models` on the settings page ([steps](integrations/ensemble-plugin.md#model-list)):

- **Two or three models are enough to start:** a cheap one for everyday work, and a strong one for hard tasks and checking. Tick only the thinking levels you are willing to pay for.
- **In `Good for` and `Not for`, write what you have found from using the model.** One sentence is enough: what to give it, and what not to. If you have not used it yet, leave them empty and fill them in later.

  | Not much help | More useful |
  |---|---|
  | Very strong | Good for changes across several files and for final checks |
  | Cheap | Good for editing docs and adding tests; do not let it decide the architecture |

- **`price unknown` means not known, not free.** Pi has no price for that model, so the cost total leaves it out and budgets do not cover it. To control spending, choose models with a price, or check the bill with the provider.
- **To cap spending, set a [budget](integrations/ensemble-plugin.md#budgets).** You can set one each for the whole project, all subtasks, and a single model. Once one is used up, starting more tasks asks you first; running tasks are not stopped.
- **Ticking a model means you agree to send task content to its provider.**

Without the plugin, tell the Lead which model to use for small fixes and which for hard work, and ask it to record that in the project rules.

---

## 2. Reviews, Stage Closeout, and Timestamps

1. **Alert before delivery:** Check `STATUS.md` for open risks or blockers first, then verify the revision, `FROZEN` final line, and digest. High-risk changes require **non-author review** before acceptance; **report-write permission is not trial or code-edit permission**. When someone else reviews the work, the brief must include your own words and where they came from, not just the Lead's summary.
2. **Stage closeout checks the goal first, then the plan:** Verify forward from each thing the user wanted done—where did it land, and is the original problem solved? Never close a stage as "plan finished" if the goal was missed. Give separate conclusions on correctness and direction. Check implementation evidence, then independently ask whether the goal changed, the original problem was solved, the approach still fits, and anything could be simpler. Trace existing actions to equivalent ways to perform them; confirm material reductions separately. Simpler alternatives alone do not require another round or justify cutting safety checks. For features people or AI must remember to use, check actual use; without evidence, write "unverified." At closeout, the Lead also runs a quick retrospective to suggest local tweaks or upstream feedback; see [Retrospectives & Improvement](improve.md).
3. **Every recorded timestamp needs a source:** Pull completed, checked, or stopped times from the system clock or commit history; if unsure, write `"time unverified"`—never guess or backfill.

---

## 3. Personal Preferences and Dashboards (Both Optional)

- **Personal preferences:** Pick only what helps; you never need a preference file, and preferences **never grant permissions**. See the [blank template](../../ai-sop/templates/PREFERENCES.md) (in Chinese) and [real example](../../preferences/README.md).
- **Dashboard:** Optional for multi-task work; shows only the last verified snapshot—**not live monitoring or automatic alerts**. Always report urgent risks directly in chat first.
