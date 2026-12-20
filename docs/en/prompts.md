# Ready-to-Use Prompt Cards

**English** · [简体中文](../zh-CN/prompts.md) · [← Adopt & Upgrade](adopt-and-upgrade.md) · [Handbook](README.md) · [Next: Output Examples →](examples.md)

**Idea:** You state the goal, boundaries, and stopping point; detailed checklists stay inside `ai-sop/` for the AI to read directly. Each card below keeps the essential hard guardrails while requiring only 1–2 bracketed fields.

---

## Adopting in an Existing Project

### Step 1: Read-only audit (zero file changes)
> Send to: **The target project's Lead session**

```text
Run a read-only diagnostic on this project to evaluate whether adopting AI-Collaboration-SOP would help.
Reference rules path: [paste ai-sop/ directory path, or pinned version and commit ID]

First read the README, Collaboration SOP, and PROJECT template at that path, then inspect this project in read-only mode:
1. Inventory our existing entry docs, progress trackers, and decision records. If there is no project history yet, note the real starting point—do not initialize Git or invent history.
2. Where history exists, trace one completed task and one active task along "goal -> decision -> version -> evidence -> next step," and identify the 1–3 concrete gaps hurting handoffs.
3. Recommend minimal changes: what to keep as-is, what to adjust, and what to skip (recommending zero changes is fine if current records suffice).
4. If this project involves research or modeling, check from existing docs only whether experiments trace cleanly to versions, baselines, controls, and counterexamples (do not open raw datasets, model weights, or private logs).

Strictly read-only: do not write files, commit, run project commands, use the network, delegate work, or inspect other projects.
Deliver a concise plan, rollback note, and at most 3 questions that truly need my decision, then stop.
```

### Step 2: Apply approved doc changes
> Send to: **The same Lead session** (keep only the option you approve in each bracket)

```text
I approve the initial documentation changes limited strictly to: [list approved files and edits].
Adoption mode: [reference selected clauses only / copy the verified ai-sop/ snapshot from the approved commit and record version + exceptions outside the package / organize local entry docs only].
Git permission: [do not commit / commit only the approved doc files locally, do not push].

Guardrails: keep stricter local rules, active task briefs, and frozen history intact; do not edit source code, configs, data, or models; do not run tests, training, or real delegations; do not modify the upstream SOP repo.
After editing, check relative links and run paper walkthroughs for both "fresh handoff" and "failed handoff" (label as paper-only, not live runs), then report actual diffs, rollback point, and next step.
```

---

## Inventorying and Resuming a Paused Batch

> **Quick rule of thumb:** If a task ever entered formal `Blocked`, changed worker, changed baseline/scope, or originated under `v3.0.2`, always pick **[new round or successor brief]**—never an in-place resume token. Already-frozen reports go straight to review without issuing a new execution order.

### Step 1: Read-only inventory (no need to upgrade SOP first)
> Send to: **Project Lead session**

```text
Run a read-only inventory of this paused batch so I can decide what to reuse and what to re-run.
Scope: [batch name or task list]

Check each item against ai-sop/COLLABORATION_SOP.md §3.5 using only authorized docs and observable state (mark anything you cannot verify as "unknown"—never guess):
1. Surface any unresolved alerts, revocations, or formal blockers first.
2. For each task/round, list: original rules version and entry, dispatch/claim evidence, actual breakpoint, whether deliverables are frozen and verifiable, and whether prior writers and environments are confirmed stopped.
3. Assess output reuse and worktree reuse separately, then classify each item as: needs check / ready to review / eligible for single-use resume / needs new round / do not restart.
4. State the minimal unblock criteria, next owner, and the single safest item to move forward first.

Strictly read-only: do not write files, delegate work, wake old tabs, or clean up directories. Stop here for my item-by-item decision.
```

### Step 2: Resume one approved item at a time
> Send to: **Project Lead session**

