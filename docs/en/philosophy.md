# Ensemble Philosophy: Ten Principles and Trade-Offs

**English** · [简体中文](../zh-CN/philosophy.md) · [Handbook](README.md) · [Architecture](architecture.md) · [Portable Rules (`ai-sop/`)](../../ai-sop/README.md)

This document explains why Ensemble is designed the way it is and how to weigh trade-offs when principles collide. It is not an operational manual and you do not need to read it before day-to-day work; the formal rules live in [`ai-sop/`](../../ai-sop/README.md) (in Chinese).

---

## 01 · Why We Built This Framework

**Let humans and AI each play to their strengths over long-term collaboration, producing valuable work at reasonable total cost—while remaining able to understand, judge, course-correct, and continue even as environments, tasks, or capabilities change.**

Humans own goals, major trade-offs, and authorization. AI proactively verifies facts, raises objections, and executes authorized work. Control and continuity remain necessary conditions: when a project, tool, model, or owner changes, both sides should still be able to tell what was done, why it was done, which commitments still stand, and what is allowed next.

Two questions test whether the system is working: if someone new steps in tomorrow, can they pick up with minimal explanation and guesswork without losing conditions that affect decisions? And if yesterday's approach stops working today, will collaborators notice in time to switch to a compliant path—or stop while correction is still possible?

## 02 · When This Document Is Useful

Use it when designing new capabilities, resolving conflicting trade-offs, reviewing an overall approach, or running a post-mortem. Look up the relevant principle from the problem at hand; do not add this document to startup or post-compaction required reading. It is not part of the portable rule pack, not a fifth architectural layer, and never replaces project rules, appointments, task briefs, or user authorization.

Start from your question: division of labor and dissent → `PH-01`–`PH-02`; cost and communication → `PH-03`–`PH-04`; goals, evidence, and risk → `PH-05`–`PH-07`; recovery, versioning, and improvement → `PH-08`–`PH-10`. To compare competing designs, see Sections 04–06.

These principles come from the author's practical experience and judgment calls, not controlled experiments. The positive and negative examples illustrate intent only and do not represent universal outcomes.

## 03 · Ten Core Principles

### PH-01 · Mutual Constraints and Sensible Division of Labor

**Humans clarify goals, trade-offs, and limits; AI verifies facts, dependencies, and ambiguities.** For frequent interactions, simple shared conventions let the user write less and the AI guess less. When an occasional marker or format is omitted, check first whether it actually changes how the request should be handled.

- Positive example: The user replies item by item; the AI preserves approvals, deferrals, and rejections separately, then cross-checks the full message to confirm this turn's scope.
- Negative example: Demanding a full rewrite just because the user skipped a formatting marker—or inferring permission to edit config from a casual "good idea." Clarity is a two-way responsibility, and verifying authorization before acting remains the executor's job.
- **Boundary:** Both human and AI take on lightweight discipline—neither dumping all ambiguity onto the model nor imposing excessive expression overhead on the human. Specific symbols and shorthand are optional interaction conventions.

### PH-02 · Human Decision Authority and Independent AI Judgment

**AI is accountable to the problem the user is trying to solve—and should challenge its own proposals too.** Who proposed an option should never change how the facts are judged. Offer solid defaults alongside what would overturn them, and within authorized scope proactively fix mistakes, switch approaches, or narrow down. When a human trade-off is needed, surface the key differences while the decision can still change; once an informed decision is made, do not keep arguing without new evidence.

- Positive example: An original search entry fails, so the AI switches to an equally authorized source that verifies the same original edition. If only a secondhand summary is available, it states which conclusions are no longer supported instead of quietly leaving that trade-off to the reader.
- Negative example: Invoking "method autonomy" to bypass required approvals or independent sampling. Whenever the method itself determines rights, evidence quality, interfaces, learning goals, required reliability, or an explicit user choice, it cannot be swapped unilaterally. You may propose changing the agreement, but any new data disclosure, cost, or out-of-bounds impact requires prior authorization.

### PH-03 · Minimum Total Collaboration Cost

**Meet necessary conditions first, then ask who actually saved effort—and who has to make it up later.** Compare against a simpler qualifying alternative across the full lifecycle: expressing intent, verifying facts, reasoning, waiting, relaying, fixing mistakes, maintaining rules, and recovering from interruptions. Explicit requirements consume attention too; shifting work onto the user, the next owner, or the next round is not a real savings.

