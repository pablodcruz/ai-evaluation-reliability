# Learning design

[Overview](../README.md) · Proposal for review

## One fictional service, several kinds of evidence

A dispatch company is introducing an AI assistant. It starts by sorting support tickets, then answers policy questions, searches documents and proposes actions. The team has to decide how much responsibility to give it. The same service reappears so learners can spend their time on the evidence instead of learning a new business in every lesson.

The central question is **How do you know your AI system is working?** Every lab ends with a decision a colleague could challenge. The learner takes away a compact record of the case, change, evidence, remaining uncertainty and next check.

Offer three ways into the same material.

- **Decide.** Read a short request and choose an action. Business analysts and product owners can finish without code.
- **Investigate.** Check the policy, inspect a failure and question the measure. QA staff and trainers can change assumptions and compare judgements.
- **Inspect the implementation.** Open the actual fixture, test, formula and evaluator version behind the result. Developers can reproduce it locally.

Keep the evidence and verdict consistent across views. Let people switch at any point. A trainer can hide the worked answer until the group commits to a prediction.

## The teaching sequence

Start with a realistic problem and a short objective. Show the system's output beside the evidence it used. Ask for a decision. Reveal the method, measured result and explanation. Let the learner change one thing, rerun and compare. Close with a reflection and an optional technical investigation. Save the first decision alongside the revision so learners can explain a change of mind.

| Lab and objective | Evidence and decision | Change and measure again | Reflection and optional investigation |
| --- | --- | --- | --- |
| 1 · Detect a regression | Two prompts route a label query. Choose a candidate before seeing the suite. | Try a third fixed candidate. Compare checks, whole tickets and newly missed outages. | Which case changed the verdict? Inspect the join and tests. |
| 2 · Ground a claim | Match each claim in an incident update to dated source passages. Mark support, contradiction, missing evidence or justified uncertainty. | Remove an invented promise, replace a bad citation or undo unnecessary refusal. Recount supported claims and answerable questions answered. | Could a true statement lack evidence here? Compare an outdated source with a later verified record. |
| 3 · Locate a retrieval failure | Search a small policy library. Inspect chunks, ranks, irrelevant matches, missing text and conflicting revisions. | Change chunk boundaries, result count or a filter. Recompute precision and recall. Use a deterministic extractive response or an explicit refusal. | Did retrieval miss evidence, did the response misuse it, or did the answer key omit a valid source? Inspect the ranked list. |
| 4 · Define quality | Select typical, negative, ambiguous and edge cases. Write expected behaviour and allowed alternatives before scoring a draft. | Mix binary rules, graded anchors, weights, vetoes and a threshold. Compare with a reasoned reference assessment, version the rubric and try a reserved case. | Can polished wording outweigh a wrong total? Inspect sensitivity to sample mix and weight. |
| 5 · Evaluate the judge | Score two answers privately against anchors. Reveal recorded simulated judgements after committing. | Swap positions, vary verbosity, repeat an identical pair and calibrate against a reference. Recount agreement and escalate unresolved disagreement. | Was the preference stable when order changed? Inspect a disagreement table and tie handling. |
| 6 · Audit an action | Step through fictional tool calls with actor, arguments, permissions and outcomes. Two traces end with the same message. | Change approval timing or retry handling in a local simulation. Check order, isolation, completion, correct refusals, unnecessary calls and duplicate effects. | Would a correct final answer hide an unauthorised action? Inspect the state transitions. |
| 7 · Turn feedback into a test | Accept, correct or reject a proposed route. Classify the failure and spot repeated reports. | Draft a case, require review, freeze a new local set, rerun and track recurrence by failure family. | When is a correction a policy change? Inspect a version diff and the approval record. |
| 8 · Defend a release decision | Review repeated synthetic runs for quality, retrieval, task completion, permissions, privacy, cost and latency. | Choose release, limited pilot, further testing, return for improvement or block release. Specify monitoring, escalation and rollback. Test a revised build against the same gate. | Which evidence could reverse your choice? Download a report that includes contradictory evidence and unresolved risks. |

Introduce a small fixed rubric in the first lab and a one-claim judgement in the second. Formal rubric construction comes later, once learners have a reason to mistrust an easy metric. Let workshop leaders jump straight to a lab with a short prerequisite example. Never require a game score to unlock training.

## First screen and interaction

Proposed text layout, with no dependency on a marketing page or an introduction video.

```text
Training Partner     AI Evaluation & Reliability Lab     My runs

Would you page the on-call team?
Our depot printer works. Where can I change the label size?

A   Page the on-call team          B   Send routine help
[ Choose A ]                       [ Choose B ]
[ I need more evidence ]           Read the routing policy

Fixed synthetic examples · No model calls
```

A choice opens a short comparison. A control labelled **Inspect the missed outage** moves focus to the ticket, its policy and both routes. The next control, **Test the repair**, states what the fixed candidate changes. Preserve the original result while displaying the new one. If the learner asks for evidence first, show the policy without revealing the result. A correct guess still needs a justification.

### Visual and interaction direction

Use warm off-white surfaces, near-black type, fine rules, a single orange accent and a darker high-contrast action colour. Reserve monospace for IDs, compact figures and optional JSON. Prefer an independently licensed sans serif or system fonts. Avoid copying a brand mark or font file. Check text and focus contrast on each actual background.

Give the question first priority. The selected ticket and its evidence belong together. Use a single comparison table with explicit labels such as **Fixed**, **New failure** and **Still failing**. Selecting a count filters to the underlying cases. Provide a plain list equivalent for any diagram. Avoid scores that cannot be traced to evidence.

On phones, put the ticket before the actions and show each comparison as a labelled pair. Wrap identifiers, collapse code and keep the chosen action and feedback close. Keep a visible route back to the previous result. Target 44 CSS pixel controls, clear focus rings and no reliance on hovering, dragging, colour or movement. Use native controls, meaningful headings, a skip link, polite announcements for updated scores and predictable focus after navigation. Test keyboard and assistive technology separately from automated scans.

Make retries cheap. Offer a hint about the policy before revealing the answer. Use reduced motion by default for instructional changes. Keep a readable worked example available if scripts fail. Do not use points for approving more releases or moving faster.

## Workshop use and assessment

**45-minute session.** Spend five minutes on the first prediction. In the next ten, pairs inspect the broken case. Give them ten minutes to challenge the rubric, ten to test a repair and five to write a decision. Use the final five for a new transfer case and a discussion of what remains unknown.

Assign a service owner, a reviewer and an engineer in each group. The owner names the harm, the reviewer checks the evidence and the engineer challenges the test. Rotate roles before the transfer case. In a non-coding group the engineer can inspect a decision table.

**Scoring the explanation.** Ask for the correct denominator, one named regression, its consequence and a proposed counterexample. Record each as demonstrated or missing with a short reason. A release recommendation that overlooks a mandatory veto needs review regardless of the total. Repeat on a new example. Compare reasoning before and after, recording assistance used. This is a formative exercise, with no claim of professional certification.

A general tutorial often ends at the first passing run. This lab should continue until the learner can make a defensible decision, find a weakness in the measure and describe what evidence would change their mind.
