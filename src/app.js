/* State NAEP Microsite Kit: site engine (naep-state-kit/site@0.1). Reads window.NAEP_DATA and window.STATE_CONFIG. No network calls. */
(function(){
"use strict";
const D = window.NAEP_DATA, C = window.STATE_CONFIG;
const $ = id => document.getElementById(id);
if(!D || !C){ $("view").innerHTML = '<div class="card"><h2>Data pack or state config not found</h2><p>This page needs <code>naep-data.js</code> and <code>state-config.js</code> beside it.</p></div>'; return; }
const ST = C.state.name, CELLS = ["G4M","G8M","G4R","G8R"], MINUS = "−";
const VIEWS = [["overview","Overview"],["trends","Trends"],["groups","Student groups"],["states","Among the states"],["explain","Explain the results"],["language","Suggested language"],["methods","Methods and data"],["kit","The model"]];
const S = { view:"overview", cell:"G8M", stat:"mn", range:"2003", gvar:"SDRACE", dvar:"ECONDIS", fmt:"statements", iniStart:"2024", iniSpan:"K-3", draft:null, ftFull:false };
/* phone width, as in the style sheet, and the two labels of the button that swaps the four-test strip for the full card */
const PHONE = "(max-width:560px)", FT_LABEL = { more:"Show the full four-test summary", less:"Show the short version" };

/* ---------- formatting ---------- */
const esc = s => String(s).replace(/[&<>"]/g, m => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[m]));
const isP = p => Array.isArray(p);
const neg = (v, s) => (v < 0 && parseFloat(s) !== 0 ? MINUS : "") + s;
const r0 = v => neg(v, String(Math.round(Math.abs(v))));
const r1 = v => neg(v, (Math.round(Math.abs(v)*10)/10).toFixed(1));
const r2 = v => neg(v, (Math.round(Math.abs(v)*100)/100).toFixed(2));
const sg = (v, f) => { const s = f(Math.abs(v)); return parseFloat(s) === 0 ? s : (v < 0 ? MINUS : "+") + s; };
const sg0 = v => sg(v, x => String(Math.round(x)));
const sg1 = v => sg(v, x => (Math.round(x*10)/10).toFixed(1));
const sg2 = v => sg(v, x => (Math.round(x*100)/100).toFixed(2));
const pts = v => { const a = Math.abs(v); if(a < 0.5) return "less than 1 point"; const n = Math.round(a); return (v < 0 ? MINUS : "+") + n + (n === 1 ? " point" : " points"); };
const absPts = v => { const n = Math.round(Math.abs(v)); return n < 1 ? "less than 1 point" : n + (n === 1 ? " point" : " points"); };
const Cap = s => s.charAt(0).toUpperCase() + s.slice(1);

/* ---------- names ---------- */
const subjOf = k => k[2] === "M" ? "mathematics" : "reading";
const cellName = k => "grade " + k[1] + " " + subjOf(k);
const graders = k => k[1] === "4" ? "fourth-graders" : "eighth-graders";
const REL = {H:"higher than", L:"lower than", E:"not significantly different from"};
const RELS = {H:"Higher than", L:"Lower than", E:"Not significantly different from"};
const STATN = {mn:"Average score", ap:"At or above Proficient", bb:"Below Basic"};
const GV = {SDRACE:"Race and ethnicity", ECONDIS:"Economic status", GENDER:"Gender", IEP:"Disability", LEP:"English learners"};
const GL = {ECONDIS:{1:"Economically disadvantaged",2:"Not economically disadvantaged",3:"Information not available"}, IEP:{1:"Students with disabilities",2:"Students without disabilities"}, LEP:{1:"English learners",2:"Not English learners"}};
const GS = {SDRACE:{1:"White students",2:"Black students",3:"Hispanic students",4:"Asian/Pacific Islander students",5:"American Indian/Alaska Native students",6:"students of two or more races"}, ECONDIS:{1:"economically disadvantaged students",2:"students who are not economically disadvantaged",3:"students with no information on economic status"}, GENDER:{1:"male students",2:"female students"}, IEP:{1:"students with disabilities",2:"students without disabilities"}, LEP:{1:"English learners",2:"students who are not English learners"}};
const glab = (gv, id, dflt) => (GL[gv] && GL[gv][id]) || dflt;
const JN = {AL:"Alabama",AK:"Alaska",AZ:"Arizona",AR:"Arkansas",CA:"California",CO:"Colorado",CT:"Connecticut",DE:"Delaware",DC:"District of Columbia",DS:"DoDEA schools",FL:"Florida",GA:"Georgia",HI:"Hawaii",ID:"Idaho",IL:"Illinois",IN:"Indiana",IA:"Iowa",KS:"Kansas",KY:"Kentucky",LA:"Louisiana",ME:"Maine",MD:"Maryland",MA:"Massachusetts",MI:"Michigan",MN:"Minnesota",MS:"Mississippi",MO:"Missouri",MT:"Montana",NE:"Nebraska",NV:"Nevada",NH:"New Hampshire",NJ:"New Jersey",NM:"New Mexico",NY:"New York",NC:"North Carolina",ND:"North Dakota",OH:"Ohio",OK:"Oklahoma",OR:"Oregon",PA:"Pennsylvania",RI:"Rhode Island",SC:"South Carolina",SD:"South Dakota",TN:"Tennessee",TX:"Texas",UT:"Utah",VT:"Vermont",VA:"Virginia",WA:"Washington",WV:"West Virginia",WI:"Wisconsin",WY:"Wyoming",NP:"National public"};

/* ---------- data access ---------- */
const cell = k => D.cells[k || S.cell];
const at = (c, who, stat, y) => { const i = c.years.indexOf(String(y)); const a = c.t[who] && c.t[who][stat]; const p = (i >= 0 && a) ? a[i] : null; return isP(p) ? p : null; };
function series(c, who, stat, range){
  const out = [], a = (c.t[who] && c.t[who][stat]) || [];
  c.years.forEach((lab, i) => { const p = a[i]; if(!isP(p)) return; const x = parseInt(lab, 10); if(range === "2003" && x < 2003) return; out.push({x:x, y:p[0], se:p[1], label:lab, r2:/R/.test(lab)}); });
  const main = {}; out.forEach(d => { if(!d.r2) main[d.x] = 1; });
  return out.filter(d => !d.r2 || !main[d.x]).sort((p, q) => p.x - q.x);
}
function facts(k){
  const c = cell(k), L = c.latest, P = c.prior, Q = c.pre;
  const f = {k:k, c:c, L:L, P:P, Q:Q, st:at(c,"ST","mn",L), np:at(c,"NP","mn",L), stP:at(c,"ST","mn",P), stQ:at(c,"ST","mn",Q),
    vsNP:c.sj.mn.NP, vsP:c.sy.ST.mn[P], vsQ:c.sy.ST.mn[Q], ap:at(c,"ST","ap",L), apNP:at(c,"NP","ap",L), apVsNP:c.sj.ap.NP,
    bb:at(c,"ST","bb",L), cvnQ:c.cvn && c.cvn[Q], cvnP:c.cvn && c.cvn[P]};
  let h = 0, l = 0, e = 0;
  Object.keys(c.sj.mn).forEach(j => { if(j === "NP") return; const x = c.sj.mn[j]; if(x === "H") h++; else if(x === "L") l++; else if(x === "E") e++; });
  f.nH = h; f.nL = l; f.nE = e; f.nJ = h + l + e;
  return f;
}

/* ---------- language engine: every verb is chosen by a significance code from the data pack ---------- */
const chgWord = (x, y) => x[0] === "E" ? "No significant change since " + y : (x[0] === "H" ? "Higher" : "Lower") + " than in " + y + " (" + sg0(x[1]) + ")";
function sentences(k){
  const f = facts(k), nm = cellName(k), out = [], a = f.vsP, b = f.vsQ;
  out.push({id:"nation", use:"Against the nation", t:ST + "'s average " + nm + " score on the " + f.L + " Nation's Report Card was " + r0(f.st[0]) + ", " + REL[f.vsNP] + " the average for public schools nationwide (" + r0(f.np[0]) + ").",
    ev:ST + " " + r1(f.st[0]) + " (SE " + r1(f.st[1]) + "); national public " + r1(f.np[0]) + " (SE " + r1(f.np[1]) + "). Cross-jurisdiction test from the NAEP Data Service."});
  const ph = (x, y, v) => x[0] === "E" ? "not significantly different from " + y + " (" + v + ")" : (x[0] === "H" ? "higher" : "lower") + " than in " + y + " (" + v + ")";
  let tr;
  if(a[0] === b[0] && a[0] === "E") tr = "not significantly different from " + f.P + " (" + r0(f.stP[0]) + ") or " + f.Q + " (" + r0(f.stQ[0]) + ")";
  else if(a[0] === b[0]) tr = (a[0] === "H" ? "higher" : "lower") + " than in both " + f.P + " (" + r0(f.stP[0]) + ") and " + f.Q + " (" + r0(f.stQ[0]) + ")";
  else tr = ph(a, f.P, r0(f.stP[0])) + " and " + ph(b, f.Q, r0(f.stQ[0]));
  out.push({id:"trend", use:"Against its own past", t:"The " + f.L + " score was " + tr + ".",
    ev:"Change since " + f.P + ": " + sg1(a[1]) + ". Change since " + f.Q + ": " + sg1(b[1]) + ". Cross-year test from the NAEP Data Service."});
  if(f.cvnQ){
    const sc = f.cvnQ[0], nc = f.cvnQ[1], code = f.cvnQ[3], own = b[0] === "E" ? ", itself not statistically significant" : "";
    const t = code === "E"
      ? ST + "'s change since " + f.Q + " (" + pts(sc) + own + ") was not significantly different from the nation's (" + pts(nc) + ")."
      : "Since " + f.Q + ", " + ST + "'s score changed by " + pts(sc) + own + " and the nation's by " + pts(nc) + ". The difference between those two changes is statistically significant, " + (code === "H" ? "in" : "not in") + " " + ST + "'s favor.";
    out.push({id:"both", use:"Both at once", t:t, ev:ST + " change " + sg1(sc) + "; nation change " + sg1(nc) + "; difference " + sg1(f.cvnQ[2]) + ". Change-versus-change test from the NAEP Data Service."});
  }
  out.push({id:"levels", use:"Achievement levels", t:r0(f.ap[0]) + " percent of " + ST + " " + graders(k) + " performed at or above NAEP Proficient in " + subjOf(k) + ", " + REL[f.apVsNP] + " the percentage nationwide (" + r0(f.apNP[0]) + " percent). " + r0(f.bb[0]) + " percent performed below NAEP Basic.",
    ev:"At or above Proficient: " + ST + " " + r1(f.ap[0]) + " (SE " + r1(f.ap[1]) + "); national public " + r1(f.apNP[0]) + " (SE " + r1(f.apNP[1]) + "). Below Basic: " + r1(f.bb[0]) + " (SE " + r1(f.bb[1]) + ")."});
  out.push({id:"states", use:"Among the states", t:"Compared with the " + f.nJ + " other states and jurisdictions that took part, " + ST + "'s average was higher than " + f.nH + ", lower than " + f.nL + ", and not significantly different from " + f.nE + ".",
    ev:"Tests from the NAEP Data Service, with its adjustment for comparing many states at once. Jurisdictions include the District of Columbia and Department of Defense schools. No ranks are reported."});
  return out;
}
function groupSentences(k, gv){
  const c = cell(k), g = c.g[gv], out = []; if(!g) return out;
  const li = g.years.indexOf(c.latest), gy = (g.gy && g.gy[c.pre]) || [];
  (g.sv || []).forEach(p => {
    if(p[2] === "E") return;
    const ma = g.ST.mn[p[0]] && g.ST.mn[p[0]][li], mb = g.ST.mn[p[1]] && g.ST.mn[p[1]][li]; if(!isP(ma) || !isP(mb)) return;
    const hiA = p[3] >= 0, hi = GS[gv][hiA ? p[0] : p[1]], lo = GS[gv][hiA ? p[1] : p[0]], mh = hiA ? ma : mb, ml = hiA ? mb : ma;
    let t = Cap(hi) + " averaged " + r0(mh[0]) + " and " + lo + " averaged " + r0(ml[0]) + ", a statistically significant difference of " + absPts(p[3]) + ".";
    const m = gy.filter(q => q[0] === p[0] && q[1] === p[1])[0];
    if(m){ const flip = m[2]*m[3] < 0 && Math.abs(m[3]) >= 0.5, then = absPts(m[3]) + (flip ? " in favor of " + lo : "");
      t += m[5] === "E" ? " The gap was not significantly different from " + c.pre + " (" + then + ")." : " The gap was " + (flip || Math.abs(m[2]) > Math.abs(m[3]) ? "wider" : "narrower") + " than in " + c.pre + " (" + then + ")."; }
    out.push({id:"gap" + p[0] + p[1], use:GV[gv], gap:Math.abs(p[3]), t:t, ev:"Differences are computed from unrounded scores. Tests from the NAEP Data Service."});
  });
  return out.sort((x, y) => y.gap - x.gap);
}
function bullet(k){
  const f = facts(k), w = x => x[0] === "E" ? "no significant change since " : (x[0] === "H" ? "higher than in " : "lower than in ");
  return Cap(cellName(k)) + ": " + r0(f.st[0]) + ", " + REL[f.vsNP] + " the nation (" + r0(f.np[0]) + "); " + w(f.vsP) + f.P + "; " + w(f.vsQ) + f.Q + ".";
}

const lcFirst = s => s.charAt(0).toLowerCase() + s.slice(1);
const listAnd = a => a.length > 2 ? a.slice(0, -1).join(", ") + " and " + a[a.length - 1] : a.join(" and ");
function peerSentence(k, p){ /* one tested sentence for a comparison set the state named in its configuration file */
  const c = cell(k), all = c.all.mn, grp = {H:[], L:[], E:[]};
  (p.members || []).forEach(j => { const code = c.sj.mn[j]; if(isP(all[j]) && grp[code]) grp[code].push(JN[j]); });
  const of = a => (a.length === 1 ? "that of " : "those of ") + listAnd(a), parts = [];
  if(grp.H.length) parts.push("higher than " + of(grp.H));
  if(grp.L.length) parts.push("lower than " + of(grp.L));
  if(grp.E.length) parts.push("not significantly different from " + of(grp.E));
  if(!parts.length) return null;
  const body = parts.length === 3 ? parts[0] + ", " + parts[1] + ", and " + parts[2] : parts.join(", and ");
  return {id:"peers-" + p.id, use:p.label, t:"Among " + lcFirst(p.label) + ", " + ST + "'s average was " + body + ".",
    ev:"Comparison set named by the state in its configuration file. Tests from the NAEP Data Service, with its adjustment for comparing many states at once."};
}

function contract(){ /* checks the state file must pass before any state-test figure is drawn. A failed check marked blocks stops the cross-program panel. */
  const T = C.stateTest || {}, P = T.programs || {}, out = [], add = (id, label, ok, why, blocks) => out.push({id:id, label:label, ok:!!ok, why:why, blocks:!!blocks});
  const cells = Object.keys(T.series || {}), sorted = k => (T.series[k] || []).slice().sort((a, b) => a.y - b.y), rows = [].concat.apply([], cells.map(sorted));
  const noProg = rows.filter(d => !P[d.prog]).length;
  add("program", "Every state-test figure names its test", rows.length && !noProg, noProg ? noProg + " state-test figures name a test that the file does not declare." : rows.length + " figures, each tied to one of " + Object.keys(P).length + " declared tests.", true);
  const curBad = cells.filter(k => { const a = sorted(k); return !a.length || a[a.length - 1].prog !== T.current; });
  add("current", "One current test", !!P[T.current] && !curBad.length, !P[T.current] ? "The file does not name a current test." : curBad.length ? "The latest figure is not on the current test for " + curBad.join(", ") + "." : P[T.current].name + " is the current test, and the latest figure in every grade and subject is on it.", true);
  const regs = (T.regimes || []).map(r => r.year); let sw = 0, swBad = 0;
  cells.forEach(k => { const a = sorted(k); for(let i = 1; i < a.length; i++) if(a[i].prog !== a[i - 1].prog){ sw++; if(regs.indexOf(a[i].y) < 0) swBad++; } });
  add("break", "Every change of test is declared as a break", !swBad, swBad ? swBad + " changes of test are not declared as a break, so a trend could cross them." : sw + " changes of test across the series, each declared as a break. No change is computed across one.", true);
  let baseBad = 0; cells.forEach(k => { const a = sorted(k); Object.keys(P).forEach(p => { const r = a.filter(d => d.prog === p); if(r.length && P[p].baseYear != null && r.filter(d => d.y === P[p].baseYear).length !== 1) baseBad++; }); });
  add("base", "Each test has its own base year", !baseBad, baseBad ? baseBad + " series lack a figure for their test’s base year." : "Change is measured from each test’s own base year, and only on that test.", true);
  const flagBad = rows.filter(d => d.flag && !(T.flags || {})[d.flag]).length, nFlag = rows.filter(d => d.flag).length;
  add("flag", "Every flagged year says why", !flagBad, flagBad ? flagBad + " flagged figures carry no explanation." : nFlag + " flagged figures, each explained and drawn unconnected.", true);
  const peersBad = [].concat.apply([], (C.peers || []).map(p => (p.members || []).filter(j => !JN[j] || j === "NP")));
  add("peers", "Comparisons between states use NAEP only", !peersBad.length, peersBad.length ? "A comparison set names something that is not a NAEP jurisdiction: " + peersBad.join(", ") + "." : "Comparison sets hold NAEP jurisdictions only. The state file has no place for another state’s test results.", false);
  add("status", "State-test figures carry a source and a status", !!(T.status && (T.sources || []).length), T.status ? "Status: " + T.status + ". " + (T.sources || []).length + " sources named." : "No status declared.", false);
  return out;
}

/* ---------- chart primitives ---------- */
const BLUE = "#2E5EAA", GOLD = "#B9780F", INK = "#16213A", SLATE = "#566180", BRICK = "#C0562F";
const ticks = (a, b, step) => { const o = []; for(let t = Math.ceil(a/step - 1e-9)*step; t <= b + 1e-9; t += step) o.push(+t.toFixed(6)); return o; };
const pathOf = p => p.map((q, i) => (i ? "L" : "M") + q[0].toFixed(1) + "," + q[1].toFixed(1)).join("");
function chart(o){
  const w = o.w || 720, h = o.h || 300, ml = o.ml == null ? 46 : o.ml, mr = o.mr == null ? 104 : o.mr, mt = o.mt == null ? 16 : o.mt, mb = o.mb == null ? 30 : o.mb;
  const sx = v => ml + (v - o.x[0])/(o.x[1] - o.x[0])*(w - ml - mr), sy = v => h - mb - (v - o.y[0])/(o.y[1] - o.y[0])*(h - mt - mb);
  let g = "";
  (o.yt || []).forEach(t => { g += '<line class="grid" x1="' + ml + '" x2="' + (w - mr) + '" y1="' + sy(t).toFixed(1) + '" y2="' + sy(t).toFixed(1) + '"/><text class="ax" text-anchor="end" x="' + (ml - 8) + '" y="' + (sy(t) + 4).toFixed(1) + '">' + (o.yf ? o.yf(t) : t) + '</text>'; });
  (o.xt || []).forEach(t => { g += '<text class="ax" text-anchor="middle" x="' + sx(t).toFixed(1) + '" y="' + (h - mb + 18) + '">' + (o.xf ? o.xf(t) : t) + '</text>'; });
  return '<svg class="chart" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(o.label || "Chart") + '">' + g + o.body(sx, sy, {w:w, h:h, ml:ml, mr:mr, mt:mt, mb:mb}) + '</svg>';
}
const dot = (x, y, r, fill, stroke, tip, sw) => '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r + '" fill="' + fill + '" stroke="' + (stroke || "#fff") + '" stroke-width="' + (sw || 2) + '"/>' + (tip ? '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="13" fill="transparent" data-tip="' + esc(tip) + '"/>' : "");
const yy = t => "’" + String(t).slice(2);
function endLabels(items, x, minGap){ /* items: [{y, text, color, from:[x,y]}] nudged apart vertically; text stays in ink, a swatch carries identity */
  const a = items.slice().sort((p, q) => p.y - q.y);
  for(let i = 1; i < a.length; i++) if(a[i].y - a[i-1].y < minGap){ const mid = (a[i].y + a[i-1].y)/2; a[i-1].y = mid - minGap/2; a[i].y = mid + minGap/2; }
  for(let i = 1; i < a.length; i++) if(a[i].y - a[i-1].y < minGap) a[i].y = a[i-1].y + minGap;
  return a.map(d => (d.from ? '<line x1="' + (d.from[0] + 8).toFixed(1) + '" y1="' + d.from[1].toFixed(1) + '" x2="' + (x - 3) + '" y2="' + d.y.toFixed(1) + '" stroke="' + (d.color || INK) + '" stroke-width="1" stroke-dasharray="2 3" opacity=".6"/>' : "") + '<circle cx="' + (x + 4) + '" cy="' + d.y.toFixed(1) + '" r="4" fill="' + (d.color || INK) + '"/><text class="lab" x="' + (x + 13) + '" y="' + (d.y + 4).toFixed(1) + '">' + esc(d.text) + '</text>').join("");
}

/* ---------- tooltip ---------- */
const tipEl = $("tip");
document.addEventListener("mousemove", e => {
  const t = e.target.closest && e.target.closest("[data-tip]");
  if(!t){ tipEl.style.display = "none"; return; }
  tipEl.innerHTML = t.getAttribute("data-tip"); tipEl.style.display = "block";
  const w = tipEl.offsetWidth, x = Math.min(window.innerWidth - w - 10, e.clientX + 14);
  tipEl.style.left = Math.max(6, x) + "px"; tipEl.style.top = (e.clientY + 16) + "px";
});
document.addEventListener("mouseleave", () => { tipEl.style.display = "none"; });

/* ---------- shared UI ---------- */
const seg = (key, opts, lab) => (lab ? '<span class="seglab">' + lab + '</span>' : "") + '<span class="seg" role="group">' + opts.map(o => '<button type="button" data-k="' + key + '" data-v="' + o[0] + '" class="' + (String(S[key]) === String(o[0]) ? "on" : "") + '" aria-pressed="' + (String(S[key]) === String(o[0])) + '">' + o[1] + '</button>').join("") + '</span>';
const chip = (txt, cls) => '<span class="chip ' + (cls || "") + '">' + txt + '</span>';
const sigChip = (x, y) => chip(chgWord(x, y), x[0] === "E" ? "" : "sig");
const copyBtn = txt => '<button type="button" class="btn" data-copy="' + esc(txt) + '">Copy</button>';
const stmt = s => '<div class="stmt"><div class="row"><div><div class="eyebrow">' + esc(s.use) + '</div><div class="t">' + esc(s.t) + '</div></div>' + copyBtn(s.t) + '</div><div class="ev">' + esc(s.ev) + '</div></div>';

const V = {};
window.__kit = {D:D, C:C, S:S, V:V, PHONE:PHONE, FT_LABEL:FT_LABEL, facts:facts, sentences:sentences, groupSentences:groupSentences, bullet:bullet, peerSentence:peerSentence, contract:contract, series:series, at:at, cell:cell, chart:chart, ticks:ticks, pathOf:pathOf, dot:dot, yy:yy, endLabels:endLabels, seg:seg, chip:chip, sigChip:sigChip, copyBtn:copyBtn, stmt:stmt, chgWord:chgWord,
  esc:esc, isP:isP, r0:r0, r1:r1, r2:r2, sg0:sg0, sg1:sg1, sg2:sg2, pts:pts, absPts:absPts, Cap:Cap, subjOf:subjOf, cellName:cellName, graders:graders, REL:REL, RELS:RELS, STATN:STATN, GV:GV, GS:GS, glab:glab, JN:JN, ST:ST, CELLS:CELLS, VIEWS:VIEWS, MINUS:MINUS, BLUE:BLUE, GOLD:GOLD, INK:INK, SLATE:SLATE, BRICK:BRICK, $:$};
})();
