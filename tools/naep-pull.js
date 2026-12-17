/* naep-pull.js, version 2: pulls one state's NAEP data pack from the NAEP Data Service.
 *
 * A tool from a mock-up built for the Next Gen NAEP design sprint. It is not a product of the National Center for
 * Education Statistics (NCES) or the National Assessment Governing Board.
 *
 * It makes the one file the state report reads as data/naep-data.js. The layout is "naep-state-kit/data@1",
 * described in DATA-SCHEMA.md. Every number and every significance code comes from the service. Nothing is
 * worked out here except rounding for storage.
 *
 * In a browser, on any page that has loaded this file:
 *     NAEPPull.pullState("MT").then(function (pack) {
 *       console.log(NAEPPull.check(pack));      // an empty list means the pack is complete
 *       NAEPPull.save(pack);                    // downloads naep-data.js
 *     });
 * With Node 18 or later:
 *     node naep-pull.js MT naep-data.js
 *
 * Options, as the second argument of pullState: decimals (2 stores every figure at two decimals, the precision of
 * the Montana pack; left out, values keep four decimals and standard errors three. Each figure is rounded once, from
 * the service's own value), concurrency (4), retries (3), timeoutMs (60000), now (a Date), fetch (a stand-in for
 * the browser's fetch), onProgress (called with the log).
 *
 * A pull makes about 270 requests. The service has no key and no stated limit; the default of four at a time is a
 * courtesy. Checked against the live service on 2026-12-17: see DATA-SCHEMA.md.
 */
