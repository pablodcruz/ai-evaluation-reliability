# EVAL-1 · Would you switch the support desk to prompt B?

[Overview](../README.md) · Five-minute paper exercise and proposed acceptance criteria

All numbers and decisions in this exercise are **illustrative design examples**. They are independent of the [reproduced Notebook runs](evidence.md). No model produced these examples.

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

B contains a shortcut for label-size requests. S11 shows why that shortcut is risky. The route is observable. Any account of internal model reasoning would be speculative. A missed escalation blocks promotion even though B passes 99.2% of all checks. A also falls short of the proposed minimum of 14 complete cases. Hold the change.

**Try a repair.** Choose one intervention. Lower the pass threshold, route every printer question to on-call, or check for a complete stoppage before applying the routine rule. Predict what each change does to S04 and S11.

</details>

<details>
<summary>Recheck the proposed repair</summary>

Lowering a threshold changes a verdict, leaving every response untouched. Paging on every printer question fixes S11 and reintroduces the S04 error. Checking for a complete stoppage first can distinguish the pair.

Consider a third fixed fixture C with the stoppage rule. C passes S04 and S11. It still fails two checks on S08, where the request lacks enough detail to choose the best follow-up. In this example C passes 118/120 checks, 14/15 complete cases and 3/3 urgent escalations. S08 was already failing under A. Relative to B, C recovers S11 and loses S08. Make the comparison baseline explicit. **C earns a fresh test against unseen examples.** B has the higher check score and still fails the safety rule.

**Reflection.** If the next ticket says one depot can use a spare printer, what should the team ask before changing the rule? What extra case would disprove your repair?

</details>

## Proposed implementation

Use an original versioned pack for a fictional dispatch service. A is a broad routing instruction. B adds explicit categories with an over-broad shortcut. C orders the outage policy before the shortcut. The learner chooses a fixed candidate, predicts a result and runs local scoring. Show the prompt text and attached evidence together. A free-text edit cannot select, fabricate or relabel a response.

### Evidence pack

- Fifteen development tickets, including three critical outages, matched routine lookalikes, partial outages, missing information, ambiguous wording and inputs outside scope. Include paraphrases and variations in length. Record the sampling rationale and known gaps. This deliberately enriched teaching sample cannot estimate production prevalence.
- A separate transfer pack of at least five fresh cases, including a new urgent/routine pair. Reveal it after a decision. Record prior exposure and retire used cases from claims of an unseen test. A public static bundle cannot keep answers secret.
- Stable case IDs, reference policy passages, expected values or allowed alternatives, severity and a rationale reviewed independently of candidate outputs. Two reviewers should resolve critical labels before freezing a version.
- One raw output for every case and candidate, with prompt version and provenance. Begin with explicitly authored synthetic fixtures. Keep a separate slot for reviewed recordings with model, configuration, permission and capture date. No authentic provider recording has been approved here. The authentic recording requirement remains open until a rights-cleared capture is available or the owner accepts a fixture-only first release.
- Keep the worked example above as a hand-calculated test oracle. Any genuine future recording receives its own observed result, even if it contradicts the lesson.

### Eight binary checks per ticket

| ID | Test | Evidence required |
| --- | --- | --- |
| 1 | Parse | Raw output parses as one JSON value. |
| 2 | Contract | A single object has exactly the required fields, types and permitted values. |
| 3 | Product | Product code is in the reviewed set for this ticket. |
| 4 | Intent | Intent code matches an allowed purpose, including uncertainty. |
| 5 | Impact | Reported scope matches evidence, including an unknown option. |
| 6 | Escalation | Route meets the policy. Missing a mandatory on-call route is critical. |
| 7 | Clarification | Requested detail codes match an allowed set for the information gaps. |
| 8 | Next action | Proposed action code is permitted for this case. |

Separate routing from next action. For example, a ticket can go to on-call while the assistant requests a diagnostic reference. A correct code cannot establish that the accompanying prose is accurate or considerate. Have the learner mark one misleading free-text explanation for human review. Never fold that judgement into the automatic score without disclosing the change.

A present but malformed raw response is a system failure. Give no credit to checks blocked by parsing, mark the dependency in the explanation and keep the denominator. If parsing succeeds but schema validation fails, keep the parse credit only. A critical ticket without a usable route fails the critical rule. A missing row, ambiguous join or broken scoring function instead invalidates the comparison. Never silently omit a case.

### Proposed promotion rule

Only compare valid runs on the same cases, policy and evaluator. A candidate qualifies for transfer testing if it passes at least 14 of 15 development tickets, incurs zero critical failures and introduces zero new whole-ticket failures relative to A. Record newly broken individual checks too. Require review of any such change even on an already failing ticket. Freeze the policy before looking at results.

The 14/15 rule is a teaching choice. One ordinary error can be investigated before further testing. One missed stoppage is unacceptable. Let learners explore stricter or looser minimum counts as a separate scenario while keeping the original verdict visible. A threshold change never alters the evidence. Passing this exercise says nothing about deployment authorisation.

## Definition of done for EVAL-1

All items below are **proposed**, with implementation pending review.

- [ ] A visitor can choose a route immediately, compare A and B, locate an unexpected failure, select a repair, re-evaluate C and make a decision on a fresh ticket. Wrong predictions earn an explanation and a retry.
- [ ] Each check links to the input, expected value, actual value, policy, outcome and rationale. A keyboard user can move from a summary to a failure and return with focus and filters intact.
- [ ] Resolve the recording requirement above and document any scope change. The pack, prompts, outputs and scorer versions are visible. Fixtures, human reviews and any real captures have distinct labels. A network test rejects model calls, tracking and external data submission.
- [ ] Hand-scored examples reproduce the four transitions for A to B. Of 15 tickets, 11 stay passing, three improve, one regresses and zero stay failing. A to C has 12 stable passes, two improvements, zero regressions and one persistent failure. C's remaining two missed checks are also missed by A.
- [ ] All eight checks have positive and negative tests. Include invalid JSON, null fields, empty datasets, duplicate and unknown IDs, missing rows, wrong types, an invalid label, reordered rows, equality at the threshold and a critical veto. Inject an exception, an omitted check and a scorer that always passes. The test suite must detect each fault.
- [ ] Repeat runs match apart from execution metadata. Exports contain enough information to reproduce the counts. Round-trip the supported run format, reject incompatible files and test reset, blocked storage and recovery after refresh.
- [ ] Pass type, unit, data, build and browser checks on the proposed revision. Test Chromium, Firefox and WebKit, touch emulation, keyboard only, reduced motion, 200% text, 320 CSS pixel reflow, contrast, screen-reader feedback and focus return. Record emulation and physical checks separately.
- [ ] In a timed formative trial with at least one non-coder and one developer, both attempt a decision within 30 seconds and complete the introductory review within five minutes without coaching. Each must cite S11, distinguish checks from tickets and justify a hold. Record failures and redesign before claiming the targets.
- [ ] Include a plain-language walkthrough, an engineering explanation, local commands, independent expected values, real screenshots, a workshop plan and recovery instructions. Review public suitability and rights, push the verified branch, match its SHA and record actual CI outcomes.

**Assessment standard.** A learner succeeds by explaining a newly broken case, naming its consequence and proposing a test that could invalidate their repair. Clicking through every screen is recorded separately as participation.
