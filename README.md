# AI Evaluation & Reliability Lab

**Training Partner** · Eight interactive labs, an evidence dashboard and a local sandbox

**How do you know your AI system is working?** A proposed support prompt passes 119 of 120 checks. Its one mistake sends a complete dispatch outage to routine help. Would you switch it on?

[Try the paper exercise](docs/first-lab.md) · [Run locally](#run-locally) · [Teach a workshop](docs/learning-design.md) · [Inspect the evidence](docs/methodology.md) · [See verification results](https://github.com/pablodcruz/ai-evaluation-reliability/actions/workflows/verify.yml?query=branch%3Adevelopment)

![The first decision in the lab. Ticket S04 asks about label size. The learner can choose a reply or ask for more evidence.](docs/images/first-decision.png)

A fictional dispatch service connects the exercises. Analysts, product owners, reviewers and trainers can make every decision without writing code. Developers can follow an answer back to its raw output, reference, scoring function and automated tests. The same cases support both conversations.

## Run locally

Use Node.js 24 and npm. From a fresh directory, run

```sh
git clone --branch development https://github.com/pablodcruz/ai-evaluation-reliability.git
cd ai-evaluation-reliability
npm ci
npm run build
```

Open **`dist/AI-Evaluation-Lab.html`** in a modern browser. The file includes the lessons, examples, font and scoring code. You can use it offline. If managed browser settings block local scripts, run `npm run preview` and open the local address it prints. Use `npm run dev` to edit the source.

No account, API key, inference service or paid call is needed. The initial dependency installation uses the network. Links to source material open GitHub only when followed. The lab keeps progress and up to 50 runs in the current browser when storage is available. Use synthetic data only. Export evidence before moving device, changing origin or choosing **Settings → Reset progress**.

For a still workspace, tap any orange header illustration or turn off **Settings → Animate header illustrations**. The choice applies across the lab. A device preference for reduced motion keeps all eleven illustrations still.

## Start with a decision

1. Make a prediction on S04. Compare the same 15 tickets under two prompts.
2. Use the ticket map or list to find the new failure. Open S11, check the escalation decision and try a repair. Change the baseline before deciding whether the repair deserves a fresh test.
3. Open **Dashboard → Worked examples**. Choose **Prompt B** and **Inspect failure**. Compare its critical case with Prompt C, then select a score to check its denominator. In **Comparable runs**, change the measure to compare complete tickets and individual checks.
4. In **Sandbox**, vary the weights or thresholds. Load your own synthetic JSON or JSONL. Editing a draft prompt never creates a model response.

![Dashboard comparing three prompts. B and C both pass 14 out of 15 tickets, but B has one critical failure.](docs/images/dashboard.png)

## What is implemented

| Exercise | Decision to make | Inspect the evaluator |
| --- | --- | --- |
| 1 · Prompt regression | Which prompt should get another test? | [Routes and eight checks](src/core/triage.ts) |
| 2 · Grounding | Which claims survive a later audit? | [Evidence and citations](src/core/grounding.ts) |
| 3 · Retrieval-augmented generation | Did the search, answer or evaluation key fail? | [Lexical search and answer rules](src/core/retrieval.ts) |
| 4 · Datasets and rubrics | Can a convincing answer bypass a weak rule? | [Weights, anchors and veto](src/core/rubric.ts) |
| 5 · Human and AI judges | Does the judge change its mind when replies swap places? | [Agreement and bias checks](src/core/judge.ts) |
| 6 · Agents and tools | Was a correct outcome achieved with permission? | [Trace and ledger audit](src/core/actions.ts) |
| 7 · Feedback loop | Which corrections deserve a permanent test? | [Review and sample versions](src/core/feedback.ts) |
| 8 · Release readiness | Release, pilot, test, improve or block? | [Repeated attempts, cost and gates](src/core/release.ts) |

In the search lab, open the missed sources and challenge the answer key. In the rubric builder, change a weight and watch the share of every other criterion change. In the release review, compare three attempts at the same task before deciding whether to proceed.

The capstone requires a decision, two to four measures, a specific attempt, written reasoning and a monitoring, escalation and rollback plan. Download the detailed text record, print the review or reopen the JSON in the dashboard. **Workshop guide** includes three timed sessions with printable group worksheets. **Help** includes an offline glossary.

## Where the numbers come from

The opening exercise uses authored fixtures. Its 15 tickets × 8 checks give 120 opportunities to pass. A whole ticket needs all eight. Any missed mandatory escalation blocks the candidate. Comparisons pair the same cases and check for newly failing criteria even when the whole ticket was already failing.

Two experiments include **77 saved local model responses** from Qwen3-0.6B. The 45 classifications and 32 judge votes are distinct from the teaching fixtures. All three recorded routing prompts scored zero complete tickets under the strict six-field contract. The model received constrained output instructions. These small examples cannot rank models or predict production performance.

The search lab uses a local algorithm. Agent actions and release telemetry are simulated. Human judgements belong to the learner. No screen runs live inference. Read the [data notes](docs/data.md), [metric definitions](docs/methodology.md) and [audit of the earlier demonstrations](docs/evidence.md).

## Verify or extend

```sh
npm test
python3 -B -m unittest discover -s tests -p '*_test.py'
npm run build
npx playwright install --with-deps chromium firefox webkit
npm run test:browser
```

Python is optional for the app. To independently recount a dashboard export, run `python3 tools/audit_report.py path-to-report.json`. Read [Testing](docs/testing.md) for platform requirements, limitations and manual checks.

Start a new exercise with an objective and a counterexample. Add the synthetic data under [datasets](datasets), the pure evaluator under [src/core](src/core) and an independent expected result under [tests](tests). Register the teaching activity, route, replay logic and content together. See [Architecture](docs/architecture.md) and [Contributing](CONTRIBUTING.md).

## Status and rights

This is a public development branch. The local lab, exports, [mobile layout](docs/images/mobile.png), automated checks and offline build are implemented. Next priorities include independent label review, timed learner trials, physical devices and assistive technology. See the [roadmap and recovery steps](ROADMAP.md), [changelog](CHANGELOG.md), [Training Partner integration plan](docs/integration.md), [future tools](docs/ecosystem.md) and [security guidance](SECURITY.md). No hosted application is announced.

The [licensing proposal](ROADMAP.md#licensing-proposal) awaits owner approval. No general reuse licence has been applied to original code or teaching materials. [Third-party notices](THIRD-PARTY-NOTICES.txt) retain their own terms.
