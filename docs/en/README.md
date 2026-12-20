# Handbook · English

**English** · [简体中文](../zh-CN/README.md) · [Back to README](../../README.md) · [Portable Rules (`ai-sop/`)](../../ai-sop/README.md)

This handbook is written for project owners working with AI sessions. The SOP is a set of lightweight habits and Markdown conventions—not software to deploy. Whether you work in a single long-lived session or spin up extra sessions when needed, read only the pages that match what you're doing today.

## Read by need

| Guide | When to read it |
|---|---|
| [Quickstart](start.md) | Starting out: keep a single session grounded, then run your first two-session review when needed |
| [Walkthrough](walkthrough.md) | See a full review round end-to-end: files on disk, dialogue, an urgent alert, and the final call |
| [Daily Playbook](playbook.md) | As a project grows: Lead session hygiene, parallel tasks, evidence review, dashboards, and local machine load |
| [Recovery](recovery.md) | Dealing with crashed tabs, blocked starts, resuming a paused batch, or safely cleaning up worktrees |
| [Adopt & Upgrade](adopt-and-upgrade.md) | Bringing the workflow into an existing repo, evaluating SOP upgrades, rolling back, or running retrospectives |
| [Prompt Cards](prompts.md) | Copy-paste prompts for high-frequency workflows without writing boilerplate from scratch |
| [Designing AI Updates](design-system.md) | Make replies, dashboards, and decisions easier to follow across projects, or copy a short prompt for your Lead |
| [Output Examples](examples.md) | Concrete finished examples of minimal docs, dashboards, reviews, and handoffs (optional reference, no extra rules) |
| [Pi Integration](integrations/pi.md) | Optional: `smartCompact` settings, checkpoints, and `/smart-session handoff` for Pi users |

## Three things to keep in mind

1. **You set goals and boundaries.** State what you want to achieve, what is off limits, and which trade-offs need your judgment; let the Lead handle task scoping and evidence tracking.
2. **Evidence lives in files, not chat windows.** Even with one session, keeping decisions and baselines on disk prevents amnesia across restarts. When you add short-lived sessions, remember that the Lead never receives messages from other tabs automatically.
3. **A finished report is not approval to ship.** Technical acceptance (`Accepted`) confirms that a deliverable is solid and verified; merging, deploying, publishing, or deleting worktrees remain separate decisions for you.

> **Note:** Examples in this handbook are fictional illustrations of `v3.1.0`—they do not report live runtime results and do not grant operational permissions. Authoritative rules and blank templates live in [`ai-sop/`](../../ai-sop/README.md) (currently in Simplified Chinese).
