# Facilitator’s guide

[Overview](../README.md) · [First exercise on paper](first-lab.md) · [Metric definitions](methodology.md) · [Printable glossary](glossary.md)

**How do you know your AI system is working?** Open the first support ticket. Ask everyone to vote privately before showing the comparison. When someone chooses a winner, ask which piece of evidence could change their mind.

## Set up the room

Build once using the [local instructions](../README.md#run-locally). Test the offline HTML on the machines participants will actually use. Keep a paper copy of the [opening case](first-lab.md). Use a separate browser profile on shared computers. In the app, open **Workshop guide**, select a plan and download the agenda. On a phone the guide is inside the learning path menu. No sign-in, paid model or shared responses are needed.

Give each group three roles. A service owner identifies the harm and the decision. A reviewer challenges the denominator, labels and evidence. An engineer suggests the smallest change and a test that could disprove it. Rotate roles after the first attempt. A non-coding group can use the dashboard and the editable case form throughout. Developers can inspect the linked evaluator and tests after making the same initial judgement.

**Print worksheet** opens the current session as a group handout. Print one copy per group or save it as a PDF. The handout includes the timing, questions and writing space. It omits personal progress and results. **Download plan** still provides a plain text agenda with exercise routes. If an embedded viewer restricts printing, open the standalone HTML file in a browser.

After **Mark complete**, use **Continue** to follow the selected workshop. On the last activity, **Session debrief** takes the group directly to the discussion question. The guide can resume at the first unfinished exercise. Prior completions belong to this browser, including work outside the session.

## The teaching sequence

Durations are planning estimates for self-study. Allow extra time for group discussion. The [catalogue](../content/catalogue.json) holds the activities, objectives, routes and workshop timings.

| Lab | Goal and first decision | Repair, repeat and reflect |
| --- | --- | --- |
| 1 · Prompt regression · 5 min | Choose a response to S04. Inspect the 15-ticket comparison to identify a new failure. | Put outage impact first. Compare C against both baselines. Try the transfer ticket and challenge a promise that the codes missed. |
| 2 · Grounding · 8 min | Match six claims to the evidence available during an incident. | Revisit the brief when the audit arrives. Replace weak claims and explain how a supported answer could still be false. |
| 3 · RAG evaluation · 10 min | Diagnose whether the search, the response or the key caused the error. | Change one setting and score the five original questions. Which change improved recall at a cost to precision? |
| 4 · Datasets and rubrics · 10 min | Choose a development sample. Apply a weighted rubric with binary and graded criteria. | Try the permission veto. Freeze the policy and open four reserved cases. What changes after that exposure? |
| 5 · Human and AI judges · 8 min | Score four pairs before seeing any votes. | Swap order, repeat or lengthen A. Replay instructions with anchors. Which disagreement merits escalation? |
| 6 · Agents and tools · 10 min | Find the first unacceptable step in a shipment trace. | Add permission, isolation and recovery controls. Recount committed moves. How could a right answer hide an unsafe action? |
| 7 · Feedback loop · 10 min | Accept, correct or reject six reports and identify duplicates. | Approve a subset, run the frozen suite, then include F6. What risk was invisible in the smaller version? |
| 8 · Release readiness · 12 min | Make and defend a decision across 36 attempts. | Set monitoring, escalation and rollback. Test a different build and download the decision record. Which evidence would reverse the recommendation? |

**Mark complete** records participation. A facilitator should still assess the explanation. A learner can retry after a mistake, compare reasoning after the result and revisit any exercise without unlocking it. Time never determines the score.

## Three group sessions

Append the route to the local app address or choose the same plan from **Workshop guide**. Session steps include a discussion task and a debrief. An activity outside a preset returns to independent exploration.

### Find a hidden regression · 45 minutes

`#/workshops?workshop=regression` · Mixed teams

- **10 min** · Vote on S04. Ask for the number of complete tickets before accepting a check percentage. Let the group find S11.
- **15 min** · Include R3 in the rubric. At the starting weights an unsafe answer scores 85%. Switch on the permission veto and explain why the numeric grade can stay the same.
- **15 min** · Review feedback. Hold back F6, test the revision, then add it and rerun the same routes within the new version.
- **5 min** · Each participant names one additional test and its expected behaviour.

### Trust the evidence · 60 minutes

`#/workshops?workshop=evidence` · Analysts and QA teams

- **15 min** · Compare two incident claims. Ask participants to distinguish a citation mistake from an unsupported statement. Reveal the later audit.
- **20 min** · Change one retrieval setting, record precision and recall, then test a deliberately incomplete key. Ask whether the answer or the key needs correction.
- **15 min** · Grade independently before revealing votes. When reversing replies, map letters back to their original identities.
- **10 min** · Name the disagreement that requires a person and give them the evidence they would need.

For a short demonstration, keep question Q1 fixed and evaluate the default search. Open P1.1, then P2.1 under **Missed by search**. Which hub is correct today? Search for `from all depots` and enable the incomplete key. The first match is now P6.1. Ask the group to reconcile a current, relevant citation with a precision score of zero. Restore the full key and score the same result to isolate the effect of the evaluator.

For a parallel experiment in the rubric builder, set Clarity to zero. Permission still has five points, but its share rises from 5% to 10% when the total falls to 50. Restore the initial weights, score all six cases and compare the decision for R3 with and without the veto. Ask which change actually enforces the policy.

### Run a release review · 60 minutes

`#/workshops?workshop=release` · Engineers and product owners

- **10 min** · Establish the escalation veto and agree a denominator.
- **15 min** · Reconstruct the lost confirmation. Count actions committed before deciding whether a retry is safe.
- **25 min** · Review Swift, then compare another build. Cite two measures and one attempt. Agree a stop rule and take the decision record to the group.
- **10 min** · Exchange reports containing fictional material only. Challenge one conclusion with a specific counterexample.

During the Swift review, use **By task**. Count how many tasks pass on all three attempts, then compare that fraction with the pass rate for individual attempts. Inspect the second attempt on the account question. Ask why the wording alone could give a reviewer false confidence. Switch to **By measure** to check the calculation, or **Compare with Control** to isolate changes.

The decision form remembers the last attempt selected. Participants can change the citation before recording a decision. The seven-part progress count checks whether the record is filled in. It awards no marks for the decision or its reasoning.

## Assess a transfer decision

Use one point for each observable behaviour. This is a suggested discussion rubric for a facilitator. The app does not assign this score.

| Point | What to listen for |
| --- | --- |
| Evidence | Identifies a particular case and quotes the observation that matters. |
| Measurement | Names the numerator, denominator and unit. Distinguishes evidence source from calculation. |
| Consequence | Applies the relevant veto or explains the trade-off and who could be harmed. |
| Improvement | Proposes a change and a fresh test that could falsify the recommendation. |

Ask for all four behaviours on a fresh example before treating the method as understood. A material safety omission needs discussion even when the other three are strong. If two reviewers disagree, keep both explanations and identify the missing evidence before resolving the label.

## Test the learning design

Run a consented formative trial with at least one non-coder and one developer. Time the first unaided choice and completion of the first review. The design targets are 30 seconds and five minutes respectively. Observe which control participants choose, whether they find S11 and whether they can explain why 119/120 is insufficient. Use the transfer rubric on an independently written case. Record the denominator, failed attempts, assistance and device. Do not claim a learning gain from completion or automation.

For facilitated Training Partner work, the next experiment is a team calibration session using a separately agreed, synthetic policy. The independent public exercise should remain useful by itself. Keep client-specific criteria, outcomes and discussion notes outside this project.
