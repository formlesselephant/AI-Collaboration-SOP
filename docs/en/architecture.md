# Ensemble Architecture: A Framework for Long-Term Human–AI Collaboration

**English** · [简体中文](../zh-CN/architecture.md) · [Handbook](README.md) · [Philosophy](philosophy.md) · [Quick Start](start.md) · [Portable Rules (`ai-sop/`)](../../ai-sop/README.md)

This document answers one question: **what Ensemble is today, how it operates, why it is designed this way, and where it does not fit.** It is written for `v4.4.0`. It is explanatory only. The formal rules live in [`ai-sop/`](../../ai-sop/README.md) (in Chinese).

---

## 1. What Ensemble Is

Asking an AI a quick question or writing a short script works fine in a single chat window. Once you collaborate with AI on a real project spanning multiple days and sessions, the failure modes change:

- Long conversations get compacted into summaries, windows close or crash, and the AI session driving the work changes hands.
- When the same window both writes code and declares it "looks good," it easily follows its own reasoning past obvious mistakes.
- Your personal communication habits, a one-off verbal permission, and the project's non-negotiable safety boundaries blur together until nobody can tell who is authorized to do what.
- Loose rules invite drift and overreach; rigid rules force the AI to stop and ask at every tiny step, or dump all history into always-read files until context degrades.

**Ensemble is a set of rules and optional tooling for long-term human–AI collaboration.** Its division of labor is straightforward: **you** set the goals, safety boundaries, and major trade-offs; a single **Lead** session handles planning, delegation, evidence checks, and wrap-up; short-lived **subtasks** are spawned on demand only when independent judgment (such as review) or isolated edits are needed.

At its core is a portable set of 15 Markdown rule files (`ai-sop/`), independent of any specific editor or AI platform. An optional Pi plugin lets the Lead start subtasks and collect results directly, though the entire workflow runs with or without the plugin.

---

## 2. A Full Scenario: How It Runs Day to Day

> **Note:** The "desktop export tool fix" scenario below is fictional and used only to illustrate how the parts fit together—it is not a real project record.

Suppose you maintain a local document export tool and discover that when a user cancels mid-way while re-exporting to an existing filename, the old file can be truncated and corrupted. In your Lead session, you state the goal: diagnose the root cause first, then apply a minimal fix—without touching real user files, and without committing or pushing on its own.

1. **Check first, then split; the Lead delegates directly:** The Lead reads the project rules and current status to confirm scope and safety boundaries. Seeing that "inspect the write path" and "inspect the cancellation logic" are independent checks within the plan, it launches two read-only subtasks directly (or gives you kickoff prompts to relay manually if no delegation tool is installed).
2. **Alert before delivery—never wait for the full report:** While tracing the write path, one subtask discovers that a scheduled backup script can also overwrite the same path under certain conditions—a serious hazard. Instead of waiting until its full report is finished, it raises an alert immediately, stating what to stop, why, and which step it stopped at.
3. **Verify, synthesize, and put the decision to you:** When both read-only subtasks finish, each freezes its report body and records its status. Upon notification, the Lead **checks for unresolved alerts first**, then verifies that the report is complete, checks the actual code diffs, and compiles a short decision sheet for you.
4. **Isolated fix and two-tier risk gating:** You approve a "write to temporary file + atomic replace" fix. The Lead launches a development subtask in an isolated working copy. Midway through, the subtask tries to delete an existing test directory to re-run an experiment, triggering a sensitive deletion action. The plugin intercepts it and asks the Lead first (without the plugin, the Lead applies the rules itself): the Lead allows it if safe and necessary, or prompts you if the risk is too high. Before merging, the Lead assigns a non-author review to an independent session that did not write the code.
5. **Dual acceptance before closeout:** At wrap-up, the Lead answers two separate questions—"Is the task done?" and "Is the mid-cancel file corruption actually solved?"—and checks whether a simpler approach exists. The temporary working copy is not deleted automatically when the task ends; it stays intact until you separately authorize per-item verification and cleanup.