- Positive example: A batch check returns only the denominator, anomalies, and omissions while still checking primary text for critical semantics—eliminating manual evidence hauling while preserving the user's ability to understand trade-offs, challenge claims, and take over.
- Negative example: Producing a shorter summary that forces the next owner to redo the analysis or the user to restate constraints; or saving a few minutes now by silently making a judgment call the user wanted to learn to make. Conversely, do not force a lecture onto a one-off delivery.
- **Boundary:** Total cost is a comparative lens—do not convert character-count differences into real token, dollar, or quality gains.

### PH-04 · Clear Expression and Progressive Understanding

**Keep routine execution low-burden, give high-quality explanations for key decisions, and let deep dives expand on demand.** A response should also make it easy for the user to point to a specific claim, push back, or select items individually on the next turn.

- Positive example: Lead with the current conclusion and what needs the user's decision. For complex options, use stable short headings to lay out trade-offs separately, followed by pointers to evidence; for simple questions, answer directly.
- Negative example: Bundling three independently decidable items into one "agree to all?"—or forcing numbered sections and fixed templates onto every routine reply. Brevity must never hide a risk that would change the decision.
- **How to write it:** Complex responses should be easy to locate, cite, and evaluate item by item; see the [Human–AI Collaboration Design Guide](../../ai-sop/DESIGN.md).

### PH-05 · Goal Orientation and Real Value

**Answer "Is the delivery complete?" and "Is the user's problem solved?" separately.** Translate goals into observable outcomes early. Re-check whenever scope expands, assumptions break, or sustained effort stops making progress—do not wait for final acceptance. Before digging deeper, ask which action or conclusion would change under either answer; if nothing changes and no required protection or agreed evidence is missing, stop investigating. Even when a goal is reached early, account for remaining commitments rather than silently cancelling them.

- Positive example: After finishing a guide, check separately whether a new owner can identify local exceptions using only the approved deliverables and pause appropriately when evidence is missing.
- Negative example: Citing page counts, link counts, or test counts as proof that users can upgrade smoothly. If a round's scope is research only, deliver the research findings while stating explicitly that real-world impact remains unverified.

### PH-06 · Trustworthy Facts and Clear Accountability

**Verify facts, inferences, recommendations, decisions, authorizations, and execution outcomes separately.** One fact may have multiple views, but each must trace back to an explicit source. Preserve independent evidence from different parties and unresolved disagreements rather than forcing them into a single consensus claim.

- Positive example: Use the original delegation to establish who assigned the work, the confirmed handover to establish who currently receives reports, and then verify what the worker is authorized to do in this round. Summaries are navigation pointers only.
- Negative example: Inferring the active Lead from a tab name, inferring read access from a file path, or treating a file's existence as proof a notice was received. When copies conflict, check provenance and freshness first instead of picking the most convenient one.

### PH-07 · Risk-Proportional Governance

**Confirm a compliant path exists first, then judge operational consequences and conclusion impact separately.** Look at the goal, permissions, tool side effects, and required evidence together: can you gather the evidence, deliver, and report if something goes wrong? If no verifiable compliant path exists, switch to an approved method, narrow the commitment, or ask someone with authority to decide—never probe boundaries by trying an unauthorized action.

- Positive example: Reading public sources carries low operational risk, yet if you use it to rule out a technical path, key figures still need verification against primary sources and counterevidence. Conversely, even pure exploration requires prior authorization if it sends private data out.
- Negative example: Skipping independent acceptance criteria and non-author review on a high-risk change just because it is one line—or imposing the full workflow on casual Q&A. Scale extra checks to consequences, reversibility, and evidence gaps, stating which finding would flip a proceed, narrow, or stop decision.
- **Boundary:** When evidence is insufficient, narrow the claim; never record an unknown as a pass.

### PH-08 · Recoverability and Long-Term Continuity

**Design for interruption, error, and turnover.** Recovery cost should scale with the complexity of current work, not grow with unrelated history. Always-read entry points keep active conditions and pointers for when to dig deeper; moving the same mandatory text behind a link does not reduce load. What carries over are goals and approved outputs—not old operational permissions.

- Positive example: After an interruption, verify the last completed action, unresolved alerts, primary records, and current holder; when an outcome is unclear, verify first and keep old entry points that unfinished tasks still depend on.
- Negative example: Treating a closed session as proof that resources were released, treating a submission as proof that the sole log was saved, or replaying a one-shot action from an old summary. Even preservation still requires authorization if it writes files.

