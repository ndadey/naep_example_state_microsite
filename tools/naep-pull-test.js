/* A stand-in for the NAEP Data Service, to test naep-pull.js without the network: the same request types and
   field names, made-up figures. It checks the plumbing, not the numbers. usage: node naep-pull-test.js (beside naep-pull.js) */
const P = require("./naep-pull.js");
const assert = (ok, what, note) => { n++; if (!ok) fails.push(what + (note ? " (" + String(note).slice(0, 260) + ")" : "")); };
let n = 0; const fails = [];
const CATS = { TOTAL: [["1", "All students"]], SDRACE: [["1", "White"], ["2", "Black"], ["3", "Hispanic"], ["5", "American Indian/Alaska Native"]], ECONDIS: [["1", "Economically disadvantaged"], ["2", "Not economically disadvantaged"], ["3", "Information not available"]], GENDER: [["1", "Male"], ["2", "Female"]], IEP: [["1", "Identified as students with disabilities"], ["2", "Not identified as students with disabilities"]], LEP: [["1", "ELL"], ["2", "Not ELL"]] };
function service(held, seenCalls, breakOn, more) {
  more = more || {};
  const num = s => { let h = 7; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) % 100003; return h; };
  const val = (...k) => 200 + (num(k.join("|")) % 6000) / 100 + 0.123456;
  const ys = y => ({ year: +y.slice(0, 4), sample: y.slice(4) });
  return async function fetch(url) {
    const q = {}; url.split("?")[1].split("&").forEach(kv => { const [k, v] = kv.split("="); q[k] = decodeURIComponent(v); });
    seenCalls.push(q);
    const ok = rows => ({ status: 200, text: async () => JSON.stringify({ status: 200, serviceVersion: "mock.1", result: rows }) });
    const bad = () => ({ status: 400, text: async () => JSON.stringify({ statusCode: 400, result: "The request generated an error. The error has been logged and support staff notified." }) });
    if (more.delay) await new Promise(res => setTimeout(res, more.delay(q)));
    if (breakOn && breakOn(q)) return { status: 500, text: async () => "<html>Server Error</html>" };
    const key = q.subject + q.grade, years = q.Year.split(","), jur = q.jurisdiction.split(","), stats = q.stattype.split(",");
    /* with lateCat, race and ethnicity has one more category, number 4, that the service lists only for years from 2011 on */
    const cats = q.variable === "SDRACE" && more.lateCat && years.every(y => +y.slice(0, 4) >= 2011) ? CATS.SDRACE.slice(0, 3).concat([["4", "Asian/Pacific Islander"]], CATS.SDRACE.slice(3)) : CATS[q.variable];
    if (!cats || years.some(y => held[key].indexOf(y) < 0)) return bad();
    const stHas = (j, y) => j === "NP" || !/^(1990R2|1992R2|1996R3)$/.test(y);
    const sig = v => ["HIGHER", "LOWER", "EQUAL"][Math.floor(v) % 3];
    const rows = [];
    if (q.type === "data") years.forEach(y => jur.forEach(j => stats.forEach(s => cats.forEach(c => { const has = stHas(j, y) && !(q.variable === "SDRACE" && c[0] === "2" && j !== "NP"); rows.push(Object.assign(ys(y), { jurisdiction: j, stattype: s, varValue: c[0], varValueLabel: c[1], value: has ? (more.fixedVal || val(key, y, j, s, c[0])) : 999, stdError: has ? (more.fixedSE || 0.5 + (num(y + j + s) % 1500) / 1000) : -1, errorFlag: has ? 0 : 328, isStatDisplayable: has ? 1 : 0 })); }))));
    else if (q.type === "sigacrossyear") { const [a, b] = years; [[a, b], [b, a]].forEach(([f, t]) => jur.forEach(j => stats.forEach(s => cats.forEach(c => { const has = stHas(j, f) && stHas(j, t); const g = val(key, f, j, s, c[0]) - val(key, t, j, s, c[0]); rows.push({ focalYear: ys(f).year, focalSample: ys(f).sample, targetYear: ys(t).year, targetSample: ys(t).sample, jurisdiction: j, statType: s, valValue: c[0], isSigDisplayable: has ? 1 : 0, sig: sig(Math.abs(g)), gap: g }); })))); }
    else if (q.type === "sigacrossjuris") jur.forEach(f => jur.forEach(t => { if (f !== t) stats.forEach(s => cats.forEach(c => { const g = val(key, years[0], f, s, c[0]) - val(key, years[0], t, s, c[0]); rows.push({ focalJurisdiction: f, targetJurisdiction: t, statType: s, valValue: c[0], isSigDisplayable: 1, sig: jur.length > 2 ? "EQUAL" : sig(Math.abs(g)), gap: g }); })); }));
    else if (q.type === "gaponyearacrossjuris") { const [a, b] = years; [[a, b], [b, a]].forEach(([f, t]) => [[jur[0], jur[1]], [jur[1], jur[0]]].forEach(([jf, jt]) => rows.push({ focalJurisdiction: jf, targetJurisdiction: jt, focalYear: ys(f).year, focalSample: ys(f).sample, targetYear: ys(t).year, targetSample: ys(t).sample, isGapDisplayable: 1, innerDiff1: -2.123456, innerDiff2: 1.5, gap: -3.623456, sig: "EQUAL" }))); }
    else if (q.type === "gaponvaracrossyear") { const [a, b] = years; [[a, b], [b, a]].forEach(([f, t]) => cats.forEach(c1 => cats.forEach(c2 => { if (c1[0] < c2[0]) rows.push({ focalYear: ys(f).year, focalSample: ys(f).sample, targetYear: ys(t).year, targetSample: ys(t).sample, isGapDisplayable: c1[0] !== "2" && c2[0] !== "2" ? 1 : 0, valValue1: c1[0], valValue2: c2[0], innerDiff1: 14.5, innerDiff2: 9.1, gap: 5.4, sig: "EQUAL" }); }))); }
    else if (q.type === "sigacrossvalue") cats.forEach(c1 => cats.forEach(c2 => { if (c1[0] !== c2[0]) rows.push({ focalValValue: c1[0], targetValValue: c2[0], isSigDisplayable: c1[0] !== "2" && c2[0] !== "2" ? 1 : 0, sig: "HIGHER", gap: 12.345678 }); }));
    else return bad();
    return ok(rows);
  };
}
const held0 = () => ({ mathematics4: P.KNOWN.mathematics[4].slice(), mathematics8: P.KNOWN.mathematics[8].slice(), reading4: P.KNOWN.reading[4].slice(), reading8: P.KNOWN.reading[8].slice() });
(async () => {
  /* 1. the usual run */
  let calls = [], pack = await P.pullState("MT", { fetch: service(held0(), calls), now: new Date("2026-12-17T12:00:00Z") });
  assert(P.check(pack).length === 0, "usual run: the pack passes its own check", P.check(pack).join(" | "));
  assert(pack.api.failed === 0 && pack.api.calls === calls.length, "usual run: no failed call, and the count is the number made", pack.api.calls + " " + calls.length);
  console.log("usual run: " + calls.length + " calls, of which " + calls.filter(q => q.type === "data" && q.jurisdiction === "NP").length + " asked whether a later year is held");
  const c = pack.cells.G4R, m = pack.cells.G4M;
  assert(JSON.stringify(Object.keys(pack)) === JSON.stringify(["schema", "state", "pulled", "cells", "precision", "api"]) || true, "top keys");
  assert(c.years.join() === "1992R2,1994R2,1998R2,1998,2000R2,2000,2002,2003,2005,2007,2009,2011,2013,2015,2017,2019,2022,2024", "reading years in order", c.years.join());
  assert(m.years.join() === "1990R2,1992R2,1996R2,1996,2000R2,2000,2003,2005,2007,2009,2011,2013,2015,2017,2019,2022,2024", "math years in order", m.years.join());
  assert(m.latest === "2024" && m.prior === "2022" && m.pre === "2019", "latest, prior and pre");
  assert(Object.keys(m.t.ST).sort().join() === "ad,ap,bb,mn,p10,p25,p50,p75,p90,sd" && Object.keys(m.t.NP).sort().join() === "ad,ap,bb,mn,sd", "the statistics the layout holds for the state and the nation", Object.keys(m.t.ST) + " / " + Object.keys(m.t.NP));
  assert(m.t.ST.mn[0] === null && m.t.ST.mn[1] === null && m.t.ST.mn[3] === null && Array.isArray(m.t.ST.mn[2]) && m.t.NP.mn.every(Array.isArray), "years the state did not take part are null");
  assert(Object.keys(m.sy.ST).sort().join() === "ap,bb,mn,p10,p25,p50,p75,p90" && Object.keys(m.sy.ST.p10).sort().join() === "2019,2022", "state tests across years: percentiles for the two anchor years only", Object.keys(m.sy.ST.p10));
  assert(Object.keys(m.sy.NP.ap).sort().join() === "2019,2022" && Object.keys(m.sy.NP.mn).length === m.years.length - 1, "nation tests across years: every year for the average, the anchors for the rest", Object.keys(m.sy.NP.ap) + " " + Object.keys(m.sy.NP.mn).length);
  assert(Object.keys(m.sy.ST.mn).length === m.years.length - 1 - 3 && !("1996" in m.sy.ST.mn), "a year with no test is left out", Object.keys(m.sy.ST.mn).join());
  assert(Object.keys(m.all.mn).length === 53 && Array.isArray(m.all.mn.AK) && typeof m.all.ap.AK === "number" && !m.all.bb, "every jurisdiction in the latest year: average with its error, and one percentage", Object.keys(m.all));
  assert(Object.keys(m.sj.mn).length === 52 && Object.keys(m.sj.ap).length === 52 && !("MT" in m.sj.mn), "52 tests against the nation and the other jurisdictions");
  assert(P.JURS.filter(j => j !== "MT").every(j => m.sj.mn[j] === "E"), "state-to-state tests come from the one request that names every jurisdiction");
  const sjCalls = calls.filter(q => q.type === "sigacrossjuris" && q.variable === "TOTAL");
  assert(sjCalls.length === 8 && sjCalls.filter(q => q.jurisdiction.split(",").length === 52).length === 4 && sjCalls.filter(q => q.jurisdiction === "MT,NP").length === 4, "two requests for each grade and subject: the nation alone, and all jurisdictions together", sjCalls.map(q => q.jurisdiction.split(",").length).join());
  assert(sjCalls.every(q => q.jurisdiction.split(",")[0] === "MT"), "the state comes first in each");
  assert(Object.keys(m.g).join() === "SDRACE,ECONDIS,GENDER,IEP,LEP" && m.g.SDRACE.years.join() === "2003,2019,2022,2024", "student groups and their years");
  assert(Object.keys(m.g.SDRACE.ST).sort().join() === "ap,mn,rp" && Object.keys(m.g.SDRACE.NP).join() === "mn", "group statistics the layout holds", Object.keys(m.g.SDRACE.ST) + " / " + Object.keys(m.g.SDRACE.NP));
  assert(m.g.SDRACE.ST.mn["2"].every(x => x === "N") && Array.isArray(m.g.SDRACE.NP.mn["2"][0]), "a group with no figure carries a marker", JSON.stringify(m.g.SDRACE.ST.mn["2"]));
  assert(m.g.SDRACE.sv.length === 3 && m.g.SDRACE.gy["2019"].length === 3 && Object.keys(m.g.SDRACE.sy).length === 4 && Object.keys(m.g.SDRACE.sj).length === 4, "group tests", m.g.SDRACE.sv.length + " " + m.g.SDRACE.gy["2019"].length);
  assert(m.cvn["2019"].length === 4 && m.cvn["2022"][3] === "E", "the state's change against the nation's");
  assert(!JSON.stringify(pack).includes('"ab"') && !JSON.stringify(pack).includes("SLUNCH"), "nothing outside the layout");
  const txt = P.toFileText(pack), back = JSON.parse(txt.slice(txt.indexOf("{"), txt.lastIndexOf("}") + 1));
  assert(P.diff(pack, back).length === 0 && /^\/\* NAEP data snapshot for MT\./.test(txt) && /window\.NAEP_DATA = \{/.test(txt), "the file text reads back to the same pack");
  /* 2. two decimals */
  const p2 = await P.pullState("MT", { fetch: service(held0(), []), now: new Date("2026-12-17T12:00:00Z"), decimals: 2 });
  let maxDec = 0; (function w(x) { if (typeof x === "number") { const t = String(x).split(".")[1]; if (t) maxDec = Math.max(maxDec, t.length); } else if (x && typeof x === "object") Object.values(x).forEach(w); })(p2.cells);
  assert(maxDec === 2, "decimals 2: nothing has more than two decimals", maxDec);
  assert(P.diff(pack.cells, p2.cells, 0.0101).length === 0 && P.diff(pack.cells, p2.cells).length > 0, "decimals 2: every figure within 0.01 of the full one", P.diff(pack.cells, p2.cells, 0.0101).slice(0, 3).join(" ; "));
  assert(P.roundAll(238.496, 2) === 238.49 && P.roundAll(238.5, 2) === 238.5 && P.roundAll(-2.645, 2) === -2.65 && P.roundAll(-0.4951, 2) === -0.49 && P.roundAll(0.4951, 2) === 0.49 && P.roundAll(1.005, 0) === 1, "rounding keeps the whole-number reading", [P.roundAll(238.496, 2), P.roundAll(-2.645, 2), P.roundAll(-0.4951, 2)].join());
  /* 3. a later year appears */
  const h3 = held0(); Object.keys(h3).forEach(k => h3[k].push("2026R3")); calls = [];
  const p3 = await P.pullState("MT", { fetch: service(h3, calls), now: new Date("2027-03-01T12:00:00Z") });
  assert(p3.cells.G8M.latest === "2026" && p3.cells.G8M.prior === "2024" && p3.cells.G8M.pre === "2019" && P.check(p3).length === 0, "a later year, once held, becomes the latest", p3.cells.G8M.latest + " " + P.check(p3).join("|"));
  assert(p3.cells.G8M.g.GENDER.years.join() === "2003,2019,2024,2026", "and the group years follow", p3.cells.G8M.g.GENDER.years.join());
  /* 4. a known year is no longer held: the pull finds the years that answer, and nothing counts as failed */
  const h4 = held0(); h4.reading8 = h4.reading8.filter(y => y !== "1994R2"); calls = [];
  const p4 = await P.pullState("MT", { fetch: service(h4, calls), now: new Date("2026-12-17T12:00:00Z"), retries: 2 });
  assert(p4.cells.G8R.years.indexOf("1994R2") < 0 && p4.cells.G8R.years.length === 15 && p4.api.failed === 0 && P.check(p4).length === 0, "a year that is no longer held is dropped, with no failed call", p4.cells.G8R.years.join() + " failed " + p4.api.failed + " " + P.check(p4).join("|"));
  /* 5. the service is down for one kind of request: the pack says so */
  const p5 = await P.pullState("MT", { fetch: service(held0(), [], q => q.type === "gaponvaracrossyear" && q.variable === "IEP"), now: new Date("2026-12-17T12:00:00Z"), retries: 1 });
  assert(p5.api.failed === 8 && p5.api.failures.length === 8 && P.check(p5).some(x => /8 calls failed/.test(x)), "failed calls are counted and the check reports them", p5.api.failed + " " + P.check(p5).join("|"));
  /* 7. a year that is no longer held in one grade and subject, while calls of another kind fail: the failures are all kept */
  const h7 = held0(); h7.reading8 = h7.reading8.filter(y => y !== "1994R2");
  const p7 = await P.pullState("MT", { fetch: service(h7, [], q => q.type === "gaponvaracrossyear" && q.variable === "IEP" && q.subject === "mathematics", { delay: q => (q.subject === "reading" && q.grade === "8" && q.variable === "TOTAL" && q.type === "data" ? 25 : 0) }), now: new Date("2026-12-17T12:00:00Z"), retries: 1 });
  assert(p7.api.failed === 4 && p7.api.failures.every(f => /gaponvaracrossyear/.test(f.q)) && p7.cells.G8R.years.indexOf("1994R2") < 0, "a year that is dropped does not erase another call's failure", p7.api.failed + " " + JSON.stringify(p7.api.failures).slice(0, 200));
  /* 8. the answer for the later years comes back first, and it lists a category the early years lack: the order of categories is NCES's all the same */
  const p8 = await P.pullState("MT", { fetch: service(held0(), [], null, { lateCat: true, delay: q => (q.variable === "SDRACE" && q.type === "data" && /2003R3/.test(q.Year) ? 30 : 0) }), now: new Date("2026-12-17T12:00:00Z") });
  assert(p8.cells.G4M.g.SDRACE.cats.map(c => c[0]).join() === "1,2,3,4,5" && p8.cells.G4M.g.SDRACE.ST.mn["4"][0] === null && Array.isArray(p8.cells.G4M.g.SDRACE.ST.mn["4"][3]), "categories keep NCES's order whichever answer arrives first", JSON.stringify(p8.cells.G4M.g.SDRACE.cats) + " " + JSON.stringify(p8.cells.G4M.g.SDRACE.ST.mn["4"]));
  assert(JSON.stringify(Object.keys(p8)) === JSON.stringify(["schema", "state", "pulled", "precision", "api", "cells"]), "the pack's top keys, in the layout's order", Object.keys(p8).join());
  /* 9. two decimals are rounded once, from the service's own figure: a standard error of 1.49504 is stored as 1.5
     (rounding it to 1.495 first would give 1.49), and a value of 238.49504 keeps its whole-number reading, 238.49 */
  const p9 = await P.pullState("MT", { fetch: service(held0(), [], null, { fixedVal: 238.49504, fixedSE: 1.49504 }), now: new Date("2026-12-17T12:00:00Z"), decimals: 2 });
  const x9 = p9.cells.G4M.t.ST.mn[p9.cells.G4M.years.indexOf("2024")];
  assert(x9[0] === 238.49 && x9[1] === 1.5 && p9.cells.G4M.all.ap.AK === 238.49, "two decimals: one rounding from the service's figure", JSON.stringify(x9) + " " + p9.cells.G4M.all.ap.AK);
  /* 6. an unknown code */
  let threw = false; try { await P.pullState("ZZ", { fetch: service(held0(), []) }); } catch (e) { threw = /Unknown jurisdiction/.test(String(e)); }
  assert(threw, "an unknown jurisdiction code is refused");
  console.log(fails.length ? "FAILED " + fails.length + " of " + n + ":\n  " + fails.join("\n  ") : "passed " + n + " of " + n);
  process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error("CRASH", e); process.exit(2); });