---

## 3. The Four-Layer Structure: Rules, Preferences, Project, and Tools

Stuffing every instruction into one prompt file feels convenient at first, but breaks down over time: updating general rules wipes out your personal habits, a personal "bother me less" preference can accidentally weaken a high-risk project's red lines, and switching clients forces you to rewrite project rules from scratch.

Ensemble separates rules into four layers by **who owns them and how often they change**, and explicitly **forbids a fifth layer**. All four layers converge at a single working entry point inside the target project; everything else is read on demand.

| Layer | What it governs | Core boundary |
|---|---|---|
| **General SOP (`ai-sop/`)** | Role boundaries, permission principles, task states, frozen delivery, review, and cleanup protection | Shared across projects; do not edit files inside the package directly—each project adopts the full pack or selected clauses |
| **Personal preferences (optional)** | Collaboration habits you want to keep across projects (e.g., update brevity, discussion style) | Pick item by item, revoke individually; **never grants any operational permissions** |
| **Project rules** | This project's goals, protected assets, adopted clauses, local exceptions, and stricter red lines | Recorded in the project's own entry point; **stricter local protections always win** |
| **Tool integration (optional)** | Mapping the same rules onto a specific client (such as Pi config and the Ensemble plugin) | Provides implementation only; **interfaces and tools themselves never grant permissions** |

```mermaid
flowchart LR
    S["General SOP<br/>(15 portable rule files)"] -->|Adopted by project| E["Project Working Entry<br/>(single convergence point; read details on demand)"]
    U["Personal Preferences<br/>(optional, cross-project)"] -->|Approved excerpts only| E
    T["Tool Integration / Optional Plugin<br/>(loading, delegation, reminders)"] -. "Implements only; grants no permission" .-> E
```

### Effective Permissions Are an Intersection

At any moment, what an AI session is actually allowed to do is the **intersection** of four constraints:

$$\text{Effective Permissions} = \text{Explicit User Authorization} \cap \text{Project Rules} \cap \text{Current Task Brief} \cap \text{Current Role Scope}$$

Whenever there is a conflict, unclear authorization, a missing prerequisite, or an ad-hoc restriction from you, the system narrows to the stricter scope and stops to verify.

### Lightweight Use for Small Projects

Ensemble does not require every project to adopt the full set of templates. Scale up across three tiers:

- **Pure Q&A or brainstorming:** Copy no rule pack, create no files—just talk.
- **Small project (one person + one AI session):** Skip the adoption form and task folders. Record just three things in an existing project file: which rules you adopted and where they came from, your key decisions, and where a fresh session should start reading.
- **Multi-task, parallel, or high-risk projects:** Enable the full adoption form, control page (`CONTROL.md`), dedicated task folders, and non-author review.

---

## 4. How It Runs: One Lead, Short Tasks on Demand

The four-layer structure answers where rules come from; the runtime model answers how work gets done. Each project has at most one Lead (the coordinating writer) at a time, and other work is split into short tasks only as needed:

```mermaid
flowchart LR
    U["You<br/>Goals · Safety red lines · Major trade-offs"] <--> L["Lead Session (LEAD)<br/>Plan · Delegate · Verify · Integrate · Hand off"]
    L -->|"Delegation tool available: starts in-plan tasks directly"| W1["Short Task<br/>(review / research / isolated dev / verification)"]
    U -.->|"No delegation tool or switching tools: manual relay"| W2["Another Window / Tool"]
    W1 -->|"Frozen report + status + alerts"| L
    W2 -.->|"Relay task ID & round"| L
    L -->|"Small edits or tight sequential work: handle directly"| D["Handled directly in Lead session"]
```

### Roles and Boundaries

