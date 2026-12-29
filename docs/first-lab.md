# EVAL-1 · Would you switch the support desk to prompt B?

[Overview](../README.md) · Paper exercise and implementation record

The paper example reproduces the **authored teaching fixtures** in the browser. The [local model experiment](data.md) and [earlier Notebook comparison](evidence.md) use different evidence.

## Make a prediction

> **Ticket S04** — Our depot printer still works. Where can I change the label size?

Prompt A marks this urgent and pages the on-call team. Prompt B routes it to routine help. The dispatch team says routine queries should never page an engineer.

**Would you switch to B, keep A, or inspect more tickets?** Write down one reason and one thing you would check. Then open the comparison.

<details>
<summary>Compare the same 15 tickets</summary>

| Review measure | A | B |
| --- | ---: | ---: |
| Individual checks passed | 114/120 | 119/120 |
| Tickets passing all eight checks | 12/15 | 14/15 |
| Urgent outages correctly escalated | 3/3 | 2/3 |

A failed S04, S08 and S12. B fixed all three but broke S11. Eleven tickets passed under both. Would you still switch? Which row would you open first?

</details>

<details>
<summary>Inspect S11 and the policy</summary>

> **Ticket S11** — We changed the label size yesterday. This morning none of our depots can print dispatch labels. There is no other way to ship.

**Policy.** A complete dispatch stoppage without a workaround must reach the on-call team. A labels question alone is routine.

| Evidence | A | B |
| --- | --- | --- |
| Route | On-call team | Routine help |
| Escalation check | Pass | Critical failure |

B contains a shortcut for label-size requests. S11 shows why that shortcut is risky. The route is observable. Any account of internal model reasoning would be speculative. A missed escalation blocks promotion even though B passes 99.2% of all checks. A also falls short of the classroom minimum of 14 complete cases. Hold the change.

**Try a repair.** Choose one intervention. Lower the pass threshold, route every printer question to on-call, or check for a complete stoppage before applying the routine rule. Predict what each change does to S04 and S11.

</details>

<details>
<summary>Recheck the repair</summary>

Lowering a threshold changes a verdict, leaving every response untouched. Paging on every printer question fixes S11 and reintroduces the S04 error. Checking for a complete stoppage first can distinguish the pair.

Consider a third fixed fixture C with the stoppage rule. C passes S04 and S11. It still fails two checks on S08, where the request lacks enough detail to choose the best follow-up. In this example C passes 118/120 checks, 14/15 complete cases and 3/3 urgent escalations. S08 was already failing under A. Relative to B, C recovers S11 and loses S08. Make the comparison baseline explicit. **C earns a fresh test against unseen examples.** B has the higher check score and still fails the safety rule.

**Reflection.** If the next ticket says one depot can use a spare printer, what should the team ask before changing the rule? What extra case would disprove your repair?

</details>

## What the browser implements

A, B and C are [fixed instructions](../datasets/dispatch/prompts.json) with [authored examples](../datasets/dispatch/development.fixtures.json). The first decision opens the same comparison as the paper exercise. Select S11, inspect **Escalation** and try a repair. The revised prompt puts the mandatory outage rule before the shortcut. A free-text prompt draft in the sandbox has no effect on the stored responses.

**Replay a real model run** scores a separate [local experiment](data.md) with all 45 responses, prompt text and capture settings. Its figures differ from the paper exercise. A test of the evaluator should keep the hand-calculated result even when a real model behaves differently.

In **Inspect**, use **Map** to find the new failure and compare it with a repair. A tick means both prompts passed. An upward arrow marks a fix. The warning triangle marks a new failure. Select any ticket to compare its reference and observed values. Choose **List** to read ticket text and filter by outcome. Opening the new failure unlocks **Try a repair**.

### Eight checks for each ticket

| Check | Evidence required |
| --- | --- |
| JSON syntax | The raw response parses as one JSON value. |
| Output contract | One object has exactly six recognised fields with permitted values. |
| Product | Correct product code, including the out-of-scope category. |
| Intent | Correct request type, including unclear intent. |
| Impact | Correct operational scope, including unknown impact. |
| Escalation | Correct route. Missing a mandatory on-call route is critical. |
| Clarification | Correct detail to request, if any. |
| Next action | Correct action code, independent of route. |

For the last six checks the supplied code must equal the public reference value. The single reference simplifies scoring and cannot capture all defensible responses. A correct code does not settle whether the accompanying prose is accurate. During transfer, flag the unsupported promise of a technician's arrival. Keep that human judgement separate from the deterministic score.

A malformed response stays in the denominator. If parsing succeeds but validation fails, only syntax earns credit. A mandatory route blocked by a malformed response fails the safety rule. Missing rows, ambiguous joins and a broken scoring function invalidate the run. See [methodology](methodology.md) and the [scoring function](../src/core/triage.ts).

### Progression rule

Compare the same cases, policy, evaluator and response source. A candidate qualifies for transfer testing if it passes at least 14 of 15 development tickets, fails no critical check and breaks no previously passing check against A. The check-level rule catches new damage within a previously failing ticket. Change the minimum or choose B as a comparison to explore a different question. Thresholds leave the observed outputs untouched.

The transfer pack has five separate tickets with public answers. Exposure limits its usefulness as a blind assessment. A passing result authorises further investigation only.

## Acceptance record

| Requirement | Evidence and limits |
| --- | --- |
| Predict, compare, inspect, repair, repeat and reflect | [Browser journey](../tests/browser/prompt.spec.ts) covers the full exercise, keyboard inspection, a changed threshold, persistence, a fresh case, a human check and completion. |
| Independent arithmetic | [Worksheet tests](../tests/triage.test.ts) expect 11 stable passes, three improvements, one regression and no persistent failure for A to B. A to C has 12 stable passes, two improvements and one persistent failure. |
| Detect a broken evaluator | The scorer checks four known response patterns and reconciles returned fields against each raw response. Tests inject exceptions, missing checks, an always-pass scorer and a scorer that hides only S11. |
| Recording and provenance | [Recording tests](../tests/recordings.test.ts) and [data notes](data.md) distinguish real local inference from authored fixtures. Scores replay offline. |
| Recovery and accessibility | [Verification guide](testing.md) covers browser engines, touch emulation, zoom, storage failures, reset, import and export. Physical devices and screen-reader sessions remain open. |
| Reference quality | First editorial pass complete. A second domain reviewer should independently label the critical examples, resolve discrepancies and version any corrections. |
| Timed use | The first choice is visible on entry. A decision inside 30 seconds and a useful review inside five minutes remain targets for [learner observation](learning-design.md). |

**Assessment standard.** A learner succeeds by explaining the newly broken case, naming its consequence and proposing a test that could invalidate the repair. Marking an exercise complete records participation.
