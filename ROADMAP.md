# Project status, roadmap and recovery

[Run the lab](README.md) · [Development record](CHANGELOG.md) · [Reproduce the checks](docs/testing.md) · [Integration plan](docs/integration.md)

## State on 29 December 2026

The existing public repository began empty. Its first branch, `development`, became the default. The branch contains a working static lab with eight activities, 19 worked dashboard examples, personal history, an editable sandbox, 77 local model observations, three workshop plans, offline distribution and decision exports. No hosted application, account, telemetry service or paid API is configured. The site and the lab develop independently.

Use the [source audit](docs/evidence.md) for the evidence behind the project, [methodology](docs/methodology.md) for the current calculations and [architecture](docs/architecture.md) for the data model. The [changelog](CHANGELOG.md) records each increment. An original audit or an older passing workflow describes only its own revision.

## Milestones and remote checks

Each listed implementation is on the development branch. The push was checked against the remote commit at each milestone. The table records historical results. Check the [latest workflow for this branch](https://github.com/pablodcruz/ai-evaluation-reliability/actions/workflows/verify.yml?query=branch%3Adevelopment) for the current documentation and any later work.

| Milestone | Delivered | Revision | GitHub Actions |
| --- | --- | --- | --- |
| EVAL-0 | Public evidence audit and initial design | `35c9641` | Documentation only. No workflow yet. |
| EVAL-1 | Prompt regression, dispatch recording and early dashboard | [`2725578`](https://github.com/pablodcruz/ai-evaluation-reliability/commit/2725578) | [Passed](https://github.com/pablodcruz/ai-evaluation-reliability/actions/runs/52255784298) |
| EVAL-2 | Claim grounding and verified accuracy | [`bb301a1`](https://github.com/pablodcruz/ai-evaluation-reliability/commit/bb301a1) | [Passed](https://github.com/pablodcruz/ai-evaluation-reliability/actions/runs/52256173712) |
| EVAL-3 | Retrieval, generation and key errors | [`538b1e0`](https://github.com/pablodcruz/ai-evaluation-reliability/commit/538b1e0) | [Passed](https://github.com/pablodcruz/ai-evaluation-reliability/actions/runs/52256661446) |
| EVAL-4 | Sampling, rubric weights and transfer | [`87195f6`](https://github.com/pablodcruz/ai-evaluation-reliability/commit/87195f6) | [Passed](https://github.com/pablodcruz/ai-evaluation-reliability/actions/runs/52256955808) |
| EVAL-5 | Human scoring and judge probes | [`9ba528a`](https://github.com/pablodcruz/ai-evaluation-reliability/commit/9ba528a) | [Passed](https://github.com/pablodcruz/ai-evaluation-reliability/actions/runs/52257703325) |
| EVAL-6 | Tool calls, approval and recovery | [`9237349`](https://github.com/pablodcruz/ai-evaluation-reliability/commit/9237349) | [Passed](https://github.com/pablodcruz/ai-evaluation-reliability/actions/runs/52258333423) |
| EVAL-7 | Reviewed feedback and dataset freezing | [`9e9a157`](https://github.com/pablodcruz/ai-evaluation-reliability/commit/9e9a157) | [Passed](https://github.com/pablodcruz/ai-evaluation-reliability/actions/runs/52258634421) |
| EVAL-8 | Repeated attempts and release review | [`8e555e1`](https://github.com/pablodcruz/ai-evaluation-reliability/commit/8e555e1) | [Passed](https://github.com/pablodcruz/ai-evaluation-reliability/actions/runs/52259255155) |
| EVAL-9a | Dashboard comparisons and failure analysis | [`ecf24e1`](https://github.com/pablodcruz/ai-evaluation-reliability/commit/ecf24e1) | [Passed](https://github.com/pablodcruz/ai-evaluation-reliability/actions/runs/52259918706) |
| EVAL-9b | Local sandbox and file interchange | [`9c74654`](https://github.com/pablodcruz/ai-evaluation-reliability/commit/9c74654) | [Passed](https://github.com/pablodcruz/ai-evaluation-reliability/actions/runs/52260344288) |
| EVAL-10a | Full report replay | [`7c1c23a`](https://github.com/pablodcruz/ai-evaluation-reliability/commit/7c1c23a) | [Passed on rerun](https://github.com/pablodcruz/ai-evaluation-reliability/actions/runs/52260993874) |
| EVAL-10b | Workshop catalogue and enlarged text checks | [`9d0748f`](https://github.com/pablodcruz/ai-evaluation-reliability/commit/9d0748f) | [Failed](https://github.com/pablodcruz/ai-evaluation-reliability/actions/runs/52261814307) |
| EVAL-10c | Offline file and evidence manifest | [`a3b8514`](https://github.com/pablodcruz/ai-evaluation-reliability/commit/a3b8514) | [Failed](https://github.com/pablodcruz/ai-evaluation-reliability/actions/runs/52262482733) |
| EVAL-10d | Reflow fix, batch retrieval and Python audit | [`e5899f6`](https://github.com/pablodcruz/ai-evaluation-reliability/commit/e5899f6) | [Passed](https://github.com/pablodcruz/ai-evaluation-reliability/actions/runs/52263527864) |
| EVAL-10e | Comparison settings and offline glossary | [`45a9ad7`](https://github.com/pablodcruz/ai-evaluation-reliability/commit/45a9ad7) | [Passed](https://github.com/pablodcruz/ai-evaluation-reliability/actions/runs/52264082532) |
| EVAL-10f | Print and PDF review | [`0a0dfa4`](https://github.com/pablodcruz/ai-evaluation-reliability/commit/0a0dfa4) | [Passed](https://github.com/pablodcruz/ai-evaluation-reliability/actions/runs/52264948082) |
| EVAL-10g | Mobile failure inspector | [`824baff`](https://github.com/pablodcruz/ai-evaluation-reliability/commit/824baff) | [Passed](https://github.com/pablodcruz/ai-evaluation-reliability/actions/runs/52265854773) |
| EVAL-10h | Public workshop exercise, documentation and recovery | [`b4eb1e8`](https://github.com/pablodcruz/ai-evaluation-reliability/commit/b4eb1e8) | [Passed](https://github.com/pablodcruz/ai-evaluation-reliability/actions/runs/52266631127) |
| EVAL-10i | Contrast in dark document viewers | [`c6ce5f1`](https://github.com/pablodcruz/ai-evaluation-reliability/commit/c6ce5f1) | [Passed](https://github.com/pablodcruz/ai-evaluation-reliability/actions/runs/52322590202) |
| EVAL-10j | Inline preview navigation | [`4766c93`](https://github.com/pablodcruz/ai-evaluation-reliability/commit/4766c93) | [Passed](https://github.com/pablodcruz/ai-evaluation-reliability/actions/runs/52324108118) |
| EVAL-11a | Resume the learning path and investigate changed tickets | [`b0c88ec`](https://github.com/pablodcruz/ai-evaluation-reliability/commit/b0c88ec) | [Passed](https://github.com/pablodcruz/ai-evaluation-reliability/actions/runs/52420041634) |
| EVAL-11b | Dashboard verdict, case search and comparison shortcuts | [`16861eb`](https://github.com/pablodcruz/ai-evaluation-reliability/commit/16861eb) | [Passed](https://github.com/pablodcruz/ai-evaluation-reliability/actions/runs/52421168957) |
| EVAL-11c | Sandbox thresholds, run controls and export identity | [`768e982`](https://github.com/pablodcruz/ai-evaluation-reliability/commit/768e982) | [Passed](https://github.com/pablodcruz/ai-evaluation-reliability/actions/runs/52422259178) |
| EVAL-11d | Compare repeated attempts and complete a release record | [`4e3f3e1`](https://github.com/pablodcruz/ai-evaluation-reliability/commit/4e3f3e1) | [Passed](https://github.com/pablodcruz/ai-evaluation-reliability/actions/runs/52423077297) |
| EVAL-11e | Resume workshops, follow the debrief and print group worksheets | [`ff0ffd0`](https://github.com/pablodcruz/ai-evaluation-reliability/commit/ff0ffd0) | [Passed](https://github.com/pablodcruz/ai-evaluation-reliability/actions/runs/52423856299) |
| EVAL-11f | Inspect retrieval evidence and edit proportional rubric weights | [`55040ee`](https://github.com/pablodcruz/ai-evaluation-reliability/commit/55040ee) | [Passed](https://github.com/pablodcruz/ai-evaluation-reliability/actions/runs/52425058141) |

The first EVAL-10a job timed out installing browsers. Its rerun passed. EVAL-10b failed in the browser stage. EVAL-10c added detailed reporting and identified enlarged claim buttons overflowing in Firefox. EVAL-10d corrected the layout without weakening the test. Subsequent runs passed through EVAL-10g. Local verification of EVAL-10g covered 68 Vitest tests, eight Python tests and 33 Chromium browser tests. Its GitHub run exercised the browser tests across Chromium, Firefox and WebKit. The documentation increment adds two Vitest checks and a browser journey against the public JSONL exercise.

## Priorities for the next review

| Priority | Decision or test | Evidence needed |
| --- | --- | --- |
| 1 | Validate the educational outcome | Observe a non-coder and a developer without coaching. Time first choice and first review. Require an explanation on a fresh case. Follow the [trial protocol](docs/learning-design.md). |
| 1 | Check the reference standards | Independently label the critical, ambiguous and refusal cases. Resolve disagreements and version policy changes before making broader claims. |
| 1 | Finish human accessibility checks | Exercise physical phones, screen readers, forced colours, high zoom and PDF reading order. Use [testing guidance](docs/testing.md). |
| 1 | Resolve rights and distribution | Decide whether other organisations may reuse the teaching material commercially. Confirm attribution and reserved marks before applying any licence or distributing a public release. |
| 2 | Plan a small facilitated pilot | Test whether mixed teams can agree a release recommendation, identify the limiting evidence and propose a falsifying test. Completion alone is insufficient. |
| 2 | Harden long-term portability | Consider a versioned history migration and recovery from conflicting tabs. Today progress is per browser and imported reports require compatible scoring logic. |
| 3 | Validate a Training Partner link | Review the catalogue, origin, links, accessibility and rollback plan on an approved environment. Keep deployment and site changes separate. |
| 3 | Investigate external interoperability | Start with local assertion parity on a reviewed sample. Use [the options assessment](docs/ecosystem.md). Keep hosted tracing, paid inference and external submissions off pending explicit approval. |

## Public visibility and commercial use

Lead with the working decision and real screenshots in the README. Keep the source audit, tests and local instructions one click away. Suggested repository topics include `ai-evaluation`, `prompt-regression`, `rag-evaluation`, `ai-reliability` and `technical-training`. A suitable short description is “Eight hands-on AI evaluation labs with reproducible examples, a local dashboard and a release review.” Review topic and description changes with the owner before changing repository settings.

The distinctive offer is a common decision for both technical and business learners, a counterexample to a tempting metric, a repair, a repeat and a transferable evidence record. Test demand for facilitated calibration workshops and separately commissioned policy reviews. Keep the standalone material meaningful and keep private client work separate. No learner impact, adoption or sales have been established.

Use pinned, read-only checks on pushes and pull requests. Preserve the development branch. No merges, public releases, hosting, site integration or provider connections are automatic.

## Licensing proposal

**Pending owner approval.** Recommend [Apache-2.0](https://www.apache.org/licenses/LICENSE-2.0) for original code and tests. It permits modification and commercial redistribution, includes an express patent grant with termination conditions, requires preserving relevant notices and marking changes, and does not grant general trademark rights.

Recommend [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) for original public lessons, diagrams and synthetic datasets where the author holds the necessary rights. It permits adaptation and commercial teaching with appropriate attribution, a licence link and an indication of changes. Others could sell courses using that material. Compliant recipients retain those permissions. A different choice is needed if commercial exclusivity is essential.

Keep brand assets, third-party material and separately commissioned or restricted content out of the grant. Use a clear path-by-path rights table and attribution record before adding licence files. Existing public repositories do not automatically gain these licences. No public reuse licence is granted here by this proposal.

## Resume from the verified source

1. Inspect `git status --short --branch`, `git remote -v` and `git log -5 --oneline`. Check the fetch identity against `pablodcruz/ai-evaluation-reliability` without copying credentials into logs. Preserve outstanding work. Fetch the development branch without resetting the current checkout.
2. For a fresh machine, follow the [README](README.md#run-locally) and [testing guide](docs/testing.md). A pinned environment may start detached. Compare its SHA to the remote before selecting an existing branch or creating a new development branch. Avoid overwriting divergence.
3. Read the latest changelog entry and current issues. Keep new examples synthetic. Record a reference expectation and a failed counterexample. Run the relevant tests, inspect the rendered UI and review all intended changes.
4. Check paths, public suitability, credentials, rights, generated files and `git diff --cached --check`. Only commit verified work. Push just the intended development branch without force. Compare `git rev-parse HEAD` with `git ls-remote origin refs/heads/development`. Query GitHub Actions for that exact SHA. Record failures and fixes separately.
5. Keep a self-contained recovery bundle outside the checkout when handing over. Run `git bundle create ../lab.bundle refs/heads/development HEAD`, then `git bundle verify ../lab.bundle`. Restore into a fresh directory with `git clone --branch development ../lab.bundle ../lab-restored` and verify the SHA and tests. The restored origin points at the bundle. Confirm the correct GitHub remote before future network operations.
6. The bundle contains committed history. It excludes browser progress, pending changes, the dependency cache and generated output. Export useful reports separately. Keep private reviews, credentials and participant data out of the repository and public archives.
