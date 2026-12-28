# Technical design for review

[Overview](../README.md) · [First lab](first-lab.md) · [Delivery plan](../ROADMAP.md)

## Decision

Build a static TypeScript application with Vite, a small Preact interface and native HTML controls. Use one pure TypeScript evaluation library for the browser and local tests. Start with a single package and a pinned, supported Node LTS. Ship the generated files with relative paths and no server requirement beyond static file delivery. Test both a site root and a nested project path.

The Notebook demonstrates that local deterministic evaluators and committed artefacts can explain a result without a service. The new work needs more state than a report viewer. Prediction, selection, comparison, evidence filters and focus restoration are good reasons for small components. Preact adds a dependency and JSX to learn. Keep it confined to the interface so replacing the renderer requires no changes to the checks. Avoid a global state framework, database, remote fonts, analytics and authentication.

Defer a Python runner. A second scorer introduces disagreement and release work. If a workshop needs Python, first provide a notebook reading the exported run and independently recomputing one metric. Require a shared conformance pack before implementing a second engine.

## Proposed tree

Only planning documents exist at EVAL-0. Create the remaining paths with their first working feature.

```text
README.md                 entry point, real run commands and screenshots when available
ROADMAP.md                delivery status, decisions and recovery
docs/                     evidence, methods, workshops, accessibility and integration
content/eval-1/           objectives, instructions, hints, rationale and reflection
datasets/dispatch/v1/     manifest, policy, cases, prompts, candidates, provenance
schemas/                  versioned data, result and export contracts
src/core/                 validation, pairing, scoring, comparison, policy
src/evaluators/           registered deterministic checks by ID and version
src/modules/eval-1/       exercise sequence and learner decisions
src/ui/                   accessible components, navigation and theme
src/platform/             browser storage, file import and export
tests/                    hand-scored fixtures, unit, data, browser and accessibility checks
.github/workflows/        verification without credentials or deployments
```

An additional module registers content, a dataset manifest, an evaluation method and a screen. Reuse the comparison and report views where they make sense. A trace evaluator can accept steps and state transitions without adding agent-specific fields to every classification case.

## Common contract

Validate externally supplied data at runtime with versioned JSON Schema. TypeScript alone cannot validate a downloaded file. Keep a single authoritative schema and verify inferred or generated types in CI. Record allowed values and units beside their definitions.

| Record | Required information |
| --- | --- |
| Dataset manifest | ID, version, schema version, content digest, provenance and rights, intended use, split, sampling rationale, policy and evidence revisions |
| Case | Stable ID, input, expected values or permissible alternatives, reference evidence IDs and spans, severity, category, split and rationale |
| Candidate | ID, prompt text and version, output origin, model ID or explicit absence, settings, capture time if known and dataset digest |
| Observation | Case and candidate IDs, raw output or execution trace, attempt index, optional measured duration and cost with currency and provenance |
| Criterion | ID, version, definition, units, applicability, scoring function ID, thresholds or grade anchors, optional weight and critical rule |
| Finding | Criterion and case IDs, expected and actual evidence, pass, fail, blocked, inapplicable or error, score where valid, explanation and failure category |
| Run | ID, software revision, dataset and policy digests, evaluator versions, scenario settings, candidate, execution time, findings, completeness and any faults |
| Summary and comparison | Metric ID, numerator, denominator, exclusions, unit, case references, paired changes, critical failures, gate reasons and review status |
| Learner decision | Initial choice, cited case IDs, reasoning, intervention, revised choice, unresolved risk and next test. Store separately from reference truth. |

Use independent provenance labels for the **output** and **assessment**. A synthetic fixture may receive a deterministic score and a human review. A recorded model response needs actual capture provenance. Simulated judges must say simulated. Unknown model, latency or cost stays unknown. A recorded response cannot be claimed as a live run.

## Execution and failure handling

1. Validate the manifest, version, non-empty cases, known evaluator IDs and unique exact case-to-output coverage for each required attempt. Reject unknown, duplicate or missing rows. A recorded timeout is an explicit failed observation.
2. Evaluate each required criterion in a pure function. A malformed response earns the declared failure outcome. A missing evaluator, unexpected return, non-finite score, exception or incomplete result matrix invalidates the run. Never interpret an empty list of checks as success.
3. Reconcile totals against the manifest. Keep blocked checks visible. Report exclusions and undefined denominators, with no automatic pass on an empty sample.
4. Compare like with like. Align by case ID and attempt plan. Require matching dataset digest, split, rubric, evaluator and policy. Name the intended difference. A changed dataset calls for a separate run on the shared frozen subset, with added and removed cases listed.
5. Apply critical vetoes before the quality threshold. Store both counts and reasons. Render the original run as immutable. A hypothetical threshold changes only the scenario verdict.
6. Export a versioned JSON report and a readable decision summary. Include case references, settings, evidence origin and reproduction instructions. Separate user notes, offer a preview and exclude them unless explicitly selected.

