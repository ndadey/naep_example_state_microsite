/* View: explain the results. Five procedures a state can run before it explains a result. */
(function(){
"use strict";
const K = window.__kit; if(!K) return;
const {D, C, S, V, at, cell, chart, ticks, pathOf, dot, endLabels, seg, chip, esc, isP, r0, r1, r2, sg0, sg1, sg2, Cap, subjOf, cellName, GV, glab, ST, CELLS, BLUE, GOLD, INK, SLATE, BRICK, MINUS, contract} = K;

function probit(p){ /* inverse normal CDF (Acklam's rational approximation) */
  const a = [-3.969683028665376e+01, 2.209460984245205e+02, -2.759285104469687e+02, 1.383577518672690e+02, -3.066479806614716e+01, 2.506628277459239e+00],
    b = [-5.447609879822406e+01, 1.615858368580409e+02, -1.556989798598866e+02, 6.680131188771972e+01, -1.328068155288572e+01],
    c = [-7.784894002430293e-03, -3.223964580411365e-01, -2.400758277161838e+00, -2.549732539343734e+00, 4.374664141464968e+00, 2.938163982698783e+00],
    d = [7.784695709041462e-03, 3.224671290700398e-01, 2.445134137142996e+00, 3.754408661907416e+00];
  let q, r;
  if(p < 0.02425){ q = Math.sqrt(-2*Math.log(p)); return (((((c[0]*q + c[1])*q + c[2])*q + c[3])*q + c[4])*q + c[5])/((((d[0]*q + d[1])*q + d[2])*q + d[3])*q + 1); }
  if(p <= 1 - 0.02425){ q = p - 0.5; r = q*q; return (((((a[0]*r + a[1])*r + a[2])*r + a[3])*r + a[4])*r + a[5])*q/(((((b[0]*r + b[1])*r + b[2])*r + b[3])*r + b[4])*r + 1); }
  q = Math.sqrt(-2*Math.log(1 - p)); return -(((((c[0]*q + c[1])*q + c[2])*q + c[3])*q + c[4])*q + c[5])/((((d[0]*q + d[1])*q + d[2])*q + d[3])*q + 1);
}
K.probit = probit;
const card = (n, q, needs, body) => `<div class="card"><div class="proc"><div class="n">${n}</div><div style="min-width:0"><h2>${q}</h2><div class="needs">${needs}</div>${body}</div></div></div>`;
const NAEPONLY = chip("Needs only the NAEP data pack", "ok"), LIVE = chip("Computed in this page"), KITTEST = chip("Margin test computed by the kit, not by NCES");

/* 1. cross-program trend comparison. One test at a time: the current test first, an earlier test only as closed history behind a hard break. */
const zAt = (arr, y) => arr.filter(d => d.x === y)[0];
function changeSeries(c, rows, B){ /* change since B in standard deviation units, each test against its own base year */
  const m0 = at(c, "ST", "mn", B), sd0 = at(c, "ST", "sd", B), b0 = rows.filter(d => d.y === B)[0];
  if(!m0 || !sd0 || !b0) return null;
  const last = rows[rows.length - 1].y, z0 = probit(b0.p/100);
  const np = c.years.filter(l => /^\d{4}$/.test(l)).map(Number).filter(y => y >= B && y <= last).map(y => { const m = at(c, "ST", "mn", y); return m ? {x:y, m:m, z:(m[0] - m0[0])/sd0[0], ci:y === B ? 0 : 1.96*Math.sqrt(m[1]*m[1] + m0[1]*m0[1])/sd0[0]} : null; }).filter(Boolean);
  return {B:B, last:last, sd0:sd0[0], np:np, sp:rows.map(d => ({x:d.y, z:probit(d.p/100) - z0, p:d.p, flag:d.flag}))};
}
function figTable(T, rows, note){
  return `<div class="tablewrap"><table><thead><tr><th>Spring</th><th class="num">${esc(T.metric)}</th><th>Note</th></tr></thead><tbody>${rows.map((d, i) => `<tr><td>${d.y}</td><td class="num">${r1(d.p)}%</td><td>${d.flag ? esc(T.flags[d.flag]) : (i === 0 && note ? esc(note) : "")}</td></tr>`).join("")}</tbody></table></div>`;
}
function compareBlock(k, c, T, pid, rows, stopYear){ /* NAEP and ONE state test, each as change since that test's base year. stopYear draws the break that closes the series. */
  const prog = T.programs[pid], B = prog.baseYear || rows[0].y, cs = changeSeries(c, rows, B), nm = cellName(k);
  if(!cs || cs.np.length < 2) return `<p class="muted">NAEP has no ${B} result for ${ST}, so change on ${esc(prog.name)} cannot be set beside change on NAEP over the same years.</p>`;
  const np = cs.np, sp = cs.sp, zs = np.map(d => d.z - d.ci).concat(np.map(d => d.z + d.ci), sp.map(d => d.z));
  const y0 = Math.floor((Math.min.apply(null, zs) - 0.03)*10)/10, y1 = Math.ceil((Math.max.apply(null, zs) + 0.03)*10)/10, xEnd = cs.last + (stopYear ? 1.1 : 0.6);
  const xt = np.map(d => d.x).concat(sp.map(d => d.x)).filter((y, i, a) => a.indexOf(y) === i).sort();
  const ch = chart({w:760, h:320, mr:150, x:[B - 0.5, xEnd], y:[y0, y1], yt:ticks(y0, y1, 0.1), xt:xt, yf:t => sg1(t), label:`Change since ${B} in standard deviation units, NAEP and ${prog.name}, ${nm}`,
    body:(sx, sy, m) => {
      let s = `<line x1="${m.ml}" x2="${m.w - m.mr}" y1="${sy(0)}" y2="${sy(0)}" stroke="${SLATE}" stroke-width="1"/>`;
      if(stopYear){ const xr = sx(stopYear - 0.5); s += `<rect x="${xr}" y="${m.mt}" width="${m.w - m.mr - xr}" height="${m.h - m.mb - m.mt}" fill="#F7E6DE" opacity=".75"/><line x1="${xr}" x2="${xr}" y1="${m.mt}" y2="${m.h - m.mb}" stroke="${BRICK}" stroke-width="2" stroke-dasharray="4 3"/><text transform="rotate(-90 ${xr + 17} ${m.h - m.mb - 8})" x="${xr + 17}" y="${m.h - m.mb - 8}" class="ax" style="fill:#7A3418">Hard break: new test from ${stopYear}</text>`; }
      np.forEach(d => { if(d.ci){ const x = sx(d.x), a = sy(d.z - d.ci), b = sy(d.z + d.ci); s += `<g stroke="${BLUE}" stroke-width="2" opacity=".45"><line x1="${x}" x2="${x}" y1="${a}" y2="${b}"/><line x1="${x - 5}" x2="${x + 5}" y1="${a}" y2="${a}"/><line x1="${x - 5}" x2="${x + 5}" y1="${b}" y2="${b}"/></g>`; } });
      s += `<path d="${pathOf(np.map(d => [sx(d.x), sy(d.z)]))}" fill="none" stroke="${BLUE}" stroke-width="2.5"/>`;
      const solid = sp.filter(d => !d.flag);
      s += `<path d="${pathOf(solid.map(d => [sx(d.x), sy(d.z)]))}" fill="none" stroke="${BRICK}" stroke-width="2.5"/>`;
      np.forEach(d => { s += dot(sx(d.x), sy(d.z), 5, BLUE, "#fff", `NAEP ${d.x}: ${sg2(d.z)} SD` + (d.ci ? ` (95% interval ${sg2(d.z - d.ci)} to ${sg2(d.z + d.ci)})` : " (base year)"), 2); });
      sp.forEach(d => { s += dot(sx(d.x), sy(d.z), 5, d.flag ? "#fff" : BRICK, d.flag ? BRICK : "#fff", `${esc(prog.name)} ${d.x}: ${r1(d.p)}% at or above Proficient, ${sg2(d.z)} SD since ${B}` + (d.flag ? "<br>" + esc(T.flags[d.flag]) + " Not connected to the line." : ""), 2); });
      const ln = np[np.length - 1], ls = solid[solid.length - 1];
      return s + endLabels([{y:sy(ln.z), text:"NAEP", color:BLUE}, {y:sy(ls.z), text:prog.short, color:BRICK}], m.w - m.mr + 8, 17); }});
  let rws = "";
  for(let i = 1; i < np.length; i++){
    const a = np[i - 1], b = np[i], sa = zAt(sp, a.x), sb = zAt(sp, b.x), dn = b.z - a.z, ci = i === 1 ? b.ci : 1.96*Math.sqrt(b.m[1]*b.m[1] + a.m[1]*a.m[1])/cs.sd0;
    const head = `<tr><td>${a.x} to ${b.x}</td><td class="num">${sg2(dn)} <span class="muted">(&plusmn;${r2(ci)})</span></td>`;
    if(!sa || !sb){ rws += `${head}<td class="num"></td><td>${chip("Not comparable", "warn")}</td><td>The state file has no ${esc(prog.name)} figure for one of these years.</td></tr>`; continue; }
    const ds = sb.z - sa.z, fl = sb.flag || sa.flag, same = Math.abs(ds - dn) <= ci;
    rws += `${head}<td class="num">${sg2(ds)}</td><td>${fl ? chip("Not comparable", "warn") : same ? chip("Consistent", "ok") : chip("Outside the margin", "warn")}</td><td>${fl ? esc(T.flags[fl]) : same ? "The state-test change falls inside NAEP’s margin of error." : "The state-test change falls outside NAEP’s margin of error. On one cut score that is a prompt to check with means and standard deviations, not a finding."}</td></tr>`;
  }
  const n1 = np[1], s1 = zAt(sp, n1.x), same1 = s1 && Math.abs(s1.z - n1.z) <= n1.ci;
  const lede = s1 && !s1.flag ? `Between ${B} and ${n1.x}, NAEP and ${esc(prog.name)} ${same1 ? "moved together" : "differed by more than NAEP’s margin of error"} for ${ST} ${nm}: NAEP changed by ${sg2(n1.z)} standard deviations and ${esc(prog.name)} by ${sg2(s1.z)}${same1 ? ", a difference within NAEP’s margin of error" : ""}.` : "";
  return `${lede ? `<p>${lede}</p>` : ""}
    <p class="small muted" style="margin-bottom:2px">Change since ${B}, in standard deviations of student scores, each test against its own ${B} result. ${esc(T.subjectMap[k[2]])} on ${esc(prog.name)}, ${subjOf(k)} on NAEP, grade ${k[1]}.</p>${ch}
    <div class="legend"><span><i style="width:18px;height:3px;background:${BLUE}"></i>NAEP, with 95% interval</span><span><i style="width:18px;height:3px;background:${BRICK}"></i>${esc(prog.name)}</span><span><i style="width:10px;height:10px;border-radius:50%;border:2px solid ${BRICK};background:#fff"></i>Flagged year: tested population changed. Not connected</span></div>
    <div class="tablewrap"><table><thead><tr><th>Period</th><th class="num">NAEP change (SD)</th><th class="num">${esc(prog.short)} change (SD)</th><th>Reading</th><th>Why</th></tr></thead><tbody>${rws}</tbody></table></div>
    <p class="small muted">The reading counts NAEP’s sampling error only. State-test results are treated as a full count of students, so this is a screen for large discrepancies and not a formal test. On one cut score the panel never says “diverging”. That word is kept for a comparison of means and standard deviations.</p>`;
}
function xprog(){
  const k = S.cell, c = cell(k), T = C.stateTest || {}, ser = ((T.series && T.series[k]) || []).slice().sort((a, b) => a.y - b.y), nr = C.nextRelease;
  const tmpl = `<h3>What the state supplies</h3><pre><code>state_test_aggregates.csv
year, program, grade, subject, n_tested, pct_tested, pct_proficient, mean_scale, sd_scale, flag</code></pre><p class="small muted">Aggregates only: no student records leave the agency. Mean and standard deviation are optional. When they are missing, the comparison works from percent proficient. A flag marks any year whose tested population or test changed.</p><p class="small muted"><b>Where the file comes from.</b> The agency computes these aggregates from its own student file. A script for that step is specified and not yet packaged. Percent tested and the flag are entered by the state.</p>`;
  const Q1 = "Does the state test tell the same story as NAEP?";
  if(!ser.length) return card(1, Q1, chip("Needs the state's aggregate file", "warn"), `<div class="note">Awaiting the state's aggregate file. Nothing is drawn until the state supplies it.</div>${tmpl}`);
  const bad = contract().filter(x => x.blocks && !x.ok);
  if(bad.length) return card(1, Q1, chip("Blocked by a safeguard", "warn"), `<div class="note brick"><b>Not drawn.</b> The state file breaks a safeguard, so no state-test figure is shown. ${bad.map(x => esc(x.why)).join(" ")}</div>${tmpl}`);
  const P = T.programs, curId = T.current, cur = P[curId], curRows = ser.filter(d => d.prog === curId), first = curRows[0], L = +c.latest;
  const breaks = (T.regimes || []).map(r => r.year).sort(), reg = (T.regimes || []).filter(r => r.year === first.y)[0];
  const hist = Object.keys(P).filter(p => p !== curId).map(p => ({id:p, rows:ser.filter(d => d.prog === p)})).filter(h => h.rows.length);
  const unconf = T.status !== "confirmed" ? `<div class="note brick"><b>State-test figures are unconfirmed.</b> ${esc(T.statusNote)} Sources: ${(T.sources || []).map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a>`).join("; ")}.</div>` : "";
  let lede, curBody;
  if(curRows.filter(d => !d.flag).length < 2){
    const mis = (first.y - L) % 2 !== 0;
    lede = `${ST}’s current state test is ${esc(cur.name)}, first given statewide in ${first.y}. The state file holds one ${esc(cur.name)} year for this grade, so there is no change by grade yet to set beside NAEP.`;
    curBody = figTable(T, curRows, reg ? reg.note : "") + (cur.note ? `<p class="small" style="margin-top:8px"><b>Since then.</b> ${esc(cur.note)}${cur.noteSource && /^https:\/\//.test(cur.noteSource.url) ? ` Source: <a href="${esc(cur.noteSource.url)}" target="_blank" rel="noopener">${esc(cur.noteSource.label)}</a>.` : ""}</p>` : "") + `<div class="note blue"><b>What comes next.</b> NAEP’s next results, for ${L + 2}, are due ${esc(nr.when)}. ${mis ? `NAEP has no ${first.y} result, so its ${L} to ${L + 2} change can sit beside ${esc(cur.name)}’s change from ${first.y} only with that mismatch stated. The first matching period starts in ${L + 2}.` : `Once ${esc(cur.name)} has a second year, its change from ${first.y} is drawn here beside NAEP’s.`}</div>`;
  } else {
    lede = `${ST}’s current state test is ${esc(cur.name)}, with results from ${first.y}. Its change is set beside NAEP’s below, each test against its own past.`;
    curBody = compareBlock(k, c, T, curId, curRows, null) + figTable(T, curRows, reg ? reg.note : "");
  }
  const histHtml = hist.map(h => { const hp = P[h.id], a = h.rows[0].y, b = h.rows[h.rows.length - 1].y, stop = breaks.filter(y => y > b)[0] || b + 1;
    return `<div class="brk"><span>Hard break: change of test in ${stop}</span></div>
    <h3 style="margin-top:0">Earlier test, closed: ${esc(hp.name)}, ${a} to ${b}</h3>
    <p class="small muted">History only. ${esc(hp.name)} and ${esc(cur.name)} are built on different scales, so nothing below carries forward and no figure here is set beside a ${esc(cur.name)} figure.</p>
    ${compareBlock(k, c, T, h.id, h.rows, stop)}
    <h3>${esc(hp.name)} figures used</h3>${figTable(T, h.rows, "")}`; }).join("");
  return card(1, Q1, chip("Needs the state's aggregate file", "warn") + chip("Aggregate script: specified, not yet packaged") + chip("Basis: one cut score, the weakest of three", "warn") + LIVE,
    `<p class="lede">${lede}</p>${unconf}
    <h3>Current test: ${esc(cur.name)}</h3>${curBody}
    ${histHtml}
    <div class="note"><b>What this panel will not do.</b> A score means something only on its own scale. So the panel never sets a state-test score or percentage beside a NAEP one, never compares ${ST}’s test with another state’s, never carries a line or a change across a change of test, and never converts one test’s results into the other’s. It compares the direction and size of change within each test, in standard deviation units. <a href="#kit">The model</a> lists these safeguards and how each is enforced.</div>
    <h3>How to read it</h3><p>Percent proficient on two tests cannot be set side by side, because each test sets its own bar. Trends can be compared once both are expressed as change in standard-deviation units. NAEP uses its average and standard deviation. For the state test this page uses an inverse-normal transform of percent proficient: the change in the normal deviate of the share of students at or above the cut score. With a single cut score that is the simplest case of the scale-invariant effect size in Ho (2007). It assumes roughly normal scores, the same spread in both years, and a cut score that does not move. Where a state supplies its mean and standard deviation, or percentages at several achievement levels, this page will use them in place of the single cut score. That route is specified and not yet built. Some difference between the two tests is to be expected, because they cover different content, are given at different times of year, and carry different stakes.${k[2] === "R" ? " NAEP reading is compared with the state’s English language arts test, which covers more than reading." : ""}</p>
    ${tmpl}`);
}

