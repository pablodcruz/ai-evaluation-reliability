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

The original audit verified the five byte fragments and assembled model against the provenance manifest of `tripilot-model-qwen@0.1.0-alpha.1`. Model SHA-256 is `ac2d97712095a558e31573f62f466a3f9d93990898b0ec79d7c974c1780d524a`. Qwen and Unsloth are credited for the Apache-2.0 model and quantisation. No weights, inference dependencies or model service are part of the site.

## Replies 1.0

[Pairs](../datasets/judges/pairs.json) · [Simulation](../datasets/judges/simulation.json) · [Recording](../datasets/judges/recording.json) · [Scorer](../src/core/judge.ts)

The pairs, reference preferences, explanations and simulated votes are authored for training. The simulated judge makes a new safety error after calibration. The separate recording contains 32 genuine Qwen decisions captured using the same CPU, runtime, weights and loading warning as the dispatch recording. Two system instructions × four pairs × four variants produce 32 independent contexts. The JSON grammar constrains the winner to A, B or Tie. The model saw the source, question and two replies without the key. The swap reverses presentation only. The repeat has identical settings. The elongated version prefixes A with the exact sentence in the recording. For recapture in the same isolated directory, copy [capture-judge.mjs](../tools/capture-judge.mjs) there and run `node capture-judge.mjs /absolute/path/to/datasets/judges/pairs.json`.

The open instruction agreed with three of four reference choices on the original order. The more specific instruction agreed with two. Each instruction changed one preference under reversal. There were no changes in the temperature-zero repeats. The tiny paired design illustrates how to investigate a difference. It cannot establish its cause or predict behaviour on other work.
