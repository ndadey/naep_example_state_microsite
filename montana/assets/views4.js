/* NAEP state microsite: views, part 4. Moved here from the State NAEP Microsite Kit.
 *
 * Three views on the Charts and numbers page (trends, spread, groups), four on Explain the results
 * (detect, mix, cohort, and the method block under the state-test check) and the draft checker in
 * the Wording kit.
 *
 * Every view follows the order the other files use: the answer in words, one chart, the numbers
 * behind it ("Show the numbers"), what it cannot tell you, a sentence that is safe to say, the sources.
 *
 * Rules kept here:
 *   1. "Higher", "lower" and "not significantly different" come only from an NCES significance code,
 *      through NX.verb, NX.chip and NX.WORD.
 *   2. Where the report already words a result, its own function is called: NX.s.standingParts,
 *      NX.s.amongStates, NX.s.needed, NX.facts.gaps, NX.CHECK.
 *   3. Three calculations are this mock-up's own: the detectable band, the split into scores and mix,
 *      and a class's distance from the nation at two grades. Each carries the label in OWN, uses no
 *      verdict word and gives its interval where it has one. The split and the class view draw only
 *      when the state file switches them on (ownChecks).
 *   4. No number, year or name of a state, agency or test is typed here. They come from the two data files.
 */
