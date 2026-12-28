# Where the lab adds value

[Overview](../README.md) · Research and recommendations · 28 December 2026

Useful evaluation resources already exist. The [Hugging Face evaluation guidebook repository](https://github.com/huggingface/evaluation-guidebook) describes different learning depths and points to its successor. The [OpenAI Cookbook migration example](https://github.com/openai/openai-cookbook/blob/main/examples/evaluation/moving-from-openai-evals-to-promptfoo.md) already teaches the danger of changing the denominator and the value of replay. [Promptfoo](https://github.com/promptfoo/promptfoo) already offers configurable comparisons. Replaying examples, publishing percentages or making a dashboard would provide little distinction on their own.

## A testable proposition

Put a service owner, a reviewer and a developer in front of the same evidence. Ask each to predict an outcome independently, then agree on a release decision. Give them a counterexample that defeats their first rule. Require the group to defend a repair on a new case and leave with an evidence record a colleague can reproduce.

The distinctive combination is a no-code decision, a challenge to the evaluator itself, a repair with a visible trade-off, and an inspectable technical record. The same measure can be challenged from the business policy down to a single test. Keep the general lesson usable without a course booking. Validate this proposition with observed transfer to a fresh case and the quality of learners' reasons, alongside completion time.

## Future integrations

These are design assessments based on the linked first-party projects. No service was connected or benchmarked. Costs describe what would drive expenditure. Check current prices, terms and retention before adoption.

| Option | Lesson and interoperability | Cost, maintenance and decision |
| --- | --- | --- |
| [OpenAI](https://github.com/openai/openai-python) | Capture structured responses and tool calls through a separate Responses API runner. Keep raw and normalised forms. | Token and tool charges, model changes and review of retention. Consider one approved batch after the fixture workflow is stable. |
| [Anthropic](https://github.com/anthropics/anthropic-sdk-python) | Compare message content blocks and tool decisions against the same case contract. Preserve provider stop reasons. | Paid usage and additional schema mapping. Add only for a cross-provider learning question. |
| [Google Gemini](https://github.com/googleapis/python-genai) | Test structured content, safety stops and alternative formats. Distinguish blocked outputs from absent records. | Quotas, tier conditions, configuration differences and SDK drift. Defer until a distinct scenario warrants it. |
| [Local models via Ollama](https://github.com/ollama/ollama) | Optional instructor machine can demonstrate repeated runs and variability with an explicitly local model. Capture model digest and settings. | Hardware, memory, download, model terms and maintenance. Verify local-only operation. Never require a learner installation. |
| [LangChain](https://github.com/langchain-ai/langchain) | Map a pipeline's retrieval and tool steps to the neutral trace format. | Package churn and hidden defaults complicate teaching. Restrict to a comparison exercise. |
| [LangSmith](https://github.com/langchain-ai/langsmith-python) | Compare a reviewed trace and dataset experiment to local run IDs. | Hosted data transfer, retention, account and usage costs. Keep tracing off pending governance and consent. |
| [promptfoo](https://github.com/promptfoo/promptfoo) | First candidate for an offline portability exercise. Map scenarios to cases and compare individual assertions using saved responses. | CLI dependencies and configuration drift. Disable sharing and telemetry, pin the version and verify identical case coverage and outcomes. |
| [DeepEval](https://github.com/confident-ai/deepeval) | Compare a Python test-style metric and a model judge with calibrated human scores. | Python environment and potentially many judge calls. Preserve verdicts and investigate disagreeing cases. |
| [Ragas](https://github.com/vibrantlabsai/ragas) | Map references, retrieved context and answers to retrieval and faithfulness metrics. | Some metrics require embeddings or judges. Document definition differences and compute costs before comparing. |
| [OpenTelemetry GenAI conventions](https://github.com/open-telemetry/semantic-conventions-genai) | Translate trace IDs, parent relationships, operations and timings without changing the scoring model. | Evolving conventions and storage costs. Start with a local file, pin the mapping version and exclude prompts and personal content. |

### Provider boundary

1. Start with portable, versioned JSON and human-readable results. Prove coverage and grade parity before any external integration.
2. If approved, run capture outside the frontend with synthetic inputs, bounded requests, an explicit model ID and a cost ceiling. Keep keys in server-side secret storage. Require separate approval for paid calls and external submissions.
3. Review outputs for rights, personal data and unexpected content before they enter version control. Keep raw unreviewed captures away from the public checkout. Record provider, date, settings, prompt and model versions, failure modes, token and timing sources and uncertainty.
4. Import a reviewed recording as data. Preserve provider-specific details where normalisation would erase a meaningful distinction. Do not imply that an edited prompt generated a stored answer.
