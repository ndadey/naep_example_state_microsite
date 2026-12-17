# Example state microsite for NAEP, with Montana as the worked example

> **Mock-up. Not an official report.** A concept prototype built for the Next Gen NAEP design sprint to show what a state agency could run around a NAEP release. Montana is the worked example. This is not a publication of the Montana Office of Public Instruction, the National Center for Education Statistics or the National Assessment Governing Board, and none of them has reviewed it.

A model of the site a state agency could host itself around the Nation's Report Card: a folder of static files on any web server, with no build step, no database and no login. The only outside requests the pages make are for web fonts. Every reader gets the same three sentences about the results. Below them the report goes down in three layers, and a packet for each audience repackages that core without rewording it.

## Open it

| Path | What it is |
|---|---|
| `index.html` | The front page: Montana's three sentences, then the public part, the internal part and the pages for another state |
| `montana/` | The Montana report, fourteen pages |
| `board-report/` | The board report: a scrolling page in thirteen chapters, and the same story as 14 PowerPoint slides with speaker notes |
| `proficient/` | NAEP Proficient and Montana Proficient, a one-page explainer for legislators. With the Legislators packet, which prints as a one-page handout, it makes the legislator handouts |
| `internal/` | The internal part for agency staff, with the communications plan |
| `deploy.html` | Deploy for your state: what is in the folder, who owns what, the state file and the steps around a release |
| `framework.html` | How the model is put together: one shared core, three layers and a packet for each audience |
| `tools/naep-pull.js`, `DATA-SCHEMA.md` | The script that remakes the data file from the NAEP Data Service in one run, with no step by hand, and the layout of that file. `tools/naep-pull-test.js` tests the script offline |

On GitHub Pages the front page is this repository's address. Every page also opens straight from a file.

## The internal part

Some pages are for agency staff, and a state would keep them off its public site: everything in `internal/`, and four pages of the Montana report (`comms.html`, `state-leaders.html`, `districts.html` and `teachers.html`). Each says "Internal" at the top and carries `noindex`. This repository is public, so those pages are labelled, not hidden. A state deploying for real would leave them off its public server.

## What is in the Montana report

| Page | What it holds |
|---|---|
| Results (`index.html`) | The three sentences, one figure for all four tests, and the scores behind each sentence |
| Charts and numbers (`charts.html`) | One grade and subject at a time: the answer in words, the trend, lower and higher scorers, student groups and the other states |
| Technical tables (`technical.html`) | Every estimate with its standard error and NCES's test, and a sign-off for each part of each sentence |
| Explain the results (`explain.html`) | Six checks to run before explaining a change, including the state's own test beside NAEP and when a program could first show up |
| Communications (`comms.html`, internal) | Every piece the agency sends out, in one list with the communications plan; sentences to reuse, templates for a release, and a checker for a draft |
| Methods (`methods.html`) | Where every number comes from, the check against NCES's published snapshot reports, and the rules the site keeps |
| Eight packets | State leaders (internal), legislators, the press, a press kit, families and the public, districts (internal), teachers (internal) and researchers. Each opens with the same three sentences |

## Files

| Path | What it is | Who changes it |
|---|---|---|
| `index.html`, `framework.html`, `deploy.html`, `assets/microsite.css`, `internal/index.html` | The pages around the report | The same for every state, apart from the state's name |
| `montana/*.html` and `montana/assets/` | The fourteen pages and the code that draws them. No result and no state name is typed into them | The same for every state |
| `montana/data/naep-data.js` | The data pack: NAEP results for the state and the nation, and for every other state in the latest year, each with its standard error and NCES's significance test | Replaced at each release |
| `montana/data/four-test-extra.js` | The extra NAEP results behind the one figure for all four tests | Replaced at each release |
| `montana/data/state-config.js` | The state file: the state's own test, its laws and programs, its comparison sets, the claims to check and the sources | Filled in by the state |
| `board-report/`, `proficient/`, `internal/comms-plan.html` | Documents written from the report for one audience. Their results come from the same data pack | Rewritten by the state |

## Rules the report keeps

- "Higher", "lower" and "not significantly different" come only from the significance tests of the NAEP Data Service. Nothing is recomputed. A result that is not significant is never called flat, unchanged or stable.
- A result is worded once. A packet may choose its questions, its depth and its format. It may not reword a result, show a result that the technical tables lack, or lead with a headline of its own.
- Words come before any chart or table.
- A state test keeps its own scale. A state-test result is never set beside a NAEP result or beside another state's test, and no line or sentence crosses a change of test.
- No ranks, no causal claims, and nothing about a single district, school or student.
- Four things are calculated in this mock-up and are not NCES statistics: the one figure for all four tests, and three of the six checks (the detectable change, scores or mix of students, and one class at two grades). Each says so on the page. Two of the checks are drawn only when the state file switches them on.

## What has been checked

- 32 of 32 headline values match the four NCES 2024 State Snapshot Reports for Montana. The Methods page shows the comparison.
- Each part of each of the three sentences is set against NCES's own test on the Technical tables page.
- The three calculated checks were recomputed from the data pack by a separate script, and the results match what the pages draw.
- Every page was drawn at desktop and phone widths, in all four grades and subjects.
- The board report and the communications plan repeat the three sentences word for word. The board report's headline values were checked against a fresh pull from the NAEP Data Service.

## What is not built, or not confirmed

- Montana is the only state built. The swap of three data files for another state is untested. Three things in the code are known to be shaped like Montana: the state test sentences assume that NCES has not yet placed the state's current test on the NAEP scale, only the first change of test is read, and "the state as a whole and nothing smaller" is wrong for a state with a district in NAEP's urban district assessment.
- The pull script in `tools/` has remade Montana's file and has not yet been run for another state.
- A setup tool, the scripts that would turn an agency's own student file into totals for the state file, and a deployment guide are not built.
- Montana's state test results by grade are left out until a person has checked them against the state's own reports. The report shows statewide results for two school years, from the state's own release.
- The Proficient explainer quotes only what was checked on the page of the state's published documents. A fuller comparison waits for a review by the state agency.
- Whether a state may publish the three calculated checks, and whether a single percentage may be turned into a size of change, are open questions. `framework.html` lists them.

## Making it for another state

This is the intended procedure. Only Montana has been through it.

1. Pull the state's data pack from the NAEP Data Service and replace `montana/data/naep-data.js`.
2. Rebuild `montana/data/four-test-extra.js` from the same release. Without it the one figure for all four tests is not drawn.
3. Fill in `montana/data/state-config.js`: the state's name, its comparison sets, its own test and each change of test, its laws and programs, the claims to check and the sources. Give every fact a source.
4. Open the Methods page and read the check against NCES's snapshot reports. Open the Technical tables and read the sign-off and the checks on the state file.
5. Read every page once. The sentences rewrite themselves, so check that each still reads sensibly.
6. Copy the public pages to the agency's site, and keep the internal ones on its own network.

In the state file, `site.status` marks every page as a mock-up. An agency removes it only for its own official publication. `site.home`, `site.up` and `site.framework` are optional links: here the first points to the design sprint's other prototypes, the second to the front page of this microsite and the third to `framework.html`.

## Sources

Every NAEP figure comes from the NAEP Data Service of the National Center for Education Statistics (`https://www.nationsreportcard.gov/DataService/GetAdhocData.aspx`). The data pack records when it was pulled. Sources for state-test figures, laws and dates are listed on the Methods page and linked on the pages that use them.

## Related

The other prototypes from the design sprint: https://ndadey.github.io/naep_design_sprint2/
