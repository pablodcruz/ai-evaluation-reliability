# Architecture and extension guide

[Overview](../README.md) · [Metric definitions](methodology.md) · [Data](data.md) · [Integration](integration.md) · [Tests](testing.md)

## Decisions

A static, browser-first workbench keeps the lessons usable on a workshop laptop without an account, database or inference service. TypeScript and Preact provide typed state and small, composable activities. Zod checks data where it enters an evaluator or crosses a file or storage boundary. Vite packages the site with relative paths. DM Sans and Lucide icons ship locally. The Python companion checks exported aggregates independently using the standard library.

The price of this design is that learners can inspect every answer in the distributed files. Public transfer cases teach good sampling practice. They cannot provide a confidential examination. Browser storage is local and fallible. The project intentionally has no server-side identity, cross-device synchronisation or hosted analytics.

## Where to look

```text
content/          Lab objectives, routes, workshop presets and glossary
datasets/         Versioned cases, evidence, fixtures, model recordings and simulations
src/core/         Deterministic evaluators, result contract, replay and comparison
src/modules/      Guided exercises, dashboard, sandbox and workshop guide
src/platform/     Session state, storage validation and file I/O
src/ui/           Evidence inspector, navigation controls, glossary and print view
src/content.ts    Catalogue, route parsing, workshop ordering and agenda text
src/main.tsx      Shell, navigation, error handling, settings and reset
src/style.css     Shared tokens, controls, reflow and focus styles
public/           Original mark and font notice
tests/            Vitest, Python checks and browser journeys
tools/            Optional recording scripts, audit CLI and build tools
docs/             Methodology, workshop and handover material
dist/             Generated locally by npm run build, excluded from Git
```

The flow is **activity → evaluator → report → run → dashboard or file**. An evaluator takes validated values and returns data. It never manipulates the DOM or fetches observations. Activities own the order of learner decisions. The evaluator still owns the verdict when the same settings are replayed from a file.

### Header illustrations

Each [lesson](../src/modules/index.ts) selects a named [curve](../src/ui/forms.ts). Dashboard, Sandbox and Workshop guide select theirs directly. The [renderer](../src/ui/paint.ts) projects the ribs onto a local canvas and shades them in depth order. No images, model requests or animation libraries are required.

[Sculpture](../src/ui/Sculpture.tsx) advances the pose only while visible and limits drawing to 24 frames per second. Animation time stays outside application state. A pause changes the local `motion` draft, which resets with progress and stays out of reports. The device’s reduced-motion preference takes precedence. If a viewer cannot supply a drawing context, the exercise remains available.

## Contract

The [result definitions](../src/core/results.ts) and [history format](../src/platform/history.ts) are executable TypeScript schemas. Domain-specific examples keep their own natural shape until evaluated.

| Level | Required information | Invariant |
| --- | --- | --- |
| Input | Stable ID, input, reference evidence, expected outcome, observed output or trace | Join by ID. Preserve raw failures and reject missing observations. |
| Check | Name, expected value, actual value, status, explanation and critical flag | Status is pass, fail or blocked. The critical flag describes the policy, even when the check passes. |
| Case | ID, input, output, reference and named checks | At least one check. Recompute success and critical failure from individual statuses. |
| Metric | Name, numerator, denominator, unit, description, contributing case IDs | IDs must exist. Proportions cannot exceed one. Display undefined for a zero denominator. |
| Report | Lab, dataset and split, candidate, method, source, model where applicable, settings, cases, metrics, totals, verdict, reason and format version | Derive totals. A failed critical check forces Block. The evaluator sets any additional policy. |
| Run | Unique local ID, ISO evaluation time, evidence fingerprint and report | Time describes scoring. The separate recording metadata describes generation. |
| Export | `training-partner/report-1` wrapper with one run | Import validates shape and counts, then reruns the selected built-in method before displaying evidence. |

