# Retrospectives and Improvement

**English** · [简体中文](../zh-CN/improve.md) · [Handbook](README.md) · [Daily Playbook](playbook.md) · [Adopt & Upgrade](adopt-and-upgrade.md) · [Prompt Cards](prompts.md)

A workflow stays useful only when real projects trim what slows them down and patch what breaks. **This improvement loop has not yet been tested in other projects**, so keep changes small and reversible. For the formal rules, see [Collaboration SOP §4](../../ai-sop/COLLABORATION_SOP.md#主动复盘与改进建议) (in Chinese).

---

## 1. Who brings it up, and when

**The Lead speaks up without waiting to be asked.** After a piece of work or a stage wraps up, the Lead does a quick review—pulling in any rework, duplicate dispatch, misunderstood brief, user correction, or late alert from along the way. It asks three questions:

1. Where did we waste effort?
2. Which habit or rule should change—or be dropped altogether?
3. What actually helped and is worth keeping?

It raises at most three points, each tied to something that really happened, and checks whether the last change you approved has helped. If nothing needs changing, the Lead says so in one sentence rather than padding a list. Urgent risks never wait for a retrospective; handle them immediately under [Recovery](recovery.md).

Remember that the Lead is not a background service. It cannot wake up on its own when nobody is talking to it, and another tab finishing will not ping it. In projects using the [Ensemble plugin](integrations/ensemble-plugin.md#looking-back-at-closeout), the Lead's instructions always include this. If it forgets to run a review at closeout, nudge it with the [Prompt the Lead for a retrospective](prompts.md#prompt-the-lead-for-a-retrospective) card.

---

## 2. How to frame a suggestion

The Lead proposes in chat first and touches no files. A useful proposal covers four points:

- **What happened:** keep what was observed, what is guessed, and what was verified clearly separate;
- **How much it mattered:** extra rounds spent, blocked work, or just an extra question;
- **Smallest change:** look for a rule to delete or shorten before proposing a new one;
- **What would prove it wrong:** name the failure signal upfront so you know when to undo it.

Here is a **fictional example** (not a real incident):

> Twice in this batch we caught a duplicate dispatch only after seeing the round folder already existed, costing an extra check round. I suggest removing two redundant reminders in the brief and adding one line at the top of the kickoff prompt: "Stop immediately if the round folder already exists," with no new status. If we still miss duplicates—or if valid resumes start tripping false stops—that shows the change missed the root cause and we should revert it.

---

## 3. Who approves, and what gets changed

Local tweaks and upstream feedback are two separate decisions:

- **Changing your own project:** your go-ahead is enough. Once approved, the Lead records the change in your project rules or existing notes outside `ai-sop/`—**never inside the portable pack**, and without creating a separate tracker. First, work out where the change belongs: something specific to this project goes in the project rules; a habit you want to keep across projects goes in your own preferences, and some changes belong in a tool or plugin setting—either of these needs your separate approval; a problem with the rules themselves goes to the maintainers, as below. If unsure, change only this project. The control file gets one line: what was proposed (or "none"), what you decided, and when to check whether it helped; if it did not, the Lead proposes reverting it.
- **Telling the maintainers:** for lessons that apply beyond this project, the Lead must **ask you a second time**. **Approving feedback does not approve changing the rules.**

With no reply from you, the Lead writes nothing and sends nothing. Waiting on upstream never stops you from fixing your own project first.

---

## 4. What stays local vs. what to report upstream

Use one simple test: **would a completely different project hit the same problem?**

| Keep in your own project | Worth reporting upstream |
|---|---|
| A bug in one export button, or the step order in a project script | A brief omitted a stopping condition, so the worker kept going past scope |
| A local build command, or one module's naming convention | Two workers used the same term for different triggers, making their reports look contradictory |

Product details, code, private tools, and team habits stay local. Rule gaps, ambiguities, or extra steps that would trip up other projects are worth sending upstream.

---

## 5. How to report upstream, and what happens next

To share feedback, open an issue on the public repository: <https://github.com/formlesselephant/AI-Collaboration-SOP/issues>.

Include four details:

1. **Version in use:** which rule version you are running (for example, `v4.4.0`);
2. **What happened:** the trigger and concrete outcome;
3. **What you want instead:** what to cut, shorten, or clarify;
4. **Where it would not apply:** any project types or cases where your suggestion should not be used.

Sanitize before posting: strip project names, local paths, accounts, business content, and personal details, and **read the full text yourself before it goes out** (whether you post it or approve someone else to post it). **Keep in mind that this repository is public—anything posted can be saved or copied by others, so never include security vulnerabilities, private data, or confidential details.**

What happens after you post:

- The maintainers decide to adopt, defer, or decline it and reply in that issue; adopted changes are listed in the [changelog](../../CHANGELOG.md).
- **There is no guaranteed response time.**
- New releases never enter your project automatically. Whether to upgrade, when to do it, and which items to take are always your call—see [Adopt & Upgrade](adopt-and-upgrade.md).

---

## 6. How to tell if it's worth it, and when to stop

Try one small task first, then two independent tasks. After a run or two, check four things—no extra scorecard needed:

1. **Your workload:** is this saving you effort, or are you still shuttling long reports between tabs?
2. **Resuming without old chat:** in a fresh tab, can you still find the target revision, evidence, gaps, and next step?
3. **Parallel sanity:** did parallel work stay free of duplicate tasks, overwrites, leaked independent reviews, or device clashes?
4. **Dead weight:** which fields or steps never helped a decision, or got written twice and can be cut?

**When to stop adding process:**

Stop as soon as three things hold: **a new worker can finish authorized work on its own, the Lead can verify the result, and you can tell what needs your decision.** Once you are there, just use it—do not add more rules or build a platform for hypothetical problems.

Without a real trial, the most you can claim is **"docs ready."** Passing one trial does not prove the workflow is validated across complex projects, every task type, or every device.
