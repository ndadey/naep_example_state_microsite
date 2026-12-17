# State NAEP Microsite Kit: data pack schema (`naep-state-kit/data@1`)

One script-tag file, `naep-data.js`, sets `window.NAEP_DATA`. No fetch, so it works from `file://`.
Montana pack: pulled 2026-12-16T11:43:23Z from the NAEP Data Service (496 calls, 0 failed), service version 12.3.2026.1.
Demo precision: values and standard errors at 2 decimals (the full-precision pull is still held in the browser session).

Provenance is carried once at pack level (`pulled`, `api.base`, `api.serviceVersion`), because every value comes from the same pull.

```
NAEP_DATA = { schema, state:"MT", pulled, precision, api:{base, serviceVersion, calls, failed},
  cells: { G4M, G8M, G4R, G8R } }

cell = {
  years:  ["1990R2", ..., "2003", ..., "2024"],   // R2/R3 suffix = accommodations-not-permitted sample
  latest: "2024", prior: "2022", pre: "2019",
  t: { ST: { mn, sd, ad, ap, bb, p10, p25, p50, p75, p90 },   // each an array aligned to years: [value, se] or null
       NP: { mn, sd, ad, ap, bb } },                           // NP = national public
  sy: { ST: { mn: { "2022": ["E", -0.05], ... }, ap, bb, p10..p90 }, NP: {...} },
        // latest year vs that year. code H/L/E = latest is higher / lower / not significantly different. number = latest minus earlier
  all: { mn: { "AK": [value, se], ..., "NP": [...] }, ap: { "AK": value, ... } },   // latest year, every jurisdiction
  sj:  { mn: { "NP": "E", "AZ": "H", ... }, ap: {...} },      // this state vs that jurisdiction. H = this state is higher
  cvn: { "2019": [stateChange, nationChange, difference, code], "2022": [...] },
  g: { SDRACE | ECONDIS | GENDER | IEP | LEP: {
        cats: [["1","White"], ...], years: ["2003","2019","2022","2024"],
        ST: { mn: { "1": [[value,se] | "S", ...] }, ap: {...}, rp: {...} },   // rp = percent of students
        NP: { mn: {...} },
        sv: [["1","3","H",14.52], ...],            // latest year, within the state: category A vs B, gap = A minus B
        sy: { "1": { "2019": ["E",-1.0], "2022": ["E",0.93] } },
        gy: { "2019": [["1","3", gapNow, gapThen, change, code], ...], "2022": [...] },
        sj: { "1": ["L",-3.17] } } }               // state group vs the same group in national public
}
```

Markers in place of `[value, se]`: `"S"` = reporting standards not met (suppressed), `"N"` = no data, `"x"` = variable not available that year, `null` = the state did not take part that year.

**State-to-state tests (changed 2026-12-16 12:27Z).** `sj.mn` and `sj.ap` now come from ONE `sigacrossjuris` call per grade and subject that lists all 52 jurisdictions, so the service applies its multiple-comparison adjustment. That reproduces the counts in the NCES 2024 State Snapshot Reports for Montana exactly (G4 math 14 higher / 4 lower / 33 not different; G8 math 29 / 2 / 20; G4 reading 16 / 4 / 31; G8 reading 23 / 3 / 25). One-pair-per-call results (no adjustment) gave a few more significant differences and are kept in `sjPair` for the record. `sj.*.NP` (state vs nation) stays a single one-to-one test, which is what the snapshot reports. `naep-pull.js` still makes the one-pair calls and needs this change.

Significance codes come straight from the NAEP Data Service (`sigacrossyear`, `sigacrossjuris`, `sigacrossvalue`, `gaponvaracrossyear`, `gaponyearacrossjuris`). Nothing is recomputed.

Known issue in `naep-pull.js`: `candidateYears()` is not yet subject-aware, so a reading pull needs the 1990R2, 1996R2 and 1996R3 years removed (they make the whole call fail). The Montana reading cells were pulled with that fix applied at run time.
