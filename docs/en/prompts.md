# Prompt Cards (Ready to Copy)

**English** · [简体中文](../zh-CN/prompts.md) · [← Walkthrough](walkthrough.md) · [Handbook](README.md) · [Next: Daily Playbook →](playbook.md)

Every card is a standalone code block so copying never brings `>` quote bars. **Replace every `[...]` placeholder before sending—never run unfilled templates.**

---

## Deep-Dive First, No Edits Yet (Zero Setup)

```text
Hold off on editing or creating any files for now.
My goal is [one sentence on the problem to solve], and my hard limits are [off-limits areas].
Challenge my assumptions first and ask only questions that change direction, scope, or trade-offs. If you see a simpler approach or a real flaw, say so directly.
I can skip or stop anytime. Once clear, give me your recommendation and trade-offs, then wait for my call.
```

## Lightest Kickoff for a Small Project (One Owner + One AI)

```text
Act as the Lead for [Project Name]. This is a small solo project—skip task folders and the full adoption form.
Step 1 is read-only: check the repo root, existing decisions, and the Collaboration Rules (at [file path, or "pasted below"]; read only Section 1, and item 4 under "主动分工与阶段队列" in Section 2) without editing files.
Then record three things in [existing notes/README path]: which rules we adopted, key decisions, and what a fresh session reads first.
Make only approved edits. Ask me before: deleting or overwriting anything hard to recover; committing, pushing, or releasing; sending anything out; using credentials or payments; reading or writing files outside the project; changing global config. Report what you see and suggest the first step.
```

## Adopting in an existing project

```text
Evaluate in read-only mode adopting Ensemble in [Project Name] without editing any files yet.
Check four things:
1. Rules vs. local habits: compare the current project setup against the target rules; list the smallest safe changes and local constraints to preserve.
2. Lead behavior: verify our entry file makes the Lead check alerts first, distinguish "keep going / need decision / done," and start in-plan tasks directly when a delegation tool is available.
3. Personal preferences entry: if we plan to use preferences, check whether our entry file includes the "read adopted personal preferences" line.
4. In-flight work: list active or paused tasks and confirm adoption will not silently alter them.
Strictly read-only this turn—no file writes, no delegations, no config changes. Present the smallest adoption plan and rollback path, then stop.
```

## After approving the adoption plan: apply docs only

```text
I approve the adoption plan above. Apply the documentation changes only.
Edit only these approved files: [list of approved files]. Do not touch code, config, or data, and preserve all my uncommitted changes.
When done, [commit locally, do not push / do not commit yet]. If anything requires touching files outside this list or expanding scope, stop immediately and ask me.
Finish with a quick check: without reading past chat history, could a fresh session read only the project files and tell where we are, what is off limits, and what comes next? Report the changed files and check result, then stop.
```

## Evaluating a rule upgrade

```text
Evaluate in read-only mode upgrading [Project Name] from [old version, e.g. v4.2.0] to [target version, e.g. v4.3.0].
Check four things:
1. Rule diffs: compare the original snapshot, target snapshot, and local habits. If you find "same ID, different text" (same version label, locally edited text), flag it and stop—do not overwrite.
2. Personal preferences entry: check whether our entry file includes the "read adopted personal preferences" line—otherwise old copies will not find them.
3. Lead behavior and prior choices: check how the new rules affect existing decisions, local exceptions, and default delegation without overturning prior choices for no reason. In the new version the Lead starts tasks directly by default; ask me whether to keep the old behavior, and if so, add "ask me before starting tasks" to our project rules.
4. In-flight or paused tasks: list active rounds and writers; swapping docs is never a resume order.
Strictly read-only this turn—no file writes, no delegations, no config changes. Present the smallest upgrade steps and rollback path, then stop.
```

## Manual-Relay Independent Review Kickoff (Only When No Tool or Switching Tools)

> When the Lead has a delegation tool, it launches in-plan project reviews directly—you do not need this card.

