# Evaluation glossary

[Overview](../README.md) · [Metric definitions](methodology.md)

Use **Help → Evaluation glossary** to search these terms in the offline lab.

**Accuracy**

How often an answer matches a reference. Always say whether you counted individual fields, replies or entire tasks.

**Agent trace**

An ordered record of requests, approvals, tool calls and results. Check the sequence as well as the reply.

**Baseline**

The version you compare a change against. Keep its data and scoring rules fixed.

**Calibration**

Checking and adjusting a reviewer or rule against agreed examples. Test the change again on fresh cases.

**Chunk**

One searchable piece of a document. A whole policy can contain several useful passages and some unrelated text.

**Citation**

A pointer to a source. Open it and check that it supports the exact claim, including dates and conditions.

**Critical failure**

An error that blocks progression under the chosen policy. A higher average cannot compensate for it.

**Denominator**

The number of eligible items in a rate. If two of five answers have citations, citation accuracy uses the two cited answers. Coverage uses all five.

**Evaluator**

A rule or reviewer that checks a specific property of a response. Try a known failure to see whether the evaluator detects it.

**Faithfulness**

Whether an answer adds anything the supplied evidence does not support. A faithful summary of an obsolete source can still mislead.

**Fixture**

A fixed example prepared for a repeatable test. In these labs the teaching fixtures are written by the author.

**Golden dataset**

A versioned set of examples with agreed reference answers or behaviours. Its labels can be wrong and should be challenged.

**Grounding**

Tying claims to evidence available at the time. Check factual correctness separately against an independent record.

**Hallucination**

A plausible claim introduced without adequate support, such as a guaranteed delivery time missing from the policy.

**Held-out set**

Examples reserved until the decision rule is fixed. Repeated tuning against them undermines the test.

**Idempotency key**

An identifier that lets a service recognise a repeated request. Reusing the key can prevent two changes after a lost confirmation.

**Inter-rater agreement**

How often two reviewers make the same choice. Two reviewers can agree on a wrong answer.

**Latency and p95**

Latency measures elapsed time. For p95, sort requests from fastest to slowest and take the observation at 95% of the count, rounded up.

**LLM as a judge**

Using a large language model to assess another output. Compare its judgements with human reviews and test for bias.

**Position bias**

Favouring an answer because it appears first or last. Reverse the display order and track the same answer by identity.

**Precision**

Of the retrieved items, how many were relevant? Returning extra irrelevant passages reduces precision.

**RAG**

Retrieval-augmented generation. Search for evidence, then use it to answer the question. Evaluate both stages.

**Recall**

Of all relevant items in the reference set, how many did the search find? If there are none, this ratio is undefined.

**Recording**

A saved model response with its prompt and settings. Replaying it runs the scoring rules again without asking the model.

**Regression**

Something that worked before now fails on the same test. It can happen inside a case that already failed a different check.

**Release gate**

An ordered set of conditions used to decide whether to proceed. For example, check permission breaches before speed.

**Rubric**

A list of criteria with descriptions of what each score means. Weights determine how much each criterion contributes.

**Simulation**

An authored sequence or rule that illustrates behaviour. The costs and timings in the release lab are fictional.

**Top k**

The maximum number of ranked items returned by a search. The actual result count can be smaller.

**Verbosity bias**

Preferring a longer answer regardless of its substance. Add words without changing the evidence and check whether the preference changes.

**Whole case**

One complete example. Every required check must pass for it to count as a success.
