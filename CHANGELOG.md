# Development record

All entries refer to the development branch. Use `git log --oneline` for the exact revision for each milestone. Hosting and merging are separate owner decisions.

## EVAL-2 · Grounding and factual accuracy

- Added six claim assessments, source selection, an independent later record and a second pass over revised answers.
- Earlier EVAL-1 revision 2725578 passed [cross-browser CI](https://github.com/pablodcruz/ai-evaluation-reliability/actions/runs/52255784298).

## EVAL-1 · Prompt regression

- Implemented the 15-ticket comparison, paired regression inspection, prompt repair, separate five-ticket transfer exercise and human check.
- Captured 45 actual local model outputs. Displayed independently of the authored examples.
- Added a local dashboard, evidence inspector, report export and import, reset and storage fallback.
- Added reference, mutation and browser tests and proposed continuous integration. Independent label review, physical-device checks and observed learner timings remain open.

## EVAL-0 · Discovery

- Audited public work, defined the product direction and proposed acceptance criteria. The planning commit is `35c9641`.
