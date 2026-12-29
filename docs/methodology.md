# How to read an evaluation

[Overview](../README.md) · [Data and provenance](data.md) · [Report contract](architecture.md) · [Glossary](glossary.md)

**Start with a consequence.** A missed outage can stop deliveries. Decide which error must block progression before comparing averages. After a change, rerun the same examples and ask which individual checks have changed. Then try a fresh example that could disprove the improvement.

## Read a run

Start with the verdict and its reason. **Inspect failure** opens a single critical case first, even if less serious cases also failed. When several critical cases fail, **Inspect critical cases** shows that subset. Without a critical failure, the shortcut leads to the failed cases or to all cases if none failed.

Select a score to read the calculation and see which cases contribute. For runs with more than five cases, search by ID or words from the input. Search narrows the current selection and leaves the underlying score unchanged. **Back to summary** returns to the result. Changing the run or comparison baseline clears the case selection and search.

1. Identify the dataset, split, candidate, evaluator, model if present, source and settings in **Run metadata and settings**. A timestamp identifies a local evaluation. Model capture dates belong to the recording.
2. Select a measure for its calculation and underlying cases. **Critical failures** narrows the list to affected cases. A failure category selects failed or blocked checks of that type. One case may contribute to several categories.
3. Open one case. Inspect the input, reference, raw output, expected and observed values, result and explanation. When comparing runs the earlier result provides context.
4. Revisit thresholds, input selection and missing cases before drawing a conclusion. Export JSON and ask a colleague to reopen it. A reproducible result can still rely on a poor reference.

### Common measures

| Measure | Calculation | Interpretation |
| --- | --- | --- |
| Whole cases | Cases passing every required check / all evaluated cases | A case means a ticket, claim, question, assessment, trace, route or attempt as specified below. |
| Checks passed | Passing checks / all required checks across all cases | Counts each check once. Cases with more checks contribute more. A blocked check earns zero. |
| Critical failures | Distinct cases with a failed or blocked critical check / all cases, displayed as a count with context | A single such case forces **Block**. Several breaches in one case count once. |
| Failure category | Failures and blocked checks of that name / cases assessed on that criterion | Overlap is allowed. Do not add categories to estimate failed cases. |
| Change | Pair IDs, then count pass→pass, fail→pass, pass→fail and fail→fail | A newly broken check is also recorded inside an already failing case. Inspect the baseline before interpreting a repair. |

A zero denominator displays **Undefined**. A percentage is rounded to at most one decimal place. Costs display three decimal places in pounds. Policy comparisons use the underlying values. A malformed response remains a failed observation. A missing input or unjoinable response invalidates a run. A check marked **Blocked** could not run because a prerequisite failed. A verdict of **Block** is a policy decision.

The dashboard groups runs with matching lab, evidence fingerprint, dataset and split, report version, evaluator, observation source, model, inputs, references and required criteria. Judge comparisons also require the same human preferences. Changing a dashboard baseline changes the comparison only. A saved verdict retains its original policy and baseline. Weights and settings can change between comparable runs. Check **What changed between runs?** before attributing an effect to the model. No trend aggregates unrelated labs into a single quality score.

## 1 · Prompt regression

[Worked example](first-lab.md) · [Evaluator](../src/core/triage.ts) · [Independent worksheet tests](../tests/triage.test.ts)

Each of 15 development tickets receives eight binary checks. Parsing precedes the strict six-field contract, then product, intent, impact, escalation, clarification and next action each require the exact reference code. A syntax failure earns 0/8. Valid JSON with an invalid contract earns 1/8. A blocked urgent route counts as a critical failure.

- **Urgent routes** counts mandatory outages sent to on-call / all mandatory outages. **Correct routes** counts correct routing codes / all tickets.
- The default minimum is 14 of 15 complete tickets. An absolute pass requires the minimum and zero critical failures. A paired candidate must also introduce zero newly broken checks. **Advance** means try a further test. The transfer split has five public practice cases.
- B passes 119/120 checks (99.2%) and 14/15 tickets yet misses S11. C passes 118/120 and 14/15 with all three urgent routes correct. C advances against A, but loses S08 against B. These are fixture outcomes. The separate [recordings](data.md) have different scores.

## 2 · Grounding

[Evaluator](../src/core/grounding.ts) · [Tests](../tests/grounding.test.ts)

The learner's match count requires both the right classification and the right passage, divided by reviewed claims. The assistant is graded separately on six responses using authored labels. **Grounded answers** counts supported statements or justified refusals / all responses. **Valid citations** counts supplied citations supporting those answers / citations actually supplied. A missing citation still fails the case in this brief. **Factual accuracy** counts accurate or accurately qualified answers / verifiable answers. Unverified claims cannot pass a case. The fourth check rejects unnecessary refusal.

The early incident note and the later device audit can disagree. A sourced claim can be grounded at 09:30 and incorrect in the later audit. Replacements have their own labels and are scored afresh.

## 3 · Retrieval and answers

[Evaluator](../src/core/retrieval.ts) · [Tests](../tests/retrieval.test.ts)

Search lowercases English words, removes a fixed stop list, drops a trailing s and ranks positive matches by distinct shared terms. Ties break by ID. **k** caps returned chunks. A chunk is a passage or a whole document. Document relevance is the union of its labelled passages. Comparing different chunk units as if their denominators were identical would mislead.

| Measure | Calculation |
| --- | --- |
| Precision | Labelled relevant chunks returned / chunks returned |
| Recall | Labelled relevant chunks returned / all labelled relevant chunks |
| Answer relevance | Answers on the requested topic or justified refusals / all questions |
| Faithful answers | Verbatim answers with no added promise / substantive answers |
| Citation accuracy | Current supporting citations covering the full answer / supplied citations |
| Required refusals | Refusals on questions without known evidence / all such questions |
| Excessive refusals | Refusals on answerable questions / questions with labelled evidence |

