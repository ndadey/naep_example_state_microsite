/* Headless check of the site. It draws every page in every grade and subject and every switch setting, and fails on
   a script error, or on "NaN", "undefined", "Infinity" or "null" showing in a page.

   Usage: node tools/smoke.js [address or path of a build]      (needs Playwright: npm install playwright)
   With no argument it checks index.html and single-file/index.html in this repository.
   Set CHROME to the path of a Chrome or Chromium program to use that one in place of Playwright's own. */
const { chromium } = require("playwright");
const path = require("path");
const ROOT = path.join(__dirname, "..");
const asUrl = t => /^[a-z]+:\/\//i.test(t) ? t : "file://" + path.resolve(t);
const targets = process.argv[2] ? [asUrl(process.argv[2])] : [asUrl(path.join(ROOT, "index.html")), asUrl(path.join(ROOT, "single-file", "index.html"))];
(async () => {
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME, args: ["--no-sandbox"] } : {});
  let failed = false;
  for (const target of targets) {
    const page = await browser.newPage({ viewport: { width: 1240, height: 900 } });
    const errors = [];
    page.on("pageerror", e => errors.push("pageerror: " + e.message));
    page.on("console", m => { if (m.type() === "error") errors.push("console: " + m.text()); });
    await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());   /* web fonts are not needed for the check */
    await page.goto(target);
    const views = ["overview", "trends", "groups", "states", "explain", "language", "methods", "kit"], cells = ["G4M", "G8M", "G4R", "G8R"];
    let checks = 0; const fails = [];
    const run = async (set, tag) => {
      const r = await page.evaluate(set => {
        const K = window.__kit; Object.assign(K.S, set); window.__kitError = null; K.render();
        const el = document.getElementById("view"), html = el.innerHTML, txt = el.innerText;
        return { err: window.__kitError, len: html.length, bad: (html.match(/NaN|undefined|Infinity|\[object/g) || []).slice(0, 5), nul: (txt.match(/\bnull\b/g) || []).length };
      }, set);
      checks++; if (r.err || r.bad.length || r.nul || r.len < 500) fails.push(Object.assign({ tag }, r));
    };
    for (const v of views) for (const c of cells) await run({ view: v, cell: c }, v + "/" + c);
    for (const c of cells) for (const st of ["mn", "ap", "bb"]) for (const rg of ["2003", "all"]) await run({ view: "trends", cell: c, stat: st, range: rg }, "trends/" + c + "/" + st + "/" + rg);
    for (const c of cells) for (const g of ["SDRACE", "ECONDIS", "GENDER", "IEP", "LEP"]) { await run({ view: "groups", cell: c, gvar: g }, "groups/" + c + "/" + g); await run({ view: "explain", cell: c, dvar: g }, "explain/" + c + "/" + g); }
    for (const a of ["2022", "2023", "2024", "2025", "2026"]) for (const b of ["K-3", "3-5", "6-8", "K-8"]) await run({ view: "explain", cell: "G8M", iniStart: a, iniSpan: b }, "explain/ini/" + a + "/" + b);
    for (const c of cells) for (const f of ["statements", "press", "briefing"]) await run({ view: "language", cell: c, fmt: f }, "language/" + c + "/" + f);
    /* A request the browser's own network refused is not the page's error. */
    const real = errors.filter(e => !/net::ERR_|Failed to load resource/.test(e));
    console.log(JSON.stringify({ target: target.replace(/^.*\//, ".../"), checks, nFails: fails.length, fails: fails.slice(0, 12), errors: real.slice(0, 10) }, null, 1));
    if (fails.length || real.length) failed = true;
    await page.close();
  }
  await browser.close();
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error("SMOKE CRASH", e); process.exit(2); });
