# Quickstart: From One Grounded Session to Independent Checks

**English** · [简体中文](../zh-CN/start.md) · [Handbook](README.md) · [Next: Walkthrough →](walkthrough.md)

You don't need a multi-tab workflow on day one. Start by making a **single long-lived session** reliable across restarts and context compaction; add a second session only when a task calls for an independent pair of eyes.

---

## 1. Start with one long-lived session

Whenever a project lasts longer than a single sitting, designate one **Lead session** and keep three small pieces of truth in project files rather than chat history:

1. **Rules entry** (e.g., `AGENTS.md`): what the project is, standing limits, and what always requires your approval.
2. **Control index** (e.g., `docs/ai/CONTROL.md` or an existing roadmap): stage goals, active work, and what comes next.
3. **Decisions and constraints** (e.g., `docs/ai/DECISIONS.md`): what you chose, what you ruled out, and why.

> Already have equivalent docs? Reuse them—no need to create duplicate files. See [Output Examples](examples.md) for what a lightweight three-file setup looks like.

A short opening message gets the Lead working this way:

```text
Act as the long-lived Lead session for this project, responsible for planning, reviewing evidence, and keeping our tracking docs accurate.
Start by reading our existing docs and rules in read-only mode—do not edit files or run project commands yet.
If a goal is underspecified, check existing records first and ask only the questions that actually change the direction.
```

**Using only this part is a complete workflow.** After context compaction or in a fresh tab tomorrow, having the Lead re-read those three files and check current workspace state keeps work continuous without re-explaining the project.

---

## 2. When is a second session worth opening?

Keep clear, low-risk tasks inside your Lead session. Open a separate short-lived session when either applies:

- **You want an unbiased check**—auditing data safety before a release, spotting gaps in your tests, or getting a non-author review on a high-risk diff.
- **The investigation is noisy**—long logs, trial-and-error debugging, or side experiments that would crowd out your main planning chat.

---

## 3. Run your first two-session review in 4 steps

### Step 1: Ask the Lead for a focused task brief

Give the Lead your question and ask it to prepare the task brief and kickoff prompt:

```text
I want to verify whether clicking Cancel during a same-name file export could delete the original file.
Prepare a static review brief pinned to the current revision: source code read-only, no edits, no running the app.
Send me the task ID and the kickoff prompt for the reviewer, then pause.
```

Before forwarding anything, spend 10 seconds checking three things: Is it asking *your* question? Are permissions tight? Is the completion bar clear?

### Step 2: Check what a clean kickoff prompt looks like

A good kickoff prompt stays concise—don't duplicate the entire brief—while being explicit about **first-step read-only checks, when creating files is allowed, and where failures go**:

```text
Act as Reviewer (AUD) for DEMO-AUD-001/r1 against baseline demo-17.
First, verify in read-only mode the repo path, applicable rules, and brief at handoffs/DEMO-AUD-001/BRIEF.md,
then confirm baseline demo-17 using only the read-only checks allowed in the brief. Do not create folders or write files before checks pass.
Once verified, exclusively create handoffs/DEMO-AUD-001/r1/ and write only STATUS.md and REPORT.md; keep source code read-only.
If the baseline mismatches, the folder already exists, or permissions are unclear, stop and tell me in chat only. Report serious risks such as data loss immediately without waiting for the report.
When finished, freeze REPORT.md, record its digest and Submitted in STATUS.md, and stop for me to notify the Lead.
```

### Step 3: Paste the kickoff prompt into a fresh tab

Open a clean session and paste the prompt verbatim. **Don't carry over the Lead's guesses or old chat**—independent judgment relies on a clean starting point.

Depending on your setup and authorization, the brief picks one of two delivery modes:

| Delivery mode | Best for | How handoff works |
|---|---|---|
| **Report file (recommended)** | Long reviews or research when both sessions share a trusted folder | Source stays read-only; once admission checks pass, the worker exclusively creates its round folder and writes only `STATUS.md` and `REPORT.md`. No copy-pasting long text. |
| **Chat-only (strictly read-only)** | Zero-write tasks or sessions without a shared folder | Zero files written. The worker delivers the full frozen body (including its final `FROZEN` line) in chat, with integrity info outside the body. You keep and relay the full reply. |

> **Strictly read-only note:** If neither side can independently verify the integrity of the delivered text (e.g., paraphrased, truncated, or lacking both a digest and an immutable reference), treat it as an **unverified draft**—do not mark it `Submitted` or formally accept it. Keep the original session open until you agree on an authorized verification path, without writing files unasked.

<details>
<summary>Optional: recording pre-start check failures in a status file</summary>

By default, if a worker catches a wrong repo, mismatched revision, or existing folder before passing admission checks, it stops and warns you in chat. For larger batches, a project may explicitly authorize pre-admission status writeback as defined in [Collaboration SOP §3.2](../../ai-sop/COLLABORATION_SOP.md). Skip this when starting out.

</details>

### Step 4: Hand back the ID and review choices

- **Normal finish (file mode):** A single line back to the Lead is enough:
  ```text
  DEMO-AUD-001/r1 is submitted. Check alerts first, then verify the report, FROZEN line, and digest, and tell me the findings and what needs my decision.
  ```
- **Blocked (`Blocked`):** Don't debug it yourself—relay the task ID, round, and blocker facts straight to the Lead.
- **Urgent risk:** Don't wait for the final report. Relay the task ID, action to stop, and reason right away, and notify any affected sessions to pause.

---

## 4. When is it safe to close a worker session?

You can safely close the worker tab once both hold:
1. Baseline, findings, limits, any changes, reproduction/check paths, remaining resources, and open items are accounted for, with no lingering background processes;
2. The Lead has confirmed receipt of the complete deliverable (or the brief explicitly allows exit after frozen submission and the deliverable can be verified independently).

- **Chat-only reminder:** If the only complete copy lives in chat, keep that tab open until the Lead confirms receipt and preservation.
- **Closing ≠ deleting:** Closing a tab or accepting a task never authorizes deleting its worktree; check [Recovery](recovery.md) before cleaning up.
- **Pausing everything:** Telling only the Lead to pause does not stop other active windows. Notify each running worker directly first, then have the Lead verify who stopped and whether processes remain.

---

## 5. Three principles behind the system

1. **You can switch sessions without losing the evidence.** Make sure the next person can find the original evidence. In a strictly read-only task, don’t write files. If the only complete reply is in the current session, keep it open.
2. **Effective permissions are a four-way intersection:** **Your explicit authorization ∩ Project rules ∩ Task brief ∩ Current role.** When rules conflict or anything is unclear, the stricter limit wins and the session stops to ask. Handbooks, templates, and chat history never grant permission on their own.
3. **Technical acceptance ≠ approval to ship or delete.** `Accepted` means a deliverable met its task brief with solid evidence—separate from product approval, merging, or deleting environments.

### Plain-English glossary

| Term | Practical meaning |
|---|---|
| **Baseline** | The exact pinned commit, dataset, or model everyone inspects |
| **Frozen (`FROZEN`)** | A finalized report that will not be edited again; revisions go into a new round (`r2`) |
| **Worktree** | A separate directory for editing code—isolated files, *not* isolated CPU, RAM, or hardware |
| **Technical acceptance (`Accepted`)** | The task deliverable is verified against its brief; separate from release approval |

---

## Next

- See a complete review round with real files and dialogue → [Walkthrough](walkthrough.md)
- Browse concrete finished examples of docs and dashboards → [Output Examples](examples.md)
- Copy ready-to-use prompts for your own repo → [Prompt Cards](prompts.md)
