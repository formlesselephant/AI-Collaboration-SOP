# Daily Playbook: Lead Hygiene, Parallel Work, Reviews & Machine Load

**English** · [简体中文](../zh-CN/playbook.md) · [← Walkthrough](walkthrough.md) · [Handbook](README.md) · [Next: Recovery →](recovery.md)

Once a project spans multiple weeks, parallel streams, or high-risk changes, this guide collects the four practices you'll reach for most often. Each part stands on its own; see concrete finished artifacts in [Output Examples](examples.md).

---

## 1. Working smoothly with your Lead session

### State your goal directly; let the Lead check first, ask second

You don't need to fill out a questionnaire before every request. The Lead adapts to how clear the task already is:
- **Clear scope and permission** (e.g., *"Update the version string in this doc to `v3.1.0`, nothing else"*): execute directly without unnecessary back-and-forth.
- **Broad goal** (e.g., *"Improve startup speed"*): check existing metrics first, then ask only what changes the approach (*"Do you care about first window paint, or time to first interaction?"*).
- **Major trade-off or rewrite** (e.g., *"I'm thinking of a full rewrite—push back on this plan, don't edit files"*): probe the real bottleneck, compare alternatives, state a recommendation, and explain **what evidence would change its mind**.

You can stop an interview or ask for a draft at any time. Remember: **expressing a preference, skipping a question, or choosing a direction never authorizes editing files, installing tools, or shipping.** When a new request would crowd out existing milestones, the Lead should surface the cost so you can choose; once you make an informed call, it shouldn't re-argue the same point unless facts change.

### Three lightweight anchor files prevent amnesia

Keep durable truth in one place per topic (reuse existing project docs rather than creating parallel trackers):

| Anchor (recommended path) | What lives here | Keep out |
|---|---|---|
| `AGENTS.md` | Project identity, Lead role, pinned rules version/path, standing limits, recovery order | Round-by-round progress, one-off approvals |
| `docs/ai/CONTROL.md` | Stage goals & roadmap links, task queue & dependencies, latest verified receipts, blockers, next action | Full report bodies, raw process lists, complete history |
| `docs/ai/DECISIONS.md` | Choices & rejected options, reasons, source evidence, authorization scope & expiry | Treating suggestions as decisions, reusing spent approvals |

After every formal context compaction or session handoff, the Lead re-reads these three files in order and checks the **full roadmap**—completed, active, and upcoming stages plus deferred commitments—so nothing gets silently dropped.

> Dynamic state (CPU, RAM, running processes, worktree diffs, latest commit) only reflects the last time it was checked. Re-verify before acting.

### Quick confirmation without copy-pasting

When a work unit finishes, the Lead summarizes outcomes, open risks, and the single most useful next step. Only when your decision, approval, or relay is actually needed does it include a short prompt and ask: *"Proceed with the prompt above?"*

Within the same session, replying `Y`, `yes`, `confirm`, `continue`, or `OK` confirms the **single latest active proposal**—no need to re-paste it.
- **Added limits apply:** *"OK, but check only the rules entry"* narrows the scope and proceeds if the remaining work is self-contained. *"OK, and push it too"* adds an unauthorized action—never bundle it in.
- **No blind keyword matching:** `OK` inside pasted logs or *"don't continue yet"* is not approval. If two mutually exclusive options are on the table, the Lead asks which one you want.
- **Approving draft text ≠ dispatching work:** Approving a kickoff prompt meant for another session only approves the wording—it doesn't mean the other session received or started it.

### When should the Lead hand off?

New adoptions default to **adaptive handoff**:
- **Re-verifying truth after compaction is mandatory; switching sessions is not.** If decisions, baseline, permissions, and the full roadmap verify cleanly and reasoning stays steady, keep going across multiple compactions.
- If the Lead starts repeating answered questions, reviving rejected ideas, or reaches a clean stage boundary where handing off is cheaper than carrying risk, it should proactively suggest handing off and prepare a handoff summary plus a read-only startup prompt for your approval.
- If key facts or authorizations cannot be recovered, stop affected actions and flag it immediately—even if compaction hasn't happened yet.

<details>
<summary>Optional: strict compaction-limit policy (for projects opting into hard stops)</summary>

Projects that explicitly adopt a strict limit (existing stricter rules are never relaxed automatically on upgrade) add hard stops on top of the checks above. Count only **formal summary compactions actually applied** to the same Lead session (exclude previews, skipped/failed compactions, read-only rewinds, tool-output archiving, and bookmarks):
- **After 1st:** Re-read the three entries and re-verify facts and permissions for the next action.
- **After 2nd:** Re-verify, stop issuing new task delegations, prepare a handoff snapshot at a safe stopping point, and switch before the 3rd.
- **Count unknown:** Pause new delegations while checking available session records; if still unknown, prepare a manual handoff.

See [Collaboration SOP §2](../../ai-sop/COLLABORATION_SOP.md).

</details>

---

## 2. Dashboards and quiet human interfaces

