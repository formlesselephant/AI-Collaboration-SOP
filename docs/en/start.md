# Quick Start

**English** · [简体中文](../zh-CN/start.md) · [Handbook](README.md) · [Next: Walkthrough →](walkthrough.md)

You do not need to learn every rule upfront or install any plugin. Pick the lightest level that fits your project right now.

---

## 1. Plain Q&A or Brainstorming (Zero Setup)

If you only want to discuss ideas, compare options, or think through a problem, **do not copy `ai-sop/` and do not create any files**. Just state your goal and off-limits areas in one chat. Want the AI to challenge your assumptions? Say *"dig into the requirements first—don't implement yet."*

---

## 2. Lightest Setup for a Small Project (One Owner + One AI Session)

For everyday explanations, drafts, or small edits, **skip the adoption form and skip task folders**.

1. Have the AI read only two parts of the [Collaboration Rules](../../ai-sop/COLLABORATION_SOP.md): Section 1 (who decides what), and item 4 under "主动分工与阶段队列" in Section 2 (what always requires your approval). If the rules package is not in your project, give the AI the file path or paste those two parts.
2. Write down three things in an **existing note or README** in your project:
   - which rules you adopted and where they came from;
   - key decisions and rejected options;
   - which files a fresh session should read first.
3. When you only switch AI tabs (same owner, no parallel writes), use the **5-item short handover** at the top of [HANDOVER.md](../../ai-sop/templates/HANDOVER.md).

Copyable kickoff for your Lead (fill in every `[...]` first—do not run as-is):

```text
Act as the Lead session for [Project Name].
First, check the project root, rules entry, and existing decisions in read-only mode—do not edit any files. The collaboration rules are at [file path, or "pasted below"].
Ask only questions that affect direction, scope, or hard limits.
Get my approval before: writing files; deleting or overwriting anything hard to recover; committing, pushing, or releasing; sending anything out; using credentials or payments; reading or writing files outside the project; changing global config.
Report what you see and suggest the first step.
```

This prompt is stricter than the default rules: it asks before writing any file. Once you are comfortable, remove "writing files;" to let the Lead work on its own.

---

## 3. When You Need Delegation or Independent Review (Multi-Session)

Use full multi-session tasks only when you need parallel edits, a non-author review of a high-risk change (having a fresh AI that did not write the change check it), or independent verification.

### 1. When the Lead has a delegation tool (no manual relay)

Inside the project, the Lead decides and starts in-plan tasks directly—no copy-pasting for you. It asks you first only for sensitive or high-risk actions (deleting or overwriting hard-to-recover files, committing/pushing/releasing, sending data out, using credentials or payments, touching files outside the project, or changing global config)—unless you gave standing approval. If a subtask hits such an action midway, it asks the Lead first; the Lead asks you only if it judges the risk too high.

### 2. When there is no delegation tool, or you want a different tool (manual relay)

If your tool cannot launch subtasks, or you want a different AI tool for an independent review:

1. Ask the Lead to prepare a read-only review brief pinned to the current version, and give you the task ID and kickoff prompt.
2. Spend 10 seconds checking three things before forwarding: Does it ask *your* real question? Are write limits tight (no source edits, only writing its own report)? Does it clearly state where to report and stop if anything looks wrong?
3. Open a fresh tab and paste the kickoff prompt. A brand-new session must see its role, exact version to verify, read-only first step, and failure exit right in that first message.
4. Once the reviewer freezes its report and stops writing, tell the Lead *"Task X round 1 is submitted—check alerts first, then review."* No need to paste the long report.

> See [Walkthrough](walkthrough.md) and [Prompt Cards](prompts.md) for complete copyable prompts.

---

## 4. When is it safe to close a worker session?

Check all four before closing a tab:

1. **Delivery confirmed:** The Lead confirmed receipt of the frozen report (or the brief explicitly lets the worker exit right after freezing).
2. **Writes and background jobs stopped:** The worker confirmed it stopped writing and left no background process running.
3. **No unique unsaved conclusions:** Nothing important lives only in that chat history without being saved to a file.
4. **Keep the handoff files:** Closing a tab is **not** permission to delete handoff folders or temporary worktrees.

> **Important:** **Closing a tab does not prove writes or background jobs stopped**, and never justifies taking over or deleting a directory.

---

## 5. Honest Validation Scope

- Tested once in a real, small, brand-new project.
- Not yet tested in an existing project with history; see [Adopt & Upgrade](adopt-and-upgrade.md) before bringing it into a legacy repo.