```text
For [project/task/round], I confirm [scope of pause lifted and blocker-resolution evidence] and choose [single-use in-place resume / new round or successor brief].
First re-verify blockers, stopped-writing evidence, old-token status, environment occupancy, and effective permissions within authorized scope:
- If conditions fail, if a formally Blocked round was mistakenly marked for in-place resume, if prior side effects are unclear, or if authorization is missing, stop and report the gap instead of generating an execution prompt.
- If all conditions hold, reply with a complete ready-to-forward kickoff prompt (or single-use resume token) that protects prior evidence and do-not-write paths, and tell me how to verify the first actual result.

Do not send it on my behalf, write files, or move/delete worktrees.
```

---

## Evaluating an SOP Upgrade

### Step 1: Read-only three-way comparison
> Send to: **Lead session of an already-adopted project**

```text
A new version of AI-Collaboration-SOP is out. Please evaluate in read-only mode whether this project should upgrade.
Target release & source: [version + pinned commit ID / path + ai-sop tree ID]

Compare "original upstream -> target version -> our current local setup" per ai-sop/COLLABORATION_SOP.md §3.5 (if our original upstream version is untraceable, mark unknown and do not recommend overwriting):
1. List substantive changes, conflicts with local customizations, and changes that do not affect us.
2. Recommend: defer / selective adoption / full package upgrade next batch / temporary coexistence (keep stricter local rules; if tightened safety rules hit a live risk, flag pausing the risky action immediately).
3. Outline minimal file changes, verification counterexamples for both old and new tasks, and the rollback point.

Strictly read-only: no file writes, commits, network calls, or delegations. Reply here and stop.
```

### Step 2: Apply approved doc switch
> Send to: **The same Lead session**

```text
Approved to adopt [verified target version, source commit, and tree ID] for [effective batch and scope].
Mode: [full package upgrade (replace only ai-sop/ from the approved commit, keep LICENSE, store local notes outside) / selective clauses listed below].
Allowed edits: [list repo paths and edits]; Git permission: [do not commit / commit only approved doc files locally, do not push].

First verify our existing snapshot and rollback point; stop if the baseline drifted or if active tasks still rely on a path about to be overwritten. Preserve old briefs, frozen reports, and stricter local rules; do not edit code/data or delegate tasks.
When done, walk through the first step of one new brief and one old round (if any), then report diffs, unverified areas, and the rollback point.
```

---

## Handing Off the Lead Session

### To the outgoing Lead (prepare handoff)
```text
Let's hand off the Lead role at this safe stopping point. Stop issuing new delegations and stop writing, then prepare a concise handover based on HANDOVER.md:
1. Point to the full roadmap, verified outcomes, uncommitted diffs, submitted-but-unreviewed reports, open risks, and active authorization limits (mark anything unverified as unknown).
2. Flag any unused or uncertain resume tokens.
3. Provide a read-only startup prompt for the incoming Lead (if using a handoff tool, label the tool note and startup prompt separately).
```

### To the incoming Lead (read-only recovery)
```text
I am designating you as the incoming Lead for this project. Recover in read-only mode first—do not delegate or write files yet:
1. Read the project rules entry, control board, and decision log in order, and verify the full roadmap (original goal, completed/current/upcoming stages, deferred commitments, and dependencies).
2. Summarize: current baseline, active authorization boundaries, running and pending-review tasks, open alerts/risks, and the smallest next step.
3. State clearly whether the outgoing Lead is confirmed stopped and which facts cannot yet be verified.
Stop after reporting and wait for me to confirm takeover.
```

---

## Short Everyday Prompts

- **Pressure-test a big idea (single session):** *"I'm considering [idea]. Challenge my assumptions, surface alternatives, and tell me what evidence would change your recommendation. Do not edit files."*
- **Check in a submitted report:** *"[Task ID / round] is submitted. Check alerts first, then verify the frozen report, FROZEN line, and digest, and tell me the findings, uncovered gaps, and what needs my decision."*
- **Audit a worktree before cleanup:** *"Inventory [worktree path] in read-only mode: commits, untracked and ignored files, active processes/editors, and any unique logs to protect. Do not delete anything."*
- **Light stage retrospective:** *"As this batch closes, briefly review four things: my relay burden, cross-session recoverability, parallel cleanliness, and any redundant fields we can delete. Suggest minimal cuts only; don't edit docs yet."*
