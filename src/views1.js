/* Views: overview, trends, student groups, among the states */
(function(){
"use strict";
const K = window.__kit; if(!K) return;
const {D, C, S, V, facts, sentences, groupSentences, peerSentence, series, at, cell, chart, ticks, pathOf, dot, yy, endLabels, seg, chip, sigChip, copyBtn, stmt, chgWord, graders, esc, isP, r0, r1, sg0, sg1, absPts, Cap, subjOf, cellName, REL, RELS, STATN, GV, glab, JN, ST, CELLS, BLUE, GOLD, INK, SLATE} = K;

/* ---------- plain language first: the worded answer that leads a card. Every verb comes from a significance code. ---------- */
const NUMW = ["No","One","Two","Three","Four","Five","Six","Seven","Eight","Nine","Ten"];
function trendLede(k, stat){
  const c = cell(k), f = facts(k), L = c.latest;
  if(stat === "mn"){ const ss = sentences(k), tr = ss.filter(x => x.id === "trend")[0], bo = ss.filter(x => x.id === "both")[0];
    return tr.t.replace("The " + f.L + " score was", ST + "'s " + f.L + " average " + cellName(k) + " score was") + (bo ? " " + bo.t : ""); }
  const now = at(c, "ST", stat, L); if(!isP(now)) return "";
  const part = y => { const a = c.sy.ST[stat] && c.sy.ST[stat][y], then = at(c, "ST", stat, y); return a && "HLE".indexOf(a[0]) >= 0 && isP(then) ? {code:a[0], y:y, v:r0(then[0]) + " percent"} : null; };
  const ps = [part(c.prior), part(c.pre)].filter(Boolean), ph = q => q.code === "E" ? "not significantly different from " + q.y + " (" + q.v + ")" : (q.code === "H" ? "higher" : "lower") + " than in " + q.y + " (" + q.v + ")";
  let tail = "";
  if(ps.length === 2 && ps[0].code === ps[1].code) tail = ps[0].code === "E" ? ", not significantly different from " + ps[0].y + " (" + ps[0].v + ") or " + ps[1].y + " (" + ps[1].v + ")" : ", " + (ps[0].code === "H" ? "higher" : "lower") + " than in both " + ps[0].y + " (" + ps[0].v + ") and " + ps[1].y + " (" + ps[1].v + ")";
  else if(ps.length) tail = ", " + ps.map(ph).join(" and ");
  return "In " + L + ", " + r0(now[0]) + " percent of " + ST + " " + graders(k) + " performed " + (stat === "ap" ? "at or above NAEP Proficient" : "below NAEP Basic") + " in " + subjOf(k) + tail + ".";
}

function spark(ck){
  const c = cell(ck), a = series(c, "ST", "mn", "2003"), b = series(c, "NP", "mn", "2003"), all = a.concat(b);
  const lo = Math.min.apply(null, all.map(d => d.y)), hi = Math.max.apply(null, all.map(d => d.y)), w = 200, h = 40;
  const sx = v => 4 + (v - 2003)/21*(w - 8), sy = v => h - 5 - (v - lo)/((hi - lo) || 1)*(h - 10), la = a[a.length - 1];
  return '<svg class="chart" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true" style="margin:6px 0 2px"><path d="' + pathOf(b.map(d => [sx(d.x), sy(d.y)])) + '" fill="none" stroke="' + GOLD + '" stroke-width="1.5"/><path d="' + pathOf(a.map(d => [sx(d.x), sy(d.y)])) + '" fill="none" stroke="' + BLUE + '" stroke-width="2"/><circle cx="' + sx(la.x).toFixed(1) + '" cy="' + sy(la.y).toFixed(1) + '" r="3.2" fill="' + BLUE + '"/></svg>';
}
function tiles(){
  return '<div class="tiles">' + CELLS.map(ck => { const g = facts(ck);
    return '<button type="button" class="tile ' + (ck === S.cell ? "on" : "") + '" data-k="cell" data-v="' + ck + '" aria-pressed="' + (ck === S.cell) + '"><div class="eyebrow">' + Cap(cellName(ck)) + '</div><div class="big">' + r0(g.st[0]) + '</div><div class="rel">' + RELS[g.vsNP] + ' the nation (' + r0(g.np[0]) + ')</div>' + spark(ck) + '<div class="chips">' + sigChip(g.vsP, g.P) + sigChip(g.vsQ, g.Q) + '</div></button>'; }).join("") + '</div>';
}
function bothHead(x, Q){ return x[3] === "E" ? "Change since " + Q + " in line with the nation's" : "Change since " + Q + (x[3] === "H" ? " more favorable than" : " less favorable than") + " the nation's"; }

function answerCard(k){ /* one worded answer per grade and subject: the Answer Card concept, with every verb chosen by a test */
  const f = facts(k), ss = sentences(k), pick = id => ss.filter(s => s.id === id)[0];
  const sN = pick("nation"), sT = pick("trend"), sB = pick("both"), sS = pick("states");
  const ps = (C.peers || []).map(p => peerSentence(k, p)).filter(Boolean);
  const ans = [sN.t, sT.t].concat(sB ? [sB.t] : []).join(" ");
  return '<div class="card answer"><div class="eyebrow">Answer card &middot; ' + Cap(cellName(k)) + ', ' + f.L + '</div><h2 class="q">How are ' + ST + '’s ' + graders(k) + ' doing in ' + subjOf(k) + '?</h2>'
    + '<div class="ans"><p class="lede">' + esc(ans) + '</p>' + copyBtn(ans) + '</div>'
    + '<div class="grid3">'
    + '<div class="tier"><div class="eyebrow">1 &middot; Against the nation</div><h3>' + RELS[f.vsNP] + ' the nation</h3><p>' + ST + ' ' + r0(f.st[0]) + ', national public ' + r0(f.np[0]) + '.</p></div>'
    + '<div class="tier"><div class="eyebrow">2 &middot; Against its own past</div><h3>' + chgWord(f.vsP, f.P) + '</h3><p>' + chgWord(f.vsQ, f.Q) + '. The score was ' + r0(f.stP[0]) + ' in ' + f.P + ' and ' + r0(f.stQ[0]) + ' in ' + f.Q + '.</p></div>'
    + (f.cvnQ ? '<div class="tier"><div class="eyebrow">Both at once</div><h3>' + bothHead(f.cvnQ, f.Q) + '</h3><p>Since ' + f.Q + ': ' + ST + ' ' + sg0(f.cvnQ[0]) + ', nation ' + sg0(f.cvnQ[1]) + '.</p></div>' : '')
    + '</div>'
    + '<div class="among"><div class="eyebrow">Among the states</div><p>' + esc(sS.t) + ps.map(p => ' ' + esc(p.t)).join("") + ' <a href="#states">See every state</a>.</p></div>'
    + '<details class="built"><summary>How this card is built</summary><div class="grid3">'
    + '<div><h3>Where ' + ST + ' stands</h3><p class="small">The ' + f.L + ' average and the call against public schools nationwide: higher, lower, or not significantly different. It is a single test, and its result matches the NCES State Snapshot Report.</p></div>'
    + '<div><h3>Against its own past</h3><p class="small">Tests against ' + f.P + ' and ' + f.Q + ' from the NAEP Data Service, and a test of ' + ST + '’s change against the nation’s change over the same years.</p></div>'
    + '<div><h3>Among the states</h3><p class="small">The counts and the comparison set use the service’s adjustment for comparing many states at once. The state names its own comparison sets. No ranks are reported.</p></div></div>'
    + '<p class="small muted">This card starts from two questions a reader might bring to state NAEP results: how the state compares with the nation, and how it compares with its own past. That starting point is a working view, and other questions may matter as much. The card answers both in words. It carries forward the Answer Card concept from the June prototypes, one synthesized answer in place of a chart to decode, with two changes. Trend is part of the answer, and every comparison with other states is a significance test. A set of economically similar states can be added to the configuration file, where it gets the same tests. <a href="#language">See all suggested language</a>.</p></details></div>';
}

/* The Overview's lead: the four-test summary (mock-up). It draws itself, in its own shadow tree. It covers all four tests,
   so it sits above the grade and subject switch, where its figure cannot be read as one grade and subject.
   Wide screens get the full card. A phone gets the short strip first, and the button under it swaps in the full card (S.ftFull).
   The key says when the lead has to be redrawn: a change of grade or subject leaves it alone. */
K.overviewLead = function(){
  const on = (function(){ try { return !!(window.FourTestInit && window.FourTestInit()); } catch(e){ return false; } })();
  if(!on) return { key:"", html:"" };
  const phone = !!window.matchMedia && window.matchMedia(K.PHONE).matches;
  return { key:"overview:" + (phone ? "phone" : "wide"),
    html:'<naep-four-test id="ft4" role="region" aria-label="Four-test summary" view="' + (phone && !S.ftFull ? "strip" : "card") + '"></naep-four-test>'
      + (phone ? '<button type="button" class="ftmore" data-ft aria-controls="ft4" aria-expanded="' + (S.ftFull ? "true" : "false") + '">' + (S.ftFull ? K.FT_LABEL.less : K.FT_LABEL.more) + '</button>' : "") };
};

/* the four-test average over time, drawn by the same piece as the lead, in a box of its own right under the answer card, the second box on the page.
   It is the same for every grade and subject. Empty when the piece or its data is missing */
function ftLine(){
  const on = (function(){ try { return !!(window.FourTestInit && window.FourTestInit()); } catch(e){ return false; } })();
  return on ? '<naep-four-test view="line" role="region" aria-label="Four-test average over time"></naep-four-test>' : "";
}

V.overview = function(){
  const k = S.cell, f = facts(k), nr = C.nextRelease;
  /* the page reads: one figure across the four tests (the lead, above the switch), then one test (the answer card), then the four-test figure over time, then the four tests (the tiles) */
  let h = answerCard(k) + ftLine() + tiles();
  h += '<div class="legend" style="margin:-6px 0 14px"><span><i style="width:18px;height:3px;background:' + BLUE + '"></i>' + ST + '</span><span><i style="width:18px;height:2px;background:' + GOLD + '"></i>Nation (public schools)</span><span>Average scores, 2003 to ' + f.L + '. Dark chips mark statistically significant changes. Select a tile to see its answer card.</span></div>';
  h += '<div class="card"><h2>Start from a question</h2><div class="qlist">'
    + '<a href="#trends">Did scores go up or down?<span>Trends since 2003, with the changes that are statistically significant</span></a>'
    + '<a href="#states">How does ' + ST + ' compare with other states?<span>Higher, lower, or not significantly different. No ranks</span></a>'
    + '<a href="#groups">How are different groups of students doing?<span>Scores and gaps by race and ethnicity, economic status, disability and more</span></a>'
    + '<a href="#explain">Why might the results look the way they do?<span>Five checks a state can run before it explains a result</span></a>'
    + '<a href="#explain">Does NAEP agree with our state test?<span>Change on each test since its own base year, with breaks marked</span></a>'
    + '<a href="#language">What can we say publicly?<span>Ready sentences, wording to avoid, and a draft checker</span></a>'
    + '</div></div>';
  h += '<div class="note"><b>Next: ' + esc(nr.label) + ', ' + esc(nr.when) + '.</b> ' + esc(nr.note) + (nr.sourceUrl ? ' Source for the date: <a href="' + esc(nr.sourceUrl) + '" target="_blank" rel="noopener">' + esc(nr.source || "source") + '</a>.' : '') + ' On release day this site updates by re-running the data pull. No NAEP figure on these pages is typed by hand.</div>';
  return h;
};

function trendChart(c){
  const stat = S.stat, pct = stat !== "mn", a = series(c, "ST", stat, S.range), b = series(c, "NP", stat, S.range), all = a.concat(b);
  const lo = Math.min.apply(null, all.map(d => d.y - 1.96*d.se)), hi = Math.max.apply(null, all.map(d => d.y + 1.96*d.se));
  const y0 = pct ? 0 : Math.floor((lo - 2)/10)*10, y1 = Math.ceil((hi + 2)/10)*10, x0 = Math.min.apply(null, all.map(d => d.x)) - 1;
  const f = v => r0(v) + (pct ? "%" : "");
  return chart({w:760, h:330, x:[x0, 2026.8], y:[y0, y1], yt:ticks(y0, y1, 10), xt:a.map(d => d.x), xf:yy, yf:t => t + (pct ? "%" : ""), label:STATN[stat] + ", " + ST + " and the nation, by year",
    body:(sx, sy, m) => {
      let s = '<line x1="' + sx(2026).toFixed(1) + '" x2="' + sx(2026).toFixed(1) + '" y1="' + m.mt + '" y2="' + (m.h - m.mb) + '" stroke="' + GOLD + '" stroke-dasharray="3 4" stroke-width="1.5"/><text class="ax" text-anchor="end" x="' + (sx(2026) - 6).toFixed(1) + '" y="' + (m.mt + 10) + '" style="fill:#7A4F06">2026 results: ' + esc(C.nextRelease.whenShort || C.nextRelease.when) + '</text><text class="ax" text-anchor="middle" x="' + sx(2026).toFixed(1) + '" y="' + (m.h - m.mb + 18) + '">’26</text>';
      s += '<path d="' + pathOf(a.map(d => [sx(d.x), sy(d.y + 1.96*d.se)]).concat(a.slice().reverse().map(d => [sx(d.x), sy(d.y - 1.96*d.se)]))) + 'Z" fill="' + BLUE + '" opacity=".12"/>';
      s += '<path d="' + pathOf(b.map(d => [sx(d.x), sy(d.y)])) + '" fill="none" stroke="' + GOLD + '" stroke-width="2"/><path d="' + pathOf(a.map(d => [sx(d.x), sy(d.y)])) + '" fill="none" stroke="' + BLUE + '" stroke-width="2.5"/>';
      b.forEach(d => { s += dot(sx(d.x), sy(d.y), 3, GOLD, "#fff", d.x + " &middot; Nation (public): " + f(d.y), 1.5); });
      a.forEach((d, i) => { const last = i === a.length - 1, x = c.sy.ST[stat] && c.sy.ST[stat][d.label], sig = x && x[0] !== "E";
        const tip = d.x + " &middot; " + ST + ": " + f(d.y) + " (95% interval " + f(d.y - 1.96*d.se) + " to " + f(d.y + 1.96*d.se) + ")" + (!last && x ? "<br>" + c.latest + " is " + REL[x[0]] + " " + d.x : "") + (d.r2 ? "<br>Accommodations were not permitted in this sample" : "");
        s += last ? dot(sx(d.x), sy(d.y), 6, BLUE, "#fff", tip, 2.5) : dot(sx(d.x), sy(d.y), 4.5, sig ? BLUE : "#fff", sig ? "#fff" : BLUE, tip, sig ? 1.5 : 2); });
      const la = a[a.length - 1], lb = b[b.length - 1];
      s += endLabels([{y:sy(la.y), from:[sx(la.x), sy(la.y)], text:ST + " " + f(la.y), color:BLUE}, {y:sy(lb.y), from:[sx(lb.x), sy(lb.y)], text:"Nation " + f(lb.y), color:GOLD}], m.w - m.mr + 8, 17);
      return s; }});
}
function pctChart(c){
  const P = ["p10","p25","p50","p75","p90"], N = ["10th","25th","50th","75th","90th"], COL = ["#8FB0E3","#6590D2","#2E5EAA","#234A88","#16213A"];
  const ser = P.map(p => series(c, "ST", p, "2003")), all = [].concat.apply([], ser);
  const lo = Math.min.apply(null, all.map(d => d.y)), hi = Math.max.apply(null, all.map(d => d.y)), y0 = Math.floor((lo - 4)/20)*20, y1 = Math.ceil((hi + 4)/20)*20;
  return chart({w:760, h:330, x:[2002, 2024.8], y:[y0, y1], yt:ticks(y0, y1, 20), xt:ser[2].map(d => d.x), xf:yy, mr:96, label:"Scores at five percentiles, " + ST + ", by year",
    body:(sx, sy, m) => { let s = ""; const labs = [];
      ser.forEach((a, i) => { s += '<path d="' + pathOf(a.map(d => [sx(d.x), sy(d.y)])) + '" fill="none" stroke="' + COL[i] + '" stroke-width="' + (i === 2 ? 2.5 : 1.8) + '"/>';
        a.forEach(d => { s += dot(sx(d.x), sy(d.y), 2.8, COL[i], "#fff", d.x + " &middot; " + N[i] + " percentile: " + r0(d.y), 1); });
        const la = a[a.length - 1]; labs.push({y:sy(la.y), from:[sx(la.x), sy(la.y)], text:N[i] + "  " + r0(la.y), color:COL[i]}); });
      return s + endLabels(labs, m.w - m.mr + 8, 16); }});
}

V.trends = function(){
  const k = S.cell, c = cell(k), f = facts(k), stat = S.stat, L = c.latest, pct = stat !== "mn", u = pct ? " pts" : "";
  const ys = [c.prior, c.pre, "2003"].filter(y => c.sy.ST[stat] && c.sy.ST[stat][y] && at(c, "ST", stat, y));
  let rows = ys.map(y => { const a = c.sy.ST[stat][y], n = c.sy.NP[stat] && c.sy.NP[stat][y], then = at(c, "ST", stat, y), now = at(c, "ST", stat, L), cv = stat === "mn" && c.cvn && c.cvn[y];
    return '<tr><td>Since ' + y + '</td><td class="num">' + r1(then[0]) + ' &rarr; ' + r1(now[0]) + '</td><td class="num">' + sg1(a[1]) + u + '</td><td>' + chip(a[0] === "E" ? "Not significant" : (a[0] === "H" ? "Higher" : "Lower"), a[0] === "E" ? "" : "sig") + '</td><td class="num">' + (n ? sg1(n[1]) + u : "") + '</td><td>' + (n ? chip(n[0] === "E" ? "Not significant" : (n[0] === "H" ? "Higher" : "Lower"), n[0] === "E" ? "" : "sig") : "") + '</td><td>' + (cv ? (cv[3] === "E" ? "Not significantly different from the nation's change" : "Significantly " + (cv[3] === "H" ? "more" : "less") + " favorable than the nation's change (" + sg1(cv[2]) + ")") : '<span class="muted">Not tested</span>') + '</td></tr>'; }).join("");
  const tlT = trendLede(k, stat), tl = tlT ? '<p class="lede">' + esc(tlT) + '</p>' : "";
  let h = '<div class="card"><div class="eyebrow">Against its own past, and against the nation</div><h2>' + Cap(cellName(k)) + ': ' + STATN[stat].toLowerCase() + ' over time</h2>' + tl
    + '<div style="display:flex;flex-wrap:wrap;gap:10px 16px;margin:8px 0 10px">' + seg("stat", [["mn","Average score"],["ap","At or above Proficient"],["bb","Below Basic"]]) + seg("range", [["2003","Since 2003"],["all","All years"]]) + '</div>'
    + trendChart(c)
    + '<div class="legend"><span><i style="width:10px;height:10px;border-radius:50%;background:' + BLUE + '"></i>Significantly different from ' + L + '</span><span><i style="width:10px;height:10px;border-radius:50%;border:2px solid ' + BLUE + ';background:#fff"></i>Not significantly different from ' + L + '</span><span><i style="width:18px;height:9px;background:' + BLUE + ';opacity:.18"></i>95% interval, ' + ST + '</span><span><i style="width:18px;height:2px;background:' + GOLD + '"></i>Nation (public schools)</span></div>'
    + '<p class="small muted">2003 is the first year every state took part. ' + (S.range === "all" ? 'Before 1996 in mathematics and 1998 in reading, testing accommodations were not permitted, so the earliest points come from a different kind of sample. ' : '') + 'Hover over a point for its value and interval.</p>'
    + '<h3>What changed, and was it significant?</h3><div class="tablewrap"><table><thead><tr><th>Period</th><th class="num">' + ST + '</th><th class="num">Change</th><th>Test</th><th class="num">Nation change</th><th>Test</th><th>' + ST + '’s change against the nation’s</th></tr></thead><tbody>' + rows + '</tbody></table></div></div>';
  const P = ["p10","p25","p50","p75","p90"], N = ["10th (lower-performing students)","25th","50th (median)","75th","90th (higher-performing students)"], Q = c.pre;
  const prow = P.map((p, i) => { const a = c.sy.ST[p] && c.sy.ST[p][Q], n = c.sy.NP[p] && c.sy.NP[p][Q], then = at(c, "ST", p, Q), now = at(c, "ST", p, L); if(!a || !then || !now) return "";
    return '<tr><td>' + N[i] + '</td><td class="num">' + r0(then[0]) + '</td><td class="num">' + r0(now[0]) + '</td><td class="num">' + sg1(a[1]) + '</td><td>' + chip(a[0] === "E" ? "Not significant" : (a[0] === "H" ? "Higher" : "Lower"), a[0] === "E" ? "" : "sig") + '</td><td class="num">' + (n ? sg1(n[1]) : "") + '</td><td>' + (n ? chip(n[0] === "E" ? "Not significant" : (n[0] === "H" ? "Higher" : "Lower"), n[0] === "E" ? "" : "sig") : "") + '</td></tr>'; }).join("");
  const SH = ["10th","25th","50th","75th","90th"], grp = {L:[], H:[], E:[]};
  P.forEach((p, i) => { const a = c.sy.ST[p] && c.sy.ST[p][Q]; if(a && grp[a[0]]) grp[a[0]].push(SH[i]); });
  const jn = a => a.length > 1 ? a.slice(0, -1).join(", ") + " and " + a[a.length - 1] + " percentiles" : a[0] + " percentile", parts = [];
  if(grp.L.length) parts.push("lower at the " + jn(grp.L)); if(grp.H.length) parts.push("higher at the " + jn(grp.H)); if(grp.E.length) parts.push("not significantly different at the " + jn(grp.E));
  const plede = parts.length ? "Compared with " + Q + ", " + ST + "’s " + L + " scores were " + parts.join(", and ") + "." : "";
  h += '<div class="card"><div class="eyebrow">Canned analysis</div><h2>Did lower- and higher-performing students move together?</h2>'
    + (plede ? '<p class="lede">' + esc(plede) + '</p>' : '')
    + pctChart(c) + '<p class="small muted">Each line is the score below which that share of ' + ST + ' students fall. Lines that spread apart mean the distance between lower- and higher-performing students is growing. Scores at the 10th and 90th percentiles are less precise than the median, so a larger change there can still fall short of significance.</p>'
    + '<div class="tablewrap"><table><thead><tr><th>Percentile</th><th class="num">' + Q + '</th><th class="num">' + L + '</th><th class="num">' + ST + ' change</th><th>Test</th><th class="num">Nation change</th><th>Test</th></tr></thead><tbody>' + prow + '</tbody></table></div></div>';
  return h;
};

V.groups = function(){
  const k = S.cell, c = cell(k), gv = S.gvar, g = c.g[gv], L = c.latest, Q = c.pre, li = g.years.indexOf(L);
  const rows = g.cats.map(ct => { const id = ct[0], pick = o => o && o[id] ? o[id][li] : null;
    return {id:id, lab:glab(gv, id, ct[1]), st:pick(g.ST.mn), np:pick(g.NP.mn), rp:pick(g.ST.rp), ap:pick(g.ST.ap), sj:g.sj && g.sj[id], sy:g.sy && g.sy[id] && g.sy[id][Q]}; })
    .filter(r => !(gv === "ECONDIS" && r.id === "3" && !isP(r.st)));
  const vals = []; rows.forEach(r => { if(isP(r.st)){ vals.push(r.st[0] - 1.96*r.st[1], r.st[0] + 1.96*r.st[1]); } if(isP(r.np)) vals.push(r.np[0]); });
  const x0 = Math.floor((Math.min.apply(null, vals) - 4)/10)*10, x1 = Math.ceil((Math.max.apply(null, vals) + 4)/10)*10, RH = 40, w = 760, lw = 236, h = rows.length*RH + 34;
  const sx = v => lw + (v - x0)/(x1 - x0)*(w - lw - 24);
  let s = '<svg class="chart" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="Average scores by student group, ' + ST + ' and the nation">';
  ticks(x0, x1, 10).forEach(t => { s += '<line class="grid" x1="' + sx(t) + '" x2="' + sx(t) + '" y1="4" y2="' + (h - 28) + '"/><text class="ax" text-anchor="middle" x="' + sx(t) + '" y="' + (h - 10) + '">' + t + '</text>'; });
  rows.forEach((r, i) => { const y = i*RH + RH/2 + 2;
    s += '<text x="' + (lw - 14) + '" y="' + (y + 4) + '" text-anchor="end" style="font-size:12.5px;fill:' + INK + ';font-weight:500">' + esc(r.lab) + '</text>';
    if(isP(r.np)) s += '<rect x="' + (sx(r.np[0]) - 1.5).toFixed(1) + '" y="' + (y - 9) + '" width="3" height="18" fill="' + GOLD + '" data-tip="' + esc(r.lab) + ' &middot; Nation (public): ' + r0(r.np[0]) + '"/>';
    if(isP(r.st)){ s += '<line x1="' + sx(r.st[0] - 1.96*r.st[1]).toFixed(1) + '" x2="' + sx(r.st[0] + 1.96*r.st[1]).toFixed(1) + '" y1="' + y + '" y2="' + y + '" stroke="' + BLUE + '" stroke-width="2" opacity=".55"/>' + dot(sx(r.st[0]), y, 6, BLUE, "#fff", esc(r.lab) + " &middot; " + ST + ": " + r0(r.st[0]) + " (95% interval " + r0(r.st[0] - 1.96*r.st[1]) + " to " + r0(r.st[0] + 1.96*r.st[1]) + ")", 2); }
    else s += '<text x="' + (lw + 4) + '" y="' + (y + 4) + '" style="font-size:12px;fill:#566180;font-style:italic;paint-order:stroke;stroke:#fff;stroke-width:5px;stroke-linejoin:round">‡ Not reported for ' + ST + ': too few students sampled</text>'; });
  s += '</svg>';
  const tb = rows.map(r => '<tr><td>' + esc(r.lab) + '</td><td class="num">' + (isP(r.rp) ? r0(r.rp[0]) + "%" : "‡") + '</td><td class="num">' + (isP(r.st) ? r0(r.st[0]) + ' <span class="muted">(' + r1(r.st[1]) + ')</span>' : "‡") + '</td><td>' + (r.sj ? chip(RELS[r.sj[0]] + " the nation", r.sj[0] === "E" ? "" : "sig") : '<span class="muted">Not tested</span>') + '</td><td>' + (r.sy ? sigChip(r.sy, Q) : '<span class="muted">Not tested</span>') + '</td><td class="num">' + (isP(r.ap) ? r0(r.ap[0]) + "%" : "‡") + '</td></tr>').join("");
  const gs = groupSentences(k, gv);
  const more = gs.length - 1, gl = '<p class="lede">' + esc(gs.length ? gs[0].t + (more > 0 ? " " + (more <= 10 ? NUMW[more] : String(more)) + " other gap" + (more > 1 ? "s" : "") + " under this heading " + (more > 1 ? "were" : "was") + " also statistically significant." : "") : "No differences between groups under this heading were statistically significant in " + L + ", or the groups were too small to test.") + '</p>';
  return '<div class="card"><div class="eyebrow">Canned analysis</div><h2>' + Cap(cellName(k)) + ' by student group, ' + L + '</h2>' + gl + '<div style="margin:8px 0 12px">' + seg("gvar", Object.keys(GV).filter(v => c.g[v]).map(v => [v, GV[v]])) + '</div>' + s
    + '<div class="legend"><span><i style="width:10px;height:10px;border-radius:50%;background:' + BLUE + '"></i>' + ST + ', with 95% interval</span><span><i style="width:3px;height:14px;background:' + GOLD + '"></i>Same group nationwide (public schools)</span><span>‡ Too few students sampled to report</span></div>'
    + '<div class="tablewrap" style="margin-top:10px"><table><thead><tr><th>Group</th><th class="num">Share of students</th><th class="num">Average (SE)</th><th>Against the same group nationwide</th><th>Against ' + Q + '</th><th class="num">At or above Proficient</th></tr></thead><tbody>' + tb + '</tbody></table></div></div>'
    + '<div class="card"><h2>Gaps that are statistically significant</h2>' + (gs.length ? gs.map(stmt).join("") : '<p class="muted">No differences between groups under this heading were statistically significant in ' + L + ', or the groups were too small to test.</p>') + '<p class="small muted">Pairs not listed were not significantly different or could not be tested. A gap describes a difference between averages. It does not explain it.</p></div>';
};

V.states = function(){
  const k = S.cell, c = cell(k), f = facts(k), all = c.all.mn, me = C.state.code, js = Object.keys(all).filter(j => j !== "NP" && isP(all[j]));
  const lo = Math.min.apply(null, js.map(j => all[j][0])), hi = Math.max.apply(null, js.map(j => all[j][0])), x0 = Math.floor(lo) - 2, x1 = Math.ceil(hi) + 2, w = 760, R = 10;
  const per = (w - 40)/(x1 - x0), bw = Math.max(1, Math.ceil(21/per)), bins = {};
  js.slice().sort((a, b) => all[a][0] - all[b][0]).forEach(j => { const b = Math.round(all[j][0]/bw)*bw; (bins[b] = bins[b] || []).push(j); });
  const mx = Math.max.apply(null, Object.keys(bins).map(b => bins[b].length)), h = mx*(2*R + 2) + 62, base = h - 30, sx = v => 20 + (v - x0)/(x1 - x0)*(w - 40);
  let s = '<svg class="chart" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="Average scores of states and jurisdictions, with ' + ST + ' highlighted">';
  s += '<line x1="20" x2="' + (w - 20) + '" y1="' + base + '" y2="' + base + '" stroke="#CFD6E2"/>';
  ticks(Math.ceil(x0/5)*5, x1, 5).forEach(t => { s += '<text class="ax" text-anchor="middle" x="' + sx(t).toFixed(1) + '" y="' + (base + 18) + '">' + t + '</text>'; });
  if(isP(all.NP)) s += '<line x1="' + sx(all.NP[0]).toFixed(1) + '" x2="' + sx(all.NP[0]).toFixed(1) + '" y1="16" y2="' + base + '" stroke="' + GOLD + '" stroke-width="2" stroke-dasharray="4 3"/><text x="' + (sx(all.NP[0]) + 6).toFixed(1) + '" y="12" class="ax" style="fill:' + INK + '">Nation ' + r0(all.NP[0]) + '</text>';
  Object.keys(bins).forEach(b => bins[b].forEach((j, i) => { const cx = sx(+b), cy = base - R - 3 - i*(2*R + 2), code = c.sj.mn[j], isMe = j === me, ns = code === "E";
    const tip = isMe ? ST + ": " + r0(all[j][0]) : JN[j] + ": " + r0(all[j][0]) + "<br>" + ST + " is " + REL[code] + " " + JN[j];
    s += '<g data-tip="' + esc(tip) + '"><circle cx="' + cx.toFixed(1) + '" cy="' + cy + '" r="' + (isMe ? R + 1 : R) + '" fill="' + (isMe ? BLUE : ns ? "#fff" : SLATE) + '" stroke="' + (isMe ? "#DBA02B" : SLATE) + '" stroke-width="' + (isMe ? 3 : 1.5) + '"/><text x="' + cx.toFixed(1) + '" y="' + (cy + 3) + '" text-anchor="middle" style="font-size:' + (j === "DS" ? 7 : 8.5) + 'px;font-weight:700;font-family:var(--mono);fill:' + (isMe || !ns ? "#fff" : SLATE) + '">' + (j === "DS" ? "DoD" : j) + '</text></g>'; }));
  s += '</svg>';
  const list = code => js.filter(j => j !== me && c.sj.mn[j] === code).sort((a, b) => all[b][0] - all[a][0]).map(j => '<span data-tip="' + esc(JN[j] + ": " + r0(all[j][0])) + '">' + JN[j] + '</span>').join("");
  const peers = (C.peers || []).map(p => '<h3>' + esc(p.label) + '</h3>' + (function(){ const ps = peerSentence(S.cell, p); return ps && ps.t ? '<p class="lede">' + esc(ps.t) + '</p>' : ""; })() + '<div class="tablewrap"><table><thead><tr><th>State</th><th class="num">Average score</th><th class="num">' + ST + ' minus state</th><th>Test</th></tr></thead><tbody>' + p.members.filter(j => isP(all[j])).map(j => '<tr><td>' + JN[j] + '</td><td class="num">' + r0(all[j][0]) + '</td><td class="num">' + sg1(all[me][0] - all[j][0]) + '</td><td>' + chip(ST + " is " + REL[c.sj.mn[j]] + " " + JN[j], c.sj.mn[j] === "E" ? "" : "sig") + '</td></tr>').join("") + '</tbody></table></div>').join("");
  return '<div class="card"><div class="eyebrow">Against the nation, state by state</div><h2>' + Cap(cellName(k)) + ', ' + c.latest + ': where ' + ST + ' sits</h2><p class="lede">' + esc(sentences(k).filter(x => x.id === "states")[0].t) + '</p>' + s
    + '<div class="legend"><span><i style="width:12px;height:12px;border-radius:50%;background:' + BLUE + ';border:2px solid #DBA02B"></i>' + ST + '</span><span><i style="width:12px;height:12px;border-radius:50%;background:' + SLATE + '"></i>Significantly different from ' + ST + '</span><span><i style="width:12px;height:12px;border-radius:50%;background:#fff;border:1.5px solid ' + SLATE + '"></i>Not significantly different from ' + ST + '</span></div>'
    + '<p class="small muted">Each circle is a state or jurisdiction, placed at its average score. An open circle can sit to the left or right of ' + ST + ' and still not differ from it, because every score is an estimate from a sample. That is why this site reports no ranks. The counts use the NAEP Data Service’s adjustment for comparing many states at once, and they match the NCES State Snapshot Report.</p>'
    + '<div class="grid3" style="margin-top:12px"><div><h3 style="margin-top:0">Scored lower than ' + ST + ' (' + f.nH + ')</h3><div class="jl">' + list("H") + '</div></div><div><h3 style="margin-top:0">Not significantly different (' + f.nE + ')</h3><div class="jl">' + list("E") + '</div></div><div><h3 style="margin-top:0">Scored higher than ' + ST + ' (' + f.nL + ')</h3><div class="jl">' + list("L") + '</div></div></div></div>'
    + '<div class="card"><h2>Comparison sets chosen by the state</h2><p class="muted">A state names its own comparison sets in the configuration file. The prototype uses ' + ST + '’s neighbors.</p>' + peers + '</div>';
};
})();