```text
You are delegated as the sole [Role, e.g. Auditor AUD] for [Task ID / Round] (project [Project Name], Lead: [Lead ID], target revision: [full commit or data version]).
Step 1 is strictly read-only: confirm this is [project root], verify the target revision, and read [trusted rules entry] plus [task brief path]. Do not create folders or write any files until all checks pass.
Once verified, create [round output folder] exclusively (if it exists, stop immediately—never reclaim or rename). Report-write permission covers only STATUS.md and REPORT.md inside it; the subject is read-only—never edit source code, run unauthorized tests, go online, or delegate subtasks.
If the revision mismatches, the folder exists, permissions are unclear, or work is interrupted, report in chat and stop. On urgent risk, alert in chat immediately before finishing (alert before delivery). Freeze REPORT.md (with the FROZEN final line), log its digest, a system-clock timestamp, and Submitted in STATUS.md, then stop writing.
```

## Paused-batch inventory and recovery

```text
Run a read-only inventory of paused batch [Batch ID] and return one scannable table:
- Check for open red alerts first;
- List task/round, original rules, reusable outputs, and worktree/stopped-writing status (write "unknown" if unverified—closing a tab never proves writes stopped);
- Keep "dispatch status unknown" separate from "confirmed dispatched, claim unknown," and mark BOTH as never re-dispatch;
- Separate items ready to review now, items needing a new round, and items needing verification.
Strictly read-only—launch no tasks and delete nothing. Suggest the first move and stop.
```

## Five-Item Short Handover (Switching AI Tabs Only, Same Owner)

> Do not use this short form if another session is still writing, tasks are in flight, or alerts are open—use the full handover snapshot instead.

```text
Take over as Lead for [Project Name] in read-only mode first (switching AI tabs only; same owner; confirmed no parallel writes, no in-flight delegations, and no open alerts).
1. Read first: [entry, status, and decisions paths]
2. Where we stopped: [progress, next step, decisions waiting on me, and basis confirming no other session is editing]
3. Off limits: [hard limits and no-write areas]
4. Withdrawn or deferred: [rejected/paused options not to resurrect]
5. Still unknown: [unverified items]
Report what you verified and suggest the next step; wait for my confirmation before acting.
```

## Changing Lead: send to the outgoing Lead

```text
I am handing off the Lead role for [Project Name]. Stop delegating immediately and stop all writing except the full handover snapshot, which goes to [snapshot path].
List every item separately: in-flight tasks, open alerts, unused resume tokens (mark all paused), unique conclusions still only in chat, and uncommitted changes.
Verify whether background processes and writes have stopped; write "unknown" for anything you cannot confirm—do not guess.
Finish with a ready-to-send read-only kickoff prompt for the incoming Lead (if using a handover tool, add its note separately and label where each goes), then stop.
```

## Changing Lead: send to the incoming Lead

```text
I am appointing you as the new Lead for [Project Name]. Start in read-only mode (see [rules and handover snapshot paths]); wait for my confirmation after your check—do not delegate or write until then.
List the target revision, current permissions, in-flight tasks, submitted but unreviewed reports, open risks, and your suggested next step.
Call out separately whether the outgoing Lead has truly stopped delegating and writing, and what you still cannot verify (mark unverified items "unknown").
Do not use any old resume tokens from the outgoing Lead until takeover is confirmed and their status is verified. Stop and wait for my confirmation.
```

## Cleaning up temporary worktrees

```text
Run a read-only inventory of temporary worktrees to clean up in [Project Name]. Return a checklist only—do not delete, move, or kill anything; wait for my item-by-item approval.
Exclude the main long-lived worktree and anyone else's folders. For each temporary worktree, list:
1. Path, branch, and current revision (commit ID);
2. Who is still using it (processes, terminals, editors, or active tasks; write "unknown" if unverified);
3. Uncommitted changes, untracked files, and `.gitignore`d files;
4. Any unique logs or evidence that must be kept;
5. How you will back them up outside the tree and independently verify they restore cleanly.
Stop after the checklist and wait for my item-by-item approval.
```

## Prompt the Lead for a retrospective

```text
Run a quick retrospective on [this piece of work / this stage]. Propose only—do not write files or send anything out.
Answer three questions: where did we waste effort, which practice should change or be removed, and what is worth keeping? Also check whether the last change I approved has helped. At most three points, each tied to something that really happened.
For any suggestion, state what happened, the impact, the smallest change, and what would show the change was wrong; look to cut or shorten before adding.
If nothing needs changing, say so directly without padding. Wait for my decision.
```