(function () {
  "use strict";
  var NX = window.NX; if (!NX || !NX.s || !NX.h3) return;
  var q = NX.q, f = NX.f, h = NX.h, h3 = NX.h3, u = NX.u, ch = NX.charts, sx = NX.s, F = NX.facts;
  var chip = NX.chip, verb = NX.verb, WORD = NX.WORD, COL = NX.COL, STATS = NX.STATS;
  var CELLS = NX.CELLS, CELL = NX.CELL, D = NX.D, C = NX.C, S = C.state, V = NX.views, esc = f.esc;
  var L = q.latest(CELLS[0]), PRIOR = D.cells[CELLS[0]].prior, PRE = D.cells[CELLS[0]].pre, ST = esc(S.name);
  var lc = sx.lc, SHORT = sx.SHORT, dpts = sx.dpts, nice = sx.nice, low = sx.low, tip = u.tipAttr, lin = u.lin;
  var NEXT = C.nextRelease || {};

  /* State that only these views use. A button with data-k4="key:value" sets it and redraws every view.
     The grade and subject switch is the site's own: h.cellSeg() and NX.state.cell. */
  NX.state.k4 = { stat: "mn", gvar: "SDRACE", dvar: "ECONDIS" };
  document.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("button[data-k4]") : null; if (!b) return;
    var kv = b.getAttribute("data-k4").split(":"), host = b.closest("[data-view]");
    NX.state.k4[kv[0]] = kv[1]; NX.renderAll();
    if (host) { var again = host.querySelector('button[data-k4="' + kv.join(":") + '"]'); if (again) again.focus({ preventScroll: true }); }
  });

  /* A check this mock-up works out for itself is drawn only when the state file switches it on. */
  function switched(key, fn) {
    return function (el, o, sec) {
      if ((NX.C.ownChecks || {})[key] === true) return fn(el, o, sec);
      el.innerHTML = '<p class="because">This check is switched off in the state file. It is a calculation of this mock-up, not an NCES test.</p>';
    };
  }

  /* ------------------------------------------------------------ small parts */

  /* The label every calculation of this mock-up carries. */
  var OWN = "Calculated in this mock-up from published figures. Not an NCES test.";
  function own() { return '<p class="k-own">' + OWN + "</p>"; }

  /* Signed, one and two decimals. One decimal is rounded exactly as the check against the nation rounds it. */
  function s1(d) { var a = Math.abs(d).toFixed(1); return (a === "0.0" ? "" : d < 0 ? f.MINUS : "+") + a; }
  function s2(d) { var a = Math.abs(d).toFixed(2); return (a === "0.00" ? "" : d < 0 ? f.MINUS : "+") + a; }
  function ppts(x) { var r = Math.round(Math.abs(x)); return r + (r === 1 ? " percentage point" : " percentage points"); }
  function dpp(d) { var r = Math.round(Math.abs(d)); return f.sg(d) + (r === 1 ? " percentage point" : " percentage points"); }
  function num(p, pct) { return q.isP(p) ? (pct ? f.pc(p[0]) : f.r0(p[0])) : "–"; }
  /* One estimate in the data file has a value and no standard error, so the second value is checked. */
  function moe(p) { return q.isP(p) && typeof p[1] === "number" ? f.moe(p[1]) : "–"; }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  /* A test verdict with its difference beneath it, laid out as the technical tables lay them out. */
  function tested(code, d, pct) { return chip(code, SHORT[code], "wrapok") + ' <span class="pts">' + (pct ? dpp(d) : dpts(d)) + "</span>"; }
  function vy(code, y) { return code === "E" ? verb("E", y) : verb(code, "in " + y); }
  function first(a, rx) { for (var i = 0; i < (a || []).length; i++) if (rx.test(a[i])) return a[i]; return ""; }
  /* Labels at the right-hand end of lines, moved apart when two would touch. items: [{ y, t, cls }] */
  function endLabels(items, x, gap) {
    var a = items.slice().sort(function (m, n) { return m.y - n.y; });
    for (var i = 1; i < a.length; i++) if (a[i].y - a[i - 1].y < gap) a[i].y = a[i - 1].y + gap;
    return a.map(function (m) { return "<text" + (m.cls ? ' class="' + m.cls + '"' : "") + ' x="' + x + '" y="' + (m.y + 4).toFixed(1) + '">' + esc(m.t) + "</text>"; }).join("");
  }
  var NONE = "No NCES test in the data file";
  /* A white edge round chart text that a grid line would otherwise run through. site.js uses the same style. */
  var HALO = ' style="paint-order:stroke;stroke:#fff;stroke-width:4px"';

  /* ================================================== CHARTS AND NUMBERS: TRENDS */

  /* The state's own past, in the years the standing view uses: the prior assessment, the pre-pandemic one,
     and the first comparable year. */
  function pastItems(ck, stat) {
    var by = String(q.baseYear(ck)), out = [], seen = {};
    [PRIOR, PRE, by].forEach(function (yy) {
      var y = String(yy); if (seen[y] || y === String(L)) return; seen[y] = 1;
      var c = q.vsYear(ck, y, stat); if (c) out.push({ y: y, tail: y === by ? ", the first comparable year" : "", c: c });
    });
    return out;
  }
  /* The same shape as the standing view's sentence: years with the same "not significantly different" verdict are merged. */
  function pastText(items, size) {
    var same = [], moved = [];
    items.forEach(function (p) {
      if (p.c.code === "E") same.push(p.y + p.tail);
      else moved.push("<strong>" + verb(p.c.code, "in " + p.y) + "</strong>" + p.tail + ", by about " + size(p.c.d));
    });
    var out = [];
    if (same.length) out.push("<strong>" + verb("E", same.length > 1 ? same.slice(0, -1).join(", ") + " or " + same[same.length - 1] : same[0]) + "</strong>");
    return out.concat(moved).join("; ");
  }
  /* The answer for one of the two percentages, in the shape of the standing view's answer for the average.
     The data file has no NCES test of "below NAEP Basic" against the nation, so that share gets no verdict there. */
  function pctParts(ck, stat) {
    var a = q.pair(ck, "ST", stat, L), b = q.pair(ck, "NP", stat, L), vn = q.vsNation(ck, stat), items = pastItems(ck, stat);
    var what = STATS[stat].low.replace(/^percent /, "");
    var lead = "In " + L + ", <strong>" + f.pc(a[0]) + "</strong> of " + ST + "’s grade " + CELL[ck].grade + " students scored " + what + " in " + CELL[ck].subject;
    var head = vn ? lead + ", <strong>" + verb(vn.code, "the nation’s") + "</strong> (" + f.pc(b[0]) + ")." : lead + ".";
    var rest = vn || !q.isP(b) ? "" : " The nation’s share was " + f.pc(b[0]) + ". The data file holds no NCES test of that difference, so this page does not call it higher or lower.";
    var past = pastText(items, ppts);
    return { vn: vn, items: items, head: head, answer: head + rest + (past ? " Against " + ST + "’s own past the share was " + past + "." : "") };
  }

  V.trends = function (el) {
    var ck = NX.state.cell, stat = STATS[NX.state.k4.stat] ? NX.state.k4.stat : "mn", pct = STATS[stat].pct;
    var P = sx.standingParts(ck), by = String(q.baseYear(ck)), yrs = q.trendYears(ck), part = pct ? pctParts(ck, stat) : null, KEYS = ["mn", "ap", "bb"];
    var s = h.cellSeg();
    s += '<div class="controls"><span class="lab">Statistic</span>' + h.seg("k4", KEYS.map(function (k) { return ["stat:" + k, STATS[k].label]; }), "stat:" + stat, "Statistic") + "</div>";
    s += '<p class="answer">' + (pct ? part.answer : P.answer) + "</p>";
    if (stat === "bb") s += '<p class="because">A larger share below NAEP Basic means more students short of the first achievement level, so “higher” is not better here.</p>';
    var w = u.width(el);
    s += h.figure(CELL[ck].label + ": " + STATS[stat].low + ", " + by + " to " + L, ch.trend(w, ck, stat),
      (pct ? "NAEP tests a sample of students, so every percentage has a margin of error." : "Scores are on the NAEP scale of 0 to 500. NAEP tests a sample of students, so every score has a margin of error.") + " Point at a year to see it, and to see how " + L + " compares with that year.",
      '<div class="legend"><span><i class="dot"></i>' + ST + '</span><span><i style="border-top-color:' + COL.nation + '"></i>Nation (public schools)</span>' + (pct ? "" : '<span><i class="dash"></i>NAEP achievement level</span>') + "</div>");
    /* Every NCES test for this grade and subject, for all three statistics at once: the three do not always agree. */
    var years = uniq([PRIOR, PRE, by].map(String)).filter(function (y) { return y !== String(L); });
    var trows = [["The nation, " + L].concat(KEYS.map(function (k) { var c = q.vsNation(ck, k); return c ? tested(c.code, c.d, STATS[k].pct) : NONE; }))];
    years.forEach(function (y) {
      trows.push([ST + " in " + y + (y === by ? ", the first comparable year" : "")].concat(KEYS.map(function (k) { var c = q.vsYear(ck, y, k); return c ? tested(c.code, c.d, STATS[k].pct) : NONE; })));
    });
    s += h3.openTable(CELL[ck].label + ": NCES’s tests of " + ST + "’s " + L + " result, for all three statistics. The three do not always agree, so read across a row. Differences are in points for the average and in percentage points for the two percentages.",
      [{ t: L + " compared with" }].concat(KEYS.map(function (k) { return { t: STATS[k].label }; })), trows);
    s += h3.dataTable("trends", CELL[ck].label + ": " + STATS[stat].low + " by year. The last two columns are NCES’s tests of " + L + " against that year, for " + ST + " and for the nation. A dash means the data file holds no test.",
      [{ t: "Year" }, { t: ST, n: 1 }, { t: "Margin of error", n: 1 }, { t: "Nation", n: 1 }, { t: ST + ": " + L + " against this year" }, { t: "Nation: " + L + " against this year" }],
      yrs.map(function (y) {
        var a = q.pair(ck, "ST", stat, y), b = q.pair(ck, "NP", stat, y), sa = q.sigYear(ck, "ST", stat, y), sb = q.sigYear(ck, "NP", stat, y), now = String(y) === String(L);
        return [y, num(a, pct), moe(a), num(b, pct), now || !sa ? "–" : tested(sa[0], sa[1], pct), now || !sb ? "–" : tested(sb[0], sb[1], pct)];
      }));
    s += h.notes(P.limits.concat(pct ? ["<b>Movement on either side of the line.</b> A percentage counts the students past one cut score. It does not show how far scores moved above or below it."] : []),
      pct ? h3.strip(part.head) : P.say, P.avoid);
    s += h.usefor("seeing whether the average and the two achievement-level percentages tell the same story over time.", "judging a program, a district or a school year.");
    s += h.srcs(["naep", "cuts"]);
    el.innerHTML = s;
  };

  /* ================================= CHARTS AND NUMBERS: LOWER AND HIGHER SCORERS */

  var PCT = ["p10", "p25", "p50", "p75", "p90"], PL = ["10th", "25th", "50th", "75th", "90th"];
  function pctYears(ck) { return q.trendYears(ck).filter(function (y) { return PCT.every(function (p) { return q.isP(q.pair(ck, "ST", p, y)); }); }); }
  /* The years for which the data file holds NCES's tests of the percentiles. */
  function pctTestYears(ck) { return uniq([PRE, PRIOR].map(String)).filter(function (y) { return PCT.some(function (p) { return q.sigYear(ck, "ST", p, y); }); }); }
  /* "lower at the 10th and 25th percentiles, and not significantly different at the 50th, 75th and 90th percentiles" */
  function pctWords(get) {
    var t = { H: [], L: [], E: [] }, n = 0, p = [];
    PCT.forEach(function (pp, i) { var c = get(pp); if (c && t[c[0]]) { t[c[0]].push(PL[i]); n++; } });
    function at(a) { return a.length === n && n > 1 ? "at all " + f.words(n) + " percentiles" : "at the " + f.list(a) + (a.length > 1 ? " percentiles" : " percentile"); }
    ["L", "H", "E"].forEach(function (k) { if (t[k].length) p.push("<strong>" + WORD[k].toLowerCase() + "</strong> " + at(t[k])); });
    return n ? sx.clauses(p) : "";
  }
  function pctSentence(ck, year) {
    var wds = pctWords(function (p) { return q.sigYear(ck, "ST", p, year); });
    return wds ? "Compared with " + year + ", " + ST + "’s " + L + " " + lc(ck) + " scores were " + wds + "." : "";
  }

  /* Five percentiles over the trend years, for this state. The nation has no percentiles by year in the data file. */
  function pctLines(w, ck) {
    var yrs = pctYears(ck), cuts = C.naep.cuts[ck], small = w < 520;
    var mL = 38, mR = small ? 62 : 76, mT = 14, mB = 30, hgt = small ? 300 : 350, r = small ? 3.5 : 4.5;
    var ser = PCT.map(function (p) { return yrs.map(function (y) { return { y: +y, p: q.pair(ck, "ST", p, y) }; }); });
    var vals = []; ser.forEach(function (a) { a.forEach(function (d) { vals.push(d.p[0]); }); });
    var lo = Math.floor((Math.min.apply(null, vals) - 4) / 10) * 10, hi = Math.ceil((Math.max.apply(null, vals) + 4) / 10) * 10;
    var X = lin(+yrs[0] - 0.6, +yrs[yrs.length - 1] + 0.6, mL, w - mR), Y = lin(lo, hi, hgt - mB, mT);
    var s = '<svg viewBox="0 0 ' + w + " " + hgt + '" role="img" aria-label="' + esc(CELL[ck].label + ": " + S.name + "’s scores at the " + f.list(PL) + " percentiles, " + yrs[0] + " to " + yrs[yrs.length - 1] + ". The table below has every value.") + '">';
    u.ticks(lo, hi, 6).forEach(function (t) {
      s += '<line x1="' + mL + '" x2="' + (w - mR) + '" y1="' + Y(t) + '" y2="' + Y(t) + '" stroke="' + COL.grid + '"/><text class="v" x="' + (mL - 8) + '" y="' + (Y(t) + 4) + '" text-anchor="end">' + t + "</text>";
    });
    var shownCuts = [["NAEP Basic", cuts[0]], ["NAEP Proficient", cuts[1]], ["NAEP Advanced", cuts[2]]].filter(function (c) { return c[1] > lo && c[1] < hi; });
    shownCuts.forEach(function (c) {
      s += '<line x1="' + mL + '" x2="' + (w - mR) + '" y1="' + Y(c[1]) + '" y2="' + Y(c[1]) + '" stroke="' + COL.muted + '" stroke-width="1.5" stroke-dasharray="5 4"/>';
    });
    var lastLab = -99;
    yrs.slice().reverse().forEach(function (y, i) {
      var x = X(+y); if (i > 0 && lastLab - x < (small ? 34 : 38)) return; lastLab = x;
      s += '<text x="' + x + '" y="' + (hgt - 9) + '" text-anchor="middle">' + y + "</text>";
    });
    ser.forEach(function (a) {
      s += '<path d="' + a.map(function (d, i) { return (i ? "L" : "M") + X(d.y).toFixed(1) + " " + Y(d.p[0]).toFixed(1); }).join(" ") + '" fill="none" stroke="' + COL.state + '" stroke-width="2" stroke-linejoin="round"/>';
    });
    ser.forEach(function (a) { a.forEach(function (d) { s += '<circle cx="' + X(d.y).toFixed(1) + '" cy="' + Y(d.p[0]).toFixed(1) + '" r="' + r + '" fill="' + COL.state + '" stroke="#fff" stroke-width="' + (small ? 1.5 : 2) + '"/>'; }); });
    s += endLabels(ser.map(function (a, i) { var d = a[a.length - 1]; return { y: Y(d.p[0]), t: PL[i] + " " + f.r0(d.p[0]) }; }), X(+yrs[yrs.length - 1]) + 10, 14);
    /* The name of each achievement level sits just above or below its dashed line, at the first place along the
       line that the percentile lines leave clear, and is drawn over them. */
    function lineY(a, x) {
      for (var i = 1; i < a.length; i++) {
        var xa = X(a[i - 1].y), xb = X(a[i].y);
        if (x <= xb || i === a.length - 1) { var t = Math.max(0, Math.min(1, (x - xa) / (xb - xa))); return Y(a[i - 1].p[0]) + t * (Y(a[i].p[0]) - Y(a[i - 1].p[0])); }
      }
      return Y(a[0].p[0]);
    }
    shownCuts.forEach(function (c) {
      var text = c[0] + " " + c[1], wl = text.length * 6.4 + 6, yc = Y(c[1]), best = null, done = false;
      for (var x = mL + 6; !done && x + wl <= w - mR - 2; x += 10) {
        [-9, 12].forEach(function (dy) {
          if (done) return;
          var clear = Infinity;
          for (var xx = x - 4; xx <= x + wl; xx += 5) ser.forEach(function (a) { clear = Math.min(clear, Math.abs(lineY(a, xx) - (yc + dy))); });
          if (!best || clear > best.clear) best = { clear: clear, x: x, dy: dy };
          if (clear >= 13) done = true;
        });
      }
      if (!best) best = { x: mL + 6, dy: -9 };
      s += '<text class="quiet" x="' + best.x + '" y="' + (yc + best.dy + 4).toFixed(1) + '"' + HALO + ">" + text + "</text>";
    });
    s += '<line class="xh" x1="0" x2="0" y1="' + mT + '" y2="' + (hgt - mB) + '" stroke="' + COL.ink2 + '" stroke-width="1" visibility="hidden"/>';
    yrs.forEach(function (y, i) {
      var x0 = i ? (X(+yrs[i - 1]) + X(+y)) / 2 : mL, x1 = i < yrs.length - 1 ? (X(+y) + X(+yrs[i + 1])) / 2 : w - mR;
      var t = "<b>" + y + "</b>" + PCT.map(function (p, k) { var v = q.pair(ck, "ST", p, y); return "<br>" + PL[k] + ' percentile <span class="t">' + f.r0(v[0]) + "</span> (margin of error " + moe(v) + ")"; }).reverse().join("");
      s += '<rect x="' + x0 + '" y="' + mT + '" width="' + (x1 - x0) + '" height="' + (hgt - mB - mT) + '" fill="transparent" data-x="' + X(+y) + '"' + tip(t) + "/>";
    });
    return s + "</svg>";
  }

  V.spread = function (el) {
    var ck = NX.state.cell, P = sx.standingParts(ck), yrs = pctYears(ck), ty = pctTestYears(ck);
    var s = h.cellSeg();
    if (!yrs.length) { el.innerHTML = s + '<p class="answer">The data file holds no percentile scores for ' + lc(ck) + ".</p>"; return; }
    var lead = ty.length ? pctSentence(ck, ty[0]) : "";
    s += '<p class="answer">' + (lead || "The data file holds no NCES test of " + ST + "’s " + lc(ck) + " scores at the percentiles.") + "</p>";
    var more = ty.slice(1).map(function (y) { return pctSentence(ck, y); }).filter(Boolean);
    var nat = ty.length ? pctWords(function (p) { return q.sigYear(ck, "NP", p, ty[0]); }) : "";
    if (more.length || nat) s += '<p class="because">' + more.join(" ") + (nat ? (more.length ? " " : "") + "For the nation, compared with " + ty[0] + ", scores were " + nat + "." : "") + "</p>";
    s += '<p class="because">The 10th percentile is the score that 10% of students score below, so it describes lower-scoring students. The 90th percentile describes higher-scoring students.</p>';
    var w = u.width(el);
    s += h.figure(CELL[ck].label + ": " + ST + "’s scores at five percentiles, " + yrs[0] + " to " + yrs[yrs.length - 1], pctLines(w, ck),
      "Each line is one percentile, named at its right-hand end with its " + L + " score. Lines that draw apart mean the distance between lower- and higher-scoring students grew. Point at a year to see each score and its margin of error.",
      '<div class="legend"><span><i class="dot"></i>' + ST + ', one line for each percentile</span><span><i class="dash"></i>NAEP achievement level</span></div>');
    s += h3.dataTable("spread", CELL[ck].label + ": " + ST + "’s score at each percentile by year, with its margin of error in brackets.",
      [{ t: "Year" }].concat(PL.map(function (p) { return { t: p + " percentile", n: 1 }; })),
      yrs.map(function (y) { return [y].concat(PCT.map(function (p) { var v = q.pair(ck, "ST", p, y); return f.r0(v[0]) + " (" + moe(v) + ")"; })); }));
    if (ty.length) {
      var rows = [];
      ty.forEach(function (y) {
        PCT.forEach(function (p, i) {
          var c = q.vsYear(ck, y, p), n = q.sigYear(ck, "NP", p, y); if (!c && !n) return;
          rows.push([PL[i] + " percentile", y, c ? f.r0(c.b[0]) : "–", c ? f.r0(c.a[0]) : "–", c ? tested(c.code, c.d) : "–", n ? tested(n[0], n[1]) : "–"]);
        });
      });
      s += h.table("spread-tests", CELL[ck].label + ": NCES’s tests of the " + L + " score at each percentile against " + f.list(ty) + ", for " + ST + " and for the nation. The data file holds no percentile scores for the nation, only the nation’s change and its test.",
        [{ t: "Percentile" }, { t: "Compared with" }, { t: ST + " then", n: 1 }, { t: ST + " in " + L, n: 1 }, { t: ST + ": NCES test and change" }, { t: "Nation: NCES test and change" }], rows, "Show NCES’s tests at each percentile");
    }
    var wide = null;
    PCT.forEach(function (p, i) { var v = q.pair(ck, "ST", p, L); if (q.isP(v) && typeof v[1] === "number" && (!wide || v[1] > wide.se)) wide = { se: v[1], name: PL[i] }; });
    var limits = [first(P.limits, /Why scores moved/),
      "<b>Which students these are.</b> A percentile is a point on the range of scores, not a fixed group of students. NAEP samples different students each time."];
    if (ty.length) limits.push("<b>Earlier years.</b> The data file holds NCES’s tests of the percentiles against " + f.list(ty.slice().sort()) + " only. Other years are drawn without a test.");
    if (wide) limits.push("<b>Small changes at one end.</b> In " + L + " the margin of error was widest at the " + wide.name + " percentile (" + f.moe(wide.se) + "), so a larger change there can still fall short of significance.");
    s += h.notes(limits.filter(Boolean), lead ? h3.strip(lead) : null,
      [first(P.avoid, /not significant/), "“The bottom 10 percent of students”, as if they were the same students each time."].filter(Boolean));
    s += h.usefor("seeing whether a change in the average came from one end of the range of scores.", "naming which students, schools or districts are behind it.");
    s += h.srcs(["naep", "cuts"]);
    el.innerHTML = s;
  };

  /* ============================================= CHARTS AND NUMBERS: STUDENT GROUPS */

  /* Headings of the student-group variables in the data file: as a button, and inside a sentence. */
  var HEAD = { SDRACE: ["Race and ethnicity", "race and ethnicity"], ECONDIS: ["Economic status", "economic status"], GENDER: ["Gender", "gender"], IEP: ["Disability", "disability status"], LEP: ["English learners", "English learner status"] };
  function headOf(v, i) { return (HEAD[v] || [v, v])[i || 0]; }
  function heads(ck) { return Object.keys(q.cell(ck).g || {}); }
  function pickHead(ck, want) { var ks = heads(ck); return ks.indexOf(want) >= 0 ? want : ks[0]; }
  function groupRows(ck, vn) {
    var g = q.cell(ck).g[vn], li = g.years.indexOf(String(L));
    return g.cats.filter(function (cat) { return !/not available/i.test(cat[1]); }).map(function (cat) {
      var id = cat[0], pick = function (o) { return o && o[id] ? o[id][li] : null; };
      return { id: id, raw: cat[1], label: nice(cat[1]), st: pick(g.ST.mn), np: pick(g.NP.mn), rp: pick(g.ST.rp), ap: pick(g.ST.ap), sj: (g.sj || {})[id] || null, sy: (g.sy || {})[id] || {} };
    });
  }
  /* "X and Y scored lower than ..., and the scores of Z were not significantly different from ...".
     hl(n) follows "higher than" or "lower than", e(n) follows "not significantly different from". */
  function groupWords(rows, get, hl, e) {
    var t = { H: [], L: [], E: [] }, p = [];
    rows.forEach(function (r) { var c = get(r); if (c && t[c[0]]) t[c[0]].push(low(r.raw)); });
    var n = t.H.length + t.L.length + t.E.length;
    ["L", "H"].forEach(function (k) { if (t[k].length) p.push(f.list(t[k]) + " scored <strong>" + verb(k, hl(t[k].length)) + "</strong>"); });
    if (t.E.length) p.push("the scores of " + (t.E.length === n && n > 1 ? (n === 2 ? "both groups" : "all " + f.words(n) + " groups") : f.list(t.E)) + " were <strong>" + verb("E", e(t.E.length)) + "</strong>");
    return { n: n, text: sx.clauses(p) };
  }
  function sameAs(n) { return n === 1 ? "the same group nationally" : "the same groups nationally"; }
  /* Gaps between two groups under one heading, written with the higher-scoring group first, so that a gap is a
     positive number and NCES's test of its change reads one way: a higher code means the gap grew. */
  function gapRows(ck, vn) {
    var INV = { H: "L", L: "H", E: "E" }, out = [], by = {};
    [PRE, PRIOR].forEach(function (year) {
      F.gaps(year).filter(function (g) { return g.ck === ck && g.v === vn; }).forEach(function (g) {
        var k = g.a + "|" + g.b, flip = g.gap < 0, sgn = flip ? -1 : 1;
        if (!by[k]) { by[k] = { hi: flip ? g.bn : g.an, lo: flip ? g.an : g.bn, code: flip ? INV[g.code] : g.code, gap: sgn * g.gap, then: {} }; out.push(by[k]); }
        if (g.then != null && g.ccode) by[k].then[year] = { gap: sgn * g.then, change: sgn * g.change, code: flip ? INV[g.ccode] : g.ccode };
      });
    });
    return out.sort(function (m, n) { return n.gap - m.gap; });
  }

  V.groups = function (el) {
    var ck = NX.state.cell, hs = heads(ck), s = h.cellSeg();
    if (!hs.length) { el.innerHTML = s + '<p class="answer">The data file holds no student-group results for ' + lc(ck) + ".</p>"; return; }
    var vn = pickHead(ck, NX.state.k4.gvar), rows = groupRows(ck, vn), shown = rows.filter(function (r) { return q.isP(r.st) && q.isP(r.np) && r.sj; });
    var gone = rows.filter(function (r) { return !q.isP(r.st); }), years = uniq([PRE, PRIOR].map(String));
    s += '<div class="controls"><span class="lab">Students grouped by</span>' + h.seg("k4", hs.map(function (v) { return ["gvar:" + v, headOf(v)]; }), "gvar:" + vn, "Student groups") + "</div>";
    var nat = groupWords(shown, function (r) { return r.sj; }, sameAs, sameAs);
    var lead = nat.n ? "In " + ST + "’s " + L + " " + lc(ck) + " results, " + nat.text + "." : "";
    s += '<p class="answer">' + (lead || "NAEP published no " + L + " result for a group under this heading in " + lc(ck) + ".") + "</p>";
    var past = years.map(function (y) {
      var g = groupWords(rows, function (r) { return r.sy[y]; }, function () { return "in " + y; }, function () { return y; });
      return g.n ? f.cap(g.text) + "." : "";
    }).filter(Boolean);
    if (past.length) s += '<p class="because"><b>Against ' + ST + "’s own past.</b> " + past.join(" ") + "</p>";
    var gaps = gapRows(ck, vn), sig = gaps.filter(function (g) { return g.code !== "E"; });
    var gtxt;
    if (!gaps.length) gtxt = "NCES tested no gap under this heading for " + ST + " in " + L + ", because fewer than two groups have a published result.";
    else {
      gtxt = "NCES finds " + (sig.length === gaps.length ? (gaps.length === 1 ? "the gap" : "all " + f.words(gaps.length) + " gaps") : f.words(sig.length) + " of the " + f.words(gaps.length) + " gaps") + " it tested under this heading significant in " + L + ".";
      if (sig.length) gtxt += " The largest is between " + low(sig[0].hi) + " and " + low(sig[0].lo) + ", at " + f.pts(sig[0].gap) + ".";
      var moved = [];
      gaps.forEach(function (g) { var t = g.then[String(PRE)]; if (t && t.code !== "E") moved.push("The gap between " + low(g.hi) + " and " + low(g.lo) + " went from " + f.r0(Math.abs(t.gap)) + " to " + f.r0(Math.abs(g.gap)) + " points since " + PRE + "."); });
      var had = gaps.filter(function (g) { return g.then[String(PRE)]; }).length;
      gtxt += moved.length ? " " + moved.join(" ") : had ? " No gap under this heading changed significantly since " + PRE + "." : "";
    }
    s += '<p class="because"><b>Between groups in ' + ST + ".</b> " + gtxt + "</p>";
    if (gone.length) s += '<p class="because">NAEP suppresses a result when too few students were sampled to report it reliably. For ' + ST + " in " + L + " that applies to " + f.list(gone.map(function (r) { return low(r.raw); })) + " in " + lc(ck) + ".</p>";
    var w = u.width(el);
    if (shown.length) s += h.figure(CELL[ck].label + ", " + L + ": each group in " + ST + " next to the same group nationally", ch.groups(w, ck, shown.map(function (r) { return { label: r.label, st: r.st, np: r.np, code: r.sj[0], d: r.sj[1] }; })),
      "Groups with too few sampled students are not shown. " + (w < 600 ? "Point at a group to see NCES’s test of " + ST + "’s group against the same group nationally. The numbers below list every test." : "The verdict at right is NCES’s test of " + ST + "’s group against the same group nationally."),
      '<div class="legend"><span><i class="dot"></i>' + ST + '</span><span><i class="ring" style="border-color:' + COL.nation + '"></i>Same group, nation</span></div>');
    s += h3.dataTable("groups", CELL[ck].label + ", " + L + ": average score by student group, with NCES’s tests against the same group nationally and against " + ST + "’s own past. A dash means NAEP published no result, or the data file holds no test.",
      [{ t: "Student group" }, { t: "Share of students", n: 1 }, { t: ST, n: 1 }, { t: "Margin of error", n: 1 }, { t: "Same group, nation", n: 1 }, { t: ST + " against the nation" }].concat(years.map(function (y) { return { t: L + " against " + y }; }), [{ t: "At or above NAEP Proficient", n: 1 }]),
      rows.map(function (r) {
        return [esc(r.label), q.isP(r.rp) ? f.pc(r.rp[0]) : "–", num(r.st), moe(r.st), num(r.np), r.sj && q.isP(r.st) ? tested(r.sj[0], r.sj[1]) : "–"].concat(
          years.map(function (y) { var c = r.sy[y]; return c ? tested(c[0], c[1]) : "–"; }), [q.isP(r.ap) ? f.pc(r.ap[0]) : "–"]);
      }));
    if (gaps.length) {
      var ghead = [{ t: "Groups compared, higher score first" }, { t: "Gap in " + L, n: 1 }, { t: "NCES test, first group against the second" }], grows;
      years.forEach(function (y) { ghead.push({ t: "Gap in " + y, n: 1 }, { t: L + " gap against " + y + " gap" }); });
      grows = gaps.map(function (g) {
        var r = [esc(nice(g.hi)) + " and " + esc(low(g.lo)), f.pts(g.gap), chip(g.code, SHORT[g.code], "wrapok")];
        years.forEach(function (y) { var t = g.then[y]; r.push(t ? f.pts(Math.abs(t.gap)) + (t.gap < 0 ? ", the other way" : "") : "–", t ? tested(t.code, t.change) : "–"); });
        return r;
      });
      s += h.table("groups-gaps", CELL[ck].label + ": gaps in average score between groups in " + ST + ", in points, with NCES’s test of each gap and of its change. “Higher” in the last columns means the gap grew.", ghead, grows, "Show the gaps between groups");
    }
    s += h.notes([
      "<b>Why a gap exists.</b> A gap describes a difference between averages. It does not explain it.",
      "<b>Anything about groups too small to report.</b> They are missing here, not fine.",
      "<b>How any district or school’s groups did.</b> NAEP reports " + ST + " as a whole."
    ], lead ? h3.strip(lead) : null,
      ["Treating a group with no flag as fine. “" + WORD.E + "” does not mean there is no difference.", "Presenting a statewide gap as a district’s gap."]);
    s += h.usefor("seeing which groups stand apart from the same group nationally, and which gaps NCES finds significant.", "describing the students of one district or school.");
    s += h.srcs(["naep"]);
    el.innerHTML = s;
  };

  /* =============================================== EXPLAIN THE RESULTS: DETECTABLE CHANGE */

  /* A band around zero for each comparison: 1.96 times the standard error of the difference, from the two published
     standard errors. A dot is the change NCES published. Its fill is NCES's test, never the band. */
  function bandChart(w, groups, cur) {
    var narrow = w < 560, mL = narrow ? 108 : 150, mR = narrow ? 62 : 176, rowH = 26, gh = 30, y = 6, hgt = 30, half = 2;
    groups.forEach(function (g) { hgt += gh + g.rows.length * rowH + 8; g.rows.forEach(function (r) { half = Math.max(half, r.band, r.d == null ? 0 : Math.abs(r.d)); }); });
    half = Math.ceil(half + 0.5);
    var X = lin(-half, half, mL, w - mR);
    var s = '<svg viewBox="0 0 ' + w + " " + hgt + '" role="img" aria-label="' + esc("For each grade and subject: the change in " + S.name + "’s average score, and the band inside which a change cannot be told apart from sampling error. The table below has every value.") + '">';
    /* grid lines run through each group's rows only, so no line passes behind a group title */
    var spans = [], yy = y;
    groups.forEach(function (g) { yy += gh; spans.push([yy, yy + g.rows.length * rowH]); yy += g.rows.length * rowH + 8; });
    u.ticks(-half, half, narrow ? 4 : 6).forEach(function (t) {
      spans.forEach(function (sp) {
        s += '<line x1="' + X(t) + '" x2="' + X(t) + '" y1="' + sp[0] + '" y2="' + sp[1] + '" stroke="' + (t === 0 ? COL.muted : COL.grid) + '"' + (t === 0 ? ' stroke-width="1.5" stroke-dasharray="5 4"' : "") + "/>";
      });
      s += '<text class="v" x="' + X(t) + '" y="' + (hgt - 8) + '" text-anchor="middle">' + (t === 0 ? "0" : f.sg(t)) + "</text>";
    });
    groups.forEach(function (g) {
      y += gh - 8; s += '<text class="strong" x="0" y="' + y + '">' + esc(g.title) + "</text>"; y += 8;
      g.rows.forEach(function (r) {
        var cy = y + rowH / 2, has = r.d != null, sig = has && r.code !== "E";
        var t = "<b>" + esc(CELL[r.ck].label) + "</b><br>" + esc(g.title) + (has ? '<br>Change <span class="t">' + s1(r.d) + "</span> points" : "") + '<br>Band <span class="t">±' + r.band.toFixed(1) + "</span> points, this mock-up’s calculation" + (has ? " from both years’ standard errors" : " from " + L + "’s standard error for both years") + (has ? "<br>NCES test: " + WORD[r.code].toLowerCase() : "");
        s += "<g" + tip(t) + '><rect x="0" y="' + y + '" width="' + w + '" height="' + rowH + '" fill="transparent"/>';
        s += "<text" + (r.ck === cur ? ' class="strong"' : "") + ' x="12" y="' + (cy + 4) + '">' + esc(CELL[r.ck].label) + "</text>";
        s += '<rect x="' + X(-r.band) + '" y="' + (cy - 8) + '" width="' + (X(r.band) - X(-r.band)) + '" height="16" rx="4" fill="' + COL.band1 + '" stroke="' + COL.axis + '"/>';
        s += '<line x1="' + X(0) + '" x2="' + X(0) + '" y1="' + (cy - 8) + '" y2="' + (cy + 8) + '" stroke="' + COL.muted + '" stroke-width="1.5" stroke-dasharray="5 4"/>';
        if (has) s += '<circle cx="' + X(r.d) + '" cy="' + cy + '" r="5" fill="' + (sig ? COL.ink : "#fff") + '" stroke="' + COL.ink + '" stroke-width="2"/>';
        s += '<text x="' + (w - mR + 12) + '" y="' + (cy + 4) + '">' + (has ? '<tspan style="font-family:var(--mono);fill:' + COL.ink + '">' + s1(r.d) + "</tspan>" + (narrow ? "" : " (band ±" + r.band.toFixed(1) + ")") : (narrow ? "" : "band ") + "±" + r.band.toFixed(1)) + "</text></g>";
        y += rowH;
      });
      y += 8;
    });
    return s + "</svg>";
  }

  V.detect = function (el) {
    var ck = NX.state.cell, P = sx.standingParts(ck), nd = sx.needed(ck), years = uniq([PRIOR, PRE].map(String)), nextY = NEXT.assessmentYear && NEXT.assessmentYear > +L ? NEXT.assessmentYear : null;
    function rowsFor(y) { return CELLS.map(function (k) { var c = q.vsYear(k, y); return c ? { ck: k, d: c.d, band: 1.96 * c.se, code: c.code, c: c, y: y } : null; }).filter(Boolean); }
    var groups = years.map(function (y) { return { title: L + " against " + y, rows: rowsFor(y) }; }).filter(function (g) { return g.rows.length; });
    var all = []; groups.forEach(function (g) { all = all.concat(g.rows); });
    if (nextY) groups.push({ title: nextY + " against " + L + ", results due " + (q.nextWhen(true) || NEXT.when || "later"), rows: CELLS.map(function (k) { return { ck: k, d: null, band: sx.needed(k).need }; }) });
    var mine = all.filter(function (r) { return r.ck === ck; });
    var s = h.cellSeg();
    s += '<p class="answer">With margins of error like ' + L + "’s, NAEP needs a change of roughly <strong>" + nd.lo + " to " + nd.hi + " points</strong> in " + lc(ck) + " before it can call the change significant.</p>";
    /* Two numbers that answer different questions. The answer above looks ahead and uses the latest year's standard error
       for both years. A change already published has its own band, from the two years' standard errors. */
    s += '<p class="because">That figure looks ahead' + (nextY ? " to " + nextY : "") + ": it uses " + L + "’s standard error for both years, because " + (nextY ? nextY + " has" : "later years have") + " no results yet." +
      (mine.length ? " A change already published has its own band, from the standard errors of the two years compared, so that band can differ from the figure above. " +
        mine.map(function (r) { return "The change since " + r.y + " was " + s1(r.d) + " points, against a band of ±" + r.band.toFixed(1) + "."; }).join(" ") + " NCES’s own test decides whether a change is significant, and it is shown beside each change." : "") + "</p>";
    if (mine.length) s += '<div class="rowchips">' + mine.map(function (r) { return '<span class="pair">NCES’s test, ' + L + " against " + r.y + " " + chip(r.code, SHORT[r.code]) + "</span>"; }).join("") + "</div>";
    s += own();
    var w = u.width(el);
    s += h.figure("Change in " + ST + "’s average score, in points, and the band a change has to leave before NAEP can detect it", bandChart(w, groups, ck),
      "The band is 1.96 times the standard error of the difference between the two years. For two years with results, that comes from the two published standard errors. " + (nextY ? "For " + nextY + ", which has no results yet, it uses " + L + "’s standard error for both years. " : "") + "A dot is the change NCES published, and its fill is NCES’s own test.",
      '<div class="legend"><span><i class="k-sw" style="background:' + COL.band1 + ";border:1px solid " + COL.axis + '"></i>Band: too small for NAEP to detect</span><span><i class="dot" style="background:' + COL.ink + '"></i>NCES finds a significant change</span><span><i class="ring"></i>No significant change</span></div>');
    var dis = all.filter(function (r) { return (Math.abs(r.d) > r.band) !== (r.code !== "E"); });
    s += '<p class="because">' + (dis.length ? "In " + f.words(dis.length) + " of the " + f.words(all.length) + " comparisons drawn here, the band and NCES’s test disagree. Where they disagree, the site follows NCES." : "The band and NCES’s test agree in every comparison drawn here.") + " The band is a rule of thumb. It treats the two years as independent samples, and NCES’s tests do not always make that assumption.</p>";
    var rows = all.map(function (r) {
      return [CELL[r.ck].label, L + " against " + r.y, r.c.a[0].toFixed(1) + " (" + r.c.a[1].toFixed(2) + ")", r.c.b[0].toFixed(1) + " (" + r.c.b[1].toFixed(2) + ")", s1(r.d), "±" + r.band.toFixed(1), chip(r.code, SHORT[r.code], "wrapok") + (dis.indexOf(r) >= 0 ? " †" : "")];
    });
    if (nextY) CELLS.forEach(function (k) { var a = q.pair(k, "ST", "mn", L); rows.push([CELL[k].label, nextY + " against " + L, "No results yet", a[0].toFixed(1) + " (" + a[1].toFixed(2) + ")", "–", "±" + sx.needed(k).need.toFixed(1), "Results expected " + esc(q.nextWhen() || NEXT.when || "later")]); });
    s += h.table("detect", "Each comparison: the two average scores with their standard errors in brackets, the change NCES published, this mock-up’s band, and NCES’s test. For two years with results, the band uses the two standard errors shown." + (nextY ? " For " + nextY + " it uses " + L + "’s for both years." : "") + (dis.length ? " A dagger marks a comparison where the band and the test disagree." : ""),
      [{ t: "Grade and subject" }, { t: "Comparison" }, { t: "Later score (SE)", n: 1 }, { t: "Earlier score (SE)", n: 1 }, { t: "Change", n: 1 }, { t: "Band", n: 1 }, { t: "NCES test" }], rows);
    var fw = (C.release || {}).frameworks;
    s += h.notes([
      "<b>Whether a change is significant.</b> The band is a rule of thumb from the standard errors. NCES’s own test decides.",
      "<b>Whether a change inside the band is real.</b> NAEP could not detect a change. That is not proof there was none.",
      "<b>Why a score moved.</b> NAEP measures what students know and can do. It does not measure causes."
    ].concat(nextY && fw && fw.text ? ["<b>Whether " + nextY + " can be set against " + L + ".</b> " + esc(fw.text) + h3.srcLink(fw.src)] : []),
      "With margins of error like " + L + "’s, NAEP needs a change of roughly " + nd.lo + " to " + nd.hi + " points in " + lc(ck) + " before it can call the change significant.",
      [first(P.avoid, /not significant/), "A one-cycle target smaller than NAEP can detect."].filter(Boolean));
    s += h.usefor("deciding, before a release, how large a change has to be before anyone calls it a rise or a fall.", "testing significance. NCES’s own test does that.");
    s += h.srcs(["naep"].concat(nextY ? ["schedule"].concat(q.nextSrc ? q.nextSrc() : []) : []));
    el.innerHTML = s;
  };

  /* ================================================ EXPLAIN THE RESULTS: MIX OF STUDENTS */

  /* The change in the average between two years, split into the part from scores within groups and the part from
     the mix of students. For each group with a published average and share in both years:
       within = average share x change in the group's average
       mix    = (the group's average over the two years - the state's average over the two years) x change in share
     What the two parts do not account for comes from groups without a published result, and from rounding. */
  function split(ck, vn, y0) {
    var g = q.cell(ck).g[vn], i0 = g.years.indexOf(String(y0)), i1 = g.years.indexOf(String(L)), tot = q.vsYear(ck, y0);
    if (i0 < 0 || i1 < 0 || !tot) return null;
    var M = (tot.a[0] + tot.b[0]) / 2, within = 0, mix = 0, rows = [], skipped = [];
    g.cats.forEach(function (cat) {
      var id = cat[0], pk = function (o, i) { return o && o[id] ? o[id][i] : null; };
      var m0 = pk(g.ST.mn, i0), m1 = pk(g.ST.mn, i1), p0 = pk(g.ST.rp, i0), p1 = pk(g.ST.rp, i1);
      if (q.isP(m0) && q.isP(m1) && q.isP(p0) && q.isP(p1)) {
        var wi = (p0[0] + p1[0]) / 200 * (m1[0] - m0[0]), mx = ((m0[0] + m1[0]) / 2 - M) * (p1[0] - p0[0]) / 100;
        within += wi; mix += mx; rows.push({ raw: cat[1], m0: m0, m1: m1, p0: p0, p1: p1, wi: wi, mx: mx });
      } else if ([m0, m1, p0, p1].some(q.isP)) skipped.push(cat[1]);
    });
    return { y0: String(y0), tot: tot, d: tot.d, within: within, mix: mix, rest: tot.d - within - mix, rows: rows, skipped: skipped };
  }
  /* Bars from a zero line, one for each part. items: [{ label, v, color, strong }] */
  function splitChart(w, items, title) {
    var narrow = w < 560, mL = narrow ? 0 : 230, mR = 14, rowH = narrow ? 50 : 36, hgt = items.length * rowH + 30, half = 1;
    items.forEach(function (it) { half = Math.max(half, Math.abs(it.v)); }); half = Math.ceil(half + 1);
    var X = lin(-half, half, mL + 34, w - mR - 34);
    var s = '<svg viewBox="0 0 ' + w + " " + hgt + '" role="img" aria-label="' + esc(title + ": " + items.map(function (it) { return it.label + " " + s1(it.v) + " points"; }).join(", ") + ". The table below has every value.") + '">';
    /* On a narrow screen each label sits above its bar, so the grid runs through the bars' rows only and never behind a label. */
    var spans = narrow ? items.map(function (it, k) { return [k * rowH + 19, k === items.length - 1 ? hgt - 24 : k * rowH + 41]; }) : [[2, hgt - 24]];
    u.ticks(-half, half, narrow ? 4 : 6).forEach(function (t) {
      spans.forEach(function (sp) {
        s += '<line x1="' + X(t) + '" x2="' + X(t) + '" y1="' + sp[0] + '" y2="' + sp[1] + '" stroke="' + (t === 0 ? COL.muted : COL.grid) + '"' + (t === 0 ? ' stroke-width="1.5" stroke-dasharray="5 4"' : "") + "/>";
      });
      s += '<text class="v" x="' + X(t) + '" y="' + (hgt - 8) + '" text-anchor="middle">' + (t === 0 ? "0" : f.sg(t)) + "</text>";
    });
    items.forEach(function (it, k) {
      var top = k * rowH + (narrow ? 20 : 8), x0 = X(0), x1 = X(it.v), neg = it.v < 0, len = Math.abs(x1 - x0), r = Math.min(4, len);
      s += "<g" + tip("<b>" + esc(it.label) + '</b><br><span class="t">' + s1(it.v) + "</span> points" + (it.note ? "<br>" + esc(it.note) : "")) + '><rect x="0" y="' + (k * rowH) + '" width="' + w + '" height="' + rowH + '" fill="transparent"/>';
      s += "<text" + (it.strong ? ' class="strong"' : "") + ' x="0" y="' + (narrow ? top - 6 : top + 14) + '"' + HALO + ">" + esc(it.label) + "</text>";
      if (len >= 0.5) s += '<path d="M' + x0 + " " + top + "H" + (x1 + (neg ? r : -r)) + "a" + r + " " + r + " 0 0 " + (neg ? 0 : 1) + " " + (neg ? -r : r) + " " + r + "v" + (20 - 2 * r) + "a" + r + " " + r + " 0 0 " + (neg ? 0 : 1) + " " + (neg ? r : -r) + " " + r + "H" + x0 + 'Z" fill="' + it.color + '"/>';
      s += '<text x="' + (neg ? x1 - 7 : x1 + 7) + '" y="' + (top + 14) + '" text-anchor="' + (neg ? "end" : "start") + '" style="font-family:var(--mono);fill:' + COL.ink + ';paint-order:stroke;stroke:#fff;stroke-width:4px">' + s1(it.v) + "</text></g>";
    });
    return s + "</svg>";
  }

  V.mix = switched("mix", function (el) {
    var ck = NX.state.cell, hs = heads(ck), s = h.cellSeg();
    var vn = pickHead(ck, NX.state.k4.dvar), R = vn ? split(ck, vn, PRE) : null;
    if (!R) { el.innerHTML = s + '<p class="answer">The data file does not hold what this check needs for ' + lc(ck) + ": student-group averages and shares for " + PRE + " and " + L + ".</p>"; return; }
    s += '<div class="controls"><span class="lab">Students grouped by</span>' + h.seg("k4", hs.map(function (v) { return ["dvar:" + v, headOf(v)]; }), "dvar:" + vn, "Student groups") + "</div>";
    var hasRest = Math.abs(R.rest) >= 0.05;
    /* Where NCES finds the two years not significantly different, the answer leads with that verdict and calls the figure a
       difference between two published averages, never a change. */
    var same = R.tot.code === "E", parts = "<strong>" + s1(R.within) + "</strong> of that comes from scores within groups and <strong>" + s1(R.mix) + "</strong> from the mix of students" + (hasRest ? ", with " + s1(R.rest) + " that the split cannot assign" : "") + ".";
    /* The same holds below the answer: the chart, its caption, the table and the limits say "difference" in that case. */
    var noun = same ? "difference" : "change";
    s += '<p class="answer">' + (same
      ? "NCES finds " + ST + "’s " + L + " " + lc(ck) + " average <strong>" + verb("E", R.y0) + "</strong>. The two published averages differ by <strong>" + s1(R.d) + " points</strong>. Split by " + headOf(vn, 1) + ", " + parts
      : "Between " + R.y0 + " and " + L + ", " + ST + "’s " + lc(ck) + " average changed by <strong>" + s1(R.d) + " points</strong>. Split by " + headOf(vn, 1) + ", " + parts) + "</p>";
    s += '<p class="because">' + (same
      ? "So this splits a difference that NAEP could not tell apart from sampling error, and no part of it should be reported as a change. For scale, that difference has a margin of error of "
      : "NCES finds the " + L + " average " + vy(R.tot.code, R.y0) + ". For scale, the change itself has a margin of error of ") + f.moe(R.tot.se) + " points, from the two published standard errors. The parts have no margin of error of their own here.</p>";
    s += own();
    var items = [{ label: (same ? "Difference between the two averages" : "Change in the average, " + R.y0 + " to " + L), v: R.d, color: COL.ink, strong: true, note: "The difference NCES published." },
      { label: "From scores within groups", v: R.within, color: COL.state, note: "Each group’s " + noun + " in average score, weighted by its share of students." },
      { label: "From the mix of students", v: R.mix, color: COL.state, note: "Each group’s " + noun + " in share, weighted by how far its average sits from the state’s." }];
    if (hasRest) items.push({ label: "Not assigned", v: R.rest, color: COL.axis, note: "Groups without a published result in one of the two years, and rounding." });
    var w = u.width(el), title = CELL[ck].label + (same ? ": the difference between " + ST + "’s " + R.y0 + " and " + L + " averages, split by " : ": the change in " + ST + "’s average score, split by ") + headOf(vn, 1);
    s += h.figure(title + ", in points", splitChart(w, items, title),
      "If a growing share of students come from groups whose averages sit below the state’s, the state’s average can fall even when no group’s average does. The split separates the two. It describes the " + noun + " and does not explain it. Each figure is rounded on its own, so the parts can differ from the total in the last digit.", "");
    var head = [{ t: "Student group" }, { t: "Share, " + R.y0, n: 1 }, { t: "Share, " + L, n: 1 }, { t: "Average, " + R.y0, n: 1 }, { t: "Average, " + L, n: 1 }, { t: f.cap(noun) + " in average", n: 1 }, { t: "From scores", n: 1 }, { t: "From mix", n: 1 }];
    var rows = R.rows.map(function (r) { return [esc(nice(r.raw)), r.p0[0].toFixed(1) + "%", r.p1[0].toFixed(1) + "%", r.m0[0].toFixed(1), r.m1[0].toFixed(1), s1(r.m1[0] - r.m0[0]), s1(r.wi), s1(r.mx)]; });
    rows.push(["Groups with results in both years, together", "", "", "", "", "", s1(R.within), s1(R.mix)]);
    rows.push(["Not assigned", "", "", "", "", "", "", s1(R.rest)]);
    rows.push([ST + ", all students (NCES)", "", "", R.tot.b[0].toFixed(1), R.tot.a[0].toFixed(1), s1(R.d), "", ""]);
    s += h.table("mix", CELL[ck].label + ": what the split is made from. Shares and averages are NCES’s published figures. The last two columns are this mock-up’s calculation: a group’s " + noun + " in average weighted by its share, and its " + noun + " in share weighted by how far its average sits from the state’s. “Not assigned” is the total " + noun + " less the two columns.", head, rows);
    var limits = [(same ? "<b>Why the two years differ.</b> The split describes a difference. It does not explain it." : "<b>Why either part moved.</b> The split describes a change. It does not explain it."),
      "<b>How sure either part is.</b> Group shares and group averages each carry sampling error, and the split has no margin of error of its own."];
    if (R.skipped.length) limits.push("<b>Groups without a result in both years.</b> " + f.cap(f.list(R.skipped.map(function (x) { return esc(low(x)); }))) + " cannot be split and " + (R.skipped.length === 1 ? "sits" : "sit") + " in “not assigned”.");
    if (vn === "ECONDIS") limits.push("<b>Whether the groups mean the same thing in both years.</b> The way schools identify economically disadvantaged students can change, which would move students between these groups without any change in their circumstances.");
    var say = R.tot.code === "E" ? h3.strip(ST + "’s " + L + " " + lc(ck) + " score was " + verb("E", R.y0) + ".")
      : "By a calculation from published NAEP figures, not an NCES test, about " + s1(R.within) + " of the " + s1(R.d) + "-point change in " + ST + "’s " + lc(ck) + " average since " + R.y0 + " comes from scores within groups, and about " + s1(R.mix) + " from the mix of students by " + headOf(vn, 1) + ".";
    s += h.notes(limits, say, R.tot.code === "E"
      ? ["Reporting either part as a change, when NCES finds the total " + WORD.E.toLowerCase() + ".", "Presenting the split as an NCES finding."]
      : ["Presenting the split as an NCES finding.", "Reading a small part as real. The parts carry sampling error that this page cannot measure."]);
    s += h.usefor("checking, before explaining a change, whether a shift in who was tested could account for part of it.", "reporting a finding. It is not an NCES test.");
    s += h.srcs(["naep"]);
    el.innerHTML = s;
  });

  /* ============================================= EXPLAIN THE RESULTS: GRADE 4 TO GRADE 8 */

  /* A class is tested in the lower grade and, some years later, in the upper grade. Each time, its distance from the
     nation is (state average - national average) / national standard deviation. The interval around the change in
     that distance comes from the four published standard errors, taking the samples to be independent. */
  function classes(subject) {
    var ks = CELLS.filter(function (k) { return CELL[k].subject === subject; }).sort(function (a, b) { return CELL[a].grade - CELL[b].grade; });
    if (ks.length < 2) return null;
    var ka = ks[0], kb = ks[ks.length - 1], span = CELL[kb].grade - CELL[ka].grade, yb = q.trendYears(kb).map(String), out = { ka: ka, kb: kb, span: span, rows: [], pending: [], unmatched: [] };
    function dist(ck, y) {
      var a = q.pair(ck, "ST", "mn", y), n = q.pair(ck, "NP", "mn", y), sd = q.pair(ck, "NP", "sd", y);
      return q.isP(a) && q.isP(n) && q.isP(sd) && sd[0] > 0 ? { st: a, np: n, sd: sd, z: (a[0] - n[0]) / sd[0], se: Math.sqrt(a[1] * a[1] + n[1] * n[1]) / sd[0] } : null;
    }
    q.trendYears(ka).forEach(function (y) {
      var y2 = String(+y + span), a = dist(ka, y); if (!a) return;
      var b = yb.indexOf(y2) >= 0 ? dist(kb, y2) : null;
      if (b) { var d = b.z - a.z, se = Math.sqrt(a.se * a.se + b.se * b.se); out.rows.push({ y: String(y), y2: y2, a: a, b: b, d: d, lo: d - 1.96 * se, hi: d + 1.96 * se }); }
      else if (+y2 > +L) { if (NEXT.assessmentYear === +y2) out.pending.push({ y: String(y), y2: y2, a: a }); }
      else out.unmatched.push({ y: String(y), y2: y2 });
    });
    return out;
  }
  function classChart(w, R) {
    var narrow = w < 600, mL = narrow ? 96 : 118, mR = narrow ? 56 : 214, rowH = 28, top = 26, n = R.rows.length + R.pending.length, hgt = top + n * rowH + 32, zs = [0];
    R.rows.forEach(function (r) { zs.push(r.a.z, r.b.z); }); R.pending.forEach(function (r) { zs.push(r.a.z); });
    var lo = Math.floor((Math.min.apply(null, zs) - 0.04) * 10) / 10, hi = Math.ceil((Math.max.apply(null, zs) + 0.04) * 10) / 10, X = lin(lo, hi, mL, w - mR);
    var ga = CELL[R.ka].grade, gb = CELL[R.kb].grade;
    var s = '<svg viewBox="0 0 ' + w + " " + hgt + '" role="img" aria-label="' + esc(S.name + " classes in " + CELL[R.ka].subject + ": how far each stood from the nation in grade " + ga + " and again in grade " + gb + ", in national standard deviations. The table below has every value.") + '">';
    u.ticks(lo, hi, narrow ? 3 : 6).forEach(function (t) {
      s += '<line x1="' + X(t) + '" x2="' + X(t) + '" y1="' + (top - 6) + '" y2="' + (hgt - 26) + '" stroke="' + (t === 0 ? COL.muted : COL.grid) + '"' + (t === 0 ? ' stroke-width="1.5" stroke-dasharray="5 4"' : "") + "/>";
      s += '<text class="v" x="' + X(t) + '" y="' + (hgt - 8) + '" text-anchor="middle">' + (Math.abs(t) < 1e-9 ? "0" : s1(t)) + "</text>";
    });
    s += '<text x="' + X(0) + '" y="12" text-anchor="' + (X(0) > w - mR - 40 ? "end" : X(0) < mL + 40 ? "start" : "middle") + '">Same as the nation</text>';
    R.rows.forEach(function (r, i) {
      var cy = top + i * rowH + rowH / 2, xa = X(r.a.z), xb = X(r.b.z);
      var t = "<b>Grade " + ga + " in " + r.y + ", grade " + gb + " in " + r.y2 + "</b><br>Grade " + ga + ': <span class="t">' + s2(r.a.z) + "</span> SD from the nation<br>Grade " + gb + ': <span class="t">' + s2(r.b.z) + '</span> SD from the nation<br>Change <span class="t">' + s2(r.d) + "</span>, approximate 95% interval " + s2(r.lo) + " to " + s2(r.hi) + "<br>This mock-up’s calculation";
      s += "<g" + tip(t) + '><rect x="0" y="' + (cy - rowH / 2) + '" width="' + w + '" height="' + rowH + '" fill="transparent"/>';
      s += '<text x="0" y="' + (cy + 4) + '">' + r.y + " to " + r.y2 + "</text>";
      s += '<line x1="' + xa + '" x2="' + xb + '" y1="' + cy + '" y2="' + cy + '" stroke="' + COL.state + '" stroke-width="2"/>';
      s += '<circle cx="' + xa + '" cy="' + cy + '" r="3.5" fill="' + COL.state + '" stroke="#fff" stroke-width="1.5"/><circle cx="' + xb + '" cy="' + cy + '" r="6" fill="' + COL.state + '" stroke="#fff" stroke-width="2"/>';
      s += '<text x="' + (w - mR + 14) + '" y="' + (cy + 4) + '"><tspan style="font-family:var(--mono);fill:' + COL.ink + '">' + s2(r.d) + "</tspan>" + (narrow ? "" : " (" + s2(r.lo) + " to " + s2(r.hi) + ")") + "</text></g>";
    });
    R.pending.forEach(function (r, i) {
      var cy = top + (R.rows.length + i) * rowH + rowH / 2, xa = X(r.a.z), due = q.nextWhen(true) || NEXT.when || "";
      s += "<g" + tip("<b>Grade " + ga + " in " + r.y + ", grade " + gb + " in " + r.y2 + "</b><br>Grade " + ga + ': <span class="t">' + s2(r.a.z) + "</span> SD from the nation<br>Grade " + gb + " results are expected " + esc(q.nextWhen() || NEXT.when || "later")) + '><rect x="0" y="' + (cy - rowH / 2) + '" width="' + w + '" height="' + rowH + '" fill="transparent"/>';
      s += '<text class="strong" x="0" y="' + (cy + 4) + '">' + r.y + " to " + r.y2 + "</text>";
      s += '<circle cx="' + xa + '" cy="' + cy + '" r="3.5" fill="' + COL.state + '" stroke="#fff" stroke-width="1.5"/>';
      s += '<text class="quiet" x="' + (w - mR + 14) + '" y="' + (cy + 4) + '">' + (narrow ? "due" : "grade " + gb + " due " + esc(due)) + "</text></g>";
    });
    return s + "</svg>";
  }

  V.cohort = switched("cohort", function (el) {
    var ck = NX.state.cell, subject = CELL[ck].subject, R = classes(subject), s = h.cellSeg();
    if (!R || !R.rows.length) { el.innerHTML = s + '<p class="answer">The data file holds no results for the same class at two grades in ' + esc(subject) + ".</p>"; return; }
    var ga = CELL[R.ka].grade, gb = CELL[R.kb].grade, last = R.rows[R.rows.length - 1], ds = R.rows.map(function (r) { return r.d; });
    s += '<p class="answer">The most recent ' + ST + " class with both results was in grade " + ga + " in " + last.y + " and grade " + gb + " in " + last.y2 + ". In " + esc(subject) + " it stood <strong>" + s2(last.a.z) + "</strong> standard deviations from the nation in grade " + ga + " and <strong>" + s2(last.b.z) + "</strong> in grade " + gb + ": a change of <strong>" + s2(last.d) + "</strong>, with an approximate 95% interval of " + s2(last.lo) + " to " + s2(last.hi) + ".</p>";
    s += '<p class="because">This check follows ' + esc(subject) + " through both grades, so only the subject in the switch above changes it. Across the " + f.words(R.rows.length) + " classes with both results, that change runs from " + s2(Math.min.apply(null, ds)) + " to " + s2(Math.max.apply(null, ds)) + ". A positive distance means the class averaged above the nation. The interval is made from the four published standard errors behind each pair of results." +
      (R.pending.length ? " " + R.pending.map(function (p) { return "The class that was in grade " + ga + " in " + p.y + " reaches grade " + gb + " in the " + esc(NEXT.label || p.y2 + " results") + ", expected " + esc(q.nextWhen() || NEXT.when || "later") + "."; }).join(" ") : "") + "</p>";
    s += own();
    var w = u.width(el);
    s += h.figure(ST + " classes in " + esc(subject) + ": distance from the nation in grade " + ga + " and again in grade " + gb, classChart(w, R),
      "Distance is the state’s average less the nation’s, divided by the nation’s standard deviation in that year. The number at right is the change in that distance" + (w < 600 ? "." : ", with its approximate 95% interval.") + " Each figure is rounded on its own, so a change can differ from the two distances in the last digit.",
      '<div class="legend"><span><i class="k-dot-s"></i>In grade ' + ga + '</span><span><i class="dot"></i>' + f.cap(f.words(R.span)) + " years later, in grade " + gb + '</span><span><i class="dash"></i>Same as the nation</span></div>');
    function cellOf(x) { return x.st[0].toFixed(1) + " / " + x.np[0].toFixed(1) + " / " + x.sd[0].toFixed(1); }
    var rows = R.rows.map(function (r) { return [r.y + " to " + r.y2, cellOf(r.a), s2(r.a.z), cellOf(r.b), s2(r.b.z), s2(r.d), s2(r.lo) + " to " + s2(r.hi)]; });
    R.pending.forEach(function (p) { rows.push([p.y + " to " + p.y2, cellOf(p.a), s2(p.a.z), "Results expected " + esc(q.nextWhen() || NEXT.when || "later"), "–", "–", "–"]); });
    s += h.table("cohort", f.cap(esc(subject)) + ": each class in grade " + ga + " and again in grade " + gb + ". The three figures are " + ST + "’s average, the nation’s average and the nation’s standard deviation, all NCES’s. Distance, change and interval are this mock-up’s calculation.",
      [{ t: "Class: grade " + ga + " to grade " + gb }, { t: "Grade " + ga + ": state / nation / SD", n: 1 }, { t: "Distance", n: 1 }, { t: "Grade " + gb + ": state / nation / SD", n: 1 }, { t: "Distance", n: 1 }, { t: "Change", n: 1 }, { t: "Approx. 95% interval", n: 1 }], rows);
    var limits = ["<b>The same students.</b> NAEP samples different students each time, and students move in and out of the state. A class is followed only loosely.",
      "<b>Points gained between grades.</b> This sets a class’s standing against the nation at two grades. It does not measure growth.",
      "<b>Whether a change is significant.</b> No NCES test covers this comparison. The interval takes the four samples to be independent."];
    if (R.unmatched.length) limits.push("<b>Every class.</b> The data file has no grade " + gb + " results for " + f.list(R.unmatched.map(function (x) { return x.y2; })) + ", so the classes in grade " + ga + " in " + f.list(R.unmatched.map(function (x) { return x.y; })) + " cannot be followed.");
    s += h.notes(limits,
      "By a calculation from published NAEP figures, not an NCES test, the " + ST + " class tested in grade " + ga + " in " + last.y + " stood " + s2(last.a.z) + " standard deviations from the nation in " + esc(subject) + ", and " + s2(last.b.z) + " in grade " + gb + " in " + last.y2 + ".",
      ["Words for a gain or a loss of standing, when the interval includes zero.", "Calling this growth. Different students are tested each time."]);
    s += h.usefor("asking whether a class already stood where it stands now before it reached grade " + gb + ".", "measuring growth, or judging a program or the grades in between.");
    s += h.srcs(["naep"].concat(R.pending.length ? ["schedule"].concat(q.nextSrc ? q.nextSrc() : []) : []));
    el.innerHTML = s;
  });

  /* ============================== EXPLAIN THE RESULTS: THE METHOD BEHIND THE STATE-TEST CHECK */

  /* Follows the report's own state-test check. It holds the method only: how change on each test will be set
     side by side once they overlap, what will never be done, and what the state supplies. It draws no
     state-test figure and no size of change. */
  V.statetestmethod = function (el) {
    var st = C.stateTest || {}, P2 = st.programs || {}, cur = P2[st.current] || {}, old = P2[(C.mapping || {}).program] || {};
    var T_ = esc(cur.short || cur.name || "the state test"), subs = st.subjects || {};
    var sw = (st.statewide || []).filter(function (r) { return r.prog === st.current; }), overlap = sw.length && +L >= sw[0].y;
    var pairs = Object.keys(subs).map(function (k) { return "NAEP " + esc(k) + " with " + T_ + " " + esc(subs[k].label || k); });
    var s = '<div class="k-method"><p class="frame-tag">The method behind this check</p><h3>How change on the two tests will be set side by side</h3>';
    s += '<p class="because">' + (overlap ? T_ + " and NAEP now have results for the same years." : T_ + " and NAEP have no results for the same years yet.") + " This block sets out how the check will work once it has what it needs. It is a method, not a result: it shows no " + T_ + " figure and no size of change.</p>";
    s += '<ol class="k-steps">' +
      "<li><b>Each test against its own past.</b> NAEP is read against NAEP, and " + T_ + " against " + T_ + ". Nothing is read across the two scales.</li>" +
      "<li><b>One unit for both changes.</b> Each change is put in standard deviations of that test’s own scores. The direction and size of the two changes can then sit side by side without a " + T_ + " result ever sitting beside a NAEP result.</li>" +
      "<li><b>The strongest basis the state can supply.</b> In order: the mean and standard deviation of scale scores by year; then the percentage of students at each performance level; and last a single percentage at or above proficient.</li></ol>";
    s += '<p class="because"><b>A single percentage.</b> ' + (st.changeNote ? esc(st.changeNote) + " It turns" : "A single percentage turns") + ' into a size of change only through an inverse-normal transform, the single-cut case of a scale-invariant way of comparing trends' + h3.srcLink("ho2007") + ". That assumes scores are roughly normal, the spread is the same in both years and the cut score has not moved. On one cut score the check gives the two changes and how far apart they are. It never calls them “diverging”: that word needs means and standard deviations. Whether a single percentage is used at all is still an open decision for this mock-up.</p>";
    s += '<div class="cards2"><div class="mini"><h3>What the check will never do</h3><p>A score means something only on its own scale. So the check will never:</p><ul class="plain">' +
      "<li>set a " + T_ + " score or percentage beside a NAEP score or percentage</li>" +
      "<li>compare " + T_ + " with another state’s test</li>" +
      "<li>carry a line or a change across a change of test" + (old.name && old.closed ? ". " + esc(old.name) + " is closed history" : "") + "</li>" +
      "<li>turn a result on one test into a result on the other, or predict one from the other</li></ul></div>";
    s += '<div class="mini"><h3>What the state supplies</h3><p>One row for each year, test, grade and subject. Aggregates only: no student records leave the agency.</p>' +
      '<pre class="k-pre">year, program, grade, subject, n_tested, pct_tested, pct_proficient, mean_scale, sd_scale, flag</pre>' +
      "<p>The mean and standard deviation are optional. A flag marks any year in which the test or the tested population changed, and a flagged year is not joined to the years around it. Columns for the percentage at each performance level are specified next and are not in this layout yet.</p></div></div>";
    s += '<p class="because">' + (pairs.length ? "Subjects are paired as the state file names them: " + f.list(pairs) + ". " : "") + "The two tests cover different content, are given at different points in the school year and carry different stakes, so some difference between their changes is to be expected.</p>";
    el.innerHTML = s + "</div>";
  };

  /* ====================================================== WORDING KIT: CHECK A DRAFT */

  /* Reads a draft against the rules this report follows. The words it looks for are wordings to avoid. Test names
     come from the state file, other states' names from the data file, and every "say instead" sentence from the
     function that already words that result elsewhere in the report. */
  var T2 = C.stateTest || {}, PR = T2.programs || {};
  function rx(x) { return String(x).toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
  var progWords = uniq([].concat.apply([], Object.keys(PR).map(function (p) { return [PR[p].name, PR[p].short, PR[p].longName].concat(PR[p].aliases || []); })).filter(Boolean).map(rx));
  var stWord = new RegExp("\\bstate(wide)? (test|tests|testing|assessment|assessments|exam|exams)\\b|state(’|')s own test|\\bour (own )?(test|tests|assessment|assessments)\\b" + progWords.map(function (x) { return "|\\b" + x + "\\b"; }).join(""));
  var naepWord = /\bnaep\b|nation(’|')?s report card/;
  var others = Object.keys(((q.cell(CELLS[0]) || {}).all || {}).mn || {}).filter(function (j) { return j !== S.code && j !== "NP"; }).map(function (j) { return rx(NX.jname(j)); });
  var otherPlace = new RegExp((others.length ? "\\b(" + others.join("|") + ")\\b|" : "") + "\\b(other|another|neighbou?ring|nearby|most|all|many|any) states?\\b|\\bstates like\\b|\\bnational average\\b|\\bnationally\\b|\\bnationwide\\b|\\bthe nation\\b|\\bthe country\\b");
  var ownName = new RegExp(rx(S.name), "g");
  var CMP = /\b(higher|lower|more|fewer|less|above|below|behind|ahead|beats?|trails?|trailed|outperform\w*|out-?scor\w*|stronger|weaker|better|worse|than|versus|vs|gap between|difference between|compared (with|to)|same as|matches|matched|in line with|exceeds?|exceeded|tops|topped|lags?|lagged)\b/;
  var LVL = /(scores?\b|scored|percent|%|proficien|\brates?\b|results?\b|performance|\d)/;
  var THAN = /\b(better|worse|higher|lower|stronger|weaker|larger|smaller|bigger|more|fewer|less)\b[^.]*\bthan\b/;
  var CONV = /\b(equivalent|equates?|equated|equal to|translates?|converts?|converted|conversion|crosswalk|concordan\w*|maps? (on)?to|mapped (on)?to|on the naep scale|naep[- ]equivalent|would (score|be|have scored)|predicts?|predicted|projects?|projected|forecasts?)\b/;
  var UP = /\b(rose|rise|risen|rising|increas\w*|gain\w*|improv\w*|climb\w*|grew|grow\w*|jump\w*|surg\w*|rebound\w*|recover\w*|went up|is up|are up|were up)\b/;
  var DOWN = /\b(fell|fall\w*|drop\w*|declin\w*|decreas\w*|slip\w*|slid\w*|plummet\w*|plung\w*|lost|loss\w*|worsen\w*|sank|sink\w*|went down|is down|are down|were down)\b/;
  var STILL = /\b(flat|unchanged|held steady|holding steady|hold steady|stable|stayed the same|no change)\b/;
  var RANK = /\brank|\b\d+(st|nd|rd|th)\b\s+(in|among|out of)|\btop\s+(\d+|ten|five|three|states?)|\bbottom\s+(\d+|ten|five)|\bbest in\b|\bworst in\b|\bnear the top\b|\bnumber one\b|#\s?\d/;
  var CAUSE = /\bbecause\b|\bdue to\b|\bthanks to\b|\bas a result of\b|\bcaused?\b|\bled to\b|\bdrove\b|\bdriven by\b|\bproves?\b|\bcredit(ed)?\b|\bblamed?\b|\bpaid off\b|\bis working\b|\bworked\b/;
  var FAIL = /\bfail\w*|can(no|’|')t read|can(no|’|')t do math|illitera\w*|innumera\w*/;
  /* Years in a sentence. A school year such as 2024-25 counts as its spring. */
  function yearsIn(x) {
    var ys = [];
    x = x.replace(/\b((?:19|20)\d\d)\s?[-–\/]\s?(\d\d)\b/g, function (m, a) { ys.push(+a + 1); return " "; });
    (x.match(/\b(?:19|20)\d\d\b/g) || []).forEach(function (y) { ys.push(+y); });
    return ys;
  }

  function checkDraft(txt, ck) {
    var raw = String(txt || ""), t = " " + raw.toLowerCase() + " ", out = [], seen = {};
    if (!raw.trim()) return out;
    var P = sx.standingParts(ck), AS = sx.amongStates(ck), nm = lc(ck), CH = NX.CHECK || {};
    /* The report's own wording for the two scale rules. A state file with no state-test block has none, and the
       flags below then fall back to a plain sentence. */
    function own2(fn) { try { return fn ? fn() : null; } catch (err) { return null; } }
    var cross = own2(CH.crossScale), brk = own2(CH.acrossBreak), states = h3.strip(AS.text);
    function add(w, m, say) { if (!seen[w]) { seen[w] = 1; out.push({ w: w, m: m, say: say || "" }); } }
    var sents = raw.toLowerCase().split(/[.!?;]\s+/).map(function (x) { return " " + x + " "; });
    var naepText = sents.filter(function (x) { return !stWord.test(x) || naepWord.test(x); }).join(" ");
    if (RANK.test(t)) add("A rank among states", "Many states’ scores are too close to tell apart, so a rank says more than NAEP found.", states);
    if (/grade[\s-]?level/.test(t)) add("“Grade level”", "NAEP’s achievement levels are not grade-level standards. " + (C.naep.proficientQuote ? "In NCES’s words: “" + esc(C.naep.proficientQuote) + "” " : "") + "Name the achievement level instead.", h3.strip(P.levels));
    if (CAUSE.test(t)) add("A cause", "NAEP measures what students know and can do. It does not measure causes. State the result, then describe the program on its own. The <a href=\"explain.html#programs\">programs check</a> shows which tested students a program could have reached.", P.say);
    var up = UP.test(naepText), down = DOWN.test(naepText);
    if (up || down) {
      var named = uniq([PRIOR, PRE].map(String)).filter(function (y) { return naepText.indexOf(y) >= 0; });
      (named.length ? named : [String(PRIOR)]).forEach(function (y) {
        var c = q.vsYear(ck, y); if (!c) return;
        if (c.code === "E") add("A direction word where NCES finds the score " + verb("E", y), "For " + nm + ", the " + L + " score was " + verb("E", y) + ". Words such as “rose” or “fell” say more than NAEP found.", P.say);
        else if ((c.code === "H" && down && !up) || (c.code === "L" && up && !down)) add("A direction word that NCES’s test against " + y + " does not support", "For " + nm + ", the " + L + " score was " + verb(c.code, "in " + y) + ". The draft says the opposite.", P.say);
      });
    }
    if (STILL.test(naepText)) add("“Flat”, “unchanged” or “stable”", "NAEP could not detect a change. That is not proof there was none. Say “not significantly different”.", P.say);
    if (FAIL.test(t)) add("“Failing”", "Scoring below NAEP Proficient, or below NAEP Basic, does not mean a student failed or cannot read. Name the achievement level instead.", h3.strip(P.levels));
    /* Scale rules. A score means something only on its own scale. Each sentence is read on its own. */
    var NC = "Not comparable · ", TWO = NC + "Two tests, two yardsticks", BRK = NC + "A change of test is a break";
    sents.forEach(function (x) {
      if (!stWord.test(x)) return;
      var na = naepWord.test(x), cmp = CMP.test(x), two = (x.match(/\d+(\.\d+)?\s?(%|percent)/g) || []).length >= 2, ys = yearsIn(x);
      var named = Object.keys(PR).filter(function (p) { return PR[p].name && new RegExp("\\b" + rx(PR[p].name) + "\\b").test(x); });
      if (na && !/standard deviation/.test(x) && ((cmp && LVL.test(x)) || two || THAN.test(x))) add(TWO, cross ? cross.why : "A score means something only on its own scale. A state-test result cannot be set beside a NAEP result.", cross ? cross.say : "");
      if (cmp && otherPlace.test(x.replace(ownName, " "))) add(NC + "One scale at a time", "Every state test has its own scale, so its results cannot be set beside another state’s test or a national figure. NAEP is the common yardstick across states.", states);
      (T2.regimes || []).forEach(function (rg) { if (ys.some(function (y) { return y < rg.year; }) && ys.some(function (y) { return y >= rg.year; })) add(BRK, brk ? brk.why : "A change of test is a break, and no line or sentence crosses it.", brk ? brk.say : ""); });
      if (named.length > 1 && (cmp || UP.test(x) || DOWN.test(x))) add(BRK, brk ? brk.why : "A change of test is a break, and no line or sentence crosses it.", brk ? brk.say : "");
      if (na && CONV.test(x) && !/mapping stud|nces (state )?mapping|mapping of state/.test(x)) add(NC + "No conversions, no forecasts", "This report does not turn a state-test result into a NAEP result or the reverse, and does not predict one from the other. NCES’s mapping study is the bridge this report uses between a state’s standard and the NAEP scale. It places a standard on the NAEP scale. It does not convert scores.", "");
    });
    if (stWord.test(t) && /proficien/.test(t) && !seen[TWO]) add("“Proficient” on two tests", "“Proficient” does not mean the same thing on NAEP and on the state test. Keep the two percentages apart.", cross ? cross.say : "");
    return out;
  }

  /* An example with typical problems, written from the data so that it fits the state. It is marked as an example. */
  function exampleDraft(ck) {
    var c = q.vsYear(ck, PRIOR), ap = q.pair(ck, "ST", "ap", L), cur = PR[T2.current], pr = (C.peers || [])[0], rg = (T2.regimes || [])[0];
    var x = S.name + " ranked near the top in " + lc(ck) + ", and scores " + (c && c.d < 0 ? "fell" : "rose") + " since " + PRIOR + " because of our new curriculum." + (q.isP(ap) ? " Only " + f.pc(ap[0]) + " of students are at grade level." : "");
    if (cur && cur.name && pr && pr.members && pr.members.length && rg && rg.year) x += " Our " + cur.name + " results are higher than " + NX.jname(pr.members[0]) + "’s, and " + cur.name + " proficiency rose from " + (rg.year - 2) + "-" + String(rg.year - 1).slice(2) + " to " + (rg.schoolYear || rg.year) + ".";
    return x;
  }
  function flagsHtml(txt, ck) {
    if (!String(txt || "").trim()) return '<p class="k-pass">The box is empty. Type or paste a sentence to check it.</p>';
    var fl = checkDraft(txt, ck);
    if (!fl.length) return '<p class="k-pass"><b>None of the checks found a problem.</b> A person should still read the draft: the checks read wording, not meaning.</p>';
    return '<p class="k-count">' + f.cap(f.words(fl.length)) + (fl.length === 1 ? " thing" : " things") + " to look at:</p>" + fl.map(function (x) {
      return '<div class="k-flag"><b>' + esc(x.w) + "</b><p>" + x.m + "</p>" + (x.say ? '<p class="k-say"><span>Say instead</span> “' + esc(x.say) + "”</p>" : "") + "</div>";
    }).join("");
  }
  function exNote(isEx) { return isEx ? "<b>Example draft with typical problems.</b> It is not a statement by anyone. Replace it with your own text." : "Your own text. It stays in this browser and is not sent anywhere."; }

  var DRAFT = null;   /* null shows the example */
  document.addEventListener("input", function (e) {
    var t = e.target; if (!t || t.id !== "k-draft") return;
    DRAFT = t.value;
    var out = document.getElementById("k-flags"), note = document.getElementById("k-exnote");
    if (out) out.innerHTML = flagsHtml(DRAFT, NX.state.cell);
    if (note) note.innerHTML = exNote(false);
  });
  document.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("button[data-k4draft]") : null; if (!b) return;
    /* Only this view changes, so only its own parts are redrawn. */
    var isEx = b.getAttribute("data-k4draft") === "example", ck = NX.state.cell, txt = isEx ? exampleDraft(ck) : "";
    DRAFT = isEx ? null : "";
    var box = document.getElementById("k-draft"), out = document.getElementById("k-flags"), note = document.getElementById("k-exnote");
    if (box) box.value = txt;
    if (out) out.innerHTML = flagsHtml(txt, ck);
    if (note) note.innerHTML = exNote(isEx);
    if (box && !isEx) box.focus({ preventScroll: true });
  });

  V.draftcheck = function (el) {
    var ck = NX.state.cell, isEx = DRAFT == null, txt = isEx ? exampleDraft(ck) : DRAFT;
    var act = document.activeElement, had = !!(act && act.id === "k-draft" && el.contains(act)), a0 = had ? act.selectionStart : 0, a1 = had ? act.selectionEnd : 0;
    var s = h.cellSeg();
    s += '<p class="answer">Paste a sentence from a release, a memo or a post. The checks read it against ' + ST + "’s " + lc(ck) + " results and against the rules this report follows. They flag wording. They do not approve a draft.</p>";
    s += '<p class="k-ex" id="k-exnote">' + exNote(isEx) + "</p>";
    s += '<textarea id="k-draft" class="k-draft" rows="5" aria-label="Draft text to check" aria-describedby="k-exnote">' + esc(txt) + "</textarea>";
    s += '<p class="tbl-tools"><button type="button" class="k-btn" data-k4draft="clear">Clear the box</button><button type="button" class="k-btn" data-k4draft="example">Show the example again</button></p>';
    s += '<div id="k-flags" class="k-flags" role="status" aria-live="polite">' + flagsHtml(txt, ck) + "</div>";
    s += '<p class="because"><b>What the checks look for.</b> A rank among states, “grade level”, a cause, a direction word that NCES’s test does not support, “flat” or “unchanged” where NCES could not detect a change, “failing”, and four ways of setting two tests side by side: their levels, another state’s test, a line across a change of test, and a conversion or forecast.</p>';
    s += '<p class="because">The same checks can read any statement an agency writes for this report before it is shown. In this mock-up they run only on the text in this box.</p>';
    s += h.usefor("a first pass over a draft, before a person reviews it.", "approving a draft. The checks read wording, not meaning.");
    s += h.srcs(["naep"]);
    el.innerHTML = s;
    if (had) { var box = el.querySelector("#k-draft"); if (box) { box.focus({ preventScroll: true }); try { box.setSelectionRange(a0, a1); } catch (err) { /* the caret goes to the end */ } } }
  };
})();