The common report version is `1.0`. Each evaluator also names its own method version. Lab IDs 1–8 are the guided path. ID 9 is the sandbox. A failure category is the failed check name. The [analysis functions](../src/core/analysis.ts) retain case IDs and eligible denominators for overlapping categories.

The shared scorer recomputes case status before aggregating. Dispatch additionally checks the scoring function against four hand-labelled probes and independently reconciles each return value with the observed fields. [Tests](../tests/triage.test.ts) include a scorer that behaves correctly on probes and changes S11. Other domains use independent examples, invariants and replay tests. These checks cannot establish that the reference policy itself is correct.

## Provenance and persistence

- [Examples](../src/core/examples.ts) are evaluated locally and stay separate from the learner's journal. Two activities require a real learner review before any history appears. Recorded prompts travel with their attached outputs. A free-text draft cannot change them.
- [Session state](../src/platform/session.tsx) saves progress, validated drafts and the last 50 runs under `training-partner:reliability:v1` in local storage. Inaccessible, full or malformed storage produces a visible warning and an in-memory session. Reset removes the lab key only. There is no concurrent-tab merge. Use a single tab for a workshop.
- Storage validation checks schema and aggregates. Treat browser storage as user-controlled. The [file replay path](../src/core/replay.ts) goes further. It reconstructs a run from bundled observations, learner choices or supplied sandbox rows and compares the full result. An imported run is read-only and separate from personal history. Successful replay establishes internal consistency. Anyone can author the inputs.
- Exported JSON is capped at 2,000,000 bytes on import. Custom cases have separate [schema limits](data.md). Score exports omit free-text capstone reasoning. A print or text copy can include it by explicit choice. Saved custom runs include the supplied cases. Never enter sensitive information.
- [Vite](../vite.config.ts) hashes each JSON and TypeScript input under `content`, `datasets` and `src/core`. The SHA-256 of the serialised, sorted path-to-digest map identifies the evidence set. See `dist/evidence-manifest.json`. This identifies content. It cannot establish authorship. Record the Git commit for presentation, tests and tools. Rebuild or restart the dev server after editing evidence files to refresh the fingerprint.

## Build and delivery

`npm run build` runs strict type checks and a static build, then [packages the offline file](../tools/offline.mjs). The static site keeps relative asset paths. The single HTML embeds the script, CSS, local font and mark. It restricts scripts to the build hash, disallows network requests by default and contains the runtime notices. The packager checks for unexpected asset references and verifies third-party notices. The lab requires JavaScript for interactivity. A short paper example remains in the initial markup.

The hash router recognises only registered paths and workshop IDs. A static subdirectory therefore needs no navigation rewrite rules. See [future integration](integration.md) for isolation, mobile and linkage. Optional [model capture](data.md) is a separate manual project that never runs in application startup, build, CI or workshop use.

## Add a case or activity

1. Write the decision, a damaging counterexample, a repair and a transfer question. Give each example an ID, source statement and rationale. Check references before inspecting candidate results.
2. For a new dispatch case, update the expected codes and complete the matching fixture sets. A recording must retain the exact original inputs and case coverage. Use a new version or split to preserve the old recording.
3. For a new domain, place its data under `datasets` and implement a side-effect-free function in `src/core` using `check`, `result` and `assess`. Document the denominator and affected IDs for every metric. Use a new method or dataset version when semantics change.
4. Register a report replayer with validated inputs. Never load executable code from an export. Add hand-scored examples, an intentionally wrong result and round-trip tests. Consider a worked example only if it can be produced without pretending a learner made the decision.
5. Add the objective and route in [the catalogue](../content/catalogue.json), the screen and icon in [the module registry](../src/modules/index.ts) and a validated local draft. When extending beyond eight guided labs, allocate a stable ID distinct from sandbox 9, extend bounded schemas and route mappings, and migrate progress explicitly. Keep existing IDs stable.
6. Test a keyboard journey, 320-pixel touch use, 200% text, the offline build and the dashboard. Update the [workshop guide](learning-design.md), data notes, metric guide and [changelog](../CHANGELOG.md).
