/* Views: suggested language, methods and data, the model. Then routing and start-up. */
(function(){
"use strict";
const K = window.__kit; if(!K) return;
const {D, C, S, V, facts, sentences, groupSentences, peerSentence, bullet, at, cell, seg, chip, copyBtn, stmt, esc, isP, r0, r1, sg1, Cap, subjOf, cellName, graders, REL, ST, CELLS, VIEWS, $, JN, contract} = K;

/* true when the four-test summary piece is loaded and has data for this state */
const fourOn = () => { try { return !!(window.FourTestInit && window.FourTestInit()); } catch(e){ return false; } };

/* ---------- draft checker: the same rules run on any statement a state adds to its configuration ---------- */
const T2 = C.stateTest || {}, P2 = T2.programs || {}, rxEsc = s => String(s).toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const progWords = [].concat.apply([], Object.keys(P2).map(p => [P2[p].name, P2[p].short])).filter(Boolean).map(rxEsc).filter((x, i, a) => a.indexOf(x) === i);
const stWord = new RegExp("\\bstate(wide)? (test|tests|testing|assessment|assessments|exam|exams)\\b|state(’|')s own test|\\bour (own )?(test|tests|assessment|assessments)\\b|\\bsbac\\b" + progWords.map(w => "|\\b" + w + "\\b").join(""));
const naepWord = /\bnaep\b|nation(’|')?s report card/;
const otherPlace = new RegExp("\\b(" + Object.keys(JN).filter(j => j !== C.state.code && j !== "NP" && j !== "DS").map(j => rxEsc(JN[j])).join("|") + ")\\b|\\b(other|another|neighbou?ring|nearby|most|all|many|any) states?\\b|\\bstates like\\b|\\bnational average\\b|\\bnationally\\b|\\bnationwide\\b|\\bthe nation\\b|\\bthe country\\b");
const CMP = /\b(higher|lower|more|fewer|less|above|below|behind|ahead|beats?|trails?|trailed|outperform\w*|out-?scor\w*|stronger|weaker|better|worse|than|versus|vs|gap between|difference between|compared (with|to)|same as|matches|matched|in line with|exceeds?|exceeded|tops|topped|lags?|lagged)\b/;
const LVL = /(scores?\b|scored|percent|%|proficien|\brates?\b|results?\b|performance|\d)/;
const THAN = /\b(better|worse|higher|lower|stronger|weaker|larger|smaller|bigger|more|fewer|less)\b[^.]*\bthan\b/;
const CONV = /\b(equivalent|equates?|equated|equal to|translates?|converts?|converted|conversion|crosswalk|concordan\w*|maps? (on)?to|mapped (on)?to|on the naep scale|naep[- ]equivalent|would (score|be|have scored)|predicts?|predicted|projects?|projected|forecasts?)\b/;
const UP = /\b(rose|rise|risen|rising|increas\w*|gain\w*|improv\w*|climb\w*|grew|grow\w*|jump\w*|surg\w*|rebound\w*|recover\w*|went up|is up|are up|were up)\b/, DOWN = /\b(fell|fall\w*|drop\w*|declin\w*|decreas\w*|slip\w*|slid\w*|plummet\w*|plung\w*|lost|loss\w*|worsen\w*|sank|sink\w*|went down|is down|are down|were down)\b/;
const yearsIn = s => { const ys = []; s = s.replace(/\b((?:19|20)\d\d)\s?[-–\/]\s?(\d\d)\b/g, (m, a) => { ys.push(+a + 1); return " "; }); (s.match(/\b(?:19|20)\d\d\b/g) || []).forEach(y => ys.push(+y)); return ys; };
function checkDraft(txt){
  const f = facts(S.cell), nm = cellName(S.cell), t = " " + String(txt || "").toLowerCase() + " ", out = [];
  if(!t.trim()) return out;
  const sents = String(txt || "").toLowerCase().split(/[.!?;]\s+/).map(s => " " + s + " "), naepText = sents.filter(s => !stWord.test(s) || naepWord.test(s)).join(" ");
  if(/\brank|\b\d+(st|nd|rd|th)\b\s+(in|among|out of)|\btop\s+(\d+|ten|five|three|states?)|\bbottom\s+(\d+|ten|five)|\bbest in\b|\bworst in\b|\bnear the top\b|\bnumber one\b|#\s?\d/.test(t))
    out.push({w:"Ranking", m:"NAEP tests a sample in each state, so many state-to-state differences are within the margin of error. Say instead: “" + sentences(S.cell).filter(s => s.id === "states")[0].t + "”"});
  if(/grade[\s-]?level/.test(t)) out.push({w:"Grade level", m:"NAEP Proficient is not a grade-level standard. Name the achievement level: “at or above NAEP Proficient” or “below NAEP Basic”."});
  if(/\bbecause\b|\bdue to\b|\bthanks to\b|\bas a result of\b|\bcaused?\b|\bled to\b|\bdrove\b|\bdriven by\b|\bproves?\b|\bcredit(ed)?\b|\bblamed?\b|\bpaid off\b|\bis working\b|\bworked\b/.test(t))
    out.push({w:"Cause", m:"NAEP describes what students know and can do. On its own it cannot show why a score moved. State the result, then describe the initiative separately, with how many tested students it reached (see the exposure check under Explain the results)."});
  const up = UP.test(naepText), down = DOWN.test(naepText);
  if(up || down){
    const named = [f.P, f.Q].filter(y => naepText.indexOf(y) >= 0), chk = named.length ? named : [f.P];
    chk.forEach(y => { const x = y === f.P ? f.vsP : f.vsQ;
      if(x[0] === "E") out.push({w:"Direction word", m:"For " + nm + ", " + f.L + " was not significantly different from " + y + ". Words like “rose” or “fell” overstate it. Say “not significantly different from " + y + "”."});
      else if((x[0] === "H" && down && !up) || (x[0] === "L" && up && !down)) out.push({w:"Direction mismatch", m:"For " + nm + ", the " + f.L + " score was " + (x[0] === "H" ? "higher" : "lower") + " than in " + y + ". The draft says the opposite."}); });
  }
  if(/\bfail\w*|can(no|’|')t read|can(no|’|')t do math|illitera\w*|innumera\w*/.test(t)) out.push({w:"Failing", m:"Scoring below NAEP Proficient, or below NAEP Basic, does not mean a student failed or cannot read. Describe the level: “performed below NAEP Basic”."});
  /* scale rules: a score means something only on its own scale. Each sentence is read on its own. */
  const NC = "Not comparable · ", seen = {}, flag = (w, m) => { if(!seen[w]){ seen[w] = 1; out.push({w:w, m:m}); } }, brk = (T2.regimes || [])[0];
  sents.forEach(s => { if(!stWord.test(s)) return;
    const na = naepWord.test(s), cmp = CMP.test(s), two = (s.match(/\d+(\.\d+)?\s?(%|percent)/g) || []).length >= 2, ys = yearsIn(s), named = Object.keys(P2).filter(p => new RegExp("\\b" + rxEsc(P2[p].name) + "\\b").test(s));
    if(na && !/standard deviation/.test(s) && ((cmp && LVL.test(s)) || two || THAN.test(s))) flag(NC + "Two tests, two yardsticks", "A score means something only on its own scale. A state-test score or percentage cannot be set beside a NAEP one. Compare the direction of change within each test, never the levels, using the first check under Explain the results.");
    if(cmp && otherPlace.test(s)) flag(NC + "One scale at a time", "Each state’s test is built on its own scale, so its results cannot be set beside another state’s test or a national figure. NAEP is the common yardstick across states. Say instead: “" + sentences(S.cell).filter(x => x.id === "states")[0].t + "”");
    (T2.regimes || []).forEach(rg => { if(ys.some(y => y < rg.year) && ys.some(y => y >= rg.year)) flag(NC + "A change of test is a break", ST + " changed tests in " + rg.year + ". A change of test, scale or cut score is a break, and no sentence crosses it. Report " + rg.year + " as a new baseline."); });
    if(named.length > 1 && (cmp || UP.test(s) || DOWN.test(s))) flag(NC + "A change of test is a break", (brk ? ST + " changed tests in " + brk.year + ". " : "") + "A change of test, scale or cut score is a break, and no sentence crosses it. Results on two tests cannot be set side by side.");
    if(na && CONV.test(s) && !/mapping stud|nces (state )?mapping|mapping of state/.test(s)) flag(NC + "No conversions, no forecasts", "This site does not convert a state-test result into a NAEP result or the reverse, and does not predict one from the other. The NCES mapping study is the bridge this site uses between a state’s standard and the NAEP scale. It places a standard on the NAEP scale and does not convert scores.");
  });
  if(stWord.test(t) && /proficien/.test(t) && !seen[NC + "Two tests, two yardsticks"]) out.push({w:"Two tests, two yardsticks", m:"“Proficient” means different things on NAEP and on the state test. Do not set the two percentages side by side. Compare the direction of change within each test instead, using the first check under Explain the results."});
  return out;
}
const flagsHtml = txt => { const fl = checkDraft(txt); return fl.length ? fl.map(x => '<div class="flag"><b>' + esc(x.w) + '</b>' + esc(x.m) + '</div>').join("") : '<div class="pass">No wording problems found. A person should still review the draft.</div>'; };
const exampleDraft = () => { const f = facts(S.cell), cur = P2[T2.current], pr = (C.peers || [])[0], rg = (T2.regimes || [])[0];
  return ST + " ranked near the top in " + cellName(S.cell) + ", and scores " + (f.vsP[1] < 0 ? "fell" : "rose") + " since " + f.P + " because of our new curriculum. Only " + r0(f.ap[0]) + "% of students are at grade level." + (cur && pr && rg ? " Our " + cur.name + " results are higher than " + JN[pr.members[0]] + "’s, and " + cur.name + " proficiency rose from " + (rg.year - 1) + " to " + rg.year + "." : ""); };
function stmtCheck(){ /* state-written statements run through the same rules before anything is shown */
  const st = (C.statements || []).map(s => typeof s === "string" ? s : s && s.text).filter(Boolean), bad = st.filter(s => checkDraft(s).length);
  return {id:"statements", label:"State-written statements pass the wording checks", ok:!bad.length, blocks:false, why:st.length ? (bad.length ? bad.length + " of " + st.length + " statements are rejected and are not shown." : "All " + st.length + " statements pass.") : "The state file holds no statements yet. Any added later run through the draft checker, including its rules on test scales."};
}
function contractCard(){
  const cs = contract().concat([stmtCheck()]), ok = cs.filter(x => x.ok).length;
  return '<div class="card"><div class="eyebrow">State-side contract</div><h2>Safeguards on state-test figures: ' + ok + ' of ' + cs.length + ' checks pass</h2><p class="muted">A score means something only on its own scale. Each state test is built on its own scale, so its results cannot be set beside NAEP’s, beside another state’s test, or beside a different test the same state used before. The kit runs these checks on the state file every time the page loads. A failed check marked “blocks” stops the state-test panel from drawing.</p><div class="tablewrap"><table><thead><tr><th>Check</th><th>Result</th><th>What the kit found</th></tr></thead><tbody>'
    + cs.map(x => '<tr><td>' + esc(x.label) + (x.blocks ? ' <span class="muted small">(blocks)</span>' : '') + '</td><td>' + (x.ok ? chip("Pass", "ok") : chip("Fail", "sig")) + '</td><td>' + esc(x.why) + '</td></tr>').join("") + '</tbody></table></div></div>';
}

V.language = function(){
  const k = S.cell, f = facts(k), ss = sentences(k), nm = cellName(k);
  const gs = groupSentences(k, "SDRACE").slice(0, 1).concat(groupSentences(k, "ECONDIS").slice(0, 1), groupSentences(k, "IEP").slice(0, 1));
  let body;
  if(S.fmt === "press"){ const t = ss.map(s => s.t).join(" ") + " NAEP is given to a representative sample of students in every state, so each result is an estimate with a margin of error."; body = '<div class="stmt"><div class="row"><div class="t">' + esc(t) + '</div>' + copyBtn(t) + '</div></div>'; }
  else if(S.fmt === "briefing"){ const bs = CELLS.map(bullet); body = '<div class="stmt"><div class="row"><ul style="margin:0;padding-left:20px">' + bs.map(b => '<li class="t" style="font-size:16px;margin-bottom:7px">' + esc(b) + '</li>').join("") + '</ul>' + copyBtn(bs.map(b => "• " + b).join("\n")) + '</div><div class="ev">All four grade and subject combinations, ' + f.L + '. Same significance rules as every other page.</div></div>'; }
  else body = ss.concat((C.peers || []).map(p => peerSentence(k, p)).filter(Boolean), gs).map(stmt).join("");
  const st = ss.filter(s => s.id === "states")[0].t;
  const av = [];
  if(f.vsP[0] === "E") av.push({no:"“" + ST + "’s " + nm + " score " + (f.vsP[1] < 0 ? "fell" : "rose") + " since " + f.P + ".”", yes:"“The " + f.L + " score was not significantly different from " + f.P + ".”", why:"The difference since " + f.P + " (" + sg1(f.vsP[1]) + " points) is within sampling error for a state sample."});
  av.push({no:"“" + ST + " ranks among the top states in " + nm + ".”", yes:"“" + st + "”", why:"NAEP tests a sample in each state. Many nearby scores are not statistically different, so a rank implies precision the data do not have."});
  av.push({no:"“Only " + r0(f.ap[0]) + " percent of " + graders(k) + " are at grade level.”", yes:"“" + r0(f.ap[0]) + " percent performed at or above NAEP Proficient.”", why:"NAEP Proficient is not a grade-level standard. It marks competency over challenging subject matter."});
  av.push({no:"“Scores " + (f.vsP[0] === "E" ? "held steady" : "changed") + " because of our new program.”", yes:"State the result. Describe the program separately, with how many tested students it reached.", why:"NAEP shows what students know and can do. On its own it cannot show why a score moved."});
  av.push({no:"“NAEP says one percentage is proficient, but our state test says another.”", yes:"Compare the trends, not the percentages, using the first check under Explain the results.", why:"Each test sets its own bar for Proficient."});
  const curP = P2[T2.current], rg0 = (T2.regimes || [])[0], pr0 = (C.peers || [])[0], ps0 = pr0 && peerSentence(k, pr0);
  if(curP && ps0) av.push({no:"“Our " + curP.name + " results are stronger than " + JN[pr0.members[0]] + "’s.”", yes:"“" + ps0.t + "”", why:"Each state’s test is built on its own scale. NAEP is the common yardstick across states."});
  if(curP && rg0) av.push({no:"“State-test proficiency rose between " + (rg0.year - 1) + " and " + rg0.year + ".”", yes:"“" + rg0.year + " was the first statewide year of " + curP.name + ", so it sets a new baseline.”", why:"A change of test, scale or cut score is a break. No sentence crosses it."});
  const stS = (C.statements || []).map(x => typeof x === "string" ? x : x && x.text).filter(Boolean);
  const stateCard = stS.length ? '<div class="card"><h2>Statements from the state</h2>' + stS.map(x => { const fl = checkDraft(x); return fl.length ? '<div class="flag"><b>Rejected, not published</b>' + esc(x) + ' (' + fl.map(y => esc(y.w)).join("; ") + ')</div>' : stmt({use:"State statement", t:x, ev:"Written by the state. It passed the wording checks."}); }).join("") + '</div>' : '';
  const draft = S.draft == null ? exampleDraft() : S.draft;
  return '<div class="card"><div class="eyebrow">Suggested language for the state</div><h2>What ' + ST + ' can say about ' + nm + '</h2><p class="muted">Every sentence is assembled from the data pack. A verb such as “higher” or “lower” appears only when the NAEP test behind it is statistically significant. Otherwise the sentence says “not significantly different”.</p><div style="margin:8px 0 6px">' + seg("fmt", [["statements","Statements"],["press","Press paragraph"],["briefing","Briefing bullets"]]) + '</div>' + body + '</div>' + stateCard
    + '<div class="card"><h2>Say this, not that</h2>' + av.map(a => '<div class="avoid"><div class="no"><span class="k">Avoid</span>' + esc(a.no) + '</div><div class="yes"><span class="k">Use</span>' + esc(a.yes) + '</div><div class="why">' + esc(a.why) + '</div></div>').join("") + '</div>'
    + '<div class="card"><div class="eyebrow">Draft checker</div><h2>Check a draft before it goes out</h2><p class="muted">Paste a sentence from a press release, a board memo or a social post. The checker reads it against the ' + nm + ' results. The example below is a draft with typical problems.</p><textarea id="draft" aria-label="Draft text to check">' + esc(draft) + '</textarea><div id="flags">' + flagsHtml(draft) + '</div><p class="small muted">The same checks run on every statement a state adds to its configuration file, so state-written text cannot contradict the tests.</p></div>';
};

const SHORT = {H:"Higher", L:"Lower", E:"Not significantly different"};
function conformance(){
  const R = C.reference; if(!R || !R.cells) return "";
  const items = [["Average score", (f, r) => [r0(f.st[0]), String(r.score)]], ["National public average", (f, r) => [r0(f.np[0]), String(r.nation)]], ["Against the nation", (f, r) => [SHORT[f.vsNP], SHORT[r.vsNation]]], ["Against " + cell("G8M").prior, (f, r) => [SHORT[f.vsP[0]], SHORT[r.vsPrior]]], ["Percent at or above Proficient", (f, r) => [r0(f.ap[0]), String(r.ap)]], ["States scoring lower", (f, r) => [String(f.nH), String(r.higher)]], ["States scoring higher", (f, r) => [String(f.nL), String(r.lower)]], ["States not significantly different", (f, r) => [String(f.nE), String(r.nsd)]]];
  let n = 0, ok = 0; const ks = CELLS.filter(k => R.cells[k]);
  const rows = items.map(it => '<tr><td>' + it[0] + '</td>' + ks.map(k => { const v = it[1](facts(k), R.cells[k]), same = v[0] === v[1]; n++; if(same) ok++; return '<td>' + (same ? esc(v[0]) + ' <span style="color:#2E5EAA;font-weight:700">✓</span>' : '<b style="color:#C0562F">' + esc(v[0]) + ' here, ' + esc(v[1]) + ' published</b>') + '</td>'; }).join("") + '</tr>').join("");
  return '<div class="card"><div class="eyebrow">Conformance check</div><h2>This site against the published NCES snapshots: ' + ok + ' of ' + n + ' values match</h2><p class="muted">Before a state publishes, the kit compares what the site says with what NCES printed in its ' + esc(R.label) + '. The site’s values come from the NAEP Data Service; the published values were read from the snapshot reports. A mismatch blocks publishing.</p><div class="tablewrap"><table><thead><tr><th>Check</th>' + ks.map(k => '<th><a href="' + esc(R.cells[k].url) + '" target="_blank" rel="noopener">' + Cap(cellName(k)) + '</a></th>').join("") + '</tr></thead><tbody>' + rows + '</tbody></table></div></div>';
}
K.conformance = conformance;

V.methods = function(){
  const k = S.cell, c = cell(k), A = D.api, L = c.latest;
  const pr = (p, pc) => isP(p) ? r1(p[0]) + (pc ? "%" : "") + ' <span class="muted">(' + r1(p[1]) + ')</span>' : '<span class="muted">—</span>';
  const rows = c.years.map((lab, i) => { const g = s => c.t.ST[s] && c.t.ST[s][i], n = c.t.NP.mn && c.t.NP.mn[i]; if(!isP(g("mn")) && !isP(n)) return "";
    const x = c.sy.ST.mn[lab]; return '<tr><td class="mono">' + lab.replace(/R\d/, "") + (/R/.test(lab) ? ' <span class="muted small">no accommodations</span>' : "") + '</td><td class="num">' + pr(g("mn")) + '</td><td class="num">' + pr(n) + '</td><td class="num">' + pr(g("ap"), 1) + '</td><td class="num">' + pr(g("bb"), 1) + '</td><td>' + (lab === L ? '<span class="muted">Latest</span>' : x ? L + " is " + REL[x[0]] + " this year" : '<span class="muted">Not tested</span>') + '</td></tr>'; }).join("");
  return '<div class="card"><div class="eyebrow">Methods and data</div><h2>Where every number comes from</h2><dl class="kv">'
    + '<dt>Source</dt><dd>NAEP Data Service, National Center for Education Statistics<br><span class="mono small">' + esc(A.base) + '</span></dd>'
    + '<dt>Retrieved</dt><dd class="mono">' + esc(D.pulled) + ' &middot; service version ' + esc(A.serviceVersion) + '</dd>'
    + '<dt>Size of the pull</dt><dd>' + A.calls + ' calls for one state, ' + A.failed + ' failed. About nine minutes in a browser.' + ((D.patches || []).length ? ' Then ' + D.patches[0].calls + ' further calls replaced the state-to-state tests with adjusted ones.' : '') + '</dd>'
    + '<dt>Precision</dt><dd>' + esc(D.precision) + '</dd>'
    + (fourOn() && window.FOUR_TEST_EXTRA ? '<dt>Four-test summary</dt><dd>The summary on the Overview uses a few more results from the same service, read on ' + esc(window.FOUR_TEST_EXTRA.pulled) + ' for ' + ST + ': the tests against the nation for the share below NAEP Basic, and the tests of ' + ST + '’s change against the nation’s change for the two percentages. The four-test average, its margin of error and its verdict are calculated in this mock-up. NCES publishes no combined figure.</dd>' : '')
    + '<dt>State-supplied figures</dt><dd>' + (C.stateTest && C.stateTest.status !== "confirmed" ? "State-test figures are marked unconfirmed. " + esc(C.stateTest.statusNote) : "Confirmed by the state.") + '</dd></dl></div>'
    + conformance() + contractCard()
    + '<div class="card"><h2>Rules the site cannot break</h2><table><tbody>'
    + '<tr><td><b>Verbs follow tests</b></td><td>“Higher” and “lower” appear only when the significance test from the NAEP Data Service says so. Otherwise the wording is “not significantly different”. The site does not recompute those tests.' + (fourOn() ? ' There is one exception, and it is labeled where it appears: the four-test summary on the Overview. NCES publishes no combined figure, so the average, its margin of error and its “higher” or “lower” are calculated in this mock-up. On each single test the summary uses only the NAEP Data Service’s own tests.' : '') + '</td></tr>'
    + '<tr><td><b>No ranks</b></td><td>States are counted as higher, lower or not significantly different. They are never ranked.</td></tr>'
    + '<tr><td><b>State comparisons match NCES</b></td><td>State-to-state tests come from one call that covers every jurisdiction, so the NAEP Data Service applies its adjustment for multiple comparisons. Tested one pair at a time, without that adjustment, a few more differences would count as significant and the totals would no longer match the published snapshot. The comparison with the nation is a single test, as in the snapshot.</td></tr>'
    + '<tr><td><b>Rounding</b></td><td>Scores and percentages are shown as whole numbers in text. Differences are computed from unrounded values, so a difference can look one point off from the rounded scores beside it.</td></tr>'
    + '<tr><td><b>Missing is shown as missing</b></td><td>‡ marks a group with too few sampled students to report. A blank year means the state did not take part. Nothing is estimated to fill a gap.</td></tr>'
    + '<tr><td><b>Intervals</b></td><td>Bands and whiskers show 95% intervals: the estimate plus or minus 1.96 standard errors.</td></tr>'
    + '<tr><td><b>Each test keeps its own scale</b></td><td>A state-test result is never set beside a NAEP result, another state’s test, or an earlier test the state used. Only change within one test is compared, and a change of test is a hard break. The checks above enforce it.</td></tr>'
    + '<tr><td><b>State figures are labeled</b></td><td>Anything a state supplies carries its source and a status, and is drawn apart from NAEP figures.</td></tr>'
    + '<tr><td><b>Achievement levels</b></td><td>NAEP Basic, NAEP Proficient and NAEP Advanced are set by the National Assessment Governing Board. NAEP Proficient is not a grade-level standard.</td></tr>'
    + '</tbody></table></div>'
    + '<div class="card"><h2>Data table: ' + cellName(k) + '</h2><p class="muted small">Standard errors in parentheses. This table holds every value behind the trend chart.</p><div class="tablewrap"><table><thead><tr><th>Year</th><th class="num">' + ST + ' average</th><th class="num">Nation average</th><th class="num">' + ST + ' at or above Proficient</th><th class="num">' + ST + ' below Basic</th><th>Against ' + L + '</th></tr></thead><tbody>' + rows + '</tbody></table></div></div>';
};

V.kit = function(){
  const A = D.api, cfg = {schema:C.schema, state:C.state, peers:C.peers, stateTest:{status:C.stateTest.status, current:C.stateTest.current, programs:C.stateTest.programs, regimes:C.stateTest.regimes, series:"(four grade and subject series)"}, initiatives:C.initiatives, statements:C.statements, nextRelease:{label:C.nextRelease.label, when:C.nextRelease.when}};
  return '<div class="card" style="background:#1B2A4A;color:#fff;border-color:#1B2A4A"><div class="eyebrow" style="color:#C9D3E6">The model</div><h2 style="color:#fff;font-size:27px">A state edition of NAEP that an agency can deploy itself</h2><p style="color:#D5DCEB;max-width:800px">Three static files on any web server. No build step, no database, no login. The analysis and the wording rules are locked. The state’s voice lives in one labeled file. ' + ST + ' is the worked example; another state is a different data pack and a different configuration file.</p></div>'
    + '<div class="card"><h2>Organized around two comparisons</h2><p>This is a working view, not a settled finding: state NAEP results are often read in two ways, against the nation and against the state’s own past. The prototype is organized around those two comparisons and the two combined. Other uses may matter as much, and the layout can change as that view is tested.</p><div class="grid3">'
    + '<div class="tier"><div class="eyebrow">Tier 1 &middot; automatic</div><h3>Canned analyses from NAEP</h3><p class="small">Pulled from the NAEP Data Service: levels, trends, percentiles, student groups, gaps, every state comparison, and the significance test behind each. No state input needed.</p></div>'
    + '<div class="tier"><div class="eyebrow">Tier 2 &middot; state aggregates</div><h3>Procedures that explain results</h3><p class="small">Analyses the state runs inside the agency on its own test results: trends across programs, composition, cohorts, exposure to initiatives. The aggregate scripts for these are specified and not yet packaged. Only aggregates go into the state file, so no student records leave the agency.</p></div>'
    + '<div class="tier"><div class="eyebrow">Tier 3 &middot; state voice</div><h3>Suggested language and context</h3><p class="small">Generated sentences the state can use as they are, plus the state’s own statements, comparison sets and initiatives. State text passes the same wording checks before it publishes.</p></div></div></div>'
    + '<div class="card"><h2>How a state deploys it</h2><div class="steps">'
    + '<div><b>Get the data pack</b>Built centrally and delivered under embargo, or pulled by the state after release: a few hundred calls, under ten minutes, in a browser.</div>'
    + '<div><b>Fill in the state file</b>Name, comparison sets, state test and its changes, initiatives, contact. One file.</div>'
    + '<div><b>Run the aggregate analysis</b>Optional. An aggregate script turns the agency’s own student file into the state-test tables. It is specified and not yet packaged. Only aggregates go into the state file.</div>'
    + '<div><b>Check</b>The conformance check tests every statement against the data and lists anything it rejects.</div>'
    + '<div><b>Publish</b>Copy three files to the agency’s own site. On release day, swap the data pack.</div></div>'
    + '<div class="tablewrap"><table><thead><tr><th>Locked for every state</th><th>Owned by the state</th></tr></thead><tbody>'
    + '<tr><td>NAEP figures and their significance tests</td><td>Comparison sets (neighbors, peers the state chooses)</td></tr>'
    + '<tr><td>Wording rules: verbs follow tests, no ranks, no causal claims</td><td>State-test aggregates, with source and status</td></tr>'
    + '<tr><td>How missing and suppressed results are shown</td><td>Initiatives, with start year and grades served</td></tr>'
    + '<tr><td>Chart forms, intervals and the methods page</td><td>Its own statements, branding and contact details</td></tr>'
    + '<tr><td>The five safeguards that keep each test on its own scale</td><td>Which test is current, and where each change of test falls</td></tr></tbody></table></div></div>'
    + '<div class="card"><div class="eyebrow">Safeguards for state-test results</div><h2>A score means something only on its own scale</h2><p>Every state test is built on a different scale, with its own standards, and NAEP on another. None of them can be compared directly. So the kit allows one kind of statement about a state test: how it changed against its own past. Five rules hold that line, and each one is enforced by the kit and not left to the reader.</p><div class="tablewrap"><table><thead><tr><th>Rule</th><th>What it means</th><th>How the kit enforces it</th></tr></thead><tbody>'
    + '<tr><td><b>Two tests, two yardsticks</b></td><td>A state-test score or percentage is never set beside a NAEP one. Compare the direction of change within each test, never the levels.</td><td>The state-test panel draws change only, each test against its own base year. The draft checker marks a sentence that sets the two side by side “Not comparable”.</td></tr>'
    + '<tr><td><b>One scale at a time</b></td><td>One state’s test is never set beside another state’s. NAEP is the common yardstick across states.</td><td>The state file has no place for another state’s test results. Comparison sets hold NAEP jurisdictions only. The draft checker marks the sentence “Not comparable”.</td></tr>'
    + '<tr><td><b>A change of test is a break</b></td><td>A change of test, scale or cut score is a break. No line and no sentence crosses it. The state has one current test, and an earlier test appears only as closed history.</td><td>Change is computed only within one test. A flagged year is drawn unconnected. An undeclared change of test blocks the panel. The draft checker rejects a sentence that spans the break.</td></tr>'
    + '<tr><td><b>Strongest basis first</b></td><td>Sizes of change are compared only in standard deviation units, from a mean and standard deviation or from several cut scores. One percent-proficient figure is the weakest route and is labeled as such.</td><td>The panel names its basis and never says “diverging” on one cut score. ' + ST + ' is on one cut score today. The two stronger routes are specified and not yet built.</td></tr>'
    + '<tr><td><b>No conversions, no forecasts</b></td><td>The NCES mapping study is the bridge this kit uses between a state’s standard and the NAEP scale. It places a standard on the NAEP scale and does not convert scores. Research linkings that put group results on a NAEP-based scale are estimates for groups, and the kit does not use them.</td><td>The kit holds no conversion and no prediction. The draft checker rejects a sentence that makes one.</td></tr>'
    + '</tbody></table></div><p class="small muted">The results of these checks for ' + ST + ' are listed under <a href="#methods">Methods and data</a>. The same rules run on any statement a state adds to its file.</p></div>'
    + '<div class="card"><h2>How the pages map to the draft reporting structure</h2><p class="muted">The draft recommendation for NAEP reporting opens every edition with two headline reports and follows them with seven supporting reports. This prototype is its state edition.</p><div class="tablewrap"><table><thead><tr><th>Report</th><th>Question</th><th>Where it lives in this prototype</th></tr></thead><tbody>'
    + '<tr><td>1 &middot; Headline</td><td>Where do we stand?</td><td>Answer card on the <a href="#overview">Overview</a>, <a href="#states">Among the states</a></td></tr>'
    + '<tr><td>2 &middot; Headline</td><td>Is it changing?</td><td><a href="#trends">Trends</a></td></tr>'
    + '<tr><td>3</td><td>What does the score mean?</td><td>Achievement levels in <a href="#trends">Trends</a>; definitions in <a href="#methods">Methods and data</a></td></tr>'
    + '<tr><td>4</td><td>How does our own test compare?</td><td><a href="#explain">Explain the results</a>, check 1</td></tr>'
    + '<tr><td>5</td><td>Which students are furthest behind?</td><td><a href="#groups">Student groups</a></td></tr>'
    + '<tr><td>6</td><td>Where is attention most needed?</td><td>Percentiles in <a href="#trends">Trends</a>; significant gaps in <a href="#groups">Student groups</a></td></tr>'
    + '<tr><td>7</td><td>Compared to whom?</td><td>Comparison sets in <a href="#states">Among the states</a></td></tr>'
    + '<tr><td>8</td><td>Did what we did work?</td><td><a href="#explain">Explain the results</a>, checks 2 to 5</td></tr>'
    + '<tr><td>9</td><td>What can we say?</td><td><a href="#language">Suggested language</a> and the draft checker</td></tr></tbody></table></div></div>'
    + '<div class="grid2"><div class="card" style="margin-bottom:0"><h2>Working today</h2><table><tbody>'
    + '<tr><td>Data pull in the browser, no server</td><td>' + ST + ': ' + A.calls + ' calls, ' + A.failed + ' failed</td></tr>'
    + '<tr><td>Data pack</td><td>All four grade and subject combinations</td></tr>'
    + '<tr><td>Site engine</td><td>Eight pages from one configuration file</td></tr>'
    + '<tr><td>Answer card</td><td>One worded answer for each grade and subject, carried forward from the June Answer Card concept</td></tr>' + (fourOn() ? '<tr><td>Four-test summary</td><td>One figure across reading and mathematics, grades 4 and 8, always shown with the four tests behind it. The average, its margin and its verdict are this mock-up’s calculation. On a phone a short version shows first, with the full card one tap away. ' + ST + ' only for now</td></tr>' : '') + ''
    + '<tr><td>Language engine and draft checker</td><td>Verbs chosen by significance tests</td></tr>'
    + '<tr><td>Five explain-the-results checks</td><td>Computed in the page</td></tr>'
    + '<tr><td>Conformance check</td><td>Matches the NCES snapshots for all four combinations</td></tr>'
    + '<tr><td>Plain language first</td><td>Every page and every check opens with a worded answer. The chart follows</td></tr>'
    + '<tr><td>State-test safeguards</td><td>Checked on the state file at load, and in the draft checker</td></tr></tbody></table></div>'
    + '<div class="card" style="margin-bottom:0"><h2>Not built yet</h2><table><tbody>'
    + '<tr><td>Setup tool</td><td>Pick a state, pull, fill in, check, export</td></tr>'
    + '<tr><td>Aggregate scripts for the state file</td><td>Specified, not yet packaged. Then the mean-and-SD route and small-group suppression</td></tr>'
    + '<tr><td>A second state</td><td>To prove the swap</td></tr>'
    + '<tr><td>State confirmation of state-test figures</td><td>Currently marked unconfirmed</td></tr>'
    + '<tr><td>Deployment guide and model specification</td><td></td></tr></tbody></table></div></div>'
    + '<div class="card" style="margin-top:16px"><h2>Decisions still open</h2><table><tbody>'
    + '<tr><td><b>How far the explanations may go</b></td><td>Which of the five checks a state may publish as findings, and which stay internal working tools.</td></tr>'
    + '<tr><td><b>Who builds the data pack</b></td><td>A central build delivered under embargo, or a pull by each state after release. The kit supports both.</td></tr>'
    + '<tr><td><b>How free the state voice is</b></td><td>Free text that must pass the checker, or a fixed set of sentence templates.</td></tr>'
    + '<tr><td><b>When state-test figures may appear</b></td><td>Only after the state confirms them, or earlier with an “unconfirmed” label as in this prototype.</td></tr></tbody></table></div>'
    + '<div class="card"><h2>The state file</h2><p class="muted">This is ' + ST + '’s configuration, shortened. Changing it, and the data pack, is all it takes to produce another state’s edition.</p><pre><code>' + esc(JSON.stringify(cfg, null, 2)) + '</code></pre></div>';
};

/* ---------- frame, routing, events ---------- */
function frame(){
  const c0 = cell("G8M"), d = new Date(D.pulled);
  const bn = String(C.site.banner || ""), bm = /^(Mock-up|Prototype)\.\s*/.exec(bn), demo = C.demo !== false;
  $("proto").innerHTML = (bm || demo ? "<b>" + (bm ? bm[1] : "Mock-up") + "</b>" : "") + esc(bn.replace(/^(Mock-up|Prototype)\.\s*/, "") || "Not an official report.");
  const mt = $("mocktag"); if(mt) mt.hidden = !demo;
  const hm = C.site.home, hub = hm && /^(\.\.?\/|\/|https:\/\/)[^\s"'<>]*$/.test(hm.href || "") ? '<a class="home" href="' + esc(hm.href) + '">&larr; ' + esc(hm.label || "Back") + '</a>' : '';
  $("mast").innerHTML = hub + '<div class="eyebrow">State NAEP Microsite Kit &middot; ' + esc(C.site.publisher) + '</div><h1>' + esc(C.site.title) + '</h1><p>Reading and mathematics, grades 4 and 8, through ' + c0.latest + '. Next: ' + esc(C.nextRelease.label) + ', ' + esc(C.nextRelease.when) + '.</p>';
  $("foot").innerHTML = 'Data: NAEP Data Service, National Center for Education Statistics, retrieved ' + (isNaN(d) ? esc(D.pulled) : d.toISOString().slice(0, 10)) + '. Significance tests are taken from the service and are not recomputed.' + (fourOn() ? ' The four-test average on the Overview is the one exception: it is calculated in this mock-up.' : '') + ' State-test figures are from the sources named under Explain the results and are unconfirmed. ' + esc(C.site.banner);
}
function render(){
  const v = V[S.view] ? S.view : "overview";
  $("tabs").innerHTML = VIEWS.map(x => '<a href="#' + x[0] + '" class="' + (x[0] === v ? "on" : "") + '"' + (x[0] === v ? ' aria-current="page"' : "") + '>' + x[1] + '</a>').join("");
  S.grade = S.cell[1]; S.subj = S.cell[2];
  const lead = $("lead");
  if(lead){ let L = { key:"", html:"" };
    if(v === "overview" && K.overviewLead){ try { L = K.overviewLead(); } catch(err){ L = { key:"", html:"" }; } }
    if((lead.getAttribute("data-key") || "") !== L.key){ lead.innerHTML = L.html; lead.setAttribute("data-key", L.key); lead.parentNode.hidden = !L.html; } }
  $("bar").innerHTML = v === "kit" ? "" : seg("grade", [["4","Grade 4"],["8","Grade 8"]], "Grade") + seg("subj", [["M","Mathematics"],["R","Reading"]], "Subject");
  try { $("view").innerHTML = V[v](); }
  catch(err){ $("view").innerHTML = '<div class="card"><h2>This page could not be drawn</h2><p class="mono small">' + esc(err && err.stack || err) + '</p></div>'; window.__kitError = String(err && err.stack || err); }
}
function route(){ const h = (location.hash || "").replace(/^#/, ""); S.view = V[h] ? h : "overview"; render(); }
document.addEventListener("click", e => {
  const b = e.target.closest("[data-k]");
  if(b){ const k = b.getAttribute("data-k"), v = b.getAttribute("data-v"); S[k] = v;
    if(k === "grade" || k === "subj") S.cell = "G" + S.grade + S.subj;
    if(k === "cell" || k === "grade" || k === "subj") S.draft = null;
    render(); return; }
  const ft = e.target.closest("[data-ft]");
  if(ft){ /* phone only: swap the short four-test strip for the full card, or back, and start the reader at its top */
    S.ftFull = !S.ftFull; const el = $("ft4");
    ft.setAttribute("aria-expanded", S.ftFull ? "true" : "false"); ft.textContent = S.ftFull ? K.FT_LABEL.less : K.FT_LABEL.more;
    if(el){ el.setAttribute("view", S.ftFull ? "card" : "strip"); el.setAttribute("tabindex", "-1");
      window.scrollTo(0, Math.max(0, el.getBoundingClientRect().top + window.scrollY - 60));
      try { el.focus({preventScroll:true}); } catch(err){} }
    return; }
  const cp = e.target.closest("[data-copy]");
  if(cp){ const txt = cp.getAttribute("data-copy"), done = ok => { const o = cp.textContent; cp.textContent = ok ? "Copied" : "Select the text to copy"; setTimeout(() => { cp.textContent = "Copy"; }, 1600); };
    try { navigator.clipboard.writeText(txt).then(() => done(true), () => done(false)); } catch(err){ done(false); } }
});
document.addEventListener("input", e => { if(e.target && e.target.id === "draft"){ S.draft = e.target.value; $("flags").innerHTML = flagsHtml(S.draft); } });
window.addEventListener("hashchange", () => { route(); window.scrollTo(0, 0); });
/* crossing the phone width redraws the Overview, which picks the short four-test strip or the full card */
if(window.matchMedia){ const mq = window.matchMedia(K.PHONE), on = () => { if(S.view === "overview") render(); };
  if(mq.addEventListener) mq.addEventListener("change", on); else if(mq.addListener) mq.addListener(on); }
K.checkDraft = checkDraft; K.render = render;
frame(); route();
})();
