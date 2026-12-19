# AI-Collaboration-SOP

**English** · [简体中文](README.zh-CN.md)

**Manage multiple AI sessions without having to reconstruct a project from chat history.**

Give one session responsibility for planning and review. Give each short-lived session a focused question, a fixed version to inspect, and clear limits on what it may change. When a session ends, the next one can pick up from the evidence it left behind.

This is a set of working agreements and Markdown templates for software, research, and product work. There is no service to install. The [handbook](docs/README.md), [rules and templates](ai-sop/README.md), and [version notes](CHANGELOG.md) are currently in Simplified Chinese. You can try the English prompt below on its own.

## Try a read-only handoff check

Send this to the lead session **in your own project**. If you already have a lead, use that session. You don't need to copy the templates first.

```text
Could a new AI session pick up this project tomorrow without reading our chat?

First check the project's rules and what I have authorized you to do. Read only
approved project documents. Pick one completed task and one task in progress.
For each, point to the goal, decision, input version, evidence, and next step.
If you can't find an example or a record, say what's missing.

Identify the single biggest obstacle to handing off the work. Cite the evidence
and suggest the smallest useful change. Recommend no change if the records suffice.
Reply here only. Do not write files, commit, use the network, run project commands,
assign work, or access other projects.
```

If one session can do the work and check it, keep it there. When you need an independent judgment, try one low-risk assignment before running several in parallel.

| Where are you starting? | What to do next |
|---|---|
| New project, no task history | [Start with one task](docs/01-start.md). State the question, what is off limits, and how you will check the answer. |
| Existing project, first adoption | [Assess before adopting](docs/adoption-brief.md). Keep what works, then approve specific changes. |
| Already using some or all of the rules | [Compare versions](docs/upgrade-brief.md). Check the old rules, the proposed update, and your local changes. Deferring is an option. |

## Two reviews can be right and a release can still be unsafe

Suppose an export tool is replacing an existing file. You ask, **“If I cancel the export, could I lose the original?”** Two sessions independently inspect the same revision.

| Reviewer | Finding |
|---|---|
| A follows the file operations | The tool deletes the old file before moving the new one into place. An interruption between those steps could leave no file at the destination. |
| B checks the Cancel button and tests | The button is disabled during replacement. The tests cover cancellation only before writing starts. |

The lead can accept both reports and still recommend pausing same-name exports. **Clicking Cancel and interrupting a write are different failure modes.** The next decision is whether to authorize a test with disposable files. Nobody needs to risk a user's original to settle the question.

This [fictional walkthrough](docs/03-example.md) illustrates what to preserve: the revision, both findings, the review decision, and the question that remains open.

## How a handoff works

```mermaid
flowchart LR
    U["You set the scope"] --> L["Lead defines tasks and checks"]
    L --> A["Reviewer A"]
    L --> B["Reviewer B"]
    A --> R["Lead reviews evidence"]
    B --> R
    R --> D["You decide what happens next"]
```

The arrows show responsibility, not automatic messaging. If file handoffs are authorized, each reviewer writes only to their assigned location. You can usually pass the task ID back to the lead. **Strictly read-only means no files at all**: save and relay the full reply instead. Report urgent risks immediately. Shared files do not enforce access control or start, monitor, or stop sessions.

| Question | Reference |
|---|---|
| Who can change what? How do we avoid duplicate work or recover after a disconnect? | [Collaboration rules](ai-sop/COLLABORATION_SOP.md) · [Design](docs/02-architecture.md) · [Recovery](docs/05-recovery.md) |
| What could the tests miss? Is there an independent check on a research result? | [Review and evidence](ai-sop/REVIEW_SOP.md) |
| Can builds, training, and benchmarks share a machine? | [Resource policy](ai-sop/RESOURCE_POLICY.md) · [Parallel work](docs/04-parallel.md) |
| What belongs in a task brief, report, or handoff? | [Project checklist](ai-sop/templates/PROJECT.md) · [Templates](ai-sop/templates/) |

## Version and evidence

**[v3.0.2](CHANGELOG.md) is a release candidate, not a published release.** Headings marked v3.0 refer to the compatible series. Earlier use covered file handoffs during static reviews. It did not establish that urgent warnings always arrive, a lost session can always be recovered, or the workflow works for multi-branch integration, research validation, or isolated benchmarks.

Use only the rules you need. For a complete snapshot, copy just [`ai-sop/`](ai-sop/README.md), including its [license](ai-sop/LICENSE), from an approved commit. Compare any existing copy before replacing it. Record the version, source commit, package tree ID, adopted scope, and local exceptions **outside** the package. Keep stricter project rules. Do not auto-update or switch rules mid-task.

<details>
<summary>Verify a complete, committed snapshot with Git</summary>

Run each pair in the indicated repository only if authorized. This example assumes the source `HEAD` is the approved commit and the destination uses `docs/standards/ai-sop/`. Substitute your actual path.

```bash
# Source repository
git rev-parse HEAD HEAD:ai-sop
git --no-optional-locks status --short -uall -- ai-sop

# Destination project
git rev-parse HEAD:docs/standards/ai-sop
git --no-optional-locks status --short -uall -- docs/standards/ai-sop
```

Compare the two **directory tree IDs**, not the repository commit IDs. With the same Git object format and clean package directories, matching tree IDs confirm identical committed contents, names, and modes. For different object formats, compare files individually. For partial adoption, check the selected rules. Neither check proves the workflow works in your project.

</details>

## Feedback and license

To suggest a change, use the **Issues** tab on GitHub when available. Include the SOP version, the section you used, what you expected, and what happened instead. A small fictional example or counterexample is often enough. **Only share material cleared for public disclosure.** Leave out raw logs, account details, private paths, and business data.

See [how to review a trial](docs/06-evolution.md). A report is a proposal, not a rule change. Each project decides whether to adopt an update.

The general rules, templates, and handbook are available under the [MIT License](LICENSE). Keep the copyright and permission notices with copies or substantial portions. Internal feedback records are not covered by this grant.