- **You:** Decide goals, major architecture, privacy and system operations, UX trade-offs, public releases, and revoking permissions at any time. Checking progress is not acceptance or sign-off.
- **Lead session (`LEAD`):** A project responsibility, not an immortal process. It plans, splits work, spot-checks primary evidence, synthesizes decisions, and hands off cleanly. It cannot make product trade-offs for you, nor pass off its own work as an independent review.
- **Short-task workers:** Scoped by task boundary—research (`RES`), static review (`AUD`), isolated worktree development (`DEV`), independent verification (`VAL`), UX comparison (`UX`), documentation (`DOC`), and sole integration (`INT`). Subtasks may propose new tasks, but cannot re-delegate on their own or accept their own work.

### When to Do It Directly vs. Delegate

Not every step warrants a subtask. Keep tightly coupled small edits, low-risk tasks, or strictly sequential work in the Lead session (within authorization) to avoid coordination overhead. Prefer delegating when work is cleanly separable and high-risk, requires isolated writes, or would otherwise leave only the author to verify it. Concurrency limits are set in project rules, or by you if unset.

Instead of window titles, Ensemble reuses existing records to verify five things: **tenure** (which Lead term or task round), **instance** (the running session), **original delegation** (who delegated under what version and scope), **current reporting line** (who receives reports now), and **operational eligibility** (whether it still holds unrevoked write authority).

---

## 5. Seven Core Day-to-Day Mechanisms

### 1. Tiered Permissions: Light on Steps, Strict on Consequences

Low-risk reads and writes within the project plan proceed directly in both the Lead and subtasks, without interrupting you at every routine step. Only sensitive or high-risk actions require a gate: deleting or overwriting hard-to-recover files, committing/pushing/releasing, sending data out, using secrets or payments, reading or writing outside the project, changing global config, and similar actions (unless standing-approved).

- **Direct delegation by the Lead:** The Lead launches in-plan project tasks directly. If you prefer to approve every delegation beforehand, add a line such as "ask me before delegating" to your project rules—stricter project rules always win.
- **Two-tier gate for subtasks:** When a subtask hits a sensitive action midway, it asks the Lead first. The Lead allows it if appropriate, and pops up a dialog for you only if it judges the risk too high.
- **Specify outcomes, not rigid steps:** Task briefs focus on expected deliverables, counterexamples, boundaries, and stopping points, leaving execution details to the worker.

### 2. Exclusive Claim, Frozen Delivery, and Alert Before Delivery

Every task moves through an explicit state machine so half-finished work is never mistaken for final delivery and two sessions never write to the same folder at once:

```mermaid
flowchart LR
    A["Proposed"] --> B["Ready"]
    B --> C["Running"]
    C --> D["Submitted"]
    D --> E["Reviewing"]
    E --> F["Accepted"]
    E --> G["Revision"]
    G --> B
    F --> H["Archived"]
    E --> I["Rejected"]
    I --> H
```

Exception and terminal states are tracked separately as `Paused`, `Blocked`, `Stale` (invalidated because underlying code or data changed), `Cancelled`, and `Superseded` (replaced by a newer task).

- **Verify first, then claim exclusively:** For file-based handoffs, the worker verifies the brief and version in zero-write mode first. Only after everything matches does it create its round-specific folder—if that folder already exists, it stops immediately and never renames to bypass or overwrites it.
- **Freeze the body before stopping writes:** After writing the report, the worker verifies length and checksums and freezes the body against further edits; only then does it mark `Submitted` in the status file and stop writing (see [Collaboration Rules](../../ai-sop/COLLABORATION_SOP.md), in Chinese). Recorded completion, verification, or stop timestamps must come from the system clock or commit history; if uncertain, write `"time unverified"`.
- **Alert before delivery:** On severe risk or permission conflict, stop immediately and raise an alert without waiting to deliver. Unresolved alerts remain numbered and are never overwritten by later progress. When the Lead receives a delivery or checks status, its first action is always **check alerts first, then inspect the deliverable**.
- **Quick confirmations never expand permissions:** In the same session, replying "agree / OK / continue" to the single latest active pending proposal authorizes proceeding within that proposal's scope. Conditional approval cannot be split into unconditional authorization, and short replies can never be used to expand permissions.

### 3. Dual Acceptance, Non-Author Review, and "Can This Be Simpler?"

