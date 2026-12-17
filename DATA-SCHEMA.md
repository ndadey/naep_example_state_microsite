# The NAEP data pack (`naep-state-kit/data@1`)

Part of a mock-up built for the Next Gen NAEP design sprint: a concept prototype for discussion, not an official
publication of the National Center for Education Statistics (NCES), the National Assessment Governing Board or any
state agency.

The state report reads every NAEP result from one file, `montana/data/naep-data.js`. It is a script that sets
`window.NAEP_DATA`, so the pages need no server and open from a plain folder. The state's own facts (its test, its
initiatives, the release date and every source) are in the other file beside it, `montana/data/state-config.js`.
Nothing in this file comes from a state test.

## Making the file: `tools/naep-pull.js`

One script pulls every figure and every significance test from the NAEP Data Service
(`https://www.nationsreportcard.gov/DataService/GetAdhocData.aspx`). It needs no key. It works nothing out except
rounding for storage: higher, lower and not significantly different are NCES's own tests.

In a browser: open any page (the service answers requests from other sites), paste the script into the developer
console, then

```
NAEPPull.pullState("MT").then(function (pack) {
  console.log(NAEPPull.check(pack));   // an empty list means the pack is complete
  NAEPPull.save(pack);                 // downloads naep-data.js
});
```

With Node 18 or later: `node tools/naep-pull.js MT naep-data.js` (add `--decimals 2` for the precision of the Montana
file). Use the two-letter code of any state, `DC` or `DS` (Department of Defense schools). Copy the file over
`<state folder>/data/naep-data.js`.

A pull makes about 270 requests, four at a time. `NAEPPull.check(pack)` lists anything missing. A pack with failed
requests says so in `api.failed`, and should be pulled again before use.

## Which years

The service holds a fixed set of assessment years for each subject and grade, and one year it does not hold makes a
whole request fail (HTTP 400). The script therefore asks only for the years found on 2026-12-17:

| | Without accommodations (`R2`) | With accommodations |
| --- | --- | --- |
| Math, grades 4 and 8 | 1990, 1992, 1996, 2000 | 1996, 2000, every odd year 2003 to 2019, 2022, 2024 |
| Reading, grade 4 | 1992, 1994, 1998, 2000 | 1998, 2000, 2002, every odd year 2003 to 2019, 2022, 2024 |
| Reading, grade 8 | 1992, 1994, 1998 | 1998, 2002, every odd year 2003 to 2019, 2022, 2024 |

Any year after 2024 up to the current one is asked about by itself first, and joins the pull once the service holds
it. So after the next release (NAEP 2026, expected February 25, 2027) the same script makes 2026 the latest year with
no change. If a listed year ever stops answering, the script asks for each year alone and keeps the ones that answer.

## Comparisons between states

The tests of the state against every other state come from ONE request that names all 52 jurisdictions. The service
then adjusts for the number of comparisons, which is what reproduces the counts in NCES's State Snapshot Reports. A
request for each pair gives unadjusted tests, and a few more differences come out significant. The test against the
nation is a single test of the two, as in the snapshot reports.

## The layout

```
NAEP_DATA = { schema: "naep-state-kit/data@1", state: "MT", pulled, precision,
  api: { base, serviceVersion, calls, failed, tool },        // failures: [...] when a request failed
  cells: { G4M, G8M, G4R, G8R } }                             // grade 4 and 8, math and reading

cell = {
  years:  ["1990R2", ..., "2003", ..., "2024"],   // R2 = the sample tested without accommodations
  latest: "2024", prior: "2022", pre: "2019",     // pre = the last year before the pandemic
  t:  { ST: { mn, sd, ad, ap, bb, p10, p25, p50, p75, p90 },   // each a list in the order of years: [value, se] or null
        NP: { mn, sd, ad, ap, bb } },                           // NP = the nation's public schools
  sy: { ST: { mn: { "2022": ["E", -0.05], ... }, ap, bb, p10..p90 }, NP: { ... } },
        // the latest year against that year: H, L or E (higher, lower, not significantly different), then latest minus earlier
  all: { mn: { "AK": [value, se], ..., "NP": [...] }, ap: { "AK": value, ... } },   // every jurisdiction, latest year
  sj:  { mn: { "NP": "E", "AZ": "H", ... }, ap: { ... } },   // this state against that one: H = this state is higher
  cvn: { "2019": [stateChange, nationChange, difference, code], "2022": [...] },
  g: { SDRACE | ECONDIS | GENDER | IEP | LEP: {
        cats: [["1", "White"], ...], years: ["2003", "2019", "2022", "2024"],
        ST: { mn: { "1": [[value, se] or a marker, ...] }, ap: {...}, rp: {...} },   // rp = percent of students
        NP: { mn: {...} },
        sv: [["1", "3", "H", 14.52], ...],        // latest year, within the state: group A against group B, A minus B
        sy: { "1": { "2019": ["E", -1.0], "2022": ["E", 0.93] } },
        gy: { "2019": [["1", "3", gapNow, gapThen, change, code], ...], "2022": [...] },
        sj: { "1": ["L", -3.17] } } }               // the state's group against the same group nationally
}
```

`mn` average score, `sd` standard deviation, `bb` `ap` `ad` percent at or above NAEP Basic, NAEP Proficient and NAEP
Advanced, `p10` to `p90` scores at five percentiles. Markers in place of `[value, se]`: `"S"` reporting standards not
met, `"N"` no data, `"x"` not collected that year, `null` the state did not take part. A test the service does not
display is left out, except in `sj`, where it is an empty code.

The pages print `pulled`, `api.serviceVersion`, `api.calls`, `api.failed` and `api.base` in their sources, and list
`patches` when a file has any.

## The Montana file

Pulled 2026-12-16T11:43:23Z (496 requests, none failed, service version 12.3.2026.1). It was made before this script
existed, by an earlier pull and two steps by hand. The tests against other states were replaced with the single
request described above (its `patches` entry; the earlier one-pair tests are kept in `sjPair`, which no page reads),
and the figures were rounded to two decimals (its `precision` field).

## How this script was checked

On 2026-12-17 it pulled Montana again from the live service (version 12.3.2026.1), in a browser: 272 requests, none
failed, and `check` found nothing missing. Every significance code, marker, group label and year is the same as in
the Montana file, and every one of its 4,863 numbers is within 0.01 of the new pull. At two decimals 4,742 of them
match to the last digit. The other 121 differ by 0.01 because the Montana file was rounded twice (values to four
decimals and standard errors to three, then both to two), while the script rounds each figure once, from the
service's own value. Rounded in two steps the same way, 4,852 of the 4,863 match. The script also passes an offline
test against a stand-in for the service (`tools/naep-pull-test.js`, `node tools/naep-pull-test.js`).