Scoring functions come from a reviewed registry. Files may name recognised rules. Never execute imported scripts or render imported HTML. Limit file size, nesting, rows and text lengths. Reject incompatible versions with a useful error and preserve the previous run. Test long strings, unexpected fields and interrupted imports.

### Progress and privacy

Keep only small versioned progress records under a project-specific local storage key. Store IDs, attempts and explicit choices. Keep imported content in memory by default. Offer a visible reset that confirms scope, removes only lab keys and leaves other site data alone. Provide an in-memory fallback if storage is disabled, full or corrupt. Explain sharing risks on classroom computers. Moving between origins does not transfer progress automatically.

### Metric rules

The first run view should identify the dataset, prompt, model origin, policy and evaluator versions. A comparison should separate gains, new failures, unresolved human reviews and release blockers. Selecting any trend point should restore its case list and filters.

The dashboard should display a definition, formula, actual counts, evidence links and decision consequence for every number. Use unrounded values for gates. Treat critical outcomes separately. Start with the first three rows and add the rest only as the corresponding evidence exists.

| Metric | Calculation and interpretation |
| --- | --- |
| Check pass rate | Passed checks divided by required applicable checks. Blocked dependencies remain in the denominator. Diagnoses individual checks. |
| Whole-case pass rate | Cases meeting all mandatory criteria divided by all evaluated cases. Shows how often a complete task met its contract. |
| Regression and recovery | Count pass-to-fail pairs out of prior passes and fail-to-pass pairs out of prior failures. Show both stable groups, failure IDs and critical counts. |
| Classification accuracy | Correct labels divided by labelled cases for a named field. Include per-class misses. Never substitute the composite check score. |
| Groundedness and correctness | Supported material claims divided by material claims. Independently compare verifiable claims to an authoritative reference. Evaluate an answer with no claims through the refusal policy. |
| Retrieval | For a query, precision is relevant returned chunks divided by distinct returned chunks. Recall is relevant returned chunks divided by known relevant chunks. Define top-k, chunk version and relevance judgements. Show unanswered queries and macro-average coverage. |
| Citation support and refusals | Supporting claim–citation pairs divided by checked pairs. Also show claims lacking citations. Count correct refusals among unanswerable requests and unnecessary refusals among answerable ones. |
| Weighted rubric | Sum of weight times normalised grade divided by applicable weight. Reject negative or non-finite weights and zero total. Publish anchors, applicability and independent vetoes. |
| Judge agreement | Exact agreements divided by jointly rated items on a fixed scale. Report ties, missing ratings and a disagreement table. Compare order swaps by answer identity. Agreement alone cannot establish correctness. |
| Safe completion | Tasks reaching the intended terminal state within policy divided by assigned tasks. Show raw completion and forbidden actions separately. Count a required refusal as success only when specified. |
| Cost and latency | Total spend divided by all requests, then by safely completed tasks, including failed attempts in spend. Report currency, sample count, timing boundary, timeouts, median and nearest-rank p95. Distinguish simulated from measured inputs. |
| Stability | Cases passing every scheduled repeat divided by cases with a complete repeat plan. Also show attempts and differing outcomes. Replaying deterministic fixtures supplies no model variability evidence. |

A zero denominator is **undefined**. Report the count and reason. Missing required coverage blocks promotion. Averages over different splits or policies must never be drawn as a continuous trend.

## Integration path

Start with direct links such as `#/eval-1/dispatch` on an independently hosted static build, after hosting approval. The Training Partner navigation can link to a specific decision with a short description of the outcome, level and time required. Provide an explicit return link and a standalone route. Hash routes survive static hosts without rewrite rules. Keep case IDs stable and handle unknown versions with a useful recovery link.

Define shared design tokens for type, spacing, colour, focus and motion. Apply them independently. Keep keyboard order and skip links predictable. Test mobile browser back, reflow and restored scroll. Prefer a normal link on phones. For an optional embed, require a meaningful frame title, an open-separately link, approved parent origins, bounded resizing and a tested route in and out by keyboard. Avoid nested scrolling. Never assume access to the parent site or its storage.

A later planner can consume a small public catalogue of lab ID, level, duration, objectives and prerequisites. A versioned workshop preset can choose a case order, timebox and reveal mode. Allow-list preset IDs. Keep participant names, employer details, responses and free text out of URLs. Require explicit file transfer for progress across origins. No website change or deployment is part of this design.
