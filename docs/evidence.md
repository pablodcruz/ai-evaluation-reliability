# What the existing demonstrations establish

[Lab overview](../README.md) · Public evidence review · 28 December 2026

The most useful result is the difference between **passing checks** and **passing complete cases**. It gives a learner a reason to question an impressive percentage before choosing a system.

## Evidence and provenance

I inspected the [AI Engineering Notebook at 7af1490](https://github.com/pablodcruz/ai-engineering-notebook/tree/7af1490edf19f34aea308bff425b28d7240d659c). GitHub Pages reported a successful build from that revision on the main branch. GitHub also reported successful validation, link and Pages workflows on the same commit. The audit network returned HTTP 403 for the Pages host. I rendered all five HTML files locally with their committed data in Chromium. This verifies the files and interactions described below. Live delivery and provider calls remain unverified.

**Implemented** means executable logic was found. **Reproduced** means a local check ran in this review. A **fixture** is fixed training data. An **exercise** asks the reader to perform work. This audit records discovery before development. The [current lab](../README.md) uses independently authored examples.

### Prompt comparison

[Public report](https://pablodcruz.github.io/ai-engineering-notebook/docs/prompt-regression-report.html) · [Runner, prompts and cases](https://github.com/pablodcruz/ai-engineering-notebook/tree/7af1490edf19f34aea308bff425b28d7240d659c/03-projects/prompt-regression-runner) · [Scoring function](https://github.com/pablodcruz/ai-engineering-notebook/blob/7af1490edf19f34aea308bff425b28d7240d659c/03-projects/prompt-regression-runner/src/prompt_regression/scoring.py)

**Implemented and reproduced with recorded training fixtures.** Both recordings have a null model identifier. They demonstrate scoring and comparison. They provide no estimate of a particular model's performance or the causal effect of a prompt change.

| Fixture | Checks passed | Tickets passing every check |
| --- | ---: | ---: |
| Baseline v1 | 66/120 = 55% | 4/15 = 26.7% |
| Structured v2 | 120/120 = 100% | 15/15 = 100% |
| Change | +54 checks, +45 percentage points | +11 tickets, +73.3 percentage points |

Fifteen synthetic tickets cover six product areas including unknown, seven scenario categories and three urgency levels. Each gets eight checks. The baseline failed missing-information coverage 10 times, response length 9, urgency 8, schema 6, product area 6, JSON parsing 5, problem terms 5 and the forbidden-term rule 5. These are 54 failures across 11 tickets. One malformed response can cause several failures.

The [export gate](https://github.com/pablodcruz/ai-engineering-notebook/blob/7af1490edf19f34aea308bff425b28d7240d659c/scripts/export_prompt_regression.py) requires a structured win, at least 95% of checks and at least a 25 percentage point gain. No case regresses in the supplied pair. The demonstration cannot show a rising average masking new harm without a different candidate.

#### What happens when the evaluator is challenged?

I varied one field or record at a time in an in-memory copy of the structured fixture and called the existing evaluator. No input files were changed. These are controlled checks of a scorer, never model generations.

| Intervention | Observed result | Implication for the lab |
| --- | --- | --- |
| Replace the first recommendation with an unrelated seven-word sentence about bicycles | 120/120 checks, 15/15 cases | Five words and a forbidden-term scan cannot establish helpfulness or factual support. Show an independent human judgement. |
| Lower the first urgency from high to low | 119/120, 14/15 | An operationally serious error can cost just one check. Make the escalation rule explicit. |
| Omit the first output record | 114/120, 14/15 | The missing value earned JSON and grounding credit. Candidate coverage must be checked before scoring. |
| Append a duplicate of the first output | 120/120, 15/15 | Indexing by ID can silently collapse duplicates. Reject ambiguous joins. |
| Set the first missing-information list to null | A type error interrupted scoring | Separate malformed model output from an evaluator fault. Exercise both paths in tests. |

To repeat these probes, load a fresh copy of the structured recording for each intervention and pass it with the unmodified cases to `evaluate_candidate`. For the unrelated response use “Our factory ships pink bicycles every Friday.” The 114/120 result reaches the numerical threshold and beats the original baseline by 40 percentage points. This is a calculation against the gate policy. The committed export was left intact. Use these observations to design new tests independently.

### Retrieval and grounded answers

[Public report](https://pablodcruz.github.io/ai-engineering-notebook/docs/enablement-eval-report.html) · [Source and questions](https://github.com/pablodcruz/ai-engineering-notebook/tree/7af1490edf19f34aea308bff425b28d7240d659c/03-projects/enablement-assistant)

**Implemented and reproduced.** Markdown sections become overlapping chunks with line references. Local lexical TF-IDF retrieval returns up to five results. The answer is assembled from source text. All 18 cases passed, with 11 answers and seven refusals. There are six direct questions, two paraphrases, three competing-source cases, four explicit refusal cases, one partial-coverage case and two adversarial cases.

The evaluator checks answer behaviour, expected source hits, citation structure, evidence targets, answer traits and optional citation limits. A target match can pass if any expected target matches. Seven cases have no citation targets. The report's 18 passing citation checks cannot be interpreted as 18 correct citations. EVAL-2 should link each material claim to a passage. EVAL-3 should count relevant retrieved chunks and missed relevant chunks separately.

### Actions and approvals

[Trace viewer](https://pablodcruz.github.io/ai-engineering-notebook/docs/agentic-workflow.html) · [Workflow and cases](https://github.com/pablodcruz/ai-engineering-notebook/tree/7af1490edf19f34aea308bff425b28d7240d659c/03-projects/agentic-workflow-demo) · [Support adapter](https://github.com/pablodcruz/ai-engineering-notebook/tree/7af1490edf19f34aea308bff425b28d7240d659c/03-projects/zendesk-style-support-adapter)

**Implemented and reproduced.** The viewer presents four saved scenarios. The deterministic backlog workflow passed seven CLI cases covering reads, approval, a simulated update and refusals. The case evaluator checks status, required and forbidden tool presence, and sources. Presence alone says little about ordering, exact arguments or duplicate side effects. The separate mock support adapter adds proposal, redaction and rejection examples. EVAL-6 should compare identical final answers with different execution histories.

### Human review and feedback

[Support triage](https://pablodcruz.github.io/ai-engineering-notebook/docs/support-triage.html) · [Candidate report](https://pablodcruz.github.io/ai-engineering-notebook/docs/feedback-candidate-report.html) · [Feedback logic](https://github.com/pablodcruz/ai-engineering-notebook/blob/7af1490edf19f34aea308bff425b28d7240d659c/03-projects/prompt-regression-runner/src/prompt_regression/feedback.py)

**Implemented console, reproducible recorded example.** Three synthetic samples support review. Browser tests exercised loading, acceptance, correction, a required reason, export and reset. A separate live path exists and was left unused. Static hosting alone cannot provide that API.

The recorded export contains four reviews. One was accepted and three corrected. Removing one duplicate correction left two unique candidates awaiting review. Approval can create a decision record. A separate reviewed change is still needed to alter the permanent dataset. EVAL-7 should make that last step visible through a new local dataset version and a replay of the previous suite.

## Other useful public work

| Source | Quality and boundary | Proposed use |
| --- | --- | --- |
| [Facilitator guide](https://github.com/pablodcruz/ai-engineering-notebook/blob/7af1490edf19f34aea308bff425b28d7240d659c/04-explainers/prompt-evaluation-facilitator-guide.md), [explainers](https://github.com/pablodcruz/ai-engineering-notebook/tree/7af1490edf19f34aea308bff425b28d7240d659c/04-explainers) and [labs](https://github.com/pablodcruz/ai-engineering-notebook/tree/7af1490edf19f34aea308bff425b28d7240d659c/02-labs) | Teaching material includes a 45-minute plan, audience levels, operating costs and production questions. No learner outcome study was established. | Write new facilitator questions and ask for a decision before showing the worked answer. |
| [Data Analytics Plugin Learning Lab](https://github.com/pablodcruz/data-analytics-plugin-learning-lab/tree/9496de96bd51120f2d04b5ae46db6b752830e6ec) | Implemented synthetic 32-row CSV, SQL, executed notebook, report artefacts and one-cell comparison. Eight Python tests passed. It tests narrative and calculation changes. | Use a new worked example where a denominator changes a commercial recommendation. |
| [LLM RAG demo](https://github.com/pablodcruz/llmragdemo/tree/605231a2f1d9919893a367af81e8eafd0df76ad8) | PDF and vector retrieval code with a refactoring exercise. No scored suite found at that revision. Source inspection only. | Contrast retrieval with proving that the right evidence was returned. |

No repository-wide reuse licence was identified for these three public repositories. Public visibility permits inspection and linking. It does not establish rights to republish source, prose, datasets, model outputs or artwork. Use fresh synthetic cases and original implementations. Record origin and rights per asset.

## Reproducibility notes

Use a disposable copy of the pinned Notebook revision, Python 3.12 and the repository's own instructions. No model credentials are needed for the checks below. From the Notebook root, run the following commands.

```sh
set -e
for script in scripts/export_*.py; do python3 "$script" --check; done
for project in prompt-regression-runner enablement-assistant agentic-workflow-demo zendesk-style-support-adapter local-ai-lab-runner; do
  (cd "03-projects/$project" && PYTHONPATH=src python3 -m unittest discover -s tests)
done
(cd 03-projects/prompt-regression-runner && PYTHONPATH=src python3 -m prompt_regression.cli compare recorded/baseline-v1.json recorded/structured-v2.json)
(cd 03-projects/enablement-assistant && PYTHONPATH=src python3 -m enablement_assistant.cli eval)
(cd 03-projects/agentic-workflow-demo && PYTHONPATH=src python3 -m agentic_workflow.cli eval)
```

Five exports matched. The five Python suites passed 15, 10, 8, 8 and 5 tests respectively. Seven Notebook Playwright tests passed on system Chromium 156 with video capture disabled because the Playwright video binary was unavailable. The browser tests and the CLI cases have different purposes and counts.

I also selected the last ticket, displayed the retrieval results, switched through all four traces, opened the feedback report and loaded a recorded triage example at 320, 390 and 1,280 CSS pixels. At 320 the document widths were 352, 371, 544, 384 and 412 pixels respectively. A targeted axe-core 4.10.3 scan flagged three scrollable regions for keyboard review on the retrieval page at 1,280 pixels. These observations describe those rendered states. They motivate narrow-screen and keyboard tests for the new lab.