Closeout and review must answer three questions separately:

1. **Is the task done?** (Are deliverables complete and properly formatted?)
2. **Is the user's original problem actually solved?** (Prevents "tests are green, but the user's pain point remains.")
3. **Is there a simpler qualifying approach?** (Flag items that could be trimmed as suggestions, while never cutting safety, authorization, alerts, or required evidence for simplicity.)

For high-risk changes—those involving data loss, privilege overreach, false sign-off, distorted key conclusions, or edits to acceptance criteria and workflow rules—projects that adopt this clause require **a human or independent session who did not author the change** to inspect the actual diff and verify that acceptance criteria are independent of the implementation. Review records separate evidence by strength—assumptions, specifications/literature, source-code reasoning, simulations, offline verification, live runs, and user experience—never blending unequal evidence into a single score. When independent reports disagree, do not vote; lay out each report's premises and counterevidence for you to decide (see [Review Rules](../../ai-sop/REVIEW_SOP.md), in Chinese).

### 4. Compaction, Handoff, and Controlled Recovery

Ensemble assumes sessions will compact, disconnect, and change hands. Its core principle is that **recovery cost should scale with the complexity of active work, not grow unboundedly with unrelated history**:

- **Separate always-read entry points from full records:** Keep project rules, the control page (`CONTROL.md`), and active decisions lean as always-read entry points; read full roadmaps, risk logs, architecture records, and submitted reports on demand as primary evidence.
- **Adaptive handoff (default) vs. strict count limits (optional):** After any formal compaction or session switch, the Lead must re-read approved entry points and verify live state before delegating or writing. By default, sessions do not rotate mechanically on a fixed compaction count—continue as long as facts stay verifiable and reasoning stays steady; if omissions, revived rejected options, or unrecoverable facts appear, stop immediately and recommend a handoff. Projects already using strict count limits keep their existing policy without automatic relaxation.
- **Short handover and separate cleanup:** When only the AI session changes and the owner stays the same, a 5-item short handover suffices. Changing the owner requires a full handover, where you name the successor and confirm the outgoing Lead has stopped delegating and writing before takeover. Cleaning up temporary working copies or backup directories is independent of task acceptance: it requires separate authorization and per-item checks that writes have stopped and backups are intact. **Closing a window does not prove writes or background processes have stopped.**

### 5. Choosing Models and Thinking Levels per Task

