# Training Partner integration plan

[Architecture](architecture.md) · [Catalogue](../content/catalogue.json) · [Facilitator’s guide](learning-design.md)

The lab and the Training Partner site remain independent. No deployment, change to the main site, shared session, analytics service or planner connection is part of this build. These are the interfaces ready for a future approved integration.

## Start with a link

Use a single **AI Evaluation & Reliability** entry in the training navigation. Start with a short question and a link directly into an exercise. Keep the lab usable on its own with the full learning path, dashboard and sandbox. A workshop invitation can link straight to its timed agenda.

| Destination | Append to the approved lab base address |
| --- | --- |
| First decision | `#/eval-1` |
| Claims, retrieval, rubrics and judges | `#/eval-2` through `#/eval-5` |
| Agent trace, feedback and release | `#/eval-6` through `#/eval-8` |
| Compare evidence | `#/dashboard` |
| Experiment | `#/sandbox` |
| Workshop chooser | `#/workshops` |
| A facilitated release review | `#/workshops?workshop=release` |
| Agent activity in that session | `#/eval-6?workshop=release` |

Other preset IDs are `regression` and `evidence`. The query sits **inside** the fragment. Only known presets and their listed activities participate in a session. The router ignores unknown preset values. Never put names, email addresses, account identifiers, learner choices or arbitrary return URLs into a link.

## Planner handoff

The build copies [catalogue version 1.0](../content/catalogue.json) to `dist/catalogue.json`. A future planner can read the file at build time. Check its version, brand, lab IDs, learning objectives, difficulty, duration in minutes, hash routes and validated workshop steps. For example, a QA team with one hour can choose **Trust the evidence**. A service owner can choose the first ticket. Treat durations as planning estimates.

Pin a reviewed catalogue revision alongside the planner. Construct links from a configured trusted base and known fragments. Never execute remote content. Test stale IDs, missing files and incorrect versions. Fall back to the workshop chooser or a plain description with an accessible direct link. Add new presets through the catalogue and [route tests](../tests/catalogue.test.ts). Preserve existing public IDs.

## Hosting and embedding

If separately authorised, a static server can serve the complete `dist` directory from its own origin or under a subdirectory. Use relative assets, HTTPS and the correct MIME types. Avoid caching the entry file indefinitely. Publish one matched build and keep the previous build available for rollback. The [distribution checks](../tests/browser/distribution.spec.ts) exercise a subdirectory and a self-contained offline file. The source repository has no deployment workflow.

Prefer direct navigation for full-length activities. For a short embedded demonstration, first test a dedicated origin and an iframe with a descriptive title, sufficient height, keyboard exit and a prominent full-page alternative. Review frame permissions, printing, storage partitioning and downloads explicitly. Avoid nested scrolling on phones. Offer a full-page path when storage or focus behaves differently. Keep cross-window messaging disabled until a specific, consented use and an exact origin allow-list exist.

## Visual and accessibility contract

Use DM Sans, warm paper, charcoal text, fine dividers and orange for selected actions. The core tokens live in [the stylesheet](../src/style.css). Keep focus rings, contrast, status text and keyboard order intact when adapting the shell. Preserve the single-column reading sequence, large touch controls and scrollable inspector at 320 CSS pixels. Provide a single clear route back to the workshop.

The [header illustrations](../src/ui/Sculpture.tsx) identify destinations. Their motion carries no data, including the wave beside Dashboard. Keep each title in text and preserve the pause control and reduced-motion behaviour. For a still workshop display, turn off **Animate header illustrations** in Settings on the presenting browser.

## State and release checks

Progress belongs to the current browser origin and storage key. Two copies under different paths on one origin may share that key. Separate origins do not automatically share progress. A local HTML file can behave differently across browsers. JSON transfer reopens an evaluation read-only. It never transfers a participant profile or marks a lesson complete.

Before linking publicly, review the licence, branding, mobile and screen-reader results, and rollback owner. Verify the direct routes, browser Back behaviour, offline handout, clear/reset flow and no-network scoring on the intended host. Keep future hosted services and provider credentials outside the browser. See the [provider assessment](ecosystem.md).
