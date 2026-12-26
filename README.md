# Ensemble — A Framework for Long-Term Human–AI Collaboration

**English** · [简体中文](README.zh-CN.md) · [Handbook](docs/en/README.md) · [Portable Rules (`ai-sop/`)](ai-sop/README.md)

**Goal:** Help humans and AI do valuable work at reasonable total cost—and keep it easy to continue and course-correct when people, tabs, or tools change.

You set the goal, boundaries, and major trade-offs. One **Lead** session tracks plans, evidence, and handoffs; short-lived sessions handle independent reviews or isolated tasks only when needed. No special agent tool or plugin is required.

---

## Start with what you want to do

**Download:** Get the latest version from the [releases page](https://github.com/formlesselephant/AI-Collaboration-SOP/releases). The rules package is the `ai-sop/` folder inside.

| What you want right now | Start here | What you can skip |
|---|---|---|
| Just ask questions or discuss ideas | Talk in one chat—no setup needed | Copying `ai-sop/` or creating any files |
| Run a small solo project with one AI session | [Quick Start](docs/en/start.md) | Task folders, dashboards, and blank forms |
| Bring the workflow into an existing repo, or upgrade from an older version | [Adopt & Upgrade](docs/en/adopt-and-upgrade.md) · [Prompt Cards](docs/en/prompts.md) | Rewriting old history or switching everything at once |
| See one full review from kickoff to decision | [Walkthrough](docs/en/walkthrough.md) · [Output Examples](docs/en/examples.md) | Reading the full rule pack first |
| Manage daily work, approvals, and parallel tasks | [Daily Playbook](docs/en/playbook.md) · [Designing AI Updates](docs/en/design-system.md) | Optional dashboards when one chat is enough |
| Recover from disconnects, blockers, or paused work | [Recovery](docs/en/recovery.md) | Guessing or re-sending tasks |
| Keep your working style across projects | [Blank preference template](ai-sop/templates/PREFERENCES.md) · [Real example](preferences/README.md) (not defaults) | Creating a preference file at all |
| Optional settings for Pi | [Pi Setup](docs/en/integrations/pi.md) | Pi itself—everything works with plain files and chat |
| Let the Lead start and collect subtasks itself (optional, needs Pi) | [Ensemble plugin](docs/en/integrations/ensemble-plugin.md) | The plugin—without it, relay prompts by hand |
| Understand how Ensemble works and why it is built this way | [Architecture](docs/en/architecture.md) · [Philosophy](docs/en/philosophy.md) | Both—you can start without reading them |

---

## How the four layers fit together

- **General rules (`ai-sop/`):** Boundaries for roles, reviews, and machine load (15 portable Markdown files, currently in Simplified Chinese; version `v4.4.0`; the previous one was `v4.3.0`).
- **Personal preferences (optional):** Your own habits—state them in one sentence or keep a small list. Never required, and never grants permissions.
- **Project rules:** What *this* project actually adopts, any stricter limits, and local exceptions—kept in your own repo outside `ai-sop/`.
- **Tool setup (optional):** How your AI tool implements the same rules. Missing a fancy button? Plain text works.

---

## How tasks run (one Lead, optional short tasks)

```mermaid
flowchart LR
    U["You (goals, limits, high-risk approvals)"] <--> L["Lead session (plans, reviews, integrates)"]
    L -->|"Has delegation tool: starts in-plan tasks directly"| W1["Short task (review / isolated work)"]
    U -.->|"No tool or switching tools: manual relay"| W2["Other tab / tool"]
    W1 -->|"Frozen report + status"| L
    W2 -.->|"Relay task ID & round"| L
```

- **When the Lead can start subtasks itself (with an available tool):** It runs in-plan project tasks directly and asks you first only for sensitive or high-risk actions (deleting/overwriting hard-to-recover files, committing/pushing/releasing, sending data out, using credentials/payments, touching files outside the project, changing global config, or high-risk calls)—unless you gave standing approval. If a subtask runs into one of these midway, it asks the Lead first; the Lead asks you only if it judges the risk too high.
- **When there is no delegation tool (or you switch tools):** The Lead gives you a ready-to-copy prompt to relay by hand.
- **Closing tabs safely:** Never close a tab that holds unsaved unique conclusions. **Closing a tab does not prove writes or background jobs stopped**, and never authorizes cleanup. See [Safe closing rules](docs/en/start.md#4-when-is-it-safe-to-close-a-worker-session).

---

## What is verified—and what is not

- **Verified:** One user has used this workflow for real in two small, brand-new projects. The optional Ensemble plugin has started real subtasks in three such projects and was reviewed by someone other than its author.
- **Not yet verified:** Existing projects with history: one has just started using it, with no conclusion yet. Also whether the preferences and exceptions you chose still apply when you move to another project.
- **Not yet tried in the plugin:** The budgets for the whole project and for all subtasks, the dialog shown once a budget is used up, working out variables in a command before judging it, and asking only once about another worktree of the same repository have only passed automated tests and review. The Lead looking back on its own has been seen once in each of two real projects. We cannot yet tell whether it splits work as instructed or picks models by difficulty. See [known limits](docs/en/integrations/ensemble-plugin.md#known-limits) and [what has been verified](docs/en/integrations/pi.md#5-the-ensemble-plugin-the-lead-starts-subtasks-itself).

Browse the [English Handbook](docs/en/README.md) · [简体中文手册](docs/zh-CN/README.md) · [Handbook Hub](docs/README.md) · [MIT License](LICENSE)