When several tasks run together, the Lead may maintain an optional [Dashboard](../../ai-sop/templates/DASHBOARD.md) (see finished examples in [Output Examples · Example 2](examples.md#example-2-multi-task-dashboard-active-quiet-and-urgent)). Following [Design Guide](../../ai-sop/DESIGN.md):

- **Separate work progress from your attention:** Queued work and Lead reviews stay quiet; highlight `🟡` only when *you* need to decide, approve, or dispatch. For urgent dangers, notify you directly in chat first, then pin `🔴` at the top.
- **Be honest with progress counts:** Always state what is being counted and its denominator (e.g., *"1 / 5 accepted in this group"*), never mix *submitted* with *accepted*, and include a verification timestamp—a dashboard is an event-driven snapshot, not live telemetry.
- **Prevent duplicate dispatch:** Show a copyable kickoff prompt only for tasks verified open and confirmed un-dispatched; remove it as soon as the task goes out or conditions change.

---

## 3. Parallel work and local machine load

### Four questions before opening another session

1. **Does Task B depend on an undecided answer from Task A?** Lock the interface first instead of implementing incompatible assumptions in parallel.
2. **Could both sessions write to the same place?** Two read-only reviewers can share one pinned revision as long as their report folders are separate. Code writers need dedicated worktrees, branches, and caches, merged serially by one integrator.
3. **Will they compete for the same machine or external state?** Separate folders still share CPU, GPU, unified memory, thermal headroom, audio devices, and accounts.
4. **Should they see each other's conclusions?** Keep independent reviewers isolated until both reports are frozen; share confirmed specs upfront when implementing together.

### Plan the whole stage, refill by event

List every deliverable, review, and integration step for the stage in your control board—you don't have to launch them all at once.
- **Review as reports arrive:** As soon as one frozen deliverable lands, check alerts and review it without waiting for the rest of the batch.
- **Verify four resources separately:** **Queued plan**, **active sessions**, **compute windows**, and **exclusive write scope** never imply one another. Finishing a pure doc check frees no compute window; finishing model training while the worker writes its report may free the compute window (once confirmed) without transferring write ownership. A silent or disconnected session is never proof that a resource is free.

<details>
<summary>Advanced: shared launch root for a batch & pre-registered expectations</summary>

For static document checks or research, tasks in the same stage may share one launch directory and a fixed shared rules file while still creating `r1/` exclusively inside each task's own subfolder. The Lead provides independent verification digests (such as a SHA-256 over the raw bytes of the shared rules and task brief in fixed order) in the short kickoff prompt; even if listing direct names inside a task's own folder is allowed, enumerating the stage root or peeking at sibling tasks is forbidden. Before reusing a window, verify the prior task met exit criteria and open a blank context (e.g., `/new`). See [Collaboration SOP §3.1](../../ai-sop/COLLABORATION_SOP.md).

</details>

### Local load levels (`LOAD-0`–`5`)

Load levels govern scheduling only—**they never grant file, tool, or data permissions.** Full rules live in [Resource Policy](../../ai-sop/RESOURCE_POLICY.md).

| Level | Typical work | Scheduling rule |
|---|---|---|
| `LOAD-0` | Planning, static review, light handoff docs | Safe in parallel; avoid sweeping scans of unrelated files |
| `LOAD-1` | Light edits, short scripts, small lookups | Safe in parallel when write sets and dependencies don't overlap |
| `LOAD-2` | Builds, routine tests, sanitizers | Limit concurrency by free RAM/load; keep caches and configs separate |
| `LOAD-3` | Heavy training, large experiments, parameter sweeps | Coordinate upfront; default to one heavy run, never overlap with benchmarks |
| `LOAD-4` | Comparable latency, throughput, or power benchmarks | Exclusive window—pause builds, training, and scans; mark confounded runs and re-run quietly |
| `LOAD-5` | Real hardware devices, installs, system state changes | Authorize scope explicitly and hold exclusive device access; pause if the user is using the device |

---

## 4. Reviews and independent evidence

The Lead is not a message forwarder. When reviewing any significant deliverable, verify baseline, `FROZEN` footer, and digest first, then separate three checks (full spec in [Review & Evidence SOP](../../ai-sop/REVIEW_SOP.md)):

### Three non-interchangeable checks

- **Resource & data safety:** On failure or cancellation, are originals and active resources intact?
- **Functional correctness:** Does actual output match an independent reference?
- **Last valid intent:** After switches, late completions, or retries, is the system using, showing, or exporting the version you selected *last*?

Always ask the sharpest counterexample question: **"If the bug I worry about most were still present, would this verification actually fail?"**

### Non-author review for high-risk increments

Any change that could cause data loss, privilege leaks, false approvals, or distorted conclusions (including edits to test assertions or workflow rules) requires a **non-author reviewer** to inspect the actual diff and updated assertions before acceptance. Check **oracle independence** separately: swapping the reviewer doesn't help if the new reviewer copies the same formula from the implementation.

### Evidence types (`E0`–`E6`)—a map of limits, not a score

| Type | What it establishes | What it cannot prove alone |
|---|---|---|
| `E0` Hypothesis | A plausible path or explanation to test | That the defect actually occurs |
| `E1` Spec / literature | Contract requirements or theoretical basis | That local code conforms |
| `E2` Source / proof | Reachability, order of operations, invariants | Real-world frequency |
| `E3` Isolated synthetic run | Reproducible behavior on constructed inputs | Representativeness on natural data |
| `E4` Offline real material | Results on authorized data / pinned model | Live device or other population behavior |
| `E5` Target system test | Observed behavior on specific device & revision | Universal guarantee across platforms |
| `E6` User experience | Subjective fit for the user's task | Memory safety, causality, or statistical significance |

Always separate **"Did this task finish cleanly?"** from **"Is the user's original goal solved?"** An investigation can be `Accepted` while clearly flagging that the product goal is still unmet.
