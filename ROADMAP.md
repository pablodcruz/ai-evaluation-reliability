# Development record and roadmap

[Project overview](README.md) · Review candidate · 28 December 2026

**Current scope** — EVAL-0 documents the evidence, proposes the design and supplies a paper exercise. No application has been built, no licence applied and no hosting configured. The next decision is whether to proceed with the [EVAL-1 definition of done](docs/first-lab.md). Do not start application work until the review is complete.

## Delivery sequence

| Priority | Milestone and independently reviewable outcome | Key risk or dependency |
| --- | --- | --- |
| Now | **EVAL-0** · [Evidence](docs/evidence.md), [learning design](docs/learning-design.md), [architecture](docs/architecture.md) and [ecosystem](docs/ecosystem.md) | Confirm the target users, rights, provenance and decision rule. |
| First | **EVAL-1** · Complete one prompt comparison from prediction through repair, transfer and export | Validate the proposed threshold and critical labels with another reviewer. Establish automated tests before building the interface. |
| Next | **EVAL-2** · Match claims to evidence and distinguish truth, support and refusal | Source dates and a separate factual reference are essential. |
| Next | **EVAL-3** · Search, re-chunk and rerank a small local library | Relevance judgements must follow chunk versions. Separate retrieval, generation and labelling errors. |
| Next | **EVAL-4** · Build and version a rubric, then test it on a reserved sample | Avoid tuning on the test set or burying critical harm in a weighted average. |
| Next | **EVAL-5** · Score blind pairs and calibrate a simulated judge | Control order and verbosity. Small samples cannot demonstrate general judge reliability. |
| Extend | **EVAL-6** · Inspect safe and unsafe execution traces with the same final answer | All actions must remain fictional. Check side effects, isolation and approval order. |
| Extend | **EVAL-7** · Deduplicate corrections, approve a candidate locally and replay two versions | A single opinion cannot silently rewrite the answer key. |
| Extend | **EVAL-8** · Justify a release option and export an evidence report | Define risk ownership, repeated runs, cost, monitoring and rollback before evaluating. |
| Consolidate | **EVAL-9** · Compare compatible runs and experiment with local JSON or JSONL datasets | Start basic export and run history in EVAL-1. Add cross-lab views only once their denominators are known. |
| Review | **EVAL-10** · Audit accessibility, reliability, reproducibility, documentation and integration | Rehearse restoration in a clean checkout and report untested devices, unresolved defects and release blockers. |

The [teaching sequence](docs/learning-design.md) specifies the action and assessment in each lab. A future sandbox may change thresholds, case sets, weights and supported criteria. Prompt drafts must be clearly separated from recorded responses. No navigation should lead to a future feature.

## What needs to be proved

The public examples establish that small deterministic workflows can run locally. They do not establish business impact, robust semantic assessment or readiness for a real deployment.

| Gap | Response and evidence needed |
| --- | --- |
| A perfect fixture hides regressions | Include a plausible winner with a newly broken case. Require a learner to identify the harm without prompting. |
| Surface checks miss meaning | Demonstrate an irrelevant answer passing a proxy. Keep human assessment separate and measure disagreement. |
| Contaminated or unrepresentative samples | Version development and transfer packs. Record overlap, sampling rationale, label disagreements and exposed cases. |
| A bad evaluator can award a pass | Validate coverage and test known failures, a broken rule, an empty run and exact boundary values. |
| High average hides costly harm | Publish vetoes before scores. Require explicit decisions on privacy, permissions and recovery. |
| Mobile friction and unreliable persistence | Test the longest evidence at 320 CSS pixels, keyboard focus and blocked storage. Preserve a readable manual path. |
| Unverified model provenance | Use original synthetic fixtures until approved captures are available. Report the limitation in every run. |
| Lost environment or accidental publication | Keep the repository self-contained, verify every remote SHA, track checks and keep deployment separate. |

## Public repository strategy

- Use the existing public project repository and a dedicated `development` branch. Do not overwrite divergent work, force-push or merge without approval. Keep the first commit suitable for public review.
- Lead with a concrete decision, then link the exercise, tests and methodology. Once the UI works, add genuine desktop and mobile screenshots, a short local quick start and links to versioned examples. Avoid speculative demo links.
- Suggested topics after implementation include `ai-evaluation`, `prompt-regression`, `rag-evaluation`, `ai-reliability` and `technical-training`. Keep the repository description accurate about current capabilities.
- At EVAL-1 add CONTRIBUTING, SECURITY, CHANGELOG, a glossary, dataset cards, metric definitions, a trainer guide and an accessibility test record. Accept only synthetic examples with provenance. Provide a private route for sensitive reports before inviting contributions.
- Use GitHub Actions on pushes and pull requests with read-only permissions, pinned actions, frozen dependencies and no provider secrets. Check data, types, evaluator tests, static build, browser flows and accessibility. Do not deploy from CI. EVAL-0 is a documentation review with local checks only.
- Ship one meaningful reviewed increment at a time. Use annotated releases after approval. GitHub source access, branch integration and public application hosting are separate decisions.

## Licensing proposal

**Pending owner approval.** Recommend [Apache-2.0](https://www.apache.org/licenses/LICENSE-2.0) for original code and tests. It permits modification and commercial redistribution, includes an express patent grant with termination conditions, requires preserving relevant notices and marking changes, and does not grant general trademark rights.

Recommend [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) for original public lessons, diagrams and synthetic datasets where the author holds the necessary rights. It permits adaptation and commercial teaching with appropriate attribution, a licence link and an indication of changes. Others could sell courses using that material. Compliant recipients retain those permissions. A different choice is needed if commercial exclusivity is essential.

Keep brand assets, third-party material and separately commissioned or restricted content out of the grant. Use a clear path-by-path rights table and attribution record before adding licence files. Existing public repositories do not automatically gain these licences. No public reuse licence is granted here by this proposal.

## Resume and verify

1. Check the remote branches and compare the intended development tip to the local checkout. Start from the existing branch. Do not assume a `main` branch exists in a newly initialised repository.
2. Read this file, the [evidence and reproduction commands](docs/evidence.md) and the [first lab](docs/first-lab.md). Confirm review status before creating application files. EVAL-0 has no dependencies or startup process.
3. For this milestone check Markdown rendering, internal links, the hand-calculated transitions and public suitability. For later milestones record commands, actual test counts, browser versions and any skips at the reviewed revision.
4. Review the staged diff and scan for secrets, personal details, copied material and accidental generated files. Commit only verified changes. Push just the intended branch, compare `git rev-parse HEAD` with `git ls-remote origin refs/heads/development` and check GitHub Actions for that SHA. Record absent workflows separately from passes.
5. Use the last verified remote commit for recovery. Review any newer work before resuming. Keep a separate verified Git bundle when useful. Exclude local audit material and unrelated repositories from backups of this project.

A continuation should begin by freezing the new dispatch policy, case matrix and hand-scored expectations. Build the tests and scorer before the first interactive screen. Review the first complete exercise before adding the next lab.