/* 2. smallest detectable change */
function mdc(){
  const k = S.cell;
  const mk = which => { const rows = CELLS.map(ck => { const cc = cell(ck), Y = cc[which], a = at(cc, "ST", "mn", cc.latest), b = at(cc, "ST", "mn", Y), n1 = at(cc, "NP", "mn", cc.latest), n0 = at(cc, "NP", "mn", Y), x = cc.sy.ST.mn[Y];
      return {ck:ck, Y:Y, m:1.96*Math.sqrt(a[1]*a[1] + b[1]*b[1]), mn:1.96*Math.sqrt(n1[1]*n1[1] + n0[1]*n0[1]), ch:x[1], code:x[0]}; });
    const M = Math.ceil(Math.max.apply(null, rows.map(r => Math.max(r.m, Math.abs(r.ch)))) + 1), w = 370, lw = 122, RH = 34, h = rows.length*RH + 30, sx = v => lw + (v + M)/(2*M)*(w - lw - 14);
    let s = `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Observed change and smallest detectable change since ${rows[0].Y}">`;
    ticks(-M, M, M > 8 ? 4 : 2).forEach(t => { s += `<text class="ax" text-anchor="middle" x="${sx(t)}" y="${h - 8}">${sg0(t)}</text>`; });
    s += `<line x1="${sx(0)}" x2="${sx(0)}" y1="2" y2="${h - 24}" stroke="${SLATE}"/>`;
    rows.forEach((r, i) => { const y = i*RH + RH/2;
      s += `<text x="${lw - 10}" y="${y + 4}" text-anchor="end" style="font-size:12px;fill:${INK};font-weight:${r.ck === k ? 700 : 500}">${Cap(cellName(r.ck)).replace("mathematics", "math")}</text><rect x="${sx(-r.m)}" y="${y - 8}" width="${sx(r.m) - sx(-r.m)}" height="16" rx="4" fill="#DDE3EC" data-tip="A change between ${MINUS}${r1(r.m)} and +${r1(r.m)} points cannot be told apart from sampling error"/>` + dot(sx(r.ch), y, 6, r.code === "E" ? "#fff" : BLUE, r.code === "E" ? BLUE : "#fff", `${Cap(cellName(r.ck))}: ${sg1(r.ch)} since ${r.Y}. ${r.code === "E" ? "Not statistically significant" : "Statistically significant"} (NAEP Data Service)`, 2); });
    return {svg:s + "</svg>", rows:rows}; };
  const A = mk("prior"), B = mk("pre"), me = A.rows.filter(r => r.ck === k)[0];
  return card(2, "Is the change bigger than NAEP can detect in this state?", NAEPONLY + LIVE,
    `<p class="lede">For ${cellName(k)}, a change since ${me.Y} smaller than about ${r1(me.m)} points cannot be told apart from sampling error. The observed change was ${sg1(me.ch)}, which is ${Math.abs(me.ch) <= me.m ? "inside" : "outside"} that range.</p>
    <div class="grid2"><div><h3 style="margin-top:4px">Change since ${A.rows[0].Y}</h3>${A.svg}</div><div><h3 style="margin-top:4px">Change since ${B.rows[0].Y}</h3>${B.svg}</div></div>
    <div class="legend"><span><i style="width:22px;height:10px;border-radius:3px;background:#DDE3EC"></i>Too small to detect in ${ST}</span><span><i style="width:10px;height:10px;border-radius:50%;background:${BLUE}"></i>Observed change, significant</span><span><i style="width:10px;height:10px;border-radius:50%;border:2px solid ${BLUE};background:#fff"></i>Observed change, not significant</span></div>
    <h3>How to read it</h3><p>NAEP tests a sample of students in each state, so small movements are expected even when nothing has changed. The band is about twice the standard error of the difference between two years. For the nation the same band is about ${r1(me.mn)} points, because the national sample is far larger. The filled and open dots use the significance test from the NAEP Data Service; the band is a planning number the kit computes from published standard errors.</p>`);
}

