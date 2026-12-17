# State NAEP Microsite Kit

> **Mock-up. Not an official report.** Built for the Next Gen NAEP design sprint to show what a state agency could deploy. Montana is the worked example. This is not a publication of the Montana Office of Public Instruction, the National Center for Education Statistics or the National Assessment Governing Board.

A model for a state edition of the Nation's Report Card that an agency can host itself: three static files on any web server, with no build step, no database and no login. The analyses and the wording rules are the same for every state. The state's own voice lives in one file.

## Open it

Open `index.html` in a browser, or visit this repository's GitHub Pages address. `single-file/index.html` is the same site in one file.

## What is on it

| Page | What it holds |
|---|---|
| Overview | A summary across the four tests, and one worded answer for a grade and subject: against the nation, against the state's own past, and the two combined |
| Trends | Average score, NAEP achievement levels and percentiles over time, with the significance test behind each change |
| Student groups | Results by student group, and the gaps that are statistically significant |
| Among the states | Every state sorted by the NCES test: scored lower, not significantly different, scored higher. Comparison sets the state chooses |
| Explain the results | Five checks to run before explaining a result, including the state's own test beside NAEP |
| Suggested language | Sentences a state can use, a "say this, not that" list, and a checker for a draft |
| Methods and data | Where every number comes from, the check against the published NCES snapshots, and the rules the site cannot break |
| The model | How a state would deploy the kit, what works today and what is not built |

## Files

| File | What it is |
|---|---|
| `index.html` | The site engine, built from `src/`. A state does not edit it |
| `state-config.js` | The state file. It is the only file a state edits |
| `naep-data.js` | The data pack for one state, pulled from the NAEP Data Service |
| `single-file/index.html` | The same site with both files inlined |
| `src/` | The sources of the engine, and `bake.js`, which rebuilds `index.html` |
| `tools/naep-pull.js` | Pulls one state's data pack from the NAEP Data Service, in a browser |
| `tools/smoke.js` | A headless check of every page and switch |
| `DATA-SCHEMA.md` | The layout of the data pack |

## Rules the kit keeps

- "Higher", "lower" and "not significantly different" come only from the significance tests of the NAEP Data Service. Nothing is recomputed. There is one exception, the four-test summary on the Overview: NCES publishes no combined figure, so that average, its margin of error and its verdict are calculated in this mock-up, and the page says so.
- Every chart opens with a worded sentence, and the chart follows.
- A state test keeps its own scale. A state-test result is never set beside a NAEP result, never set beside another state's test, and never carried across a change of test. The state file is checked when the page loads, and the state-test panel is not drawn when a blocking check fails.
- No ranks, no causal claims, and nothing about a single district, school or student.
- `demo: true` in the state file marks every page as a mock-up.

## What has been checked

- 32 of 32 headline values match the four NCES 2024 State Snapshot Reports for Montana (checked 2026-12-16).
- `tools/smoke.js` draws 128 page and switch combinations on each of the two builds, with no failures.

## What is not built, or not confirmed

- Montana is the only state built. A second state, a setup tool and a deployment guide are not built.
- The aggregate scripts that would turn an agency's own student file into the state-test tables are specified and not packaged.
- The Montana state-test figures by grade were machine-read from two reports of the Office of Public Instruction. The page marks them unconfirmed until a person has checked them.
- The four-test summary draws for Montana only.
- `tools/naep-pull.js` has two known issues. They are listed in `DATA-SCHEMA.md`.

## Making it for another state

This is the intended procedure. Only Montana has been through it.

1. Pull the state's data pack with `tools/naep-pull.js`: a few hundred calls to the NAEP Data Service, in a browser.
2. Fill in `state-config.js`: name, comparison sets, the state test and each change of test, initiatives and the state's own statements.
3. Leave `demo: true` unless the edition is the agency's own official publication.
4. Open the Methods and data page and read the checks on the state file.
5. Copy `index.html`, `state-config.js` and `naep-data.js` to the agency's site.

`site.home` in the state file is an optional link back to a page that hosts the site. Here it points to the design sprint's other prototypes. A state would point it at its own assessment page, or remove it.

## Rebuild and test

```
node src/bake.js                        # rebuilds index.html and single-file/index.html (no dependencies)
npm install --no-save playwright        # once, for the check
npx playwright install chromium         # once, for the check
node tools/smoke.js                     # draws every page and switch on both builds
```

Set `CHROME` to the path of a Chrome or Chromium program to use that one in place of Playwright's own.

## Sources

Every NAEP figure comes from the NAEP Data Service of the National Center for Education Statistics (`https://www.nationsreportcard.gov/DataService/GetAdhocData.aspx`). The data pack records when it was pulled. Sources for state-test figures, laws and dates are linked on the pages that use them.

## Related

The other prototypes from the design sprint: https://ndadey.github.io/naep_design_sprint2/
