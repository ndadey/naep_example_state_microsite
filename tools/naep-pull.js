/* naep-pull.js — pulls one state's NAEP dataset from the NAEP Data Service (browser or Node 18+).
   Part of the State NAEP Microsite Kit. No dependencies. Every number comes from the service; nothing is computed here
   except rounding for storage (values 4 dp, standard errors 3 dp). */
(function (root) {
  "use strict";
  var BASE = "https://www.nationsreportcard.gov/DataService/GetAdhocData.aspx";
  var CELLS = {
    G4M: { subject: "mathematics", grade: 4, scale: "MRPCM" },
    G8M: { subject: "mathematics", grade: 8, scale: "MRPCM" },
    G4R: { subject: "reading", grade: 4, scale: "RRPCM" },
    G8R: { subject: "reading", grade: 8, scale: "RRPCM" }
  };
  var JURS = "AL AK AZ AR CA CO CT DE DC DS FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY".split(" ");
  var STAT = { "MN:MN": "mn", "SD:SD": "sd", "ALC:BB": "bb", "ALC:AB": "ab", "ALC:AP": "ap", "ALC:AD": "ad", "PC:P1": "p10", "PC:P2": "p25", "PC:P5": "p50", "PC:P7": "p75", "PC:P9": "p90", "RP:RP": "rp" };
  var GROUPVARS = ["SDRACE", "SLUNCH3", "ECONDIS", "GENDER", "IEP", "LEP"];
  var SIG = { HIGHER: "H", LOWER: "L", EQUAL: "E" };

  function candidateYears(nowYear) {
    var ys = ["1990R2", "1992R2", "1994R2", "1996R2", "1998R2", "2000R2", "1996R3", "1998R3", "2000R3", "2002R3"], y;
    for (y = 2003; y <= 2019; y += 2) ys.push(y + "R3");
    ys.push("2022R3", "2024R3");
    for (y = 2025; y <= nowYear; y++) ys.push(y + "R3");
    return ys;
  }
  function lab(year, sample) { return sample === "R2" ? year + "R2" : String(year); }
  function yq(label) { return /R2$/.test(label) ? label : label + "R3"; }
  function r4(v) { var x = Math.round(v * 1e4) / 1e4, a = Math.round(v), b = Math.round(x); if (a !== b) x += (a < b ? -1e-4 : 1e-4); return Math.round(x * 1e4) / 1e4; }
  function g4(v) { return Math.round(v * 1e4) / 1e4; }
  function pair(r) { return [r4(r.value), (typeof r.stdError === "number" && r.stdError >= 0) ? Math.round(r.stdError * 1e3) / 1e3 : null]; }
  function why(flag) { return (flag & 64) || (flag & 32768) ? "—" : (flag & 32) ? "x" : "‡"; }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  function flat(a) { return [].concat.apply([], a.map(function (r) { return r || []; })); }

  function makeClient(opts) {
    var log = { calls: 0, retries: 0, ms: 0, version: null, failed: [], queued: 0 };
    var conc = opts.concurrency || 6, active = 0, queue = [];
    function pump() { while (active < conc && queue.length) { active++; queue.shift()().then(function () { active--; pump(); }); } }
    function attempt(qs, n) {
      var t0 = Date.now(), ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
      var timer = ctl ? setTimeout(function () { ctl.abort(); }, opts.timeoutMs || 60000) : null;
      return (opts.fetch || fetch)(BASE + "?" + qs, ctl ? { signal: ctl.signal } : undefined)
        .then(function (r) { return r.text(); })
        .then(function (txt) {
          clearTimeout(timer);
          var j = JSON.parse(txt);
          if (!j || j.status !== 200 || !Array.isArray(j.result)) throw new Error("status " + (j && j.status));
          log.calls++; log.ms += Date.now() - t0; log.version = j.serviceVersion || log.version;
          if (opts.onProgress) opts.onProgress(log);
          return j.result;
        })
        .catch(function (e) {
          clearTimeout(timer);
          if (n < (opts.retries || 3)) { log.retries++; return new Promise(function (res) { setTimeout(res, 900 * n); }).then(function () { return attempt(qs, n + 1); }); }
          log.failed.push({ q: qs, err: String((e && e.message) || e) });
          if (opts.onProgress) opts.onProgress(log);
          return null;
        });
    }
    function get(params) {
      var qs = Object.keys(params).map(function (k) { return k + "=" + encodeURIComponent(params[k]); }).join("&");
      log.queued++;
      return new Promise(function (resolve) { queue.push(function () { return attempt(qs, 1).then(resolve); }); pump(); });
    }
    return { get: get, log: log };
  }

  async function pullState(st, opts) {
    opts = opts || {};
    var client = makeClient(opts), get = client.get, now = opts.now || new Date();
    var out = { schema: "naep-state-kit/data@1", state: st, pulled: now.toISOString(), cells: {} };
    await Promise.all(Object.keys(CELLS).map(pullCell));
    out.api = { base: BASE, serviceVersion: client.log.version, calls: client.log.calls, retries: client.log.retries, failed: client.log.failed };
    return out;

    async function pullCell(ck) {
      var C = CELLS[ck];
      function P(extra) { var o = { type: extra.type, subject: C.subject, grade: C.grade, subscale: C.scale }, k; for (k in extra) o[k] = extra[k]; return o; }
      var cell = out.cells[ck] = { years: [], t: { ST: {}, NP: {} }, sy: { ST: {}, NP: {} }, all: {}, sj: { mn: {}, ap: {} }, g: {}, cvn: {} };

      // 1. All students, state and national public, every assessment year
      var cand = candidateYears(now.getFullYear()).join(",");
      var rows = flat(await Promise.all(["MN:MN,SD:SD", "ALC:BB,ALC:AB,ALC:AP,ALC:AD", "PC:P1,PC:P2,PC:P5,PC:P7,PC:P9"].map(function (s) {
        return get(P({ type: "data", variable: "TOTAL", jurisdiction: st + ",NP", stattype: s, Year: cand, ShowDetails: "true" }));
      })));
      var seen = {};
      rows.forEach(function (r) { if (r.isStatDisplayable === 1 && r.stattype === "MN:MN") seen[lab(r.year, r.sample)] = [r.year, r.sample]; });
      var years = Object.keys(seen).sort(function (a, b) { return seen[a][0] - seen[b][0] || (seen[a][1] < seen[b][1] ? -1 : 1); });
      var yi = {}; years.forEach(function (y, i) { yi[y] = i; });
      cell.years = years;
      rows.forEach(function (r) {
        var k = STAT[r.stattype], y = lab(r.year, r.sample); if (!k || !(y in yi)) return;
        var J = cell.t[r.jurisdiction === st ? "ST" : "NP"], arr = J[k] || (J[k] = years.map(function () { return null; }));
        if (r.isStatDisplayable === 1) arr[yi[y]] = pair(r);
      });
      var stYears = years.filter(function (y) { return !/R2$/.test(y) && cell.t.ST.mn && cell.t.ST.mn[yi[y]]; });
      if (!stYears.length) { cell.none = true; return; }
      var latest = cell.latest = stYears[stYears.length - 1];
      var prior = cell.prior = stYears.length > 1 ? stYears[stYears.length - 2] : null;
      var pre = cell.pre = (stYears.indexOf("2019") >= 0 && latest !== "2019" && prior !== "2019") ? "2019" : null;
      var anchors = [prior, pre].filter(Boolean);

      var jobs = [];
      // 2. Is the latest year different from each earlier year? (the service's own tests)
      years.filter(function (y) { return y !== latest; }).forEach(function (y) {
        jobs.push(get(P({ type: "sigacrossyear", variable: "TOTAL", jurisdiction: st + ",NP", stattype: "MN:MN,ALC:AP,ALC:BB", Year: yq(latest) + "," + yq(y) })).then(function (res) { takeSY(res, y); }));
      });
      anchors.forEach(function (y) {
        jobs.push(get(P({ type: "sigacrossyear", variable: "TOTAL", jurisdiction: st + ",NP", stattype: "PC:P1,PC:P2,PC:P5,PC:P7,PC:P9", Year: yq(latest) + "," + yq(y) })).then(function (res) { takeSY(res, y); }));
      });
      function takeSY(res, y) {
        (res || []).forEach(function (r) {
          if (lab(r.focalYear, r.focalSample) !== latest || lab(r.targetYear, r.targetSample) !== y) return;
          var k = STAT[r.statType], J = cell.sy[r.jurisdiction === st ? "ST" : "NP"]; if (!k) return;
          (J[k] || (J[k] = {}))[y] = r.isSigDisplayable ? [SIG[r.sig] || "", g4(r.gap)] : ["", null];
        });
      }
      // 3. Every state in the latest year
      jobs.push(get(P({ type: "data", variable: "TOTAL", jurisdiction: JURS.concat(["NP"]).join(","), stattype: "MN:MN,ALC:AP,ALC:BB", Year: yq(latest), ShowDetails: "true" })).then(function (res) {
        (res || []).forEach(function (r) { var k = STAT[r.stattype]; if (k) (cell.all[k] || (cell.all[k] = {}))[r.jurisdiction] = r.isStatDisplayable === 1 ? pair(r) : null; });
      }));
      // 4. This state against the nation and against every other state, one official test per pair
      ["NP"].concat(JURS.filter(function (j) { return j !== st; })).forEach(function (j) {
        jobs.push(get(P({ type: "sigacrossjuris", variable: "TOTAL", jurisdiction: st + "," + j, stattype: "MN:MN,ALC:AP", Year: yq(latest) })).then(function (res) {
          (res || []).forEach(function (r) { var k = STAT[r.statType]; if (k && cell.sj[k] && r.focalJurisdiction === st && r.targetJurisdiction === j) cell.sj[k][j] = r.isSigDisplayable ? (SIG[r.sig] || "") : ""; });
        }));
      });
      // 5. Did the state's change differ from the nation's change?
      anchors.forEach(function (y) {
        jobs.push(get(P({ type: "gaponyearacrossjuris", variable: "TOTAL", jurisdiction: st + ",NP", stattype: "MN:MN", Year: yq(latest) + "," + yq(y) })).then(function (res) {
          (res || []).forEach(function (r) { if (r.focalJurisdiction === st && r.targetJurisdiction === "NP" && lab(r.focalYear, r.focalSample) === latest && r.isGapDisplayable) cell.cvn[y] = [g4(r.innerDiff1), g4(r.innerDiff2), g4(r.gap), SIG[r.sig] || ""]; });
        }));
      });
      // 6. Student groups
      var gYears = uniq([yi["2003"] != null ? "2003" : null, pre, prior, latest].filter(Boolean));
      GROUPVARS.forEach(function (v) {
        var G = cell.g[v] = { cats: [], years: gYears, ST: {}, NP: {}, sv: [], sy: {}, gy: {}, sj: {} }, catSeen = {};
        [gYears.slice(0, 2), gYears.slice(2)].filter(function (a) { return a.length; }).forEach(function (ys) {
          jobs.push(get(P({ type: "data", variable: v, jurisdiction: st + ",NP", stattype: "MN:MN,RP:RP,ALC:AP,ALC:BB", Year: ys.map(yq).join(","), ShowDetails: "true" })).then(function (res) {
            (res || []).forEach(function (r) {
              var gi = gYears.indexOf(lab(r.year, r.sample)), k = STAT[r.stattype]; if (gi < 0 || !k) return;
              var id = String(r.varValue);
              if (!catSeen[id]) { catSeen[id] = 1; G.cats.push([id, r.varValueLabel]); }
              var S = G[r.jurisdiction === st ? "ST" : "NP"], K = S[k] || (S[k] = {}), arr = K[id] || (K[id] = gYears.map(function () { return null; }));
              arr[gi] = r.isStatDisplayable === 1 ? pair(r) : why(r.errorFlag);
            });
          }));
        });
        jobs.push(get(P({ type: "sigacrossvalue", variable: v, jurisdiction: st, stattype: "MN:MN", Year: yq(latest) })).then(function (res) {
          (res || []).forEach(function (r) { var a = String(r.focalValValue), b = String(r.targetValValue); if (r.isSigDisplayable && a < b) G.sv.push([a, b, SIG[r.sig] || "", g4(r.gap)]); });
        }));
        jobs.push(get(P({ type: "sigacrossjuris", variable: v, jurisdiction: st + ",NP", stattype: "MN:MN", Year: yq(latest) })).then(function (res) {
          (res || []).forEach(function (r) { if (r.focalJurisdiction === st && r.targetJurisdiction === "NP" && r.isSigDisplayable) G.sj[String(r.valValue)] = [SIG[r.sig] || "", g4(r.gap)]; });
        }));
        anchors.forEach(function (y) {
          jobs.push(get(P({ type: "sigacrossyear", variable: v, jurisdiction: st, stattype: "MN:MN", Year: yq(latest) + "," + yq(y) })).then(function (res) {
            (res || []).forEach(function (r) { if (lab(r.focalYear, r.focalSample) === latest && lab(r.targetYear, r.targetSample) === y && r.isSigDisplayable) { var id = String(r.valValue); (G.sy[id] || (G.sy[id] = {}))[y] = [SIG[r.sig] || "", g4(r.gap)]; } });
          }));
          jobs.push(get(P({ type: "gaponvaracrossyear", variable: v, jurisdiction: st, stattype: "MN:MN", Year: yq(latest) + "," + yq(y) })).then(function (res) {
            (res || []).forEach(function (r) { if (lab(r.focalYear, r.focalSample) === latest && lab(r.targetYear, r.targetSample) === y && r.isGapDisplayable) (G.gy[y] || (G.gy[y] = [])).push([String(r.valValue1), String(r.valValue2), g4(r.innerDiff1), g4(r.innerDiff2), g4(r.gap), SIG[r.sig] || ""]); });
          }));
        });
      });
      await Promise.all(jobs);
    }
  }

  var api = { pullState: pullState, CELLS: CELLS, JURS: JURS, BASE: BASE };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.NAEPPull = api;
})(typeof window !== "undefined" ? window : globalThis);
