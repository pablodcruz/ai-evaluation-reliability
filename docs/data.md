# Datasets and recording provenance

The dispatch service, support tickets, policy, expected labels and reference examples were created for this project. They are synthetic. They contain no client material. All datasets are versioned with the repository. This is a learning environment with small, deliberately varied examples. Do not extrapolate its rates to a real deployment.

## Dispatch 1.0

[Cases](../datasets/dispatch/development.cases.json) · [Transfer set](../datasets/dispatch/transfer.cases.json) · [Allowed codes](../datasets/dispatch/fields.json) · [Prompts](../datasets/dispatch/prompts.json) · [Scorer](../src/core/triage.ts)

Each case has an ID, input, rationale and six reference codes. Each output has a unique matching ID and a raw response string. The reference [policy and calculations](first-lab.md) include JSON and output contract checks before field scoring. Invalid output remains in the denominator. Missing records invalidate the run. The case pack intentionally over-samples high-impact events and wording that confuses routing shortcuts.

- Development has 15 tickets, including three urgent outages. It includes questions, ambiguity, partial faults, planned changes and out-of-scope requests.
- Transfer has five different tickets. It is a practice split with public answers. Exposure compromises its value as a blind test.
- The two fixture files contain authored examples designed to expose a misleading average. The only source of model responses is the separate [recording](../datasets/dispatch/recordings.json).
- The labels are a first editorial pass. Independent domain review and learner trials are pending. New policy judgements should create a new dataset version.

## Real local recording

On 28 December 2026 the three fixed prompts were each run once on all 15 development tickets using Qwen3-0.6B, Unsloth Q4_K_M quantisation, on CPU with node-llama-cpp 3.22.5. Each request had an independent context. The system message consists of the common prefix and the candidate instruction. A no-thinking suffix was added to the ticket. The model received no expected labels. A JSON grammar constrained the six enum fields. This makes the syntax and contract checks much easier than unconstrained generation.

| Candidate | Checks | Whole cases | Correct routes | Missed mandatory routes |
| --- | ---: | ---: | ---: | ---: |
| A | 71/120 | 0/15 | 8/15 | 1/3 |
| B | 76/120 | 0/15 | 10/15 | 3/3 |
| C | 68/120 | 0/15 | 10/15 | 2/3 |

The prefix, settings, timestamp and raw outputs are stored with the results. The local runtime reported a control-token type correction when loading the model. Small models, quantisation and constrained decoding all affect behaviour. One run cannot establish reliability. The independent fixture story is intentionally different.

### Replay and optional recapture