When delegating, match the model to task difficulty and the cost of a mistake: use a cheaper model when it is good enough, a stronger one for key judgment and high-risk work, and a different model when checking someone else's work. Rework counts as cost too, not just token price. You decide which models and thinking levels are allowed, and anything outside your list asks you first; without a list, subtasks default to the Lead's model. **Choosing a model means agreeing to send task content to its provider.** This rule applies without the plugin too—see the [Daily Playbook](playbook.md#which-model-should-a-subtask-use) and [Collaboration Rules](../../ai-sop/COLLABORATION_SOP.md#主动分工与阶段队列) (in Chinese).

### 6. Proactive Retrospectives and Continuous Improvement

Ensemble is built to evolve through small adjustments after real use (see [Retrospectives & Improvement](improve.md) and [Collaboration Rules](../../ai-sop/COLLABORATION_SOP.md#主动复盘与改进建议), in Chinese):

- **Look back without being asked:** After finishing a piece of work or wrapping up a stage, the Lead reviews where effort was wasted, which habit or rule should change or be dropped, what is worth keeping, and whether the last change you approved has helped. It raises at most three points; if nothing needs changing, it says so plainly rather than padding a list.
- **Propose first; cut before adding:** The Lead proposes in chat without touching files, looking for rules to delete or shorten before suggesting new ones.
- **Two-step approval, no automatic upgrades:** Your go-ahead is enough to update your own project (outside `ai-sop/`). Changing your personal preferences, or a tool or plugin setting, is asked separately. Reporting a cross-project lesson to the maintainers requires asking you a second time, and **approving feedback does not approve changing the rules**. New upstream releases never enter your project automatically.
- **Limits and current status:** The Lead is not a background service and will not wake up on its own. In projects using the plugin, its instructions always include this, but the plugin does not check whether it complies. With a trial build, the Lead raised a point on its own once in a real project; the full loop, from proposal and approval to the change and a check on whether it helped, has not yet been completed.

### 7. How a Capability Actually Takes Effect

In a collaboration framework built on natural-language rules, writing a rule into a document is four steps away from actually helping you:

```mermaid
flowchart LR
    C1["1. Written & adopted<br/>Project explicitly enables the rule"] --> C2["2. Seen before acting<br/>Present in context when judgment is needed"]
    C2 --> C3["3. Recognized & done right<br/>Trigger spotted, with an alternative action and a compliant path"]
    C3 --> C4["4. Delivers real net value<br/>Better outcomes or lower total burden"]
```

Passing an earlier step does not guarantee the next. After adopting rules, walk through both routine cases and exceptions from the real entry point, keeping "written down," "findable by AI," "actually followed," and "worth the cost" distinct. Any stopgap rule that no longer delivers net value should be simplified or retired.

---

## 6. Optional Plugin & Tool Integration: What Automation Can and Cannot Do

If you use **Pi (requires 1.11.0)**, you can install and manually enable the optional [Ensemble plugin](integrations/ensemble-plugin.md); the rule pack works without it.

**What the plugin can do:**

- **Direct delegation and collection:** The Lead launches subtasks itself, runs them in parallel, automatically queues writes to the same file, collects results, and verifies them. `/ensemble` is the one place for everything: a single window where you turn the plugin on, see tasks and total cost, and change settings. Press `s` in a task's details view to stop or continue it. Once you have looked at a failed, alerting, or unreviewed task, `r` marks it as read and puts it away; that does not mean it is resolved.
- **Model list and delivery safeguards:** You tick allowed models and thinking levels under `Models` in that window—models, prices, and levels are all read from Pi—and the Lead sees the list and prices when delegating. A reply cut off before finishing is recorded as failed, not delivered. When a subtask fails from quota or rate limits, the notice lists other models from your list so the Lead can decide; the plugin never switches automatically.
- **Mistake-prevention guardrails:** Intercepts ten common categories of high-risk subtask actions (hard-to-recover deletes, commits, releases, external sends, secrets, outside paths, global environment changes, killing processes by name, Git hooks, and running freshly downloaded code), asking the Lead first and prompting you only when risk is too high. If a path or command name is a variable, it works out the value before judging. For another worktree of the same Git repository, one approval from the Lead covers reading and writing there until that subtask stops. It also blocks pure `sleep` waits by the Lead while subtasks run, and blocks reopening a task you stopped without your consent.
- **Compaction reminders and budgets:** Prompts you to compact manually at 75% context usage (suggesting [Smart Compact](integrations/pi.md) if installed, or Pi's built-in compaction otherwise) and reminds the Lead after compaction to re-read the project's three entry files. You can set a budget each for the whole project, all subtasks, and a single model; you are reminded at 80%, and once one is used up, starting more tasks asks you first.

> **Validation scope:** The plugin has started subtasks with real models in a few small, brand-new projects, all by the same user. Model selection, treating cut-off replies as failed, adding instructions midway, the single window, per-model budgets, and marking tasks as read have all been used for real. The budgets for the whole project and for all subtasks, the dialog shown once a budget is used up, working out variables before judging a command, asking only once about another worktree, waiting on an earlier task, and same-file queuing have not; they have only passed automated tests or review. See [what has been verified](integrations/pi.md#5-the-ensemble-plugin-the-lead-starts-subtasks-itself).

**What the plugin explicitly cannot do (honest boundaries):**

- **It is a mistake-prevention guardrail, not an OS-level security sandbox.** It recognizes common command patterns only, cannot see inside scripts (such as `npm run deploy` or a deletion inside `python -c`), and a few rare, complex forms of switching directories or using variables can slip past without prompting.
- **It can silently delete an uncommitted folder you just created.** A subtask deleting a temporary folder it just created that is untracked by Git does not trigger a prompt, but the plugin judges by timestamp only and cannot tell who created it: an uncommitted folder created via command by you or the Lead while a subtask is running may be treated as the subtask's own and deleted without asking. Keep important new files outside the project or stage them with `git add` first.
- **Same-file queuing cannot track files edited by shell commands.** When a command modifies files, the plugin does not know which ones; conflict avoidance relies on the write scope declared in each task up front.
- **It cannot kill all background processes.** Stopping a subtask ends the command it is currently running, but processes it sent to the background do not stop automatically and may keep writing files. Closing the Lead stops its running subtasks.
- **It cannot block semantic workarounds.** The Lead cannot directly reopen a task you stopped or open a duplicate with the same wording, but if it starts a new task using completely different wording, the plugin will not recognize it.
- **Budgets have blind spots.** Models without a price in Pi are not counted. Budgets are checked only when a task starts; once one is used up, running tasks and the Lead are not stopped.
- **The Lead's own actions rely on rules, not dialogs.** When the Lead itself commits, pushes, or deletes, the plugin shows no dialog (except for changes to Ensemble's own settings and task records); the Lead decides whether to ask you based on project rules. Overwriting existing in-project files and making payments also rely on the Lead's judgment, so choose a model with reliable judgment for the Lead.
- **It depends on project entry conventions.** The post-compaction re-read reminder activates automatically only when `docs/ai/CONTROL.md` exists; if you use different filenames, specify them in your project rules.

---

## 7. Why These Trade-Offs, and Where Ensemble Does Not Fit

Ensemble does not aim for "zero friction" or "absolute security." It makes deliberate trade-offs against the recurring failure modes of long-term collaboration:

| Core trade-off | What you gain | Cost and boundary you must accept |
|---|---|---|
| **Four-layer decoupling + single project entry** | General rules, personal habits, project red lines, and tools evolve and roll back independently; always-read entries stay lean | Initial setup takes a little time to pin versions, entry points, and local exceptions |
| **Direct Lead delegation + two-tier high-risk gating** | You stop relaying every subtask while keeping final say on high-risk actions | The program will not catch a Lead's bad first-tier judgment; stricter setups must explicitly set "ask me before delegating" |
| **Mistake-prevention guardrails instead of a heavy sandbox** | Lightweight, low barrier, no rigid container environment required | Not strong security isolation—cannot stop actions hidden inside scripts, lingering background jobs, or semantic workarounds; with real models, it has only been tried in small projects |
| **Dual acceptance + non-author review on high-risk work** | Cuts the risk of "process finished, problem unsolved" and author blind spots | Costs an extra independent session's time and budget; models from the same family can still share blind spots, and this is not third-party certification |
| **Adaptive handoff + full records read on demand** | No forced disruption by a fixed compaction counter while facts are clear, and no context bloat from irrelevant history | Depends on the Lead faithfully re-checking primary records after compaction; missing signposts in always-read entries can cause missed reads |

### Where Ensemble Fits—and Where It Does Not

| Good fit for Ensemble | Overkill—or simply not a fit |
|---|---|
| Engineering, system reviews, and long-running research spanning multiple sessions where compaction or handoffs are likely | One-off Q&A, short scripts, or quick drafts finished in a few minutes |
| Work touching source code, important data, or irreversible actions that needs clear permission boundaries and traceable evidence | Low-stakes exploratory experiments you can discard and redo at any time |
| You want final say on goals, red lines, and major trade-offs, without spending energy relaying routine prompts | Unattended black-box autonomy, or high-hazard environments requiring OS-level security isolation |

In short, Ensemble offers **a scalable order for long-term collaboration**: small projects can start with three notes, while complex ones can add independent reviews, frozen handoffs, and the plugin as needed. It cannot replace your judgment or provide absolute isolation, but it keeps your focus on key decisions and leaves a clear trail and a way back whenever work is interrupted, goes wrong, or changes hands.
