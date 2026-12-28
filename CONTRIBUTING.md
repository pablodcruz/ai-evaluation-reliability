# Contributing

This public project is in development. Start with the [README](README.md), [scoring methodology](docs/methodology.md), [data notes](docs/data.md) and [licensing proposal](ROADMAP.md#licensing-proposal). There is no general reuse licence for original project material yet. Please discuss substantial contributions and rights with the owner before submitting them.

## A useful change begins with an example

Describe a decision someone needs to make, the smallest fictional case that exposes a problem, the expected behaviour and what the current version does. Include the cost of an error. For a scoring change, work out the expected values independently before editing the evaluator. A case that passes the current checks while violating the business rule is especially helpful.

Use only original synthetic data or material with documented permission, attribution and licence terms. Do not submit real tickets, personal information, access keys, client files, private teaching material or model weights. Keep externally generated observations separate from authored fixtures. Never describe an invented output as a recording.

## Working locally

1. Start from the verified `development` tip and use a focused branch. Preserve unrelated work. Do not assume a `main` branch exists.
2. Use Node.js 24, `npm ci` and `npm run dev`. Follow the [extension guide](docs/architecture.md) to keep teaching content, evaluation and UI responsibilities separate.
3. Add an independent passing case, a failing case, a boundary condition and a broken-input test. For interactions, exercise keyboard access, a narrow screen, reflow, reset and error recovery as relevant. Keep an explicit starting action and a chance to improve.
4. Run the [verification sequence](docs/testing.md). Use `npm run format` on TypeScript, TSX, JavaScript and CSS, then inspect the resulting diff. Review the educational language in British English. Update dataset versions, metrics and screenshots when the behaviour changes.
5. Review `git diff --cached --check` and the complete staged diff. Exclude generated builds, browser traces, machine paths and private data. Explain the learner impact, checks performed, remaining risks and any change to score comparability.

Use read-only CI without provider credentials. Keep model use, data transmission and deployment out of the normal build and tests. A proposed change needs reviewer agreement before merging. The project owner decides publication, licence and deployment separately.

For sensitive findings, follow [Security](SECURITY.md).
