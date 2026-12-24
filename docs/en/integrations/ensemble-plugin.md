# Ensemble Plugin Guide

**English** · [简体中文](../../../pi-ensemble/USE.md) · [← Pi Setup](pi.md) · [Handbook](../README.md)

The Lead starts subtasks, collects results, checks them, and carries on—you relay nothing. The plugin also reminds the Lead to re-read the project rules after compaction. It is optional and needs Pi 1.11.0. The plugin itself is in the `pi-ensemble/` folder.

The interface and the prompts sent to models are in English. The Lead still talks to you in your own language.

---

## Install

Run this in a terminal, then reopen Pi:

```bash
pi install git:github.com/formlesselephant/AI-Collaboration-SOP
```

This downloads the whole repository, but Pi loads only the plugin. **Installing it does not turn it on.** Every project loads it, but it stays off and the footer shows `ensemble • off`. It starts subtasks only in projects where you run `/ensemble on`.

| To do this | Do this |
|---|---|
| Update to the latest content in the repository | `pi update git:github.com/formlesselephant/AI-Collaboration-SOP`; read [Upgrade and roll back](#upgrade-and-roll-back) first |
| Install for the current project only | Add `-l` to the install command; this writes to the project's `.pi/settings.json` |
| Uninstall | `pi remove git:github.com/formlesselephant/AI-Collaboration-SOP`; add `-l` if you installed it for one project. The project's settings and subtask records stay |
| Use it once without installing | Download the repository and start Pi with `pi -e <plugin folder>/index.js` |

**Choose either installing or `-e`, not both.** Using both loads the plugin twice, and `/ensemble` stops working.

---

## Getting started

1. Install it as above and open Pi in your project.
2. Run `/ensemble on` and enter how many subtasks this project may run at once.
3. Run `/ensemble models` and tick which models and thinking levels subtasks may use; see [Model list](#model-list). You can skip this, but then subtasks run on the Lead's own model and thinking level, so an expensive Lead means expensive subtasks.
4. State what you need as usual. The Lead decides whether to split the work and is notified when a subtask finishes. If you add a request midway, it reconsiders whether someone should check the work, and at the end it says which parts nobody else checked.

Before it starts, the Lead considers what can be done independently and what someone else should check; it does small, closely related changes itself. While waiting for results, it should end its turn; a notification brings it back. While subtasks are running, idle waiting with commands like `sleep` is blocked. A short wait of a few seconds after starting a program is not.

Until you turn it on, only the reminder after compaction is active.

---

## What you will be asked

**Subtasks ask the Lead first, not you.** Inside the project, a subtask can read, write, and run commands without asking. It pauses for the Lead's decision before:

- deleting things that are hard to recover;
- committing, pushing, or releasing;
- sending data out, or touching secrets;
- reading or writing files outside the project;
- changing the global environment, including writes to `/opt` or `/usr/local`, and `pip install` or `pip uninstall` outside a virtual environment;
- killing programs by name (`pkill`, `killall`);
- changing Git hooks, including `core.hooksPath`;
- running code it has just downloaded.

The Lead allows what looks fine and denies what is unnecessary. Only when it judges the risk too high does a dialog ask you.

The dialog offers `Allow once`, `Allow this kind for this session`, `Always allow`, and `Deny`. If one command falls into several categories, they are all listed together.

Three things come straight to you, not to the Lead: using a model that is not on your list, using a thinking level you did not approve for that model, and going over the cost limit.

**Ensemble's own settings and task records.** Subtasks cannot change them, even by asking you. You or the Lead can. When the Lead does, with a write tool or with a command, a dialog asks you. This includes restoring them by name with `git checkout` or `git restore`. Restoring everything at once, as in `git checkout -- .`, does not ask.

**The Lead's own actions.** The plugin shows no dialog when the Lead itself commits, pushes, or deletes; the Lead follows your project rules on when to ask you. Choose a model with reliable judgment for the Lead. Who allowed what is recorded in `.pi/ensemble/log.jsonl`.

**Deletions.**

- Deleting folders that can be regenerated, such as `node_modules` or `dist`, or anything inside them, does not ask. Deleting many files at once with `*` or `xargs` does.
- If the plugin cannot tell which folder a command will delete in, it asks. With `cd folder && … && rm …`, joined by `&&` all the way, it uses the new folder. With semicolons, line breaks, conditions, or loops, it stays silent only if every folder visited is fine.
- A subtask deleting a temporary folder it just created does not ask if all three hold: the folder and everything in it appeared after this round started; it is inside the project; and Git does not track it. If any of these is unclear, it asks as usual—for example, when the path contains a variable, the same command also has `mv` or `ln`, or another task is using that folder. What was deleted is logged.

The plugin judges by time only and **cannot tell who created a folder**. While a subtask is running, an uncommitted folder that you, the Lead, or another subtask created with a command may be taken for its own. Keep important new files outside the project, or record them in Git first (`git add`).

The plugin recognizes common command forms only. It guards against mistakes; it is not a security sandbox. It cannot see what happens inside a script (`npm run deploy`, or a deletion inside `python -c`), or code that is downloaded to a file first and run in a later step.

---

## Notifications

**Only a reply that ends normally counts as a delivery, and an empty one does not.** A reply cut off at the model's output limit is recorded as failed: it cannot be accepted, and tasks waiting for it do not start. Thinking counts towards that limit too. Whatever was written is kept, and the notice says where. The Lead can let the subtask continue, or open a new one with a smaller task or a lower thinking level.

When a subtask delivers, asks, or fails, the terminal shows a one- or two-line summary; press `Ctrl+O` to expand it. The Lead always receives the full text. If the Lead is busy, it first gets a one-line "delivered" notice between two of its steps, so it can look right away, and the full text once it is free. Alerts are never shortened. However long a command awaiting approval is, the summary, dialog, and log show the risky parts first and say how many characters were cut.

The footer keeps one line of progress, such as `ensemble • 1 running, 1 to review`. With no task to follow up it shows `ensemble • on`, and when Ensemble is off, `ensemble • off`. It shows nothing when another session is in charge. The footer and `/ensemble` never enter the model's context and cost nothing.

---

## When the context is nearly full

At 75% usage, the plugin suggests compacting when Pi is idle. If you keep going, it also reminds the Lead not to start long work yet. It suggests `/smart-compact run balanced` if Smart Compact is installed, or `/compact` if not. It only reminds: it never compacts for you or stops you from continuing.

---

## Commands

| Command | What it does |
|---|---|
| `/ensemble` | Opens a floating window with tasks and cost. It updates itself, is not written into the session, and works while the Lead is busy. Tasks that need attention come first; finished ones show only as a count. `↑↓` selects a task, `Enter` opens details, `←` goes back, `a` shows finished tasks, `Esc` closes. In the details you can [stop or continue a task](#stop-or-continue-from-the-window). It closes by itself when a dialog needs your answer |
| `/ensemble T001`, `/ensemble all` | Opens one task's details directly; opens with finished tasks shown |
| `/ensemble parallel 5` | Changes how many subtasks may run at once, effective immediately. Lowering it does not stop running tasks |
| `/ensemble models` | Lets you tick the [model list](#model-list): which models and thinking levels subtasks may use. Each change is saved right away |
| `/ensemble stop T001`, `stop all` | Stops one task or all of them and keeps their progress. You can add a reason, such as `stop T001 not needed for now`. Who stopped it and why is recorded and can be looked up from later sessions |
| `/ensemble off`, `on` | Turns the plugin off or on; records are kept. Turning it off stops running tasks, and queued ones do not start |
| `/ensemble take` | Takes over here when the original session is already closed but this one still shows `can only view` |

---

The bottom of the window shows the **project total**, with the Lead and subtasks listed separately. It keeps adding up when you change Lead sessions, restart, or resume an old session, and it includes compaction. Counting starts when this feature is installed; a resumed session is counted in full. Sessions with Ensemble off and view-only sessions are not counted. Prices come only from Pi. A model Pi has no price for shows `price unknown`; it is not counted as zero, and you do not need to enter anything.

### Stop or continue from the window

Open a task's details and press `s`:

- **Running:** press `y` to stop it, or any other key to cancel. Progress is kept. The command it is running ends, but programs it put in the background may keep running.
- **Stopped or interrupted:** press `y` to continue it with its original context, or any other key to cancel. Stopped tasks count as finished, so press `a` in the list to see them. If all slots are taken or another task is changing the same files, it waits in the queue. Going over the cost limit asks you first.

Queued, to-review, accepted, rejected, and failed tasks do not have this key. Only the session in charge of subtasks can do this; others can only view. The Lead is told when you stop or continue a task. To reopen a task you stopped, it must get your confirmation in a dialog first.

## Settings: `.pi/ensemble.json`

```json
{
  "enabled": true,
  "parallel": 3,
  "models": {
    "opendesign/deepseek-v4.1-flash": {
      "good": "small changes with a clear goal, tidying up, first drafts",
      "avoid": "architecture choices, the last check of a risky change",
      "levels": ["low", "medium"]
    },
    "openai/gpt-6-luna": {"good": "harder tasks, checking the work of others", "levels": ["medium", "high"]}
  },
  "allow": ["commit"],
  "budgetUSD": 5,
  "timeoutMinutes": 60,
  "quietMinutes": 10,
  "reread": true
}
```

Only `parallel` is required; it has no default and no upper limit. You can edit the file directly, and changes apply within about 15 seconds. If the file has a mistake, the plugin tells you and keeps the previous settings until it is fixed.

If you open Pi in a subfolder, the plugin looks upward for the project's file and stops at your home folder. **A file in your home folder only applies when you open Pi directly there, not to the projects below it**, so run `/ensemble on` once in each project.

- `models`: see [Model list](#model-list).
- `allow`: standing approval. The categories listed here do not even ask the Lead. Options: `delete`, `commit`, `publish`, `send`, `secret`, `outside`, `system`, `kill`, `hook`, `run`.
- `budgetUSD`: cost limit for subtasks, not counting the Lead. Once reached, new, continued, and queued tasks ask you first. Running tasks are not stopped; you are reminded once. Models without a price are not counted; you are told which ones when Ensemble starts.
- `timeoutMinutes`: stops a task after this long and raises an alert. If left out, there is no time limit, and the Lead is only reminded after `quietMinutes` without activity.

### Model list

Run `/ensemble models`. **Models, prices, and supported thinking levels are read from Pi; you only tick what you approve**:

1. The list shows the models Pi can use now, with those already chosen first. Type to search.
2. Press `Enter` on a model and use the space bar to tick the levels you approve. One ticked level makes the model available; with none ticked it leaves the list.
3. `Good for` and `Not for` are one sentence each in your own words, and optional. Pi does not have this information, and it helps the Lead choose.

It is the same kind of window as `/ensemble`: `↑↓` select, `←` go back, `Esc` close, and it closes by itself when another prompt appears. Each change is saved right away and applies to new subtasks. Models that are no longer available come last and can be removed.

The list is stored in the settings file above, which you can also edit directly:

- `good`, `avoid`: as above.
- `levels`: thinking levels you approve. Without it, any level is fine (shown as `any level`), and the Lead picks one each time. If it is there but none of its levels can be used (empty, misspelled, or not supported by the model), the task is not opened and you are asked to correct the list.

The older forms still work: `"note": "cheap, good for small fixes"`, or just a sentence. **A `price` written by hand is no longer used**; leaving it there does no harm. Only four interfaces are supported: OpenAI Responses, OpenAI Chat Completions, Claude, and Gemini. **Choosing a model means you agree to send task content to its provider.**

The Lead sees this list, the prices, and each model's output limit per reply whenever it opens a subtask. It is told to choose by how hard the task is and what a mistake would cost, to use a cheaper model when that is good enough, and to prefer a different model for checking.

| List | When the Lead names no model or level |
|---|---|
| Empty | The Lead's own model and level. Other models from the same provider can be used directly; other providers ask you first |
| One model available | That model |
| Two or more | Not opened; the Lead has to choose |
| Filled in, but none available now | Not opened; it says which ones, so you can check them or correct the list |
| The model has `levels` | One level: that level. Several: the Lead has to choose |
| There is a list, but this model has no `levels` | The Lead has to choose; its own level is not used silently. No choice is needed if the model has only one level |

After a subtask starts, the plugin first checks the model and level it actually got. If they differ from what was chosen, it stops without sending the task. If there is no list and no level was named, Pi decides the level and it is not checked.

When a subtask fails because of a quota or rate limit, the notice includes the other models on the list, and the Lead decides whether to wait or switch. The plugin never switches by itself and cannot see how much quota you have left.

---

## Upgrade and roll back

Before changing versions, let running subtasks finish. Reopen Pi afterwards.

**Three things change when you update from the plugin of the `v4.0.0` period:**

- **Handwritten `price` values are no longer used.** A model without a price in Pi shows `price unknown`, and the cost limit does not cover it. You are told which ones when you turn Ensemble on.
- **Settings in your home directory no longer affect the projects under it.** Projects that were turned on that way each need `/ensemble on` once.
- For a listed model without levels, the Lead has to choose a level every time.

**Stay on one version:** add `@` and a tag or commit ID to the install command. `pi update` then leaves it alone. To return to the latest, install again without the `@` part.

```bash
pi install git:github.com/formlesselephant/AI-Collaboration-SOP@v4.1.0
```

**Go back to the plugin from before model selection:**

```bash
pi install git:github.com/formlesselephant/AI-Collaboration-SOP@e06a89f667879b73c580299b848d04d8338acbbc
```

If you installed it for one project only, add `-l` to these commands. You cannot go back to the `v4.0.0` tag: it has no install file, so `/ensemble` would not appear. After going back:

- **The thinking levels you ticked no longer limit anything, and nothing tells you**, because the older plugin does not know `levels`. The Lead does not see `Good for` and `Not for` either. To limit levels, write it in your project rules.
- A reply cut off before it finished counts as delivered again.
- Settings in your home directory affect the projects under it again, and handwritten `price` values are used again.

---

## After an interruption

Records are kept in `.pi/ensemble/` and never go into Git. When you reopen after closing or a crash, the Lead sees the unfinished tasks: it reviews what was delivered and continues interrupted ones with their earlier context. Only one session per project can start subtasks at a time; others can only view.

---

## Known limits

- When a command changes files, the plugin does not know which ones. It relies on the `writes` each task declares up front to avoid conflicts.
- Stopping a subtask ends the command it is running, but **programs it put in the background keep running** and may still be writing files. You are warned when you stop it, and subtasks are told not to leave background programs.
- Closing the Lead stops its running subtasks; they do not continue in the background.
- Quota and rate-limit failures are recognized by the wording of the error, so some may be missed or mistaken. This only affects whether the failure notice includes the other models.
- If a continued task reaches its output limit without writing any text in the last step, the saved draft may be from the step before. The task is still recorded as failed.
- If you edit the settings file by hand, misspelled or repeated levels show up as they are in some prompts. Ticking them in `/ensemble models` avoids this.
- In a terminal shorter than 8 lines, the bottom border of the floating window is cut off. If you widen the terminal while the window is open, it does not follow; close and reopen it.
- The Lead cannot reopen a task you stopped, or open a new one with the same text, without asking you. If it opens a new task in different words, the plugin does not recognize it.
- Commands with a coincidentally matching name, such as `git checkout -b .pi`, ask once more than needed.
- Three rare forms may go through without asking: a `cd` that fails, followed by reading secrets, changing settings, or reading files outside the project; functions or loops that change folders several times in a different order from how they are written; and scripts run with `source` that change folders themselves.

For what has and has not been tested, see [Pi Setup](pi.md#5-the-ensemble-plugin-the-lead-starts-subtasks-itself).