/* 3. composition: within-group change versus change in the mix of students */
function decomp(c, gv){
  const g = c.g[gv], i0 = g.years.indexOf(c.pre), i1 = g.years.indexOf(c.latest), tot = c.sy.ST.mn[c.pre][1], M = (at(c, "ST", "mn", c.pre)[0] + at(c, "ST", "mn", c.latest)[0])/2;
  let within = 0, between = 0; const skipped = [];
  g.cats.forEach(ct => { const id = ct[0], pick = (o, i) => o && o[id] ? o[id][i] : null, m0 = pick(g.ST.mn, i0), m1 = pick(g.ST.mn, i1), s0 = pick(g.ST.rp, i0), s1 = pick(g.ST.rp, i1);
    if(isP(m0) && isP(m1) && isP(s0) && isP(s1)){ within += (s0[0] + s1[0])/200*(m1[0] - m0[0]); between += ((m0[0] + m1[0])/2 - M)*(s1[0] - s0[0])/100; }
    else if(isP(s0) || isP(s1) || isP(m0) || isP(m1)) skipped.push(glab(gv, id, ct[1])); });
  return {tot:tot, within:within, between:between, resid:tot - within - between, skipped:skipped};
}
function comp(){
  const k = S.cell, c = cell(k), gv = c.g[S.dvar] ? S.dvar : Object.keys(c.g)[0], d = decomp(c, gv);
  const rows = [["Total change in the average", d.tot, INK], ["Change within groups", d.within, BLUE], ["Change in the mix of students", d.between, GOLD], ["Not attributable", d.resid, "#AEB6C6"]];
  const M = Math.ceil(Math.max.apply(null, rows.map(r => Math.abs(r[1]))) + 1.5), w = 760, lw = 230, RH = 34, h = rows.length*RH + 28, sx = v => lw + (v + M)/(2*M)*(w - lw - 70);
  let s = `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Split of the change in the average score since ${c.pre}">`;
  ticks(-M, M, M > 8 ? 4 : 2).forEach(t => { s += `<line class="grid" x1="${sx(t)}" x2="${sx(t)}" y1="2" y2="${h - 24}"/><text class="ax" text-anchor="middle" x="${sx(t)}" y="${h - 8}">${sg0(t)}</text>`; });
  s += `<line x1="${sx(0)}" x2="${sx(0)}" y1="2" y2="${h - 24}" stroke="${SLATE}"/>`;
  rows.forEach((r, i) => { const y = i*RH + RH/2, a = sx(Math.min(0, r[1])), b = sx(Math.max(0, r[1]));
    s += `<text x="${lw - 12}" y="${y + 4}" text-anchor="end" style="font-size:12.5px;fill:${INK};font-weight:${i ? 500 : 700}">${r[0]}</text><rect x="${a}" y="${y - 9}" width="${Math.max(1.5, b - a)}" height="18" rx="3" fill="${r[2]}" data-tip="${r[0]}: ${sg1(r[1])} points"/><text x="${(r[1] < 0 ? a - 6 : b + 6)}" y="${y + 4}" text-anchor="${r[1] < 0 ? "end" : "start"}" class="mono" style="font-size:12px;fill:${INK}">${sg1(r[1])}</text>`; });
  s += "</svg>";
  return card(3, "Did scores change, or did the mix of students change?", NAEPONLY + LIVE,
    `<p class="lede">Between ${c.pre} and ${c.latest}, ${ST}’s ${cellName(k)} average changed by ${sg1(d.tot)} points. Scores within groups account for ${sg1(d.within)} of that. Shifts in the mix of students by ${GV[gv].toLowerCase()} account for ${sg1(d.between)}.</p>
    <div style="margin:2px 0 12px">${seg("dvar", Object.keys(GV).filter(v => c.g[v]).map(v => [v, GV[v]]))}</div>${s}
    <h3>How to read it</h3><p>If a growing share of students come from groups with lower average scores, the state average can fall even when every group holds steady. This split separates the two. It describes the change and does not explain it. Group shares and group averages each carry sampling error, so treat any piece smaller than about a point as zero.${d.skipped.length ? " Groups too small to report in one of the two years (" + esc(d.skipped.join(", ")) + ") cannot be split and sit in “not attributable”." : ""}${gv === "ECONDIS" ? " How economic disadvantage is identified has changed in many states, which can move students between these two groups without any change in their circumstances." : ""}</p>`);
}