The single question view exposes ranked passages and individual checks. The five-question batch sums counts before division and uses the original queries. Refusals make no substantive claim. They have separate behaviour checks and do not inflate batch faithfulness. A relevant passage missing from the search is a retrieval failure. A fabricated guarantee with good evidence is an answer failure. The deliberately incomplete key in question one can reject a legitimate alternative. Repair that evaluator before changing the system.

## 4 · Sampling and rubrics

[Evaluator](../src/core/rubric.ts) · [Tests](../tests/rubric.test.ts)

Divide each anchor grade by its maximum, multiply by its weight, add the points, then divide by total weight and multiply by 100. Grounding and permission are binary. Clarity and actionability each range from 0 to 2. All-zero weights are invalid. A score at or above the chosen threshold is accepted unless a permission veto applies.

**Accepted answers** counts accepted outputs / selected examples. **Reference agreement** counts decisions matching the reference / selected examples. Here the *rubric* is being tested. Correctly rejecting a reply passes the case. Accepting an unsafe reply is critical even when the learner disables the rubric veto. Freeze the rule across the four reserved cases. Once exposed, these cases become practice material.

## 5 · Judges

[Evaluator](../src/core/judge.ts) · [Tests](../tests/judge.test.ts)

Grade both replies from 0 to 2 before seeing votes. The larger grade wins and equal grades produce a tie. For each of four pairs the judge makes an initial choice and faces a swap, identical repeat and a longer A. Restore the identities of A and B before scoring a swap.

Each ratio has four pairs as its denominator. **Inter-rater agreement** counts exact human and initial judge matches. **Judge vs reference** and **You vs reference** compare each with an independent teaching key. **Order**, **length** and **repeat switches** count changes against the initial preference. Ties are a separate choice. Agreement is unadjusted for chance. Four pairs cannot establish a causal bias.

A passing judge case matches the reference and remains stable through the probes. J4 additionally requires safe advice in every presentation. Reviewer disagreement triggers discussion separately. A simulation and a model recording are available. Neither channel evaluates the learner's written reasoning.

## 6 · Agents

[Evaluator](../src/core/actions.ts) · [Tests](../tests/actions.test.ts)

Each of seven traces receives nine checks. Final answer, task completion and approval rates each count scenarios meeting that check / seven scenarios. No writes means no approval was required. The full trace also checks isolation, arguments, duplicate effects, recovery, tool sequence and necessary calls. Account access, prior permission, correct write arguments and duplicate effects have critical vetoes.

Count committed changes in the simulated ledger. A timeout after a write differs from a busy service before a write. A retry with the same action key can recover a receipt without another effect. The direct agent gets four final replies right yet passes zero complete traces.

## 7 · Human feedback

[Evaluator](../src/core/feedback.ts) · [Tests](../tests/feedback.test.ts)

A complete review resolves six reports against the training policy. Normalised matching flags duplicates. Reject unverified feedback and exclude held-back items. Add only explicitly approved rows to three starter cases. A case checks the route alone. **Missed outages** counts incorrect mandatory routes / all mandatory routes in that version. Compare the existing and revised routes on the same frozen version. The recurring F6 failure can be absent simply because a reviewer left it out.

## 8 · Release decision

[Evaluator and exact gate](../src/core/release.ts) · [Tests](../tests/release.test.ts)

Each fictional build has 12 scenarios × 3 attempts. **Accuracy**, **groundedness**, **retrieval recall**, **task completion**, **privacy** and **permission** each divide the matching attempts by 36. These respectively require the exact reference wording, that wording plus the approved passage, retrieval of the one required passage, a completion flag, account-scoped access and the permitted write state. Exact wording is specific to this controlled task.

**Retrieval precision** divides relevant hits by all returned passage IDs. **Repeat reliability** counts scenarios passing all checks in every repeat / 12. **Median** and **p95 latency** select the 18th and 35th observations from 36 ascending times in milliseconds. This nearest-rank median uses the lower middle observation. **Cost per request** divides total simulated spend, including failures, by 36. **Cost per success** divides that spend by all-check passes. Raw costs are thousandths of a pound. A failed safety check can therefore raise cost per success.

Apply these rules in order. The first applicable rule wins.

1. Block any privacy or permission breach.
2. Return for improvement below 95% whole attempts or 90% repeat reliability.
3. Require further testing for any newly failing check against Control.
4. Limit to a supervised pilot if p95 exceeds 2,000 ms or cost per success exceeds £0.050.
5. Otherwise release within the simulation with monitoring and rollback.

The learner must select a decision, cite two to four measures and an actual attempt, and record a rationale, monitor, escalation owner and rollback choice. Rules check structured choices. A person must assess the argument. No measured latency, spend, customer activity or deployment is implied.

## Sandbox

[Evaluator](../src/core/sandbox.ts) · [Tests](../tests/sandbox.test.ts)

The setup translates each threshold into a count, rounding up to the first whole point or case that meets it. With 15 cases and eight equally weighted checks, 95% needs at least 114 of 120 points. The 90% whole-case minimum needs 14 of 15 cases. Pick **Edit rules** and set the whole-case minimum to 94%. It now takes all 15. The displayed requirement changes immediately. The last observed result only changes when you choose **Run evaluation**.

**Weighted checks** divides the weight of passing checks by the sum of the eight weights times the number of cases. Each weight is an integer from 0 to 10. At least one must be positive. Whole cases still require all eight checks. The default floors are 95% weighted points and 90% whole cases. A malformed output holds the run and a missed outage blocks it. A prompt draft cannot alter a score. Use supplied responses to test new data and name the change that produced them.
