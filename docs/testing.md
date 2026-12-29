# Verification and accessibility

[Overview](../README.md) · [Methodology](methodology.md) · [Milestones and recovery](../ROADMAP.md) · [Workflow](../.github/workflows/verify.yml)

## Run the checks

Use Node.js 24, npm and Python 3.10 or newer. The Python audit is independent of the browser app. Playwright installation needs browser downloads and may require system package permissions. Use a clean checkout and a free loopback port 4173.

```sh
npm ci
npm test
python3 -B -m unittest discover -s tests -p '*_test.py'
npm run build
npx playwright install --with-deps chromium firefox webkit
npm run test:browser
```

After dependency and browser installation, `npm run check` runs Vitest, type checking, the production build and the browser suite. Run the Python checks separately. On a managed Linux machine with a system Chromium and restricted downloads, use the following local subset after the build.

```sh
CHROMIUM_PATH=/usr/bin/chromium npx playwright test --project=chromium
```

The browser suite starts its own production preview. Stop any previous process on the test port. The normal offline test opens the single file from disk. Some managed browsers block file navigation. With `CHROMIUM_PATH` set, the test permits one loopback HTML response and then disconnects the browser. All other resources must already be embedded. The CI job has no override and exercises direct file access on the three Playwright engines.

## Test strategy

| Risk | What the checks do |
| --- | --- |
| A teacher's answer key contains a mistake | The retrieval example includes a deliberately incomplete key. Independent exercises and hand calculations challenge the score. A second human review is still needed. |
| The scorer always passes or hides a regression | [Dispatch tests](../tests/triage.test.ts) assert explicit IDs and counts, broken scorers, blocked checks, duplicate or missing observations and exact thresholds. |
| Changing inputs makes a trend misleading | [Analysis tests](../tests/analysis.test.ts) separate versions, model sources and references. [Replay tests](../tests/replay.test.ts) reject manipulated checks, scores, metrics and verdicts. |
| A safety rule is lost in a high average | Review [tool ordering and committed effects](../tests/actions.test.ts), [approval](../tests/feedback.test.ts), [judge disagreement](../tests/judge.test.ts) and [gate precedence](../tests/release.test.ts). |
| A published example drifts from the implementation | [Documentation tests](../tests/documentation.test.ts) verify local links, the glossary and a hand-calculated sandbox file. [Browser tests](../tests/browser/sandbox.spec.ts) import that file and repair one response. |
| A report changes on export | Reopen a JSON file under Dashboard. Compare with `python3 tools/audit_report.py path-to-report.json`. The [independent Python tests](../tests/audit_report_test.py) cover duplicate IDs, invalid input, status errors, wrong totals and the critical veto. |
| A screen is inaccessible or leaks state | [Browser journeys](../tests/browser) check the rendered build, stored progress, malformed data, blocked storage, reset, keyboard, touch, case filters, export privacy, print media, offline use and nested routes. Automated requests outside the test server or outside GET are rejected in normal journeys. |

The Python utility reads a single report of up to 2,000,000 bytes. It recounts case and check statuses, including blocked checks and critical cases. A successful audit says that the arithmetic reconciles. It cannot regrade observations, authorise a release or validate who made the file. Reopen the same file in the app to rerun the domain evaluator.

## Recorded environment

Local verification used Node.js 24.22.3, npm 11.19.1, Python 3.12.14 and system Chromium 156.0.8078.79 on Linux. The lockfile pins Playwright 1.66.1, whose browser manifest specifies Chromium 161.0.8219.4, Firefox 162.0.1 and WebKit 27.2. Browser versions are test dependencies. They do not define minimum supported versions. Use the [branch workflow history](https://github.com/pablodcruz/ai-evaluation-reliability/actions/workflows/verify.yml?query=branch%3Adevelopment) and [milestone record](../ROADMAP.md) to check the exact commit. An older pass cannot certify a new commit.

Automated accessibility scans use axe-core with WCAG A and AA tags through 2.2 on entry screens and selected interaction states. Every entry route is tested at 320, 768 and 1,366 CSS pixels with 200% root text. Narrow touch emulation, visible focus, skip navigation, native dialogs, Escape and focus return have separate checks. An earlier Firefox failure at enlarged text led to wrapping claim controls.

Browser tests request reduced motion by default. The [illustration journeys](../tests/browser/sculpture.spec.ts) also enable motion, sample actual canvas pixels, pause by keyboard and touch, revisit the setting after reload, change the system preference and scroll away. [Geometry checks](../tests/sculpture.test.ts) sample a whole cycle for clipping and sudden jumps. For a human check, read the first ticket while the loop moves, then pause it and compare how easily you can concentrate.

The [first decision on mobile](images/mobile.png) and [critical case inspector](images/mobile-inspect.png) are real Chromium captures at 390 × 844 CSS pixels. The screenshots in the README come from the production build. The print review was checked in Chromium with all five simulated builds on A4. A short opt-in rationale added a third page. Paper size, browser headers and note length can affect pagination.

### Reviewing the learning journey

Use a clean browser profile and a 390 × 844 CSS pixel viewport with the bundled font loaded. The following checks cover the first screen and the steps after a tap. They measure the layout and behaviour. Test comprehension separately with learners.

1. Choose **I need more evidence** on the first ticket. Switch between the map and the list, inspect S11, then press Escape. Focus should return to the same ticket.
2. Open **Dashboard → Worked examples** after the two runs. The Prompt B verdict, reason and **Inspect failure** button should be visible before scrolling. Return to **Learning lab** and check that the inspection stage was retained.
3. Visit **Sandbox** and **Workshop guide**. Look for the primary action in the first viewport on each screen. For each workshop, check that print preview contains a group worksheet with no personal results.
4. Try [retrieval](../tests/browser/retrieval.spec.ts) with a blank query and a deliberately incomplete answer key. Open a source by keyboard and check that switching the retrieval unit changes how many passages its inspector shows.
5. In [the rubric](../tests/browser/rubric.spec.ts), remove the weight for clarity, then remove every weight. Check the displayed percentages, the accessible slider values and the disabled scoring action.

### Dark document viewers

The lab has a single light palette. A viewer may paint the document black or change the default colours of form controls and dialogs. The [accessibility test](../tests/browser/accessibility.spec.ts) simulates a black page with a dark system preference, then checks the exercise, dashboard and case inspector. The [offline test](../tests/browser/distribution.spec.ts) also sets a white inherited text colour. Both should leave the lab readable. System forced colours remain a separate manual check.

### Inline document previews

The offline test also loads the full lab into an iframe using `srcdoc` with only `allow-scripts`. The viewer blocks persistent storage. Start a comparison, open Dashboard with Enter, check both runs, visit Sandbox and return to the same case. The lab should keep its in-memory results throughout navigation. Reloading the file starts a fresh session in this mode.

## Still needs people

1. Use a physical phone in portrait and landscape. Zoom and use the software keyboard to edit a case. Confirm the focused field and close control are reachable.
2. Use NVDA with Firefox and VoiceOver with Safari. Confirm a meaningful title, predictable landmarks, button states, dialog entry and exit, result announcements and access to each calculation. Check forced colours and browser-level zoom as well as text resizing.
3. Compare PDF and plain text for the same decision. Check reading order and intended redaction. A browser-generated PDF has no accessibility certification.
4. Observe an unaided mixed-ability workshop. Follow the [trial protocol](learning-design.md) and resolve critical label disagreements separately.

A passing browser suite does not establish conformance, real-world model reliability or successful learning.