/* 4. cohort link: grade 4 in year Y, grade 8 in year Y+4 */
function cohort(){
  const sub = S.cell[2], c4 = D.cells["G4" + sub], c8 = D.cells["G8" + sub], nr = C.nextRelease, sn = subjOf(S.cell);
  const gap = (c, y) => { const s = at(c, "ST", "mn", y), n = at(c, "NP", "mn", y), sd = at(c, "NP", "sd", y); return (s && n && sd) ? {z:(s[0] - n[0])/sd[0], se:Math.sqrt(s[1]*s[1] + n[1]*n[1])/sd[0]} : null; };
  const rows = []; [2003, 2005, 2007, 2009, 2011, 2013, 2015].forEach(y => { const a = gap(c4, y), b = gap(c8, y + 4); if(a && b) rows.push({y:y, a:a, b:b, d:b.z - a.z, sig:Math.abs(b.z - a.z) > 1.96*Math.sqrt(a.se*a.se + b.se*b.se)}); });
  const pend = gap(c4, 2022), zs = [0].concat(pend ? [pend.z] : []); rows.forEach(r => { zs.push(r.a.z, r.b.z); });
  const x0 = Math.floor((Math.min.apply(null, zs) - 0.05)*10)/10, x1 = Math.ceil((Math.max.apply(null, zs) + 0.05)*10)/10, w = 760, lw = 118, RH = 30, n = rows.length + (pend ? 1 : 0), h = n*RH + 40, sx = v => lw + (v - x0)/(x1 - x0)*(w - lw - 190);
  let s = `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="${ST} cohorts relative to the nation at grade 4 and four years later at grade 8, ${sn}">`;
  ticks(x0, x1, 0.1).forEach(t => { s += `<line class="grid" x1="${sx(t)}" x2="${sx(t)}" y1="14" y2="${h - 24}"/><text class="ax" text-anchor="middle" x="${sx(t)}" y="${h - 8}">${sg1(t)}</text>`; });
  s += `<line x1="${sx(0)}" x2="${sx(0)}" y1="14" y2="${h - 24}" stroke="${GOLD}" stroke-width="2"/><text class="ax" x="${sx(0) + 5}" y="10" style="fill:${INK}">Same as the nation</text>`;
  rows.forEach((r, i) => { const y = i*RH + RH/2 + 14, col = r.sig ? BLUE : SLATE;
    s += `<text x="${lw - 12}" y="${y + 4}" text-anchor="end" class="mono" style="font-size:12px;fill:${INK}">${r.y} → ${r.y + 4}</text><line x1="${sx(r.a.z)}" x2="${sx(r.b.z)}" y1="${y}" y2="${y}" stroke="${col}" stroke-width="2.5" opacity="${r.sig ? 1 : .55}"/>` + dot(sx(r.a.z), y, 5, "#fff", col, `Grade 4 in ${r.y}: ${sg2(r.a.z)} SD from the nation`, 2) + dot(sx(r.b.z), y, 5.5, col, "#fff", `Grade 8 in ${r.y + 4}: ${sg2(r.b.z)} SD from the nation`, 1.5)
      + `<text x="${w - 182}" y="${y + 4}" class="mono" style="font-size:12px;fill:${INK}">${sg2(r.d)} SD</text><text x="${w - 112}" y="${y + 4}" style="font-size:11.5px;fill:${SLATE}">${r.sig ? (r.d > 0 ? "gained ground" : "lost ground") : "within the margin"}</text>`; });
  if(pend){ const y = rows.length*RH + RH/2 + 14; s += `<text x="${lw - 12}" y="${y + 4}" text-anchor="end" class="mono" style="font-size:12px;fill:${INK};font-weight:700">2022 → 2026</text>` + dot(sx(pend.z), y, 5, "#fff", GOLD, `Grade 4 in 2022: ${sg2(pend.z)} SD from the nation`, 2.5) + `<text x="${w - 182}" y="${y + 4}" style="font-size:12px;fill:#7A4F06;font-weight:600">Grade 8 due ${esc(nr.whenShort || nr.when)}</text>`; }
  s += "</svg>";
  const g = rows.filter(r => r.sig && r.d > 0).length, l = rows.filter(r => r.sig && r.d < 0).length;
  return card(4, "Is a cohort gaining or losing ground between grade 4 and grade 8?", NAEPONLY + LIVE + KITTEST,
    `<p class="lede">Of ${rows.length} ${ST} cohorts since 2003 in ${sn}, ${g} gained ground on the nation between grade 4 and grade 8 by more than the margin of error, ${l} lost ground, and ${rows.length - g - l} showed no clear change.</p>${s}
    <div class="legend"><span><i style="width:10px;height:10px;border-radius:50%;border:2px solid ${SLATE};background:#fff"></i>At grade 4</span><span><i style="width:10px;height:10px;border-radius:50%;background:${SLATE}"></i>Four years later, at grade 8</span><span>Distance from the national average, in standard deviations</span></div>
    <h3>How to read it</h3><p>Students tested in grade 4 are in grade 8 four years later, so NAEP sees roughly the same cohort twice. Each row shows how far that cohort sat from the national average each time. Different students are sampled each time and students move between states, so the link is approximate. No assessment was given in 2021 or 2023, so the cohorts that were in grade 4 in 2017 and 2019 have no grade 8 match. The next link is the one that matters: the fourth-graders of 2022 are the eighth-graders of 2026.</p>`);
}

