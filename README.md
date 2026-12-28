# AI Evaluation & Reliability Lab

**Training Partner · Interactive learning environment · Development branch**

How do you know your AI system is working?

Imagine a support assistant gets **119 out of 120 checks** right. The one it misses sends an urgent outage to the routine queue. Would you put it on the help desk?

Before you decide, ask three questions.

1. How many complete tickets passed?
2. Did the old version handle the outage correctly?
3. Which failures should stop a release, whatever the average?

[Try the five-minute decision exercise](docs/first-lab.md) to see how the answers change the verdict. The figures above are a worked example.

## What this project is for

A product manager, a trainer and an engineer should be able to review the same AI behaviour together. One person can challenge the business rule. Another can inspect the test data and scoring function. Both should be able to explain what changed, what still fails and what evidence would change their decision.

The lab starts with a fictional support desk and follows it from prompt changes to a release review. Each exercise asks you to make a decision, inspect the evidence, change something and run the check again.

## What works today

Compare three synthetic response sets, inspect a missed outage and test a repair. Replay [45 local model outputs](docs/data.md) in a separate experiment. Inspect, export and reopen runs in the dashboard. See the [development record](CHANGELOG.md) for the current scope.

### Run locally

Use Node.js 24 and npm. From a checkout of this branch run the following.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. No account, model, key or paid service is needed. For a static build run `npm run build` and serve `dist/` over HTTP. To test from a clean checkout install the browser engines with `npx playwright install --with-deps chromium firefox webkit` and run `npm run check`. Run `npm test` for the fast offline unit checks.

| Start here | What you can inspect |
| --- | --- |
| [Public evidence audit](docs/evidence.md) | Reproduced results, weaknesses in the metrics and links to the original projects |
| [Learning design](docs/learning-design.md) | Decisions, feedback, accessibility and workshop delivery |
| [First lab and acceptance tests](docs/first-lab.md) | Worked example, proposed rules and how to challenge them |
| [Architecture and integration](docs/architecture.md) | Static build, data model, test boundaries and future adapters |
| [Roadmap and handover](ROADMAP.md) | Priorities, approval points, risks and recovery |

## How evaluation works

Every candidate must face the same cases under the same rules. Compare individual checks, whole cases and newly broken cases separately. A critical failure can veto promotion. An incomplete or broken evaluation cannot approve anything. A passing teaching exercise earns a further test, never production clearance.

To extend the design, start with a decision someone could reasonably get wrong. Supply original synthetic evidence, a contrasting case, a hand-scored result and an example where the evaluator itself could mislead. Keep scoring independent of the interface.

No reuse licence has been applied. See the [licensing proposal](ROADMAP.md#licensing-proposal) before redistributing material.