(function (root) {
  "use strict";
  var VERSION = "naep-pull.js 2.0";
  var SCHEMA = "naep-state-kit/data@1";
  var BASE = "https://www.nationsreportcard.gov/DataService/GetAdhocData.aspx";
  var CELLS = {
    G4M: { subject: "mathematics", grade: 4, scale: "MRPCM" },
    G8M: { subject: "mathematics", grade: 8, scale: "MRPCM" },
    G4R: { subject: "reading", grade: 4, scale: "RRPCM" },
    G8R: { subject: "reading", grade: 8, scale: "RRPCM" }
  };
  /* The 50 states, the District of Columbia (DC) and Department of Defense schools (DS). NP is the nation's public schools. */
  var JURS = "AL AK AZ AR CA CO CT DE DC DS FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY".split(" ");

  /* The assessment years the service holds, by subject and grade, found by asking it for each year on 2026-12-17.
     R2 is the sample tested without accommodations (through 2000) and R3 the sample with accommodations permitted.
     One year the service does not hold makes a whole request fail, so only these are asked for. Later years are
     found by asking for one year at a time: see settleYears. */
  var ODD = [2003, 2005, 2007, 2009, 2011, 2013, 2015, 2017, 2019];
  function r3(list) { return list.map(function (y) { return y + "R3"; }); }
  var KNOWN = {
    mathematics: {
      4: ["1990R2", "1992R2", "1996R2", "2000R2"].concat(r3([1996, 2000]), r3(ODD), r3([2022, 2024])),
      8: ["1990R2", "1992R2", "1996R2", "2000R2"].concat(r3([1996, 2000]), r3(ODD), r3([2022, 2024]))
    },
    reading: {
      4: ["1992R2", "1994R2", "1998R2", "2000R2"].concat(r3([1998, 2000, 2002]), r3(ODD), r3([2022, 2024])),
      8: ["1992R2", "1994R2", "1998R2"].concat(r3([1998, 2002]), r3(ODD), r3([2022, 2024]))
    }
  };
  var LAST_KNOWN = 2024;

  var STAT = { "MN:MN": "mn", "SD:SD": "sd", "ALC:BB": "bb", "ALC:AP": "ap", "ALC:AD": "ad", "PC:P1": "p10", "PC:P2": "p25", "PC:P5": "p50", "PC:P7": "p75", "PC:P9": "p90", "RP:RP": "rp" };
  var PCT = ["p10", "p25", "p50", "p75", "p90"];
  var GROUPVARS = ["SDRACE", "ECONDIS", "GENDER", "IEP", "LEP"];
  var SIG = { HIGHER: "H", LOWER: "L", EQUAL: "E" };

  function lab(year, sample) { return sample === "R2" ? year + "R2" : String(year); }
  function yq(label) { return /R2$/.test(label) ? label : label + "R3"; }
  /* Why a figure is missing: N = no data, x = the variable was not collected that year, S = reporting standards not met. */
  function why(flag) { return (flag & 64) || (flag & 32768) ? "N" : (flag & 32) ? "x" : "S"; }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  function flat(a) { return [].concat.apply([], a.map(function (r) { return r || []; })); }

  /* Rounding for storage. A value or a difference keeps its whole-number reading, so that a page rounding to a whole
     number shows what NCES shows: 238.496 is stored as 238.49, not 238.5. A standard error is rounded plainly.
     Halves round away from zero. */
  function plain(v, d) { var m = Math.pow(10, d); return (v < 0 ? -1 : 1) * Math.round(Math.abs(v) * m) / m; }
  function whole(v) { return (v < 0 ? -1 : 1) * Math.round(Math.abs(v)); }
  function nudge(v, d) {
    var m = Math.pow(10, d), x = (v < 0 ? -1 : 1) * Math.round(Math.abs(v) * m) / m;
    if (whole(x) !== whole(v)) x += (whole(x) > whole(v) ? -1 : 1) / m;
    return Math.round(x * m) / m;
  }
  function roundAll(x, d) {
    if (typeof x === "number") return nudge(x, d);
    if (Array.isArray(x)) return x.map(function (v) { return roundAll(v, d); });
    if (x && typeof x === "object") { var o = {}; Object.keys(x).forEach(function (k) { o[k] = roundAll(x[k], d); }); return o; }
    return x;
  }

  /* One queue for every call: a few at a time, each tried again after a failure. A call made with probe set asks
     whether the service holds one year, and its answer "400" is an answer, not a failure. A call made with trial
     set is tried once and its failure is counted apart: the caller has another way to get the same thing. */
  function makeClient(opts) {
    var log = { calls: 0, retries: 0, ms: 0, version: null, failed: [], asked: 0, notHeld: [], trialsFailed: 0 };
    var conc = opts.concurrency || 4, active = 0, queue = [], doFetch = opts.fetch || (typeof fetch !== "undefined" ? fetch : null);
    if (!doFetch) throw new Error("No fetch: run this in a browser or with Node 18 or later.");
    function pump() { while (active < conc && queue.length) { active++; queue.shift()().then(function () { active--; pump(); }); } }
    function attempt(qs, n, probe, trial) {
      var t0 = Date.now(), ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
      var timer = ctl ? setTimeout(function () { ctl.abort(); }, opts.timeoutMs || 60000) : null;
      return doFetch(BASE + "?" + qs, ctl ? { signal: ctl.signal } : undefined)
        .then(function (r) { return r.text().then(function (txt) { return { http: r.status, txt: txt }; }); })
        .then(function (a) {
          clearTimeout(timer);
          var j = null; try { j = JSON.parse(a.txt); } catch (e) { /* not JSON: handled below */ }
          if (probe && (a.http === 400 || (j && j.statusCode === 400))) { log.calls++; log.notHeld.push(probe); if (opts.onProgress) opts.onProgress(log); return false; }
          if (!j || j.status !== 200 || !Array.isArray(j.result)) throw new Error("answer " + a.http + (j && j.result && !Array.isArray(j.result) ? ": " + String(j.result).slice(0, 120) : ""));
          log.calls++; log.ms += Date.now() - t0; log.version = j.serviceVersion || log.version;
          if (opts.onProgress) opts.onProgress(log);
          return j.result;
        })
        .catch(function (e) {
          clearTimeout(timer);
          if (trial) { log.trialsFailed++; if (opts.onProgress) opts.onProgress(log); return null; }
          if (n < (opts.retries || 3)) { log.retries++; return new Promise(function (res) { setTimeout(res, 900 * n); }).then(function () { return attempt(qs, n + 1, probe); }); }
          log.failed.push({ q: qs, err: String((e && e.message) || e) });
          if (opts.onProgress) opts.onProgress(log);
          return null;
        });
    }
    function get(params, probe, trial) {
      var qs = Object.keys(params).map(function (k) { return k + "=" + encodeURIComponent(params[k]); }).join("&");
      log.asked++;
      return new Promise(function (resolve) { queue.push(function () { return attempt(qs, 1, probe, trial).then(resolve); }); pump(); });
    }
    return { get: get, log: log };
  }

  async function pullState(st, opts) {
    opts = opts || {};
    if (JURS.indexOf(st) < 0) throw new Error("Unknown jurisdiction code: " + st);
    var client = makeClient(opts), get = client.get, now = opts.now || new Date();
    var dv = opts.decimals || 4, ds = opts.decimals || 3;
    function val(v) { return nudge(v, dv); }
    function pair(r) { return [val(r.value), (typeof r.stdError === "number" && r.stdError >= 0) ? plain(r.stdError, ds) : null]; }
    var out = { schema: SCHEMA, state: st, pulled: now.toISOString().replace(/\.\d+Z$/, "Z"),
      precision: opts.decimals ? "values and standard errors rounded to " + opts.decimals + " decimals (values keep their whole-number reading)" : "values at 4 decimals, standard errors at 3 (values keep their whole-number reading)",
      api: null, cells: {} };
    await Promise.all(Object.keys(CELLS).map(pullCell));
    out.api = { base: BASE, serviceVersion: client.log.version, calls: client.log.calls, failed: client.log.failed.length, tool: VERSION };
    if (client.log.failed.length) out.api.failures = client.log.failed;
    return out;

    async function pullCell(ck) {
      var C = CELLS[ck];
      function P(extra) { var o = { type: extra.type, subject: C.subject, grade: C.grade, subscale: C.scale }, k; for (k in extra) if (k !== "type") o[k] = extra[k]; return o; }
      function means(years) { return P({ type: "data", variable: "TOTAL", jurisdiction: st + ",NP", stattype: "MN:MN,SD:SD", Year: years.join(","), ShowDetails: "true" }); }
      function holds(y) { return get(P({ type: "data", variable: "TOTAL", jurisdiction: "NP", stattype: "MN:MN", Year: y }), ck + " " + y).then(function (res) { return res ? y : null; }); }
      var cell = out.cells[ck] = { years: [], t: { ST: {}, NP: {} }, sy: { ST: {}, NP: {} }, all: {}, sj: { mn: {}, ap: {} }, g: {}, cvn: {} };

      // 1. Which years to ask for. The known ones, and any later year the service now holds.
      var later = []; for (var y = LAST_KNOWN + 1; y <= now.getFullYear(); y++) later.push(y + "R3");
      var cand = KNOWN[C.subject][C.grade].concat((await Promise.all(later.map(holds))).filter(Boolean));
      var first = await get(means(cand), null, true);
      if (!first) {   // a known year is no longer held: ask for each year by itself and keep those that answer
        cand = (await Promise.all(cand.map(holds))).filter(Boolean);
        first = cand.length ? await get(means(cand)) : null;
      }
      if (!first) { cell.none = true; return; }
      var Y = cand.join(",");

      // 2. All students, the state and the nation's public schools, every assessment year
      var rows = first.concat(flat(await Promise.all(["ALC:BB,ALC:AP,ALC:AD", "PC:P1,PC:P2,PC:P5,PC:P7,PC:P9"].map(function (s) {
        return get(P({ type: "data", variable: "TOTAL", jurisdiction: st + ",NP", stattype: s, Year: Y, ShowDetails: "true" }));
      }))));
      var seen = {};
      rows.forEach(function (r) { if (r.isStatDisplayable === 1 && r.stattype === "MN:MN") seen[lab(r.year, r.sample)] = [r.year, r.sample]; });
      var years = Object.keys(seen).sort(function (a, b) { return seen[a][0] - seen[b][0] || (seen[a][1] < seen[b][1] ? -1 : 1); });
      var yi = {}; years.forEach(function (y, i) { yi[y] = i; });
      cell.years = years;
      rows.forEach(function (r) {
        var k = STAT[r.stattype], y = lab(r.year, r.sample), isSt = r.jurisdiction === st; if (!k || !(y in yi)) return;
        if (!isSt && PCT.indexOf(k) >= 0) return;                      // the layout holds percentiles for the state only
        var J = cell.t[isSt ? "ST" : "NP"], arr = J[k] || (J[k] = years.map(function () { return null; }));
        if (r.isStatDisplayable === 1) arr[yi[y]] = pair(r);
      });
      var stYears = years.filter(function (y) { return !/R2$/.test(y) && cell.t.ST.mn && cell.t.ST.mn[yi[y]]; });
      if (!stYears.length) { cell.none = true; return; }
      var latest = cell.latest = stYears[stYears.length - 1];
      var prior = cell.prior = stYears.length > 1 ? stYears[stYears.length - 2] : null;
      var preY = opts.pre || "2019";                                    // the last assessment before the pandemic
      var pre = cell.pre = (stYears.indexOf(preY) >= 0 && latest !== preY && prior !== preY) ? preY : null;
      var anchors = [prior, pre].filter(Boolean);

      var jobs = [];
      // 3. Is the latest year different from each earlier year? NCES's own tests.
      //    For the nation the layout keeps every year's test of the average, and the other tests for the two anchor years.
      years.filter(function (y) { return y !== latest; }).forEach(function (y) {
        jobs.push(get(P({ type: "sigacrossyear", variable: "TOTAL", jurisdiction: st + ",NP", stattype: "MN:MN,ALC:AP,ALC:BB", Year: yq(latest) + "," + yq(y) })).then(function (res) { takeSY(res, y); }));
      });
      anchors.forEach(function (y) {
        jobs.push(get(P({ type: "sigacrossyear", variable: "TOTAL", jurisdiction: st + ",NP", stattype: "PC:P1,PC:P2,PC:P5,PC:P7,PC:P9", Year: yq(latest) + "," + yq(y) })).then(function (res) { takeSY(res, y); }));
      });
      function takeSY(res, y) {
        (res || []).forEach(function (r) {
          if (lab(r.focalYear, r.focalSample) !== latest || lab(r.targetYear, r.targetSample) !== y || !r.isSigDisplayable) return;
          var k = STAT[r.statType], isSt = r.jurisdiction === st; if (!k) return;
          if (!isSt && k !== "mn" && anchors.indexOf(y) < 0) return;
          var J = cell.sy[isSt ? "ST" : "NP"];
          (J[k] || (J[k] = {}))[y] = [SIG[r.sig] || "", val(r.gap)];
        });
      }
      // 4. Every jurisdiction in the latest year: the average with its standard error, and the percentage at or above NAEP Proficient
      jobs.push(get(P({ type: "data", variable: "TOTAL", jurisdiction: JURS.concat(["NP"]).join(","), stattype: "MN:MN,ALC:AP", Year: yq(latest), ShowDetails: "true" })).then(function (res) {
        (res || []).forEach(function (r) {
          var k = STAT[r.stattype]; if (!k) return;
          (cell.all[k] || (cell.all[k] = {}))[r.jurisdiction] = r.isStatDisplayable !== 1 ? null : k === "mn" ? pair(r) : val(r.value);
        });
      }));
      // 5. This state against the nation: one test of the two.
      jobs.push(get(P({ type: "sigacrossjuris", variable: "TOTAL", jurisdiction: st + ",NP", stattype: "MN:MN,ALC:AP", Year: yq(latest) })).then(function (res) { takeSJ(res, function (j) { return j === "NP"; }); }));
      //    This state against every other jurisdiction: ONE request that names them all. The service then adjusts for
      //    the number of comparisons, which is what reproduces the counts in NCES's State Snapshot Reports. A request
      //    for each pair gives tests with no adjustment, and a few more differences come out significant.
      jobs.push(get(P({ type: "sigacrossjuris", variable: "TOTAL", jurisdiction: [st].concat(JURS.filter(function (j) { return j !== st; })).join(","), stattype: "MN:MN,ALC:AP", Year: yq(latest) })).then(function (res) { takeSJ(res, function (j) { return j !== "NP"; }); }));
      function takeSJ(res, want) {
        (res || []).forEach(function (r) {
          var k = STAT[r.statType], j = r.targetJurisdiction;
          if (k && cell.sj[k] && r.focalJurisdiction === st && want(j)) cell.sj[k][j] = r.isSigDisplayable ? (SIG[r.sig] || "") : "";
        });
      }
      // 6. Did the state's change differ from the nation's change over the same years?
      anchors.forEach(function (y) {
        jobs.push(get(P({ type: "gaponyearacrossjuris", variable: "TOTAL", jurisdiction: st + ",NP", stattype: "MN:MN", Year: yq(latest) + "," + yq(y) })).then(function (res) {
          (res || []).forEach(function (r) { if (r.focalJurisdiction === st && r.targetJurisdiction === "NP" && lab(r.focalYear, r.focalSample) === latest && r.isGapDisplayable) cell.cvn[y] = [val(r.innerDiff1), val(r.innerDiff2), val(r.gap), SIG[r.sig] || ""]; });
        }));
      });
      // 7. Student groups: the first year every state took part, the two anchor years and the latest year
      var base = opts.groupBase || "2003";
      var gYears = uniq([yi[base] != null ? base : null, pre, prior, latest].filter(Boolean));
      GROUPVARS.forEach(function (v) {
        var G = cell.g[v] = { cats: [], years: gYears, ST: {}, NP: {}, sv: [], sy: {}, gy: {}, sj: {} }, catSeen = {};
        /* Two requests, read in the order they were made, so the list of categories does not depend on which answer comes first. */
        jobs.push(Promise.all([gYears.slice(0, 2), gYears.slice(2)].filter(function (a) { return a.length; }).map(function (ys) {
          return get(P({ type: "data", variable: v, jurisdiction: st + ",NP", stattype: "MN:MN,RP:RP,ALC:AP", Year: ys.map(yq).join(","), ShowDetails: "true" }));
        })).then(function (parts) {
          flat(parts).forEach(function (r) {
            var gi = gYears.indexOf(lab(r.year, r.sample)), k = STAT[r.stattype], isSt = r.jurisdiction === st; if (gi < 0 || !k) return;
            var id = String(r.varValue);
            if (!catSeen[id]) { catSeen[id] = 1; G.cats.push([id, r.varValueLabel]); }
            if (!isSt && k !== "mn") return;                           // for the nation the layout holds group averages only
            var S = G[isSt ? "ST" : "NP"], K = S[k] || (S[k] = {}), arr = K[id] || (K[id] = gYears.map(function () { return null; }));
            arr[gi] = r.isStatDisplayable === 1 ? pair(r) : why(r.errorFlag);
          });
          G.cats.sort(function (a, b) { return (+a[0] - +b[0]) || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0); });   // NCES's own order of categories
        }));
        jobs.push(get(P({ type: "sigacrossvalue", variable: v, jurisdiction: st, stattype: "MN:MN", Year: yq(latest) })).then(function (res) {
          (res || []).forEach(function (r) { var a = String(r.focalValValue), b = String(r.targetValValue); if (r.isSigDisplayable && a < b) G.sv.push([a, b, SIG[r.sig] || "", val(r.gap)]); });
        }));
        jobs.push(get(P({ type: "sigacrossjuris", variable: v, jurisdiction: st + ",NP", stattype: "MN:MN", Year: yq(latest) })).then(function (res) {
          (res || []).forEach(function (r) { if (r.focalJurisdiction === st && r.targetJurisdiction === "NP" && r.isSigDisplayable) G.sj[String(r.valValue)] = [SIG[r.sig] || "", val(r.gap)]; });
        }));
        anchors.forEach(function (y) {
          jobs.push(get(P({ type: "sigacrossyear", variable: v, jurisdiction: st, stattype: "MN:MN", Year: yq(latest) + "," + yq(y) })).then(function (res) {
            (res || []).forEach(function (r) { if (lab(r.focalYear, r.focalSample) === latest && lab(r.targetYear, r.targetSample) === y && r.isSigDisplayable) { var id = String(r.valValue); (G.sy[id] || (G.sy[id] = {}))[y] = [SIG[r.sig] || "", val(r.gap)]; } });
          }));
          jobs.push(get(P({ type: "gaponvaracrossyear", variable: v, jurisdiction: st, stattype: "MN:MN", Year: yq(latest) + "," + yq(y) })).then(function (res) {
            (res || []).forEach(function (r) { if (lab(r.focalYear, r.focalSample) === latest && lab(r.targetYear, r.targetSample) === y && r.isGapDisplayable) (G.gy[y] || (G.gy[y] = [])).push([String(r.valValue1), String(r.valValue2), val(r.innerDiff1), val(r.innerDiff2), val(r.gap), SIG[r.sig] || ""]); });
          }));
        });
      });
      await Promise.all(jobs);
    }
  }

  /* What is wrong with a pack, as a list of sentences. An empty list means it is complete. */
  function check(pack) {
    var bad = [];
    if (!pack || pack.schema !== SCHEMA) return ["Not a " + SCHEMA + " data pack."];
    if (pack.api && pack.api.failed) bad.push(pack.api.failed + " calls failed. Pull again before using the pack.");
    Object.keys(CELLS).forEach(function (ck) {
      var c = pack.cells[ck];
      if (!c || c.none) { bad.push(ck + ": no results for this state."); return; }
      var i = c.years.indexOf(c.latest);
      if (i < 0 || !c.t.ST.mn || !c.t.ST.mn[i] || !c.t.NP.mn || !c.t.NP.mn[i]) bad.push(ck + ": no average for the latest year.");
      ["mn", "ap"].forEach(function (k) {
        var n = Object.keys((c.sj || {})[k] || {}).length; if (n !== JURS.length) bad.push(ck + ": " + n + " of " + JURS.length + " tests against the nation and the other jurisdictions (" + k + ").");
        var m = Object.keys((c.all || {})[k] || {}).length; if (m !== JURS.length + 1) bad.push(ck + ": " + m + " of " + (JURS.length + 1) + " jurisdictions in the latest year (" + k + ").");
      });
      if (c.prior && !(c.sy.ST.mn || {})[c.prior]) bad.push(ck + ": no test of " + c.latest + " against " + c.prior + ".");
      GROUPVARS.forEach(function (v) { if (!c.g[v] || !c.g[v].cats.length) bad.push(ck + ": no results by " + v + "."); });
    });
    return bad;
  }

  /* Where two packs differ, as a list of "path: a | b". Numbers within tol of each other count as the same. */
  function diff(a, b, tol) {
    var out = []; tol = tol || 0;
    (function walk(x, y, p) {
      if (out.length >= 200) return;
      if (typeof x === "number" && typeof y === "number") { if (Math.abs(x - y) > tol + 1e-9) out.push(p + ": " + x + " | " + y); return; }
      if (x === null || y === null || typeof x !== "object" || typeof y !== "object") { if (x !== y) out.push(p + ": " + JSON.stringify(x) + " | " + JSON.stringify(y)); return; }
      if (Array.isArray(x) !== Array.isArray(y)) { out.push(p + ": one is a list and the other is not"); return; }
      uniq(Object.keys(x).concat(Object.keys(y))).forEach(function (k) {
        if (!(k in x)) out.push(p + "." + k + ": only in the second"); else if (!(k in y)) out.push(p + "." + k + ": only in the first"); else walk(x[k], y[k], p + "." + k);
      });
    })(a, b, "");
    return out;
  }

  /* The text of the file the pages load. */
  function toFileText(pack) {
    return "/* NAEP data snapshot for " + pack.state + ". Generated by " + VERSION + " from the NAEP Data Service. Do not edit by hand. */\nwindow.NAEP_DATA = " + JSON.stringify(pack) + ";\n";
  }
  /* In a browser: download the file. */
  function save(pack, name) {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([toFileText(pack)], { type: "text/javascript" }));
    a.download = name || "naep-data.js"; document.body.appendChild(a); a.click(); a.remove();
  }

  var api = { pullState: pullState, check: check, diff: diff, toFileText: toFileText, save: save, roundAll: roundAll, CELLS: CELLS, JURS: JURS, KNOWN: KNOWN, BASE: BASE, SCHEMA: SCHEMA, VERSION: VERSION };
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
    if (typeof require !== "undefined" && require.main === module) {
      var argv = process.argv.slice(2), dec = argv.indexOf("--decimals"), decimals = dec >= 0 ? +argv.splice(dec, 2)[1] : 0;
      if (!argv[0]) { console.error("usage: node naep-pull.js <state code> [file to write] [--decimals 2]"); process.exit(2); }
      pullState(argv[0], { decimals: decimals, onProgress: function (l) { if (l.calls % 25 === 0) process.stderr.write(l.calls + " calls\n"); } }).then(function (pack) {
        var problems = check(pack), file = argv[1] || "naep-data.js";
        require("fs").writeFileSync(file, toFileText(pack));
        console.log("Wrote " + file + ": " + pack.api.calls + " calls, " + pack.api.failed + " failed, service version " + pack.api.serviceVersion + ".");
        problems.forEach(function (p) { console.log("CHECK: " + p); });
        process.exit(problems.length ? 1 : 0);
      }).catch(function (e) { console.error(String((e && e.stack) || e)); process.exit(2); });
    }
  } else root.NAEPPull = api;
})(typeof window !== "undefined" ? window : globalThis);
