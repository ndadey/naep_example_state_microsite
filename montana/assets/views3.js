/* NAEP state microsite: views, part 3.
 * The shared core at the top of every page, the technical tables behind it, the wording kit,
 * the teachers packet and the press kit.
 *
 * One rule sits above the rest here: a result is worded once. V.core reuses the sentences that
 * V.summary writes for the home page. Every template in the wording kit is filled from those same
 * sentences and from the two data files. Nothing below words a result a second way, and nothing
 * below is written for one audience only: a packet chooses and arranges, it does not rewrite.
 */
(function () {
  "use strict";
  var NX = window.NX; if (!NX || !NX.s || !NX.allComparisons) return;
  var q = NX.q, f = NX.f, h = NX.h, chip = NX.chip, sx = NX.s;
  var CELLS = NX.CELLS, CELL = NX.CELL, D = NX.D, C = NX.C, S = C.state, V = NX.views, esc = f.esc;
  var L = q.latest(CELLS[0]), PRIOR = D.cells[CELLS[0]].prior, PRE = D.cells[CELLS[0]].pre, N = CELLS.length, ST = esc(S.name);
  var lc = sx.lc, dpts = sx.dpts, SHORT = sx.SHORT, nice = sx.nice;
  var st = C.stateTest || {}, own = (st.programs || {})[st.current] || {}, old = (st.programs || {})[(C.mapping || {}).program] || {};
  var TEST = own.short || own.name || "the state test";
  var REL = C.release || {}, ABOUT = C.aboutNaep || {}, STATUS = C.site.status || "";
  var PAGE = document.body.getAttribute("data-page") || "index";

  /* ------------------------------------------------------------ shared parts */

  /* The three sentences, exactly as the home page writes them: as markup, and as plain text for templates. */
  function coreHTML() { var t = document.createElement("div"); V.summary(t); return t.innerHTML; }
  function coreLines() { var t = document.createElement("div"); V.summary(t); return Array.prototype.map.call(t.querySelectorAll("p"), function (p) { return p.textContent; }); }

  function srcLink(id) { var s = C.sources[id]; return s ? ' <a class="cite-src" href="' + esc(s.url) + '" rel="noopener" title="' + esc(s.label) + '">' + esc(s.short || s.label) + "</a>" : ""; }
  function factList(items) { return '<ul class="plain facts">' + (items || []).map(function (x) { return "<li>" + esc(x.text) + srcLink(x.src) + "</li>"; }).join("") + "</ul>"; }
  function relWhen() { return REL.date ? f.day(REL.date) + (REL.time ? ", at " + REL.time : "") : (C.nextRelease || {}).when || ""; }

  /* How many other states and jurisdictions this state scored higher than, lower than, and could not be told apart from. */
  function stateCounts(k) {
    var c = q.cell(k), all = c.all.mn, sjm = c.sj.mn, cnt = { H: 0, L: 0, E: 0 };
    Object.keys(all).forEach(function (j) { if (j !== "NP" && j !== S.code && cnt[sjm[j]] !== undefined) cnt[sjm[j]]++; });
    return cnt;
  }
  function rankLine(k) { var n = stateCounts(k); return "In " + lc(k) + ", " + S.name + " scored higher than " + n.H + " states and jurisdictions, lower than " + n.L + ", and not significantly different from " + n.E + "."; }
  function numbersLines() {
    return CELLS.map(function (k) { var a = q.pair(k, "ST", "mn", L), b = q.pair(k, "NP", "mn", L); return CELL[k].label + ": " + f.r0(a[0]) + " for " + S.name + " and " + f.r0(b[0]) + " for the nation."; });
  }
  function moeRange() {
    var m = CELLS.map(function (k) { return 1.96 * q.pair(k, "ST", "mn", L)[1]; }), lo = Math.min.apply(null, m).toFixed(1), hi = Math.max.apply(null, m).toFixed(1);
    return lo === hi ? "about " + lo + " points" : "between " + lo + " and " + hi + " points";
  }

  /* Where the average and the achievement levels point different ways: the average is not significantly
     different from an earlier year, but NCES finds that the share of students below NAEP Basic, or at or above
     NAEP Proficient, changed. Both statements are true, and a release that gives only the first hides the second. */
  function levelFlags() {
    var out = [];
    [PRIOR, PRE].forEach(function (y) {
      CELLS.forEach(function (k) {
        var m = q.vsYear(k, y, "mn"); if (!m || m.code !== "E") return;
        [["bb", "below NAEP Basic"], ["ap", "at or above NAEP Proficient"]].forEach(function (p) {
          var c = q.vsYear(k, y, p[0]); if (c && c.code !== "E") out.push({ k: k, y: y, m: m, c: c, what: p[1] });
        });
      });
    });
    return out;
  }
  function flagText(x) {
    return "In " + lc(x.k) + ", the average score in " + L + " was not significantly different from " + x.y + " (" + x.m.a[0].toFixed(1) + " and " + x.m.b[0].toFixed(1) + "). The share of students " + x.what + " was " + (x.c.code === "H" ? "higher" : "lower") + " (" + x.c.a[0].toFixed(1) + " percent and " + x.c.b[0].toFixed(1) + " percent), and NCES finds that difference significant.";
  }

  /* Sentences that other views already test. Each is used here word for word. */
  function check(name, arg) { var fn = NX.CHECK[name], r = fn ? fn(arg || {}) : null; return r || { why: "", say: "" }; }
  function strip(html) { var t = document.createElement("div"); t.innerHTML = html; return t.textContent; }

  /* ----------------------------------------------------------------- copying */

  /* What a button copies is kept here by key, so a redraw does not lose it. Copied text carries the site's
     status line first, so a pasted sentence still says what it came from. */
  var COPY = {};
  function caveat() { return STATUS ? "[" + STATUS + ". " + (C.site.statusShort || "Not an official publication.") + "]\n" : ""; }
  function copyBtn(key, text, label) { COPY[key] = caveat() + text; return '<button type="button" class="btn-copy" data-copykey="' + esc(key) + '">' + esc(label || "Copy") + "</button>"; }
  function byHand(text) {
    var ta = document.createElement("textarea"); ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.top = "-1000px";
    document.body.appendChild(ta); ta.select(); var ok = false;
    try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
    document.body.removeChild(ta); return ok;
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("button[data-copykey]") : null; if (!b) return;
    var text = COPY[b.getAttribute("data-copykey")] || "", was = b.getAttribute("data-label") || b.textContent;
    b.setAttribute("data-label", was);
    function say(ok) {
      b.textContent = ok ? "Copied" : "Could not copy here. Select the text instead."; b.classList.toggle("done", ok);
      setTimeout(function () { b.textContent = was; b.classList.remove("done"); }, ok ? 1600 : 4200);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { say(true); }, function () { say(byHand(text)); });
    else say(byHand(text));
  });

  /* A block of text to reuse. Blanks for the agency are written in [brackets] and shown highlighted. */
  function tpl(key, title, lines, label) {
    var text = lines.join("\n");
    return '<div class="tpl"><div class="tpl-head"><span class="t">' + esc(title) + "</span>" + copyBtn(key, text, label || "Copy the text") + "</div><pre>" +
      esc(text).replace(/\[[^\]\n]+\]/g, function (m) { return "<mark>" + m + "</mark>"; }) + "</pre></div>";
  }
  function tplHead(kind) { return (STATUS ? STATUS.toUpperCase() + " " : "") + "TEMPLATE. Not " + kind + " of any agency. Blanks in [brackets] are for the agency to fill in."; }

  /* A table with a button that copies it as comma-separated values. Cells are the same strings the page shows. */
  function csvOf(caption, head, rows) {
    function cellText(x) { return strip(String(x).replace(/<i[^>]*>.*?<\/i>/g, "")).replace(/\s+/g, " ").trim(); }
    function line(a) { return a.map(function (x) { var t = cellText(x); return /[",\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t; }).join(","); }
    return line([strip(caption)]) + "\n" + line(["Source: NCES, NAEP Data Service, pulled " + f.day(D.pulled) + "."]) + "\n\n" + line(head.map(function (x) { return x.t; })) + "\n" + rows.map(line).join("\n");
  }
  function dataTable(key, caption, head, rows, summary) {
    return h.table(key, caption, head, rows, summary).replace('<table class="data">', '<table class="data tight">') + '<p class="tbl-tools">' + copyBtn("csv-" + key + "-" + NX.state.cell, csvOf(caption, head, rows), "Copy this table as CSV") + "</p>";
  }
  /* The caption sits above the scrolling box, so that on a phone it wraps to the screen and not to the table. */
  var TID = 0;
  function openTable(caption, head, rows) {
    var id = "tcap-" + (++TID);
    return '<p class="tcap" id="' + id + '">' + caption + '</p><div class="scroll"><table class="data" aria-labelledby="' + id + '"><thead><tr>' + head.map(function (x) { return '<th scope="col"' + (x.n ? ' class="n"' : "") + ">" + x.t + "</th>"; }).join("") + "</tr></thead><tbody>" +
      rows.map(function (r) { return "<tr>" + r.map(function (c, i) { return i === 0 ? '<th scope="row">' + c + "</th>" : "<td" + (head[i] && head[i].n ? ' class="n"' : "") + ">" + c + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>";
  }
  function rowsOf(items) { return '<div class="msgs">' + items.join("") + "</div>"; }
  /* For views in later files: copy buttons that carry the status line, tables with a CSV button, source links. */
  NX.h3 = { copyBtn: copyBtn, caveat: caveat, strip: strip, dataTable: dataTable, openTable: openTable, tpl: tpl, srcLink: srcLink };
  function msg(n, title, body, tools) { return '<div class="msg"><span class="n">' + n + '</span><div class="b"><h3>' + title + "</h3>" + body + "</div>" + (tools ? '<div class="tools">' + tools + "</div>" : "") + "</div>"; }

  /* ========================================================= THE SHARED CORE */

  /* Sits first on every page except the home page, which carries the same sentences in its hero, under the four-test line. The combined figure
     for the four tests, where a site carries it, sits one step below the sentences on every page alike. */
  V.core = function (el) {
    var fig = window.FOUR_TEST_EXTRA && window.customElements && window.customElements.get && window.customElements.get("naep-four-test")
      ? '<details class="tbl" data-key="core-fig"' + (NX.state.open["core-fig"] ? " open" : "") + '><summary>One figure for all four tests</summary><naep-four-test view="strip"></naep-four-test></details>' : "";
    var more = [['index.html#numbers', "the numbers behind each sentence", "index"], ["charts.html", "charts for one grade and subject", "charts"], ["technical.html", "technical tables", "technical"], ["comms.html", "wording to reuse", "comms"]]
      .filter(function (x) { return x[2] !== PAGE; }).map(function (x) { return '<a href="' + x[0] + '">' + x[1] + "</a>"; }).join(" · ");
    el.innerHTML = '<div class="corebox"><p class="core-tag"><b>The results</b> The same sentences and numbers on every page</p>' + coreHTML() + fig +
      '<p class="core-more">Go deeper: ' + more + ".</p></div>";
  };

  /* The first sentence in four of the places it is used, word for word. For a page that explains the suite. */
  V.reused = function (el) {
    var one = coreLines()[0], same = '<span class="same">' + esc(one) + "</span>", dr = C.naep.districtResults;
    var items = [
      ["Every page of the site", "Carries it at the top", same, "index.html", "The results page"],
      ["News release", "First paragraph", "<mark>[CITY, " + ST + "]</mark>. " + same, "comms.html#release", "The release template"],
      ["Social post", (one.length + 7) + " characters", same + " <mark>[Link]</mark>", "comms.html#short", "The short formats"],
      ["Note to district leaders", "Opens with it, then says what it does not cover", same + " NAEP has no results for districts or schools in " + ST + ".", "comms.html#short", "The district note"]
    ];
    el.innerHTML = '<div class="reuse">' + items.map(function (x) {
      return '<div class="mini"><p class="frame-tag">' + x[0] + '</p><p class="where">' + x[1] + "</p><p>" + x[2] + '</p><p class="go"><a href="' + x[3] + '">' + x[4] + "</a></p></div>";
    }).join("") + "</div>";
  };

  /* A short account of the three layers, for the home page. */
  V.layers = function (el) {
    var fw = C.site.framework;
    el.innerHTML = '<div class="rules">' +
      '<div class="rule"><p class="frame-tag">Layer 1</p><h3>The sentences</h3><p>Three sentences, written once from NCES’s own tests. They sit at the top of this page and of every other page of the site, word for word.</p></div>' +
      '<div class="rule"><p class="frame-tag">Layer 2</p><h3>Charts and numbers</h3><p>The <a href="#numbers">table on this page</a> shows the scores and margins of error behind each sentence. <a href="charts.html">Charts and numbers</a> takes one grade and subject at a time: its answer in words, its trend, its student groups and the other states.</p></div>' +
      '<div class="rule"><p class="frame-tag">Layer 3</p><h3>Technical tables</h3><p>The <a href="technical.html">technical tables</a> give every estimate with its standard error and NCES’s test, so each sentence can be signed off before it is used.</p></div></div>' +
      '<p class="because">A deeper layer never says something the layer above it does not. It shows why the sentence is true. The <a href="comms.html">wording kit</a> carries the same sentences into a release, a briefing and a note to districts.' +
      (fw && fw.href ? ' <a href="' + esc(fw.href) + '">' + esc(fw.label || "About this suite") + "</a>." : "") + "</p>";
  };

  /* ================================================== CHARTS AND NUMBERS: THE ANSWER CARD */

  /* One worded answer for one grade and subject, with three boxes under it: against the nation, against its own
     past, and the two at once. It came from the state kit's overview. Every sentence here is the one the standing
     and benchmark views write, so the card cannot say a result a second way. It has no chart of its own: the
     views under it on the charts page are its charts. */
  V.answer = function (el) {
    var ck = NX.state.cell, P = sx.standingParts(ck), AS = sx.amongStates(ck), a = P.a, b = P.b;
    var FAV = { H: "More favorable than the nation’s", L: "Less favorable than the nation’s", E: "Not significantly different" };
    var boths = [P.both(PRIOR), P.both(PRE)].filter(Boolean);
    var s = h.cellSeg();
    s += '<div class="acard"><p class="frame-tag">Answer card · ' + CELL[ck].label + ", " + L + '</p><h3 class="aq">How are ' + ST + "’s grade " + CELL[ck].grade + " students doing in " + CELL[ck].subject + "?</h3>" +
      '<p class="answer">' + P.answer + "</p>" +
      '<p class="tbl-tools">' + copyBtn("answer-" + ck, strip(P.answer), "Copy the answer") + "</p>" +
      '<div class="cards3">' +
      '<div class="mini"><p class="frame-tag">1 · Against the nation</p><p class="verd">' + chip(P.vn.code, SHORT[P.vn.code]) + "</p><p>" + ST + " " + f.r0(a[0]) + ", the nation " + f.r0(b[0]) + ".</p></div>" +
      '<div class="mini"><p class="frame-tag">2 · Against its own past</p><p class="verd"><span class="pair">' + PRIOR + " " + chip(P.vp.code, SHORT[P.vp.code]) + '</span> <span class="pair">' + PRE + " " + chip(P.v9.code, SHORT[P.v9.code]) + "</span></p><p>The score was " + f.r0(P.vp.b[0]) + " in " + PRIOR + " and " + f.r0(P.v9.b[0]) + " in " + PRE + ".</p></div>" +
      '<div class="mini"><p class="frame-tag">Both at once · its change against the nation’s</p>' + (boths.length
        ? '<p class="verd">' + boths.map(function (x) { return '<span class="pair">Since ' + x.year + " " + chip(x.code, FAV[x.code]) + "</span>"; }).join(" ") + "</p><p>" +
          boths.map(function (x) { return "Since " + x.year + ": " + ST + " " + f.sg(x.st) + ", the nation " + f.sg(x.np) + "."; }).join(" ") + "</p>"
        : "<p>NCES’s test of the state’s change against the nation’s is not in this data file.</p>") + "</div></div>" +
      '<p class="because"><b>Among the states.</b> ' + AS.text + ' <a href="#states">See every state</a>.</p>' +
      '<p class="because"><b>At the achievement levels.</b> ' + P.levels + "</p></div>";
    var head = [{ t: "Comparison" }, { t: ST + ", " + L, n: 1 }, { t: "Compared with", n: 1 }, { t: "Difference", n: 1 }, { t: "NCES test" }];
    function yr(c, label) { return [label, f.r0(c.a[0]) + " (" + f.moe(c.a[1]) + ")", f.r0(c.b[0]) + " (" + f.moe(c.b[1]) + ")", dpts(c.d), chip(c.code, SHORT[c.code])]; }
    var rows = [yr(P.vn, "Average score against the nation, " + L), yr(P.vp, "Average score against " + PRIOR), yr(P.v9, "Average score against " + PRE), yr(P.vb, "Average score against " + P.by + ", the first comparable year")];
    boths.forEach(function (x) { rows.push(["Change since " + x.year + " against the nation’s change", dpts(x.st), dpts(x.np), dpts(x.d), chip(x.code, FAV[x.code])]); });
    s += h.table("answer", CELL[ck].label + ": the numbers on this card. Scores have their margin of error in brackets. Each difference has NCES’s test beside it, and the <a href=\"technical.html#tables\">technical tables</a> hold every estimate with its standard error.", head, rows);
    s += '<p class="because">This card starts from two comparisons a reader might bring to a state’s NAEP results: the state next to the nation, and the state next to its own past. That starting point is a working view, and other questions may matter as much. The third box puts the two together: the state’s change against the nation’s change over the same years, which NCES tests directly. Every verdict on the card is NCES’s own test.</p>';
    s += h.notes(P.limits, P.say, P.avoid);
    s += h.usefor("one answer for one grade and subject, to read out or to paste.", "judging a program, a district or a school year.");
    s += h.srcs(["naep", "cuts"]);
    el.innerHTML = s;
  };

  /* ================================================================ TEACHERS */

  /* ====================================================== EXPLAIN THE RESULTS */

  /* The checks on the Explain the results page, in the order they are run. The page's own sections carry the same
     questions, and packets point to the checks with this list. */
  var CHECKS = [
    { id: "detect", q: "Is the change bigger than NAEP can detect in {state}?", what: "Whether there is a change to explain, or one too small to tell apart from sampling error." },
    { id: "nation", q: "Did the nation move the same way?", what: "Whether the change is {state}’s alone, or the whole country’s." },
    { id: "mix", q: "Did scores change, or did the mix of students change?", what: "How much of a change in the average comes from who was tested." },
    { id: "cohort", q: "Where did one class stand in grade 4, and again in grade 8?", what: "Whether a class already stood where it stands now before it reached grade 8." },
    { id: "programs", q: "Has a program been in place long enough to show up?", what: "Whether any student NAEP has tested could have been reached by it." },
    { id: "statetest", q: "Can {test} results be lined up with NAEP’s?", what: "Whether the state’s own test covers the same years yet, and why the two are compared by the direction of change within each test, never by levels." }
  ];
  NX.CHECKS = CHECKS;

  /* A packet's pointer to the checks. It gives no result of its own. */
  V.explainlink = function (el) {
    var s = '<p class="answer"><strong>NAEP cannot say why.</strong> It shows what a sample of students knew, not what caused a change. ' + f.cap(f.words(CHECKS.length)) + " checks narrow the explanations down before anyone offers one. Each is worked through for " + ST + ' on <a href="explain.html">Explain the results</a>.</p>';
    s += '<ol class="qlist">' + CHECKS.map(function (c) { return '<li><a class="main" href="explain.html#' + c.id + '">' + esc(f.fill(c.q)) + '</a><span class="to">' + esc(f.fill(c.what)) + "</span></li>"; }).join("") + "</ol>";
    s += h.notes([
      "<b>The cause.</b> The checks rule explanations in or out. None of them picks one.",
      "<b>Anything about a district, a school or a student.</b> Every check uses statewide figures."
    ], "NAEP shows whether scores changed. It does not show why.",
      ["“Because of”, “thanks to” or “despite” followed by a cause, on NAEP evidence alone."]);
    s += h.usefor("deciding what to look at before a briefing or a release explains a change.", "explaining the change.");
    el.innerHTML = s;
  };

  /* Did the nation move the same way? NCES tests the state's change against the nation's. Every sentence here is
     the one the standing view and the answer card write. */
  V.nationcheck = function (el) {
    var ck = NX.state.cell, P = sx.standingParts(ck), boths = [P.both(PRIOR), P.both(PRE)].filter(Boolean), w = NX.u.width(el);
    function s1(d) { var a = Math.abs(d).toFixed(1); return (a === "0.0" ? "" : d < 0 ? "−" : "+") + a; }
    function two(sv) { return sv ? [s1(sv[1]), chip(sv[0], SHORT[sv[0]], "wrapok")] : ["–", "Not tested"]; }
    var s = h.cellSeg();
    s += '<p class="answer">' + (boths.length ? boths.map(function (b) { return b.text; }).join(" ") : "NCES has no test of " + ST + "’s change against the nation’s for " + lc(ck) + ".") + "</p>";
    s += '<p class="because">Where ' + ST + "’s change cannot be told apart from the nation’s, NAEP gives no sign that the cause is particular to " + ST + ". Where NCES finds that the two differ, something particular to " + ST + " is worth looking for. This check cannot say what it is.</p>";
    var groups = [PRIOR, PRE].map(function (y) {
      var a = q.vsYear(ck, y, "mn", "ST"), b = q.vsYear(ck, y, "mn", "NP"), rows = [];
      if (a) rows.push({ label: S.name, c: a }); if (b) rows.push({ label: "The nation", c: b });
      return { title: "Change in the average score, " + y + " to " + L, rows: rows };
    }).filter(function (g) { return g.rows.length; });
    if (groups.length) s += h.figure(CELL[ck].label + ": change in the average score, for " + ST + " and for the nation, in points", NX.charts.forest(w, groups, 16),
      "Each line is a change with its approximate 95% interval. A filled dot means NCES found the change significant. Whether the two changes differ from each other is a separate NCES test, given in the sentence above and in the table.", "");
    var c = q.cell(ck), rows = [PRIOR, PRE].filter(function (y) { return c.cvn && c.cvn[y]; }).map(function (y) {
      var cv = c.cvn[y];
      return [y].concat(two(q.sigYear(ck, "ST", "mn", y)), two(q.sigYear(ck, "NP", "mn", y)), [s1(cv[2]), chip(cv[3], SHORT[cv[3]], "wrapok")]);
    });
    if (rows.length) s += h.table("nationcheck", CELL[ck].label + ": change in the average score to " + L + ", for " + ST + " and for the nation, and " + ST + "’s change set against the nation’s. Each has NCES’s test beside it.",
      [{ t: "Change since" }, { t: ST, n: 1 }, { t: "NCES test" }, { t: "Nation", n: 1 }, { t: "NCES test" }, { t: ST + " minus nation", n: 1 }, { t: "NCES test" }], rows);
    s += h.notes([
      "<b>Why the two changes differ, or do not.</b> NAEP measures what students know and can do. It does not measure causes.",
      "<b>How any one other state moved.</b> The nation is every public school in the country taken together."
    ], boths.length ? NX.h3.strip(boths[boths.length - 1].text) : null,
      ["“Held up better than the nation” or “fell behind the nation” where NCES finds no significant difference between the two changes."]);
    s += h.usefor("deciding whether a change needs an explanation that is specific to " + ST + ".", "crediting or blaming anything " + ST + " did.");
    s += h.srcs(["naep"]);
    el.innerHTML = s;
  };

  V.classroom = function (el) {
    var dr = C.naep.districtResults;
    var s = '<p class="answer"><strong>No.</strong> NAEP gives no result for a teacher, a class, a school or a student. For ' + ST + " it reports the state as a whole and nothing smaller.</p>";
    s += '<p class="because">The sentences at the top of this page are about all of ' + ST + "’s students in " + gradesText() + " taken together. They describe what a sample of students knew and could do when NAEP was given in " + L + ". They do not describe your students, and they say nothing about why scores moved.</p>";
    s += '<div class="cards2"><div class="mini"><h3>What NAEP reports</h3><ul class="plain"><li>The nation.</li><li>' + ST + " as a whole.</li><li>Groups of students in " + ST + ' that are large enough to report.</li></ul></div>' +
      '<div class="mini"><h3>What NAEP never reports</h3><ul class="plain"><li>' + (dr.any ? "Most districts. " : "A district in " + ST + ". ") + esc(dr.note) + "</li><li>A school.</li><li>A class or a teacher.</li><li>A student.</li></ul></div></div>";
    if (ABOUT.sample) s += '<p class="because"><b>Why it cannot.</b> The test is built to describe a state, not the people in it.</p>' + factList(ABOUT.sample);
    s += h.notes([
      "<b>How your students did.</b> No class and no school has a NAEP result.",
      "<b>Whether your teaching worked.</b> NAEP tests different students each time and records nothing about what any of them were taught.",
      "<b>Whether students are at grade level.</b> NAEP’s achievement levels are not grade-level standards."
    ], "NAEP describes " + S.name + " as a whole. It has no result for our school, for my class or for any student. For my students, the evidence is " + TEST + " and what I see in my own classroom.",
      ["“Our school’s NAEP scores.” No school has any.", "Reading a statewide change as a change in your own classroom."]);
    s += h.usefor("answering a colleague, a parent or a board member who assumes these results are about your school.", "judging a teacher, a class, a school or a program.");
    s += h.srcs(["naep", "parents", "stateguide2026"]);
    el.innerHTML = s;
  };

  V.sampled = function (el) {
    var s = '<p class="answer"><strong>It still gets no result.</strong> A sampled school helps describe ' + ST + " as a whole. That is the only use made of its students’ answers.</p>";
    if (ABOUT.inSchool) s += factList(ABOUT.inSchool);
    if (REL.date) s += '<p class="because"><b>When the results come out.</b> The ' + esc(REL.label || "next results") + " become public on " + esc(relWhen()) + ", as The Nation’s Report Card." + srcLink(REL.src) + "</p>";
    s += h.notes([
      "<b>How a sampled school did.</b> No result is produced for it, so there is nothing to ask for.",
      "<b>How a sampled student did.</b> No student takes the whole test, and none gets a score."
    ], "Some of our students may have taken NAEP. Their answers count toward " + S.name + "’s results only. No school and no student receives a score.",
      ["Telling families their child “passed” or “failed” NAEP. There is no such result."]);
    s += h.srcs(["inschool2026", "stateguide2026", "parents"]);
    el.innerHTML = s;
  };

  V.asked = function (el) {
    var core = coreLines(), how = (ABOUT.sample || []).slice(1, 3).map(function (x) { return esc(x.text); }).join(" "), items = [
      ["“Did our scores go up or down?”", "The only results are for the state. Give those, in the same words everyone else is using, and say they are not about your school.", core[1] + " " + core[2] + " NAEP has no result for our school."],
      ["“Is our school doing well?”", check("district").why, strip(check("district").say)],
      ["“Are our students at grade level?”", check("gradeLevel").why, strip(check("gradeLevel").say)],
      ["“The state test says something different.”", check("crossScale").why, strip(check("crossScale").say)],
      ["“Was my child tested? Can I see the score?”", how || "Only a sample of students takes NAEP.", "Only some students take NAEP, each in one subject. No student gets a score, so there is nothing to send home."]
    ];
    var s = '<p class="answer">' + f.cap(f.words(items.length)) + " questions a teacher may hear. Each answer uses the same sentences as the rest of this site, so a parent hears from you what a reporter hears from the state.</p>";
    s += rowsOf(items.map(function (x, i) {
      return msg(i + 1, x[0], '<p>' + x[1] + '</p><p class="say"><b>Safe to say:</b> ' + esc(x[2]) + "</p>", copyBtn("asked-" + i, x[2]));
    }));
    s += h.usefor("a hallway answer that matches what the state is saying.", "explaining why scores moved. NAEP does not show causes.");
    s += h.srcs(["naep", "cuts", "parents", "mast2025"]);
    el.innerHTML = s;
  };

  /* =============================================================== PRESS KIT */

  V.factsheet = function (el) {
    function cmp(v) { return chip(v.code, SHORT[v.code], "wrapok") + '<span class="pts">' + dpts(v.d) + "</span>"; }
    var head = [{ t: "Grade and subject" }, { t: ST + ", " + L, n: 1 }, { t: "Margin of error", n: 1 }, { t: "Nation", n: 1 }, { t: "Against the nation" }, { t: "Against " + PRIOR }, { t: "Against " + PRE }];
    var rows = CELLS.map(function (k) {
      var a = q.pair(k, "ST", "mn", L), b = q.pair(k, "NP", "mn", L);
      return [CELL[k].label, f.r0(a[0]), f.moe(a[1]), f.r0(b[0]), cmp(q.vsNation(k)), cmp(q.vsYear(k, PRIOR)), cmp(q.vsYear(k, PRE))];
    });
    var head2 = [{ t: "Grade and subject" }, { t: "At or above NAEP Proficient", n: 1 }, { t: "Below NAEP Basic", n: 1 }, { t: "Scored higher than", n: 1 }, { t: "Scored lower than", n: 1 }, { t: "Not significantly different from", n: 1 }];
    var rows2 = CELLS.map(function (k) {
      var n = stateCounts(k);
      return [CELL[k].label, f.pc(q.num(k, "ST", "ap", L)), f.pc(q.num(k, "ST", "bb", L)), String(n.H), String(n.L), String(n.E)];
    });
    var cap = ST + " on NAEP, " + L + ": average scores, with NCES’s significance tests against the nation and against " + ST + "’s own earlier results.";
    var cap2 = ST + " on NAEP, " + L + ": achievement levels, and the number of other states and jurisdictions " + ST + " scored higher than, lower than, or not significantly different from.";
    var core = coreLines(), text = [S.name + " on NAEP, " + L + ". Fact sheet.", ""].concat(core, [""], CELLS.map(function (k) {
      var a = q.pair(k, "ST", "mn", L), b = q.pair(k, "NP", "mn", L), vn = q.vsNation(k), vp = q.vsYear(k, PRIOR), v9 = q.vsYear(k, PRE);
      return CELL[k].label + ": " + f.r0(a[0]) + " (margin of error " + f.moe(a[1]) + "), nation " + f.r0(b[0]) + ". " + f.cap(NX.verb(vn.code, "the nation")) + ". " + f.cap(NX.verb(vp.code, PRIOR)) + ". " + f.cap(NX.verb(v9.code, PRE)) + ". " +
        f.pc(q.num(k, "ST", "ap", L)) + " at or above NAEP Proficient, " + f.pc(q.num(k, "ST", "bb", L)) + " below NAEP Basic. " + rankLine(k).replace(/^In [^,]+, /, "").replace(S.name + " scored", "Scored");
    }), ["", "“The nation” means public schools nationwide. Higher, lower and not significantly different are NCES’s own significance tests.", "Source: NCES, NAEP Data Service, pulled " + f.day(D.pulled) + "."]);
    var s = '<p class="answer">Four results, each with its margin of error and NCES’s own verdicts. The sentences at the top of this page are these numbers in words.</p>';
    s += openTable(cap, head, rows) + openTable(cap2, head2, rows2);
    s += '<p class="tbl-tools">' + copyBtn("fact-text", text.join("\n"), "Copy the fact sheet as text") + " " + copyBtn("fact-csv", csvOf(cap, head, rows) + "\n\n" + csvOf(cap2, head2, rows2), "Copy both tables as CSV") + "</p>";
    s += h.notes([
      "<b>A rank.</b> Many states are too close to tell apart, so the sheet counts states higher, lower and not significantly different.",
      "<b>Why any score moved.</b> NAEP measures what students know and can do. It does not measure causes.",
      "<b>Anything below the state.</b> There are no district, school or student results for " + ST + "."
    ], core[0], ["Comparing two averages by eye. A one or two point difference is usually inside the margin of error.", "“Proficient” without “NAEP”. The state’s own test uses the same word for a different bar."]);
    s += h.srcs(["naep", "cuts"]);
    el.innerHTML = s;
  };

  V.howtoread = function (el) {
    var k = CELLS.indexOf("G8M") >= 0 ? "G8M" : CELLS[0], a = q.pair(k, "ST", "mn", L);
    var items = [
      ["It is a sample, so every number has a margin of error.", ST + "’s " + lc(k) + " average was " + f.r0(a[0]) + ", give or take " + (1.96 * a[1]).toFixed(1) + " points. Two averages that close cannot be told apart by eye.", ["researchers.html#uncertainty", "Every comparison with its interval"]],
      ["Higher and lower are NCES’s call.", "A difference counts only when NCES’s significance test finds one. Otherwise write “not significantly different”. Never flat, unchanged or held steady: NAEP cannot show that nothing changed.", ["press.html#change", "Verbs the data has earned"]],
      ["Every comparison names what it is against.", "Against the nation and against the state’s own past are different questions, and both can be true in the same year.", ["press.html#headline", "Four ways to frame the results"]],
      ["NAEP Proficient is not grade level.", esc(C.naep.proficientQuote), ["press.html#proficient", "What proficient means here"]],
      ["It stops at the state.", "There are no NAEP results for a district, a school or a student in " + ST + ".", ["districts.html#ladder", "Where NAEP stops"]],
      ["The state’s own test is on a different scale.", esc(TEST) + " results and NAEP results are never set side by side as levels. Each can be read for which way it moved.", ["state-leaders.html#compare", esc(TEST) + " beside NAEP"]]
    ];
    var s = '<p class="answer">Six things, in the order a story usually needs them.</p>';
    s += rowsOf(items.map(function (x, i) { return msg(i + 1, x[0], "<p>" + x[1] + ' <a href="' + x[2][0] + '">' + x[2][1] + "</a>.</p>"); }));
    s += h.srcs(["naep", "cuts"]);
    el.innerHTML = s;
  };

  V.reuse = function (el) {
    var line = "Source: NCES, NAEP Data Service, pulled " + f.day(D.pulled) + ". The nation means public schools nationwide.";
    var s = '<p class="answer">Each chart has its own address, and the numbers behind it can be copied as a table. Put the source line under anything you reuse.</p>';
    s += openTable("Charts on this site, by grade and subject.", [{ t: "Grade and subject" }, { t: "Scores over time" }, { t: "Every state" }, { t: "Student groups" }], CELLS.map(function (k) {
      return [CELL[k].label, '<a href="state-leaders.html?cell=' + k + '#standing">Trend against the nation</a>', '<a href="state-leaders.html?cell=' + k + '#benchmark">States higher, lower and not different</a>', '<a href="districts.html?cell=' + k + '#hypotheses">Each group beside the same group nationally</a>'];
    }));
    s += '<p class="because">For all four together: <a href="press.html#change">change since ' + PRIOR + " and " + PRE + '</a>, <a href="press.html#proficient">achievement levels</a> and <a href="technical.html#tables">the full tables</a>.</p>';
    s += tpl("srcline", "Source line", [line], "Copy the source line");
    s += h.notes([
      "<b>What a chart means out of its page.</b> Each chart here sits under a sentence and above its limits. Carry the sentence with it."
    ], null);
    s += h.srcs(["naep"]);
    el.innerHTML = s;
  };

  V.releasefacts = function (el) {
    var cs = REL.contacts || [];
    function blank(v, what) { return v ? esc(v) : "<mark>[" + what + "]</mark>"; }
    var s = REL.date
      ? '<p class="answer">The ' + esc(REL.label || "next results") + " become public on <strong>" + esc(relWhen()) + "</strong>" + (REL.where ? ", at " + esc(REL.where) : "") + "." + srcLink(REL.src) + "</p>"
      : '<p class="answer">The next results are expected ' + esc(q.nextWhen() || "later") + ".</p>";
    if (REL.scope) s += '<p class="because">' + esc(REL.scope) + "</p>";
    if (REL.embargo) s += '<p class="because"><b>Before then.</b></p>' + factList(REL.embargo);
    if (REL.frameworks) s += '<p class="because"><b>A caution on the trend.</b> ' + esc(REL.frameworks.text) + srcLink(REL.frameworks.src) + "</p>";
    s += '<div class="cards2">' + cs.map(function (c) {
      return '<div class="mini contact"><h3>' + esc(c.role) + "</h3><p>" + blank(c.name, "Name") + "<br>" + blank(c.title, "Title") + "<br>" + blank(c.phone, "Phone") + "<br>" + blank(c.email, "Email") + "</p></div>";
    }).join("") + "</div>";
    if (cs.some(function (c) { return !c.name; })) s += '<p class="because">The blanks are on purpose. This site names no one. An agency fills them in, in the state file.</p>';
    s += h.srcs(["release2026", "stateguide2026", "policy2017", "nces2026"]);
    el.innerHTML = s;
  };

  /* ======================================================== TECHNICAL TABLES */

  V.signoff = function (el, ds) {
    var brief = !!(ds && ds.brief);
    var core = coreLines(), sets = [
      { line: core[0], what: "Against the nation, " + L, fn: function (k) { return q.vsNation(k); }, than: "the nation" },
      { line: core[1], what: "Against " + PRIOR, fn: function (k) { return q.vsYear(k, PRIOR); }, than: PRIOR },
      { line: core[2], what: "Against " + PRE, fn: function (k) { return q.vsYear(k, PRE); }, than: PRE }
    ];
    var n = 0, dis = 0;
    sets.forEach(function (x) { x.rows = CELLS.map(function (k) { var c = x.fn(k), d = c ? ((c.lo > 0 || c.hi < 0) !== (c.code !== "E")) : false; if (c) n++; if (d) dis++; return { k: k, c: c, d: d }; }); });
    var flags = levelFlags();
    var s = '<p class="answer">The three sentences rest on <strong>' + n + " comparisons</strong>. Each one is NCES’s own significance test, read from the data file, and each is shown here with the two estimates behind it. " +
      (dis ? "In <strong>" + f.words(dis) + "</strong> of them the approximate interval from the published standard errors points the other way. The sentence follows NCES." : "In every one the approximate interval from the published standard errors agrees with NCES’s test.") + "</p>";
    if (brief) { s = ""; sets = sets.slice(0, 1); }
    sets.forEach(function (x, i) {
      var head = [{ t: "Grade and subject" }, { t: L + " (SE)", n: 1 }, { t: esc(f.cap(x.than)) + " (SE)", n: 1 }, { t: "Difference", n: 1 }, { t: "Approx. 95% interval", n: 1 }, { t: "NCES test" }, { t: "The sentence says" }];
      var rows = x.rows.filter(function (r) { return r.c; }).map(function (r) {
        var c = r.c;
        return [CELL[r.k].label + (r.d ? " †" : ""), c.a[0].toFixed(1) + " (" + c.a[1].toFixed(2) + ")", c.b[0].toFixed(1) + " (" + c.b[1].toFixed(2) + ")", f.r1(c.d), f.r1(c.lo) + " to " + f.r1(c.hi), chip(c.code, SHORT[c.code], "wrapok"), esc(NX.verb(c.code, x.than))];
      });
      s += '<div class="signoff"><p class="frame-tag">Sentence ' + (i + 1) + '</p><p class="headline">' + esc(x.line) + "</p>" + openTable(esc(x.what) + ": the two estimates behind each part of this sentence, each with its standard error (SE) in brackets." + (x.rows.some(function (r) { return r.d; }) ? " A dagger marks a row where the approximate interval and NCES’s test disagree." : ""), head, rows) + "</div>";
    });
    if (brief) { el.innerHTML = s + '<p class="because">The other two sentences are signed off the same way, ' + f.words(n) + ' comparisons in all. <a href="technical.html#signoff">See all of them</a>.</p>'; return; }
    s += '<h3 class="sub">What the averages do not show</h3>';
    s += flags.length
      ? '<p class="because">The sentences are about average scores. In ' + f.words(flags.length) + " " + (flags.length === 1 ? "place" : "places") + " an average is not significantly different from an earlier year while NCES finds that an achievement level moved. Both statements are true, and both belong in a release.</p><ul class=\"plain\">" + flags.map(function (x) { return "<li>" + esc(flagText(x)) + "</li>"; }).join("") + "</ul>"
      : '<p class="because">Where an average is not significantly different from ' + PRIOR + " or " + PRE + ", NCES finds no significant change in the share of students below NAEP Basic or at or above NAEP Proficient either.</p>";
    s += '<div class="note" style="margin-top:20px"><h3>Before a sentence leaves the building</h3><ul class="check">' + [
      "Each clause of each sentence matches NCES’s test in its row above.",
      "“The nation” is public schools nationwide, the group NCES uses for state comparisons.",
      "Every “higher” and “lower” names what it is compared with.",
      "No " + esc(TEST) + " figure sits beside a NAEP figure.",
      "Nothing is said about a district, a school or a student.",
      "Nothing is shared before the embargo lifts."
    ].map(function (t) { return "<li>" + t + "</li>"; }).join("") + "</ul></div>";
    s += h.notes([
      "<b>That the sentences are complete.</b> They cover average scores for all students. Student groups and the spread of scores are in the tables below and in the packets.",
      "<b>Exact p-values.</b> The NAEP Data Service returns a verdict, not a p-value.",
      "<b>A second opinion on significance.</b> The intervals are approximations. NCES’s test decides."
    ], null);
    s += h.usefor("signing off the three sentences, clause by clause, before any packet uses them.", "re-testing significance. Use NCES’s tools for that.");
    s += h.srcs(["naep"]);
    el.innerHTML = s;
  };

  V.ttables = function (el) {
    var ck = NX.state.cell, c = q.cell(ck), yrs = q.trendYears(ck), lab = CELL[ck].label;
    function pv(p, d) { return q.isP(p) ? p[0].toFixed(d == null ? 1 : d) : "–"; }
    function se(p) { return q.isP(p) && typeof p[1] === "number" ? p[1].toFixed(2) : "–"; }   /* NCES gives some estimates without a standard error */
    /* A difference with its sign, and NCES's test of it, as two cells. */
    function s1(d) { var a = Math.abs(d).toFixed(1); return (a === "0.0" ? "" : d < 0 ? "−" : "+") + a; }
    function two(sv) { return sv ? [s1(sv[1]), chip(sv[0], SHORT[sv[0]], "wrapok")] : ["–", "Not tested"]; }
    function test(stat, y) { return y === L ? ["–", "–"] : two(q.sigYear(ck, "ST", stat, y)); }
    var DIFF = L + " minus this year", TEST_ = "NCES test";
    var s = h.cellSeg();
    s += '<p class="answer">Every estimate this site holds for ' + lab.toLowerCase() + ", with its standard error (SE). Each difference has NCES’s own test beside it. Open a table, or copy it.</p>";
    function ntest(stat, y) { return y === L ? ["–", "–"] : two(q.sigYear(ck, "NP", stat, y)); }
    s += dataTable("tt-avg", lab + ": average scores by year, for " + ST + " and the nation. The last four columns compare the " + L + " average with each earlier year, for " + ST + " and then for the nation.",
      [{ t: "Year" }, { t: ST, n: 1 }, { t: "SE", n: 1 }, { t: "Nation", n: 1 }, { t: "SE", n: 1 }, { t: ST + ", " + DIFF, n: 1 }, { t: TEST_ }, { t: "Nation, " + DIFF, n: 1 }, { t: TEST_ }],
      yrs.map(function (y) { var a = q.pair(ck, "ST", "mn", y), b = q.pair(ck, "NP", "mn", y); return [y, pv(a), se(a), pv(b), se(b)].concat(test("mn", y), ntest("mn", y)); }), "Average scores by year");
    /* T8: how spread out scores are. A change set in standard deviation units is divided by one of these. */
    s += dataTable("tt-sd", lab + ": standard deviation of scores by year, for " + ST + " and the nation, in score points. It says how spread out students’ scores are. NCES publishes no test of a change in it here.",
      [{ t: "Year" }, { t: ST, n: 1 }, { t: "SE", n: 1 }, { t: "Nation", n: 1 }, { t: "SE", n: 1 }],
      yrs.map(function (y) { var a = q.pair(ck, "ST", "sd", y), b = q.pair(ck, "NP", "sd", y); return [y, pv(a), se(a), pv(b), se(b)]; }), "Standard deviations by year");
    s += dataTable("tt-bb", lab + ": percent of " + ST + "’s students below NAEP Basic, by year, and the nation’s share. At or above NAEP Basic is 100 minus this share. Differences are in percentage points.",
      [{ t: "Year" }, { t: "Below NAEP Basic", n: 1 }, { t: "SE", n: 1 }, { t: DIFF, n: 1 }, { t: TEST_ }, { t: "Nation, below NAEP Basic", n: 1 }, { t: "SE", n: 1 }],
      yrs.map(function (y) { var bb = q.pair(ck, "ST", "bb", y), nb = q.pair(ck, "NP", "bb", y); return [y, pv(bb), se(bb)].concat(test("bb", y), [pv(nb), se(nb)]); }), "Below NAEP Basic by year");
    var cuts = (C.naep.cuts || {})[ck], apn = q.sigJuris(ck, "ap", "NP");
    s += dataTable("tt-ap", lab + ": percent of " + ST + "’s students at or above NAEP Proficient and at NAEP Advanced, by year, and the nation’s share at or above NAEP Proficient. Differences are in percentage points. The last column is NCES’s test of " + ST + " against the nation in " + L + "." +
      (cuts ? " On this scale NAEP Basic starts at " + cuts[0] + ", NAEP Proficient at " + cuts[1] + " and NAEP Advanced at " + cuts[2] + "." : ""),
      [{ t: "Year" }, { t: "At or above NAEP Proficient", n: 1 }, { t: "SE", n: 1 }, { t: DIFF, n: 1 }, { t: TEST_ }, { t: "At NAEP Advanced", n: 1 }, { t: "SE", n: 1 }, { t: "Nation, at or above NAEP Proficient", n: 1 }, { t: "SE", n: 1 }, { t: ST + " against the nation" }],
      yrs.map(function (y) { var ap = q.pair(ck, "ST", "ap", y), ad = q.pair(ck, "ST", "ad", y), na = q.pair(ck, "NP", "ap", y); return [y, pv(ap), se(ap)].concat(test("ap", y), [pv(ad), se(ad), pv(na), se(na), y === L && apn ? chip(apn, SHORT[apn], "wrapok") : "–"]); }), "At or above NAEP Proficient by year");
    var P = ["p10", "p25", "p50", "p75", "p90"], PL = ["10th", "25th", "50th", "75th", "90th"];
    s += dataTable("tt-pct", lab + ": " + ST + "’s scores at five percentiles, in " + L + ", " + PRIOR + " and " + PRE + ".",
      [{ t: "Percentile" }, { t: L, n: 1 }, { t: "SE", n: 1 }, { t: PRIOR, n: 1 }, { t: "SE", n: 1 }, { t: L + " minus " + PRIOR, n: 1 }, { t: TEST_ }, { t: PRE, n: 1 }, { t: "SE", n: 1 }, { t: L + " minus " + PRE, n: 1 }, { t: TEST_ }],
      P.map(function (p, i) { var a = q.pair(ck, "ST", p, L), b = q.pair(ck, "ST", p, PRIOR), d = q.pair(ck, "ST", p, PRE); return [PL[i], pv(a), se(a), pv(b), se(b)].concat(test(p, PRIOR), [pv(d), se(d)], test(p, PRE)); }), "Percentiles");
    s += dataTable("tt-pctyr", lab + ": " + ST + "’s scores at five percentiles in every year on the trend line. NCES’s tests of a change at a percentile cover " + PRIOR + " and " + PRE + " only, and are in the table above. The data file holds no percentiles by year for the nation.",
      [{ t: "Year" }].concat([].concat.apply([], PL.map(function (x) { return [{ t: x, n: 1 }, { t: "SE", n: 1 }]; }))),
      yrs.map(function (y) { return [y].concat([].concat.apply([], P.map(function (p) { var a = q.pair(ck, "ST", p, y); return [pv(a), se(a)]; }))); }), "Percentiles by year");
    var grows = [];
    Object.keys(c.g).forEach(function (vn) {
      var g = c.g[vn], li = g.years.indexOf(L);
      g.cats.forEach(function (cat) {
        var id = cat[0]; if (/not available/i.test(cat[1])) return;
        var a = g.ST.mn[id] && g.ST.mn[id][li], b = g.NP.mn[id] && g.NP.mn[id][li], rp = g.ST.rp[id] && g.ST.rp[id][li], sj = g.sj[id], sy = g.sy[id] && g.sy[id][PRE], sp = g.sy[id] && g.sy[id][PRIOR];
        var none = !q.isP(a);
        grows.push([esc(nice(cat[1])), q.isP(rp) ? rp[0].toFixed(0) + "%" : "–", none ? '<span class="nr">Too few students to report</span>' : pv(a), se(a), pv(b), se(b)].concat(none ? ["–", "–", "–", "–", "–", "–"] : two(sj).concat(two(sp), two(sy))));
      });
    });
    s += dataTable("tt-grp", lab + ", " + L + ": average score by student group in " + ST + " and for the same group nationally. A group with too few sampled students has no result, which is not the same as no difference.",
      [{ t: "Student group" }, { t: "Share of students", n: 1 }, { t: ST, n: 1 }, { t: "SE", n: 1 }, { t: "Same group, nation", n: 1 }, { t: "SE", n: 1 }, { t: ST + " minus nation", n: 1 }, { t: TEST_ }, { t: L + " minus " + PRIOR, n: 1 }, { t: TEST_ }, { t: L + " minus " + PRE, n: 1 }, { t: TEST_ }],
      grows, "Student groups");
    var gyRows = [];
    Object.keys(c.g).forEach(function (vn) {
      var g = c.g[vn];
      g.cats.forEach(function (cat) {
        var id = cat[0]; if (/not available/i.test(cat[1])) return;
        g.years.forEach(function (y, i) {
          function at(o) { return o && o[id] ? o[id][i] : null; }
          var rp = at(g.ST.rp), a = at(g.ST.mn), ap = at(g.ST.ap), b = at(g.NP.mn);
          gyRows.push([esc(nice(cat[1])), y, pv(rp), se(rp), q.isP(a) ? pv(a) : '<span class="nr">Too few students to report</span>', se(a), pv(ap), se(ap), pv(b), se(b)]);
        });
      });
    });
    s += dataTable("tt-grpyr", lab + ": each student group in " + ST + " by year: its share of all students tested, its average score and its percent at or above NAEP Proficient, with the same group’s average nationally. Shares and percents are in percent. The data file holds student groups for " + f.list(c.g[Object.keys(c.g)[0]].years) + ".",
      [{ t: "Student group" }, { t: "Year", n: 1 }, { t: "Share of students", n: 1 }, { t: "SE", n: 1 }, { t: ST + ", average", n: 1 }, { t: "SE", n: 1 }, { t: "At or above NAEP Proficient", n: 1 }, { t: "SE", n: 1 }, { t: "Same group, nation, average", n: 1 }, { t: "SE", n: 1 }],
      gyRows, "Student groups by year");
    /* Gaps between two groups, and whether NCES finds that a gap changed. A gap is the first group's average minus the second's. */
    var gapRows = [];
    Object.keys(c.g).forEach(function (vn) {
      var g = c.g[vn], by = {};
      function gname(id, second) { var cat = g.cats.filter(function (x) { return x[0] === id; })[0], n = cat ? cat[1] : id; return esc(second ? sx.low(n) : nice(n)); }
      [PRIOR, PRE].forEach(function (y) { ((g.gy && g.gy[y]) || []).forEach(function (e) { var k2 = e[0] + "|" + e[1]; (by[k2] = by[k2] || {})[y] = e; }); });
      (g.sv || []).forEach(function (e) {
        var was = by[e[0] + "|" + e[1]] || {};
        function then(y) { var x = was[y]; return x ? [s1(x[3]), s1(x[4]), chip(x[5], SHORT[x[5]], "wrapok")] : ["–", "–", "Not tested"]; }
        gapRows.push([gname(e[0]) + " minus " + gname(e[1], true), s1(e[3]), chip(e[2], SHORT[e[2]], "wrapok")].concat(then(PRIOR), then(PRE)));
      });
    });
    if (gapRows.length) s += dataTable("tt-gap", lab + ": gaps in average score between student groups in " + ST + ", in score points. A gap is the first group’s average minus the second’s, and a change is the " + L + " gap minus the earlier one. Each has NCES’s test beside it.",
      [{ t: "Groups" }, { t: "Gap in " + L, n: 1 }, { t: TEST_ }, { t: "Gap in " + PRIOR, n: 1 }, { t: "Change", n: 1 }, { t: TEST_ }, { t: "Gap in " + PRE, n: 1 }, { t: "Change", n: 1 }, { t: TEST_ }],
      gapRows, "Gaps between student groups");
    /* The state's change set against the nation's change: NCES's three tests for each of the two earlier years. */
    var crows = [PRIOR, PRE].filter(function (y) { return c.cvn && c.cvn[y]; }).map(function (y) {
      var cv = c.cvn[y];
      return [y].concat(two(q.sigYear(ck, "ST", "mn", y)), two(q.sigYear(ck, "NP", "mn", y)), [s1(cv[2]), chip(cv[3], SHORT[cv[3]], "wrapok")]);
    });
    if (crows.length) s += dataTable("tt-chg", lab + ": change in the average score to " + L + ", for " + ST + " and for the nation, and " + ST + "’s change set against the nation’s. Each change has NCES’s test beside it.",
      [{ t: "Change since" }, { t: ST, n: 1 }, { t: TEST_ }, { t: "Nation", n: 1 }, { t: TEST_ }, { t: ST + " minus nation", n: 1 }, { t: TEST_ }],
      crows, "Change against the nation’s change");
    /* The same two changes for the achievement-level shares and the percentiles, for the state and for the nation. */
    var srows = [];
    [["ap", "At or above NAEP Proficient, percentage points"], ["bb", "Below NAEP Basic, percentage points"]].concat(P.map(function (p, i) { return [p, PL[i] + " percentile, score points"]; })).forEach(function (st_) {
      [PRIOR, PRE].forEach(function (y) { srows.push([st_[1], y].concat(two(q.sigYear(ck, "ST", st_[0], y)), two(q.sigYear(ck, "NP", st_[0], y)))); });
    });
    s += dataTable("tt-chg2", lab + ": change to " + L + " in the two achievement-level shares and at five percentiles, for " + ST + " and for the nation. Each change has NCES’s test beside it. NCES’s test of " + ST + "’s change against the nation’s covers the average score only, in the table above.",
      [{ t: "Statistic" }, { t: "Change since", n: 1 }, { t: ST, n: 1 }, { t: TEST_ }, { t: "Nation", n: 1 }, { t: TEST_ }],
      srows, "Change in the levels and the percentiles");
    /* Every state and jurisdiction, so that a page which sets the state beside others shows nothing these tables lack. */
    var all = c.all.mn, sjm = c.sj.mn, peers = (C.peers || [])[0];
    var order = Object.keys(all).filter(function (j) { return j !== "NP" && q.isP(all[j]); }).sort(function (a, b) { return all[b][0] - all[a][0]; });
    var peerNote = peers && peers.members && peers.members.length ? " " + esc(peers.label) + " on this site: " + esc(f.list(peers.members.map(NX.jname))) + "." : "";
    s += dataTable("tt-states", lab + ", " + L + ": average score in every state and jurisdiction, highest first. The last column is NCES’s test of " + ST + " against that state." + peerNote,
      [{ t: "State or jurisdiction" }, { t: "Average", n: 1 }, { t: "SE", n: 1 }, { t: ST + " compared with it" }],
      order.map(function (j) { return [esc(NX.jname(j)), pv(all[j]), se(all[j]), j === S.code ? "–" : sjm[j] ? chip(sjm[j], SHORT[sjm[j]], "wrapok") : "Not tested"]; }), "Every state");
    s += h.notes([
      "<b>Full precision.</b> The data file holds values and standard errors rounded to two decimals.",
      "<b>Years before " + q.baseYear(ck) + ".</b> Earlier results were given under rules that did not permit accommodations, and are not on this trend line.",
      "<b>Groups too small to report.</b> They are missing here, not fine."
    ], null);
    s += h.usefor("checking a number, or rebuilding a table or chart from the estimates.", "ranking years or groups by eye. Use the NCES test beside each difference.");
    s += h.srcs(["naep", "cuts"]);
    el.innerHTML = s;
  };

  /* The five safeguards for a state test beside NAEP, each read against the state file. */
  V.scalecheck = function (el) {
    var sw = (st.statewide || []), subj = Object.keys(st.subjects || {}).map(function (k) { return st.subjects[k].key; });
    var allowed = ["y", "schoolYear", "prog", "src"].concat(subj);
    var stray = sw.filter(function (r) { return Object.keys(r).some(function (k) { return allowed.indexOf(k) < 0; }); }).length;
    var foreign = sw.filter(function (r) { return r.prog !== st.current; }).length, reg = (st.regimes || [])[0];
    var pct = /percent/i.test(st.metric || ""), unm = (C.mapping || {}).unmapped || {};
    var T_ = esc(TEST), O_ = esc(old.name || "the earlier test");
    /* Two checks on the state file that came with the state kit. A comparison set may name NAEP jurisdictions only,
       and every state-test figure names a source the file holds. */
    var members = [].concat.apply([], (C.peers || []).map(function (p) { return p.members || []; }));
    var peersBad = members.filter(function (j) { return j === "NP" || NX.jname(j) === j; });
    var noSrc = sw.filter(function (r) { return !r.src || !C.sources[r.src]; }).length;
    var rules = [
      ["Two tests, two yardsticks", "A " + T_ + " result and a NAEP result are never set side by side as levels.",
        !stray && !peersBad.length, 1, "The state file holds " + f.words(sw.length) + " statewide " + T_ + (sw.length === 1 ? " result" : " results") + ". " + (stray ? "A record mixes in another figure." : "No record carries a NAEP figure beside it.") +
          (peersBad.length ? " A comparison set names something that is not a NAEP jurisdiction: " + esc(peersBad.join(", ")) + "." : " Its comparison sets name NAEP jurisdictions only, so it has no place for another state’s test results.")],
      ["One scale at a time", "No chart shares an axis between the two tests.",
        true, 0, "The one chart that shows both is a calendar with a line for each test, and its numbers are labels, not positions."],
      ["A change of test is a break", "No line and no sentence crosses it.",
        !foreign && (!old.name || !!old.closed), 1, (old.name ? O_ + " is marked closed and has no results in the state file. " : "") + (reg ? "The break is drawn at " + esc(reg.schoolYear) + "." : "No change of test is recorded.")],
      ["Strongest basis first", "Sizes of change are given in standard deviation units, or not at all.",
        true, 0, (pct ? "The only statewide " + T_ + " figure on file is percent proficient, the weakest basis for measuring change. The site says so wherever the figure appears, and gives no size of change in standard deviation units because it has none to give." : "The state file holds a measure other than percent proficient.")],
      ["No conversions, no forecasts", "Nothing turns a state test result into a NAEP result, or predicts one from the other.",
        true, 0, esc(unm.note || "")]
    ];
    var tested = rules.filter(function (r) { return r[3]; }), failed = tested.filter(function (r) { return !r[2]; }).length;
    var s = '<p class="answer"><strong>' + (failed ? f.cap(f.words(failed)) + " of the " + f.words(rules.length) + " rules " + (failed === 1 ? "needs" : "need") + " a look." : "By " + f.words(rules.length) + " rules.") + "</strong> A score means something only on its own scale. " +
      f.cap(f.words(tested.length)) + " of the rules are tested each time this page is drawn, by reading the state file, where every " + T_ + " figure on this site lives. The other " + f.words(rules.length - tested.length) + " describe how the pages are built, and were checked by eye.</p>";
    s += '<div class="msgs">' + rules.map(function (r, i) {
      return '<div class="msg"><span class="n">' + (i + 1) + '</span><div class="b"><h3>' + r[0] + "</h3><p>" + r[1] + "</p><p>" + r[4] + '</p></div><div class="tools"><span class="verdict ' + (!r[3] ? "nc" : r[2] ? "yes" : "part") + '">' + (!r[3] ? "By design" : r[2] ? "Tested: kept" : "Tested: check") + "</span></div></div>";
    }).join("") + "</div>";
    if (sw.length) s += dataTable("tt-own", "Every statewide " + T_ + " result on this site. " + esc(st.metric || "") + ". No NAEP figure belongs in this table." +
      (noSrc ? " " + f.cap(f.words(noSrc)) + " of them " + (noSrc === 1 ? "names" : "name") + " no source." : " Each names its source.") + (st.status ? " Status: " + esc(st.status) + "." : ""),
      [{ t: "School year" }].concat(Object.keys(st.subjects || {}).map(function (k) { return { t: f.cap(st.subjects[k].label), n: 1 }; }), [{ t: "Source" }]),
      sw.map(function (r) { return [esc(r.schoolYear)].concat(subj.map(function (k) { return typeof r[k] === "number" ? r[k].toFixed(1) + "%" : "–"; }), [r.src && C.sources[r.src] ? srcLink(r.src) : "No source named"]); }), "Every " + TEST + " result");
    s += '<p class="because"><a href="explain.html#statetest">See ' + T_ + " beside NAEP</a>.</p>";
    s += h.notes([
      "<b>Whether " + T_ + " and NAEP agree.</b> " + esc((st.flags || {}).combined || "") + " The two tests also cover different years.",
      "<b>How " + T_ + " compares with another state’s test.</b> Every state test has its own scale. NAEP is the common yardstick across states."
    ], null);
    s += h.srcs(["mast2026", "mast2025", "map2024"]);
    el.innerHTML = s;
  };

  /* ============================================================= WORDING KIT */

  function gradesText() {
    var g = []; CELLS.forEach(function (k) { if (g.indexOf(CELL[k].grade) < 0) g.push(CELL[k].grade); });
    g.sort(function (a, b) { return a - b; });
    return (g.length === 1 ? "grade " : "grades ") + f.list(g.map(String));
  }

  function hardQs() {
    var core = coreLines();
    return [
      ["Our state test says more students are proficient than NAEP does. Which is right?", strip(check("crossScale").say) + " What can be compared is which way each one moved on its own scale."],
      ["Did we get better or worse since " + PRIOR + "?", core[1] + " We say higher or lower only where NCES finds a significant difference."],
      ["Where do we rank?", "A rank hides ties. " + CELLS.map(rankLine).join(" ")],
      ["What does this mean for my school?", strip(check("district").say)],
      ["Does this reflect on our teachers?", "No. NAEP has no result for a teacher, a class or a school. It describes " + S.name + " as a whole."]
    ];
  }

  V.messages = function (el) {
    var core = coreLines(), flags = levelFlags(), fw = REL.frameworks;
    var items = [
      ["Say what NAEP is.", "NAEP tests a sample of students in every state on the same test, so it is the common yardstick across states. It gives no results for individual students or schools."],
      ["Lead with the sentence, then the number.", core[0] + " (" + numbersLines().join(" ") + ")"],
      ["Say higher or lower only when NCES finds a significant difference.", core[1] + " " + core[2] + (flags.length ? " " + flagText(flags[flags.length - 1]) : "")],
      ["Keep the state test on its own scale.", strip(check("crossScale").say)],
      ["Be careful with the trend in " + (REL.assessmentYear || "the next results") + ".", (fw ? fw.text + " " : "") + "We follow NCES’s guidance on how the " + (REL.assessmentYear || "new") + " results compare with earlier years."]
    ];
    var s = '<p class="answer">' + f.cap(f.words(items.length)) + " messages carry a release. The second and third are the results themselves, in the same words as the top of this page. Each is shown filled in for " + ST + " from the same data files as the rest of the site.</p>";
    s += rowsOf(items.map(function (x, i) { return msg(i + 1, x[0], '<p class="say">' + esc(x[1]) + "</p>", copyBtn("msg-" + i, x[1])); }));
    s += '<p class="because"><b>Why the same words for everyone.</b> A legislator, a reporter and a parent compare notes. If each was told something slightly different, the difference becomes the story.</p>';
    s += h.usefor("the first paragraph of anything the agency writes about these results.", "adding a cause, a rank or a forecast.");
    s += h.srcs(["naep", "nces2026", "mast2025"]);
    el.innerHTML = s;
  };

  V.avoid = function (el) {
    var core = coreLines(), k = CELLS.indexOf("G8M") >= 0 ? "G8M" : CELLS[0];
    var rows = [
      ["“Honesty gap”, or any phrase built on NAEP Proficient against the state’s proficient", check("crossScale").why, check("crossScale").say],
      ["“Grade level” for NAEP Proficient", check("gradeLevel").why, check("gradeLevel").say],
      ["“Dropped” or “rose” for a difference NCES does not find significant. Also “flat”, “unchanged” and “held steady”", "NAEP could not detect a change. That is not proof there was none.", esc(core[1])],
      ["A rank by itself", "A rank hides ties. Many states are too close to tell apart.", esc(rankLine(k))],
      ["“Because of”, “thanks to” or “despite” a law, a budget or a leader", "NAEP shows what students know and can do. It does not show why.", "NAEP by itself cannot say what caused a change in scores."],
      ["Anything about a district, a school or a student", check("district").why, check("district").say],
      [(old.name ? "A line or a sentence that runs from " + esc(old.name) + " into " + esc(TEST) : "A line or a sentence that crosses a change of state test"), check("acrossBreak").why, check("acrossBreak").say]
    ];
    var s = '<p class="answer">' + f.cap(f.words(rows.length)) + " things, each with the reason and a sentence that is safe to say in its place. The safe sentences are worked out from the data, not typed.</p>";
    s += openTable("Words to avoid, and what to say in their place.", [{ t: "Avoid" }, { t: "Why" }, { t: "Say this" }], rows);
    s += '<p class="because">To test a sentence that is not on this list, use the <a href="legislators.html#claims">claim check</a>.</p>';
    s += h.srcs(["naep", "cuts", "mast2025"]);
    el.innerHTML = s;
  };

  V.release = function (el) {
    var core = coreLines(), lines = [
      tplHead("a release"), "",
      "FOR RELEASE: [Date and time. Not before the national release.]",
      "CONTACT: [Name, title, phone, email]", "",
      "[Agency name]: " + S.name + "’s " + L + " results on the Nation’s Report Card", "",
      "[CITY, " + S.name + "]. " + core[0] + " " + core[1] + " " + core[2], "",
      "The numbers. " + numbersLines().join(" ") + " Each average has a margin of error of " + moeRange() + ".", "",
      "What NAEP is. NAEP tests a sample of students in every state on the same test, so it is the common yardstick across states. It gives no results for individual students or schools.", "",
      "What these results do not show. NAEP shows what students know and can do. It does not show why scores moved.", "",
      S.name + "’s own test. " + strip(check("crossScale").say) + " [Link to " + TEST + " results.]", "",
      "[Quote from the state superintendent or board chair. Keep it to what the results support.]", "",
      "Full results: [Link to the state’s NAEP page]." + (REL.where ? " National results: " + REL.where + "." : "")
    ];
    var s = '<p class="answer">A template that fills itself from the three sentences. Highlighted blanks are for the agency. It is shown on the ' + L + " results as a worked example, and the same template fills from a new data file on release day.</p>";
    s += tpl("release", "News release template", lines);
    s += h.notes([
      "<b>What the superintendent thinks.</b> The quote is a blank on purpose. No words are put in anyone’s mouth here.",
      "<b>Whether this is the right length or tone for your state.</b> No agency has reviewed this template."
    ], null);
    s += h.usefor("a first draft that is right before it is polished.", "anything sent before the embargo lifts.");
    s += h.srcs(["naep", "stateguide2026"]);
    el.innerHTML = s;
  };

  V.briefing = function (el) {
    var core = coreLines(), flags = levelFlags(), hq = hardQs();
    var lines = [
      tplHead("a document"), "",
      "TO: [State superintendent. Board chair.]",
      "FROM: [Assessment director. NAEP State Coordinator.]",
      "DATE: [The day before release]",
      "RE: " + S.name + "’s NAEP results. EMBARGOED until [time] on [date].", "",
      "1. The results in three sentences", core[0], core[1], core[2], "",
      "2. The numbers"].concat(numbersLines(), ["Each average has a margin of error of " + moeRange() + ".", "",
      "3. What the averages do not show"], flags.length ? flags.map(flagText) : ["Where an average is not significantly different from an earlier year, NCES finds no significant change in the achievement levels either."], ["",
      "4. What we will say about our own test", strip(check("crossScale").say), "",
      "5. What we will not say",
      "- That scores are flat, unchanged or held steady where NCES finds no significant difference.",
      "- That a law, a budget or a program caused a change.",
      "- Anything about a district, a school or a student.",
      "- A rank by itself.", "",
      "6. Questions to expect"], hq.slice(0, 4).map(function (x) { return "Q: " + x[0] + "\nA: " + x[1]; }), ["",
      "7. Who speaks", "Spokesperson: [Name]. Data lead: [Name]."]);
    var s = '<p class="answer">One page, the day before. It opens with the same three sentences, then gives the numbers, the one thing the averages hide, and the questions to expect.</p>';
    s += tpl("briefing", "Briefing memo template", lines);
    s += h.usefor("making sure the chief, the board and the spokesperson start from the same page.", "sharing outside the agency before the embargo lifts.");
    s += h.srcs(["naep", "stateguide2026"]);
    el.innerHTML = s;
  };

  V.shortforms = function (el) {
    var core = coreLines(), dr = C.naep.districtResults;
    var posts = [core[0] + " [Link]", core[1] + " " + core[2] + " [Link]", "NAEP tests a sample of students in " + gradesText() + ". It has no results for districts, schools or students. For those, look to " + TEST + ". [Link]"];
    var note = [
      tplHead("a message"), "",
      "Subject: " + S.name + "’s NAEP results are public today. What they do and do not say about districts", "",
      "[Greeting]", "",
      core[0] + " " + core[1] + " " + core[2], "",
      "NAEP has no results for districts or schools in " + S.name + ". " + dr.note + " Please do not describe these as your district’s results, and expect questions from your board and local press that assume they are.", "",
      "For your district, the evidence is " + TEST + " and your own measures. " + strip(check("crossScale").say), "",
      "What you can use: [Link to the districts page], with questions worth checking in your own data.", "",
      "[Name, title, contact]"
    ];
    var news = [core[0] + " " + core[1] + " " + core[2] + " NAEP tests a sample of students and reports " + S.name + " as a whole. It is not a result for any district, school, class or student."];
    var s = '<p class="answer">The short formats are the same three sentences, cut to fit. Nothing in them is worded a new way.</p>';
    s += '<h3 class="sub">Three talking points</h3>' + rowsOf(core.map(function (t, i) { return msg(i + 1, esc(t), "", copyBtn("tp-" + i, t)); }));
    s += '<h3 class="sub">Three social posts</h3>' + rowsOf(posts.map(function (t, i) { return msg(i + 1, esc(t).replace(/\[Link\]/g, "<mark>[Link]</mark>"), '<p class="count">' + t.length + " characters" + (t.length > 280 ? ". Too long for some services: cut it by hand, not by changing the verbs." : "") + "</p>", copyBtn("post-" + i, t)); }));
    s += '<h3 class="sub">Note to district leaders</h3>' + tpl("district-note", "District note template", note);
    s += '<h3 class="sub">Paragraph for a staff newsletter</h3>' + tpl("newsletter", "Newsletter paragraph", news);
    s += h.srcs(["naep", "mast2025"]);
    el.innerHTML = s;
  };

  V.hard = function (el) {
    var hq = hardQs();
    var s = '<p class="answer">' + f.cap(f.words(hq.length)) + " questions to expect. The spokesperson answers each in a sentence or two, and each answer is worked out from the data.</p>";
    s += rowsOf(hq.map(function (x, i) { return msg(i + 1, "“" + esc(x[0]) + "”", '<p class="say">' + esc(x[1]) + "</p>", copyBtn("hard-" + i, x[1])); }));
    if (REL.frameworks) s += '<p class="because"><b>On the ' + esc(REL.label || "next results") + ".</b> " + esc(REL.frameworks.text) + " Until NCES reports, the answer to “better or worse since " + L + "?” is that we follow NCES’s guidance on comparing the two." + srcLink(REL.frameworks.src) + "</p>";
    s += h.usefor("the sheet the spokesperson holds on release day.", "improvising an answer about causes, ranks or schools.");
    s += h.srcs(["naep", "cuts", "nces2026"]);
    el.innerHTML = s;
  };

  V.when = function (el) {
    var day = REL.date ? f.day(REL.date).replace(/, \d{4}$/, "") : "Release day";
    var rows = [
      ["The month before", "Get ready", "Name one spokesperson and one data lead. Draft every piece with blanks for the numbers. Brief the chief on the new frameworks and on the state test rules."],
      ["The embargo window", "Fill in and check", "Fill the blanks from the embargoed results. The data lead signs off every number and every “higher” or “lower” on the <a href=\"technical.html#signoff\">technical tables</a>. Brief the chief and board the day before."],
      [esc(day), "Release day", "Post the web page and send the release in the morning. Send the district note the same morning. The spokesperson takes calls with the hard questions in hand."],
      ["The two weeks after", "Follow through", "Correct misreadings in coverage quickly and politely. Hold one session for district leaders."]
    ];
    var first = [
      ["One-page brief for the chief, board and legislators", '<a href="#briefing">Briefing memo</a>', "Template"],
      ["Three talking points for elected officials", '<a href="#short">Talking points</a>', "Built"],
      ["Press release with the worded result first", '<a href="#release">News release</a>', "Template"],
      ["Public web page", '<a href="public.html">Public packet</a>', "Built"],
      ["Note to district leaders", '<a href="#short">District note</a>', "Template"],
      ["Hard-questions sheet for the spokesperson", '<a href="#hard">Hard questions</a>', "Built"]
    ];
    var s = '<p class="answer">Four stretches around the release' + (REL.date ? " on <strong>" + esc(relWhen()) + "</strong>" : "") + ". Six pieces cover the day itself." + srcLink(REL.src) + "</p>";
    s += openTable("The four stretches. Dates before release day are proposals.", [{ t: "When" }, { t: "Stretch" }, { t: "What happens" }], rows);
    s += openTable("The six pieces to have ready first, and where each one is on this site.", [{ t: "Piece" }, { t: "On this site" }, { t: "Status" }], first);
    if (REL.embargo) s += '<p class="because"><b>What is known about the embargo.</b></p>' + factList(REL.embargo);
    s += h.notes([
      "<b>When states see embargoed results.</b> The sources read for this site give no dates. The NAEP State Coordinator will know them.",
      "<b>What NCES will say about comparing " + (REL.assessmentYear || "the next results") + " with earlier years.</b> The fifth message waits on that."
    ], null);
    s += h.srcs(["release2026", "stateguide2026", "policy2017", "nces2026"]);
    el.innerHTML = s;
  };
})();
