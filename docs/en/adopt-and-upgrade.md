# Adopting, Upgrading, Rollback & Retrospectives

**English** · [简体中文](../zh-CN/adopt-and-upgrade.md) · [← Recovery](recovery.md) · [Handbook](README.md) · [Next: Prompt Cards →](prompts.md)

This workflow is built for gradual adoption and quiet coexistence—you don't need to rewrite existing project docs, and you never have to upgrade just because upstream ships a new version.

---

## 1. First-time adoption: start from where the project actually is

- **Brand-new project with no history:** Don't initialize Git or build empty scaffolding just to adopt the SOP. Write down four basics: project goal, first deliverable and success bar, long-lived Lead, and what is off limits.
- **Existing repo with working habits:** Use the **two-step adoption flow** (copy from [Prompt Cards · First-Time Adoption](prompts.md#adopting-in-an-existing-project)):
  1. **Read-only audit first:** Have your project's Lead trace one completed task and one active task through existing docs to spot real handoff gaps. Keep any roadmap, decision log, or experiment tracker that already works; if current records suffice, zero changes is a valid outcome.
  2. **Apply only approved doc edits:** Touch only the approved documentation scope—leave source code, data, configs, and active tasks alone. When pinning a full snapshot, copy only [`ai-sop/`](../../ai-sop/README.md) (14 files, preserving its [MIT license](../../ai-sop/LICENSE)) from an approved commit, and record version, source commit, tree ID, active scope, and local exceptions outside the package.
- **Project with paused tasks already in flight:** Inventory them via [Recovery](recovery.md) first—never overwrite old task briefs with new templates.

> **Keep boundaries clean:** Never use the upstream SOP repository as a workspace for your application, and keep proprietary source, private paths, and raw experimental data inside your own project.

---

## 2. How to tell whether the workflow is actually helping

Try one low-risk task first, then two independent tasks once handoffs feel smooth. At wrap-up, have the Lead review four plain questions (no extra scorecard needed):

1. **Is your effort lower?** Did you mostly pass task IDs and make clear calls, or did you end up shuttling long reports again?
2. **Is it truly recoverable?** Without old chat transcripts, can someone find the target revision, evidence, uncovered gaps, and next step?
3. **Did parallel work stay clean?** Any duplicate claims, overwritten files, leaked conclusions, or machine contention?
4. **Where is the bloat?** Which field never helped a decision? What was written twice? Cut it.

### When to stop adding process
Once a fresh worker can finish authorized work independently, the Lead can verify the result, and you can read the decision cleanly—**stop adding ceremony and use it.** Don't build an orchestration daemon for hypothetical future scale.

Only consider lightweight automation if retrospectives repeatedly flag the exact same mechanical bottleneck *and* shorter prompts or fewer duplicate files couldn't fix it.

---

## 3. Do you have to upgrade when upstream releases a new version?

**No.** Projects can defer, borrow a single improvement, or upgrade cleanly before the next batch. If only the handbook changed and the `ai-sop/` tree ID stayed the same, there is nothing to re-copy.

When you do want to evaluate a release, send [Prompt Cards · Upgrade Evaluation](prompts.md#evaluating-an-sop-upgrade) to your **project's Lead** for a three-way read-only comparison (your original upstream snapshot → target release → local project practice):

| Option | When it fits | Key guardrails |
|---|---|---|
| **Defer** | Original snapshot is unknown, rollback point is unclear, or entry paths conflict | Keep current setup and note when it's worth re-evaluating. |
| **Selective adoption** | You only need specific improvements or already have local equivalents | Update only approved clauses and note trade-offs/dependencies (e.g., don't cherry-pick resume tokens while skipping admission and blocker rules). |
| **Full upgrade next batch** | Snapshot, compatibility, and rollback point are verified | Keep `ai-sop/LICENSE` and stricter local rules; update version/batch metadata outside `ai-sop/`; active tasks finish under their original brief. |
| **Temporary coexistence** | Old tasks must finish under old rules while new tasks adopt the new version | Pin each round to its own active entry path; don't switch if the host always loads conflicting instructions together. |

> If a new release tightens a safety constraint that affects a live risk in your repo, pause the risky action and alert yourself right away—don't wait for a version switch.

---

## 4. Rolling back safely if an upgrade causes conflict

If switching doc entries causes an active old task to read new rules by mistake:
1. **Pause affected new delegations and preserve state:** Verify which old and new tasks were already sent, which version they read, and what changed; keep entry paths intact for dispatched tasks that haven't reported back yet.
2. **Roll back minimally once authorized:** Restore only the approved old rules and entry paths while preserving later user edits and any version needed by post-switch tasks. For committed changes, revert with a **new commit**—never hard-reset the workspace or discard project work.
3. **Verify both sides before resuming:** Walk through the first step of both an old round and a new round to confirm entry paths, permissions, and handoff routes. A clean rollback is not an automatic go-ahead to restart—resume tasks individually via [Recovery](recovery.md).