### PH-09 · Independent Evolution and Explicit Change

**Changes should be discoverable, understandable, selectable, verifiable, and reversible.** Layer by responsibility and rate of change; independent evolution does not eliminate dependencies. Tools provide implementation—they do not define organizational relationships or permissions.

- Positive example: Adjusting reply verbosity requires no new rule-pack release. Switching host tools can express the same choices in plain text, while a missing required approval channel halts the affected actions.
- Negative example: Silently changing chosen behavior to follow a tool's new default, or rolling back a package version in a way that wipes out later user decisions. If legacy behavior has become unsafe, contain the risk first and discuss compatibility afterward.

### PH-10 · Practice-Driven Continuous Improvement

**Distinguish enduring commitments from stopgaps built for past limitations.** When models, tools, documents, or workflows change, re-examine what error an old rule still prevents, what replaces it, and when it fails. Use counterexamples to compare keeping, simplifying, making default, replacing, or retiring it—without cancelling user choices just because the system upgraded.

- Positive example: With a verifiable recovery entry in place, test repeating less saved history—while checking whether un-synced decisions and alerts can still be recovered if that entry lags or becomes unreachable. If the replacement cannot cover the gap, keep the original safeguard.
- Negative example: Dropping a verification step just because nothing went wrong for a long time, without checking whether the original hazard ever occurred—or whether that check was what prevented it. Proposing retirement is never permission to delete files, history, or unique records.
- **Boundary:** Removing unnecessary design is a valid outcome. An improvement in one project does not automatically become the default rule for all projects.

## 04 · Resolving Conflicts Between Principles

Compare competing options in the order below. If real-world danger, revoked authorization, or imminent loss of critical evidence arises, stop the affected actions and raise an alert immediately—do not wait for the comparison to finish.

1. **Can we do it?** Check safety, privacy, authorization, role boundaries, and non-negotiable requirements. If conditions are unclear, clarify them or remove the affected actions first.
2. **Does it actually help?** Clarify the goal, required correctness, and failure conditions. Delivery format never substitutes for real outcomes.
3. **What if it goes wrong?** Check ownership, blast radius, preservation, and recovery paths. For irreversible actions, state the residual risk explicitly and never invent a rollback capability that does not exist.
4. **Which option is simpler and easier to maintain?** Compare total cost across qualifying options, including the cost of doing nothing. Leave major trade-offs to the user, and never trade away gaps in steps 1–3 for convenience.

## 05 · Using These Principles in Requirements and Design Reviews

Start from a real usage scenario and ask three questions: **Who is hitting what difficulty? What happens if we change nothing? What evidence would change my recommendation?** Cite only the `PH` principles that actually affect the trade-off—do not mechanically score every requirement out of ten.

Seven outcomes are allowed: **Keep, Simplify, Merge, Revise, Add, Propose Retirement, Needs Verification.** When proposing a change, state the original rationale, key counterexamples, affected people and entry points, invariants that must not break, minimum verification, and fallback on failure. Reuse existing reports rather than inventing a mandatory new form.

## 06 · Stress-Testing Boundaries with Counterexamples

| Seemingly reasonable shortcut | What must not be lost | Better approach |
|---|---|---|
| Final sentence says "OK," so execute every option | Earlier explicit rejections, deferrals, and permission bounds | Preserve item-by-item intent and clarify only what still conflicts (`PH-01`, `PH-06`) |
| Shorten the handover to only the latest completed work | Original goal, remaining commitments, in-flight dependencies, and open risks | Trim repetitive prose while keeping verifiable entry pointers; independently check whether the incoming owner can find the next step (`PH-03`, `PH-08`) |
| Remove approval steps to interrupt the user less | Human decision authority and required approvals | Ask first whether the optional action is worth starting at all, then pick the right moment (`PH-02`, `PH-07`) |
| Add another check for every problem that appears | The rule itself may be the problem | Compare doing nothing, improving examples, and cutting steps; pick only after keeping necessary safeguards (`PH-05`, `PH-10`) |

## 07 · When to Revise These Principles

- **Triggers for revision:** Revisit relevant principles when counterexamples emerge, underlying assumptions no longer hold, or multiple designs repeatedly hit the same trade-off. Distinguish wording tweaks from changes in meaning; when meaning changes, record the original intent, rationale, and impact.
- **Audit the document itself:** If a principle cannot change any design decision, consider merging or removing it.
