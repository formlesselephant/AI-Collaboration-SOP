# Designing AI updates across projects

**English** · [简体中文](../zh-CN/design-system.md) · [Handbook](README.md) · [Output Examples](examples.md) · [Design Principles](../../ai-sop/DESIGN.md)

When you switch projects, you usually want two answers: **Where did we leave off? Do you need anything from me?** Put those answers where readers expect them. Whether you need a sentence, a table, or a whole page depends on the decision at hand.

This guide covers how a project owner and AI sessions communicate, not how to style a product interface. Pick any of the seven patterns below. None requires new files or changes a project's permissions, task states, or acceptance criteria.

## A short prompt for your Lead

Provide this page, the [examples](examples.md), and any project material the Lead may read. For a change in reply style alone, send just the first paragraph.

```text
Adapt your updates to this project. Don't copy a template wholesale. Lead with the result
and anything you need from me. Keep routine replies short. Skip decorative icons.
For important decisions, tell me what you recommend, why, and what it costs.

Compare the guide and examples I provided with the project pages you're allowed to read.
Pick one useful improvement. Show me the before and after in chat and what you'd keep.
If the current approach works, say so. If access or evidence is missing, stop and tell me.
Don't look elsewhere, write files, go online, or delegate. Stop after the preview.
```

## Start with the smallest useful change

| What keeps happening? | Try this first | What you can skip |
|---|---|---|
| You work in one session and occasionally forget a decision | Put the last decision and its source at the top of your existing notes | A dashboard |
| Several windows are open and you can't tell who's waiting for whom | Separate messages you need to forward from the Lead's own work | A new task tracker |
| You have plenty of research results but no clear next step | State which decision the evidence supports. Keep the original metrics, sample scope, and uncertainty | Converting an experiment's success rate into project progress |
| Your team already tracks tasks elsewhere | Report only what changed, the decision needed, and a link to the original record | A second set of status updates |

## Make status readable without color

Start with words. Short headings and white space usually suffice. Use a table when readers need to compare things. **Skip decorative icons in headings and navigation.** On busy pages, these optional markers help readers scan. The text should still work without them.

| Marker | When to use it | Example |
|---|---|---|
| ✅ Confirmed | Name exactly what was verified | Report accepted; not released |
| 🟢 Ready | Permission and prerequisites have been checked | Ready to send; confirmed unsent |
| 🔵 In progress | Say who's doing what | Lead reviewing the report |
| 🟡 Your action | The reader needs to act now | Please confirm which devices to support |
| 🔴 Urgent | Alert people directly first, then pin the warning | Stop writing to the original recordings |
| ⚪ Not started or on hold | You know the work hasn't started or has paused | Waiting for device access |

No acknowledgment means “unconfirmed,” not “not started.” A blocker the Lead is handling doesn't need a yellow marker. Put it on the reader's action list only when they need to decide or relay something. Markers don't replace task records or grant permission.

## Seven situations, seven ways to respond

These snapshots show a fictional audio tool, AudioLab, at different times. The numbers, task IDs, and incidents are illustrations, not live instructions.

### UI-01 · Project home: Where do I pick up after a week away?

> **AudioLab · Reducing latency in v1.4**
>
> Latency meets the target on newer devices. Older devices still crackle occasionally. Hold the release for now.
>
> Last decision: keep the legacy audio interface. Next: decide which older devices to test.
>
> Start with milestone `M2`. For the conditions that triggered the crackle, see test record `VAL-07 / r1`.

Keep the goal, last decision, and next step near the top. Replace the example IDs with records or links your readers can access. Leave the logs where they are.

### UI-02 · Daily dashboard: What do you need from me today?

> **Latency work · 6 of 10 deliverables accepted** · Checked Tuesday, 14:00 UTC+8
>
> **Please confirm:** Are we still supporting 2018 devices? That determines whether we need another compatibility test.
>
> The Lead is reviewing the latency report. It's been submitted but isn't one of the six accepted items yet.

Remove the question once it's settled. If nothing else needs attention, a line will do: “Older devices are in scope. Nothing for you to do until we have the test results.” A dashboard reflects the last check, not live monitoring.

### UI-03 · Session coordination: Which windows should I open or close?

> **Open one review session. Keep one window open. You can close one.**
>
> | Task / round | Your next move | Why |
> |---|---|---|
> | `AUD-08 / r1` | Open a new session and forward the prompt from the task details | Approved, confirmed unsent, static review only |
> | `VAL-07 / r1` | Keep the window open. Don't resend | Delivery evidence pending; device use unknown |
> | `AUD-05 / r1` | Close the window, keep the files | Lead confirmed receipt, writes stopped, exit criteria met |

This is the summary. For an actual assignment, put one verified prompt in the task details with the starting location, permitted first step, independent checks, and where to report failure. Remove it once sent, if delivery is uncertain, or if conditions change. Counting windows doesn't tell you which devices are free. Closing a window doesn't authorize deleting a directory. See the [full dashboard example](examples.md) and [collaboration rules, §3.1](../../ai-sop/COLLABORATION_SOP.md).

### UI-04 · Decision card: Which option would you choose?

> **Keep the legacy interface for this release.** Some users still depend on it. The cost is another round of compatibility testing.
>
> Removing it now would save testing time but leave older devices unable to upgrade. I'd reconsider if we confirmed nobody still relies on it.
>
> The only decision today is scope: should we keep the legacy interface? We'll confirm the test arrangements separately.

Give a recommendation and say what would change your mind. Make clear what a reply decides without treating it as permission to start work.

### UI-05 · Milestone report: Are we ready to ship?

> **Latency meets the target. Stability is still an open question. Hold the release.**
>
> | On the same test device | Target | Result |
> |---|---|---|
> | Average latency | At most 8 ms | Down from 12 ms to 6 ms |
> | Continuous playback | 8 hours without crackle | No crackle in the 2 hours observed |
>
> Source: `VAL-09 / r1` test report. This doesn't cover older devices. I recommend a full continuous run when device access is approved.

Distinguish what was delivered, whether it met the user's goal, and what still needs approval. A task completion percentage can't stand in for a product metric.

### UI-06 · Incident and recovery: What needs to stop?

> 🔴 **Stop the `VAL-10 / r1` export test immediately.** The output path may point to the original recording. Please relay this now and send the stop acknowledgment to the Lead.
>
> Message to forward: “`VAL-10 / r1`: Stop exporting now. Preserve the current state. Report which paths you wrote to and any processes still running. Don't retry or clean up.”
>
> **Only the alert is confirmed.** We don't yet know whether writes have stopped or whether the original was affected.

Alert people directly before updating the dashboard. An acknowledgment doesn't restart work. Check the impact, conditions for resuming, and permissions using the [recovery guide](recovery.md).

### UI-07 · Everyday replies: When is one sentence enough?

> **You:** Is the crackle fixed?
>
> **Lead:** We didn't hear it in two hours on the newer device, but we haven't tested the older one yet. It's too soon to call it fixed.

If the reader asks how you tested it, share the setup and record then. A simple answer doesn't need a progress bar, decision card, or request for confirmation.

## Try it on the next update

Pick an update that keeps prompting follow-up questions or a page that's hard to navigate. Instead of “Compatibility testing blocked,” try “The test device is unavailable. The Lead is arranging access. No action needed from you today.” If readers know who's handling it and when to check back without anyone maintaining another record, stop there.

If project files need to change, agree on scope first and make a small adjustment the next time those files need updating. Keep stricter local rules, entry points for work in progress, and original reports. Don't rewrite history to match a new style. See [Output Examples](examples.md) for complete artifacts.