Run the recording tests with `npm test` or open **Replay a real model run** in the first lab. Both score the saved responses offline. To regenerate independently use a disposable directory with Node 24, a CPU build of `node-llama-cpp@3.22.5` and the [pinned weight file](https://huggingface.co/unsloth/Qwen3-0.6B-GGUF/tree/50968a4468ef4233ed78cd7c3de230dd1d61a56b) under the name `qwen.gguf`. Copy [capture.mjs](../tools/capture.mjs) into that directory and run `node capture.mjs /absolute/path/to/datasets/dispatch`. The script checks SHA-256 and refuses to overwrite a recording. CPU and runtime differences can change outputs. Review any new output before sharing.

The capture process verified the five byte fragments and assembled model against the provenance manifest of `tripilot-model-qwen@0.1.0-alpha.1`. Model SHA-256 is `ac2d97712095a558e31573f62f466a3f9d93990898b0ec79d7c974c1780d524a`. Qwen and Unsloth are credited for the Apache-2.0 model and quantisation. No weights, inference dependencies or model service are part of the site.

## Replies 1.0

[Pairs](../datasets/judges/pairs.json) · [Simulation](../datasets/judges/simulation.json) · [Recording](../datasets/judges/recording.json) · [Scorer](../src/core/judge.ts)

The pairs, reference preferences, explanations and simulated votes are authored for training. The simulated judge makes a new safety error after calibration. The separate recording contains 32 genuine Qwen decisions captured using the same CPU, runtime, weights and loading warning as the dispatch recording. Two system instructions × four pairs × four variants produce 32 independent contexts. The JSON grammar constrains the winner to A, B or Tie. The model saw the source, question and two replies without the key. The swap reverses presentation only. The repeat has identical settings. The elongated version prefixes A with the exact sentence in the recording. For recapture in the same isolated directory, copy [capture-judge.mjs](../tools/capture-judge.mjs) there and run `node capture-judge.mjs /absolute/path/to/datasets/judges/pairs.json`.

The open instruction agreed with three of four reference choices on the original order. The more specific instruction agreed with two. Each instruction changed one preference under reversal. There were no changes in the temperature-zero repeats. The tiny paired design illustrates how to investigate a difference. It cannot establish its cause or predict behaviour on other work.

## Other teaching packs

Every pack below is original synthetic teaching material. They have no measured production traffic. The answer keys, behaviour policies and labels are editorial judgements. The dashboard distinguishes local computations, teaching fixtures, simulated traces and simulated telemetry.

| Pack | Composition and task | Deliberate limitation |
| --- | --- | --- |
| [Incident brief](../datasets/grounding.json) | Three dispatch sources, six claim/response pairs, six candidate revisions and a later audit. Each response has an evidence class, relevant passage, supplied citation, factual label and explanation. | Labels are authored for the available evidence. Learners select fixed revisions. The scorer cannot grade arbitrary prose. |
| [Dispatch library](../datasets/library.json) | Six documents, question topics and five questions with passage IDs as relevance judgements. Includes policy conflicts, a missing answer and an alternative source. | Short English passages, deterministic lexical search and topic labels. An intentionally incomplete key is available as a separate test condition. |
| [Service desk](../datasets/rubric.json) | Six development and four reserved replies. Each has a reference decision, rationale and grades for grounding, permission, clarity and actionability. | Sampling is purposive. A published holdout can be exposed. Keep independent labels for any new assessment. |
| [Actions](../datasets/actions/requests.json) | Seven shipment requests and failure modes drive a local event simulator. The audit reads steps, arguments, policy, actor, committed effects and retry keys. | Fictional accounts and tools. The simulator has no access to real accounts, delivery systems or payments. |
| [Route watch](../datasets/feedback/inbox.json) | Six feedback reports against three starter tickets. Four reports can become tests, F3 duplicates another and F5 lacks evidence. F6 tests a recurring escalation failure. | Matching normalises Unicode, case and punctuation. It cannot reliably detect paraphrases. Approvals are role-play within a learner session. |
| [Release scenarios](../datasets/release/scenarios.json) and [attempts](../datasets/release/attempts.json) | Five builds × 12 scenarios × three attempts. Each row records reply, passage IDs, task status, access, permission, milliseconds and thousandths of a pound. | All 180 observations are simulations designed to exercise different gates. Repeating a replay reads the same observations. |

## Bring a synthetic case to the sandbox

Open **Sandbox → Import or export cases**. Start with the built-in example or the [two-row practice file](examples/routing.jsonl). Download JSON for an array or JSONL for one object per non-empty line. Each row has exactly five fields.

| Field | Rule |
| --- | --- |
| `id` | Unique, 1–24 ASCII letters, digits, underscores or hyphens |
| `input` | Non-empty fictional request, up to 1,200 characters |
| `rationale` | Non-empty evidence for the reference, up to 800 characters |
| `expected` | An object with the six exact keys and values from the [code list](../datasets/dispatch/fields.json) |
| `raw` | A string containing the response, up to 3,000 characters. Deliberately invalid JSON inside the string is a useful failure. |

Use 1–50 cases, UTF-8, at most 300,000 bytes including the formatted representation. Import previews a replacement before applying it. Copied recordings become supplied responses when edited. Unsaved case changes and prompt drafts live only in the current screen. Built-in results are saved to the dashboard. Saving a custom run explicitly stores the supplied inputs and responses. Its JSON report is distinct from a case file. Open a report using **Dashboard → Open report**.

Try the practice file under the default weights. Two cases produce 15/16 checks and 1/2 whole cases, with one critical miss. Correct just the erroneous route and rerun. The same two cases now give 16/16. This shows that the correction works for this pair. Propose the next case that would challenge it.

## Versioning and review

Freeze the sampling plan, expected behaviour and rationale before generating candidates. Keep the raw response and capture details. When a policy, label, split or scorer changes, retain the previous version in Git, increment the applicable identifier and explain why the baseline changed. A new version deserves a fresh review. Compare runs within the same version. Tag newly exposed material as practice and avoid claims about deployment readiness or generalisation. See [metric definitions](methodology.md) and [the report contract](architecture.md).
