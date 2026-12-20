# AI-Collaboration-SOP

**English** · [简体中文](README.zh-CN.md)

**Keep AI-assisted work handoff-ready and verifiable—starting with one long-lived session, and adding extra sessions only when they earn their keep.**

Even if you only ever work in a single AI session, keeping key decisions, pinned baselines, and supporting evidence in a few plain Markdown files means a fresh window tomorrow—or a compacted chat—can pick up cleanly without digging through old transcripts.

When a task calls for an independent check or isolated work, the same files extend naturally to short-lived sessions: one Lead session handles planning and review, workers inspect a fixed revision and leave verifiable evidence behind, and you focus on the choices that matter.

This is a lightweight set of working agreements and Markdown templates for software, research, and product work. It works with any AI tool and requires no background service.

## Try a read-only handoff check

No templates to copy first. Paste this into the main AI session **in your own project**:

```text
Run a read-only handoff check: if a new AI session took over tomorrow without our chat history, could it continue this project?

Follow existing project rules and my current authorization, and read approved project docs only. Pick one completed task and one in-progress task. For each, point to the goal, key decision, input version, evidence, and next step (note anything that is missing).

Name the single biggest obstacle to handing off work, cite the evidence, and suggest the smallest useful change—or recommend no change if current records are enough.
Strictly read-only: reply here only. Do not write files, commit, run commands, use the network, delegate work, or inspect other projects.
```

## Pick only what fits your project

If one session can do the work and verify it cleanly, keep it there. Each part below can be used on its own:

| What you need right now | Start here |
|---|---|
| Keep a single session grounded, or try your first two-session review | [Quickstart](docs/en/start.md) |
| Follow one complete review from task brief to verdict | [Walkthrough](docs/en/walkthrough.md) |
| Coordinate parallel work, evidence checks, dashboards, and machine load | [Daily Playbook](docs/en/playbook.md) · [Output Examples](docs/en/examples.md) |
| Recover from disconnects, blocked starts, paused batches, or clean up worktrees | [Recovery](docs/en/recovery.md) |
| Bring the workflow into an existing repo, or evaluate an upgrade | [Adopt & Upgrade](docs/en/adopt-and-upgrade.md) · [Prompt Cards](docs/en/prompts.md) |

Browse the [English Handbook](docs/en/README.md) · [简体中文手册](docs/zh-CN/README.md) · [Portable Rules & Templates (`ai-sop/`)](ai-sop/README.md)

> **Language note:** The full user handbook under [`docs/en/`](docs/en/README.md) is written in English. The portable rules package ([`ai-sop/`](ai-sop/README.md)) and [changelog](CHANGELOG.md) are currently maintained in Simplified Chinese; modern LLMs follow them reliably even in English projects.

## A quick example: two accurate reviews can still hold a release

Suppose an export tool is adding same-name file replacement, and you ask: **"If someone cancels mid-export, could we lose the original file?"** The Lead assigns the exact same revision to two reviewers who work independently:

- **Reviewer A (traces file writes):** The exporter deletes the old file before moving the temp file into place. An interruption between those steps leaves no file at the destination.
- **Reviewer B (checks the Cancel button and tests):** Cancel is disabled once replacement begins; existing tests only cover cancelling before writing starts.

The Lead accepts both reports (`Accepted`) and still recommends pausing same-name replacement—**clicking Cancel and suffering a mid-write interruption are different failure modes.** Your next call is simply whether to authorize an isolated fault test using disposable files. See the full [Walkthrough](docs/en/walkthrough.md).

## How multiple sessions hand off work

```mermaid
flowchart LR
    U["You set goals & boundaries"] --> L["Lead session\nPlans, scopes & reviews"]
    L --> A["Independent session A"]
    L --> B["Independent session B"]
    A --> R["Lead verifies evidence"]
    B --> R
    R --> D["You decide what's next"]
```

Arrows show responsibility, not automatic messaging. When file handoffs are authorized, each worker writes only to its own handoff location and you typically pass just the task ID back to the Lead. **Strictly read-only means zero files written**: keep and relay the full reply instead. Urgent risks are reported immediately in chat rather than waiting for a final report. Shared files do not enforce access control or start, monitor, or stop sessions.

## Adoption, version, and verification scope

- **Current release:** [**v3.1.0**](CHANGELOG.md). You can [assess paused tasks](docs/en/recovery.md) without upgrading first.
- **Bringing it into a repo:** Borrow individual practices, or copy [`ai-sop/`](ai-sop/README.md) (14 files, including its [MIT license](ai-sop/LICENSE)) from an approved commit. Record the version, source commit, package tree ID, active scope, and local exceptions **outside** the package. Stricter project rules always take precedence; do not auto-update or switch rules mid-task.
- **Verification scope:** Static reviews, walkthroughs, and controlled exercises covered selected scenarios. They do not prove reliable alert delivery, exclusive access to shared resources, safe worktree removal, or successful migration and rollback in a live project.

<details>
<summary>Verify a complete, committed snapshot with Git</summary>

Run each pair in the indicated repository only if authorized. This example assumes the source `HEAD` is your approved commit and the destination uses `docs/standards/ai-sop/` (substitute your actual path):

```bash
# Source repository
git rev-parse HEAD HEAD:ai-sop
git --no-optional-locks status --short -uall -- ai-sop

# Destination project
git rev-parse HEAD:docs/standards/ai-sop
git --no-optional-locks status --short -uall -- docs/standards/ai-sop
```

Compare the two **directory tree IDs**, not the repository commit IDs. With clean package directories and the same Git object format, matching tree IDs confirm identical committed contents, names, and modes. For partial adoption, check only the rules you adopted.

</details>

## Feedback and license

Useful feedback describes a reproducible failure condition, a counterexample, and what remains uncertain—using authorized, anonymized information only (omit raw logs, accounts, private paths, and business data).

The general rules, templates, and handbook are available under the [MIT License](LICENSE). Keep the copyright and permission notices with copies or substantial portions.