/* 5. exposure: could an initiative show up in NAEP yet? */
const SPANS = {"K-3":[0, 3, "kindergarten to grade 3"], "3-5":[3, 5, "grades 3 to 5"], "6-8":[6, 8, "grades 6 to 8"], "K-8":[0, 8, "kindergarten to grade 8"]};
function exposure(){
  const S0 = +S.iniStart, sp = SPANS[S.iniSpan], yrs = [2024, 2026, 2028, 2030];
  const ex = (Y, g) => { const b = Math.min(sp[1], g); let n = 0, mx = 0; for(let q = sp[0]; q <= b; q++){ mx++; if(Y - (g - q) >= S0) n++; } return [n, mx]; };
  const cellHtml = (Y, g) => { const e = ex(Y, g); if(!e[1]) return '<span class="muted">Not reached by grade ' + g + '</span>';
    let sq = ""; for(let i = 0; i < e[1]; i++) sq += `<i style="display:inline-block;width:13px;height:13px;border-radius:3px;margin-right:3px;vertical-align:-2px;background:${i < e[0] ? BLUE : "#fff"};border:1.5px solid ${i < e[0] ? BLUE : "#B3BAC8"}"></i>`;
    return sq + ` <span class="mono small">${e[0]} of ${e[1]} years</span>`; };
  const first = g => { for(let Y = 2024; Y <= 2040; Y += 2){ const e = ex(Y, g); if(e[1] && e[0] === e[1]) return Y; } return null; };
  const any = g => { for(let Y = 2024; Y <= 2040; Y += 2){ const e = ex(Y, g); if(e[1] && e[0] > 0) return Y; } return null; };
  const f4 = first(4), f8 = first(8), a4 = any(4), a8 = any(8);
  const line = (g, a, f) => a == null ? `Grade ${g} NAEP students are not reached by it.` : `Grade ${g}: first partial exposure in NAEP ${a}, full exposure in NAEP ${f}.`;
  return card(5, "Has an initiative been in place long enough to show up?", NAEPONLY + LIVE,
    `<p class="muted">Before a result is credited to an initiative, or blamed on one, check how many of the tested students it could have reached. Try a start year and the grades it serves.</p>
    <div style="display:flex;flex-wrap:wrap;gap:10px 16px;margin:6px 0 12px">${seg("iniStart", [["2022","2021-22"],["2023","2022-23"],["2024","2023-24"],["2025","2024-25"],["2026","2025-26"]], "Starts in")}${seg("iniSpan", Object.keys(SPANS).map(q => [q, q.replace("-", " to ")]), "Serves grades")}</div>
    <p class="lede">An initiative that starts in ${S0 - 1}-${String(S0).slice(2)} and serves ${sp[2]}: ${line(4, a4, f4)} ${line(8, a8, f8)}</p>
    <div class="tablewrap"><table><thead><tr><th>NAEP year</th><th>Grade 4 students tested</th><th>Grade 8 students tested</th></tr></thead><tbody>${yrs.map(Y => `<tr><td class="mono">${Y}${Y === 2026 ? " <span class='muted'>(results " + esc(C.nextRelease.when) + ")</span>" : ""}</td><td>${cellHtml(Y, 4)}</td><td>${cellHtml(Y, 8)}</td></tr>`).join("")}</tbody></table></div>
    <h3>How to read it</h3><p>Each square is one school year in which the tested students were in a grade the initiative serves. A filled square means the initiative was running that year. NAEP is given between January and March, so the testing year itself counts as part of a year. ${(C.initiatives || []).length ? "" : "No initiatives are entered in this prototype. A state adds each one to its configuration file with a start year and the grades it serves, and this table then appears beside the trend for every initiative it names."}</p>`);
}

V.explain = function(){
  return `<div class="card" style="background:#1B2A4A;color:#fff;border-color:#1B2A4A"><div class="eyebrow" style="color:#C9D3E6">Explain the results</div><h2 style="color:#fff">Five checks to run before explaining a result</h2><p style="color:#D5DCEB;max-width:780px;margin-bottom:0">NAEP says what changed. It does not say why. These procedures help a state rule explanations in or out using aggregate data it already holds. Each one states what it needs, shows its result for ${ST}, and says how far the result can be pushed.</p></div>`
    + xprog() + mdc() + comp() + cohort() + exposure()
    + `<div class="card"><h2>Specified next, not built yet</h2><table><tbody>
      <tr><td><b>Where the state’s proficiency bar sits on the NAEP scale</b></td><td>Uses the NCES state mapping study to show why percent proficient differs between the two tests.</td></tr>
      <tr><td><b>Who was tested</b></td><td>Exclusion and participation rates by year, so a change in who sat the test is not read as a change in achievement.</td></tr>
      <tr><td><b>Regions and districts on the state test</b></td><td>The same aggregate analysis by region or district, to show where a statewide change is concentrated. Nothing about single schools would be published.</td></tr>
      </tbody></table></div>`;
};
})();
