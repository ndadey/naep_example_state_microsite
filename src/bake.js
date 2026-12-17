/* Builds the site from its sources. Usage: node src/bake.js   (Node 18 or later, no dependencies)

   Reads src/shell.html and the scripts beside it, and the two files at the top of the repository that a state
   supplies: state-config.js and naep-data.js.
   Writes index.html, which loads those two files, and single-file/index.html, the same site with both inlined
   and without the link back to a host page. */
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const R = p => fs.readFileSync(path.join(ROOT, p), "utf8");
const shell = R("src/shell.html"), cfg = R("state-config.js"), data = R("naep-data.js");
const app = ["src/app.js", "src/four-test-embed.js", "src/views1.js", "src/views2.js", "src/views3.js"].map(R).join("\n");
[cfg, data, app].forEach(s => { if(/<\/script/i.test(s) || /<!--/.test(s)) throw new Error("script content would break inlining"); });
const put = (s, m, c) => { if(s.indexOf(m) < 0) throw new Error("marker missing " + m); return s.split(m).join(c); };
const site = put(put(put(shell, "<!--CONFIG-->", '<script src="state-config.js"></script>'), "<!--DATA-->", '<script src="naep-data.js"></script>'), "<!--APP-->", "<script>\n" + app + "\n</script>");
const single = put(put(put(shell, "<!--CONFIG-->", "<script>\n" + cfg + "\n;delete window.STATE_CONFIG.site.home;\n</script>"), "<!--DATA-->", "<script>\n" + data + "\n</script>"), "<!--APP-->", "<script>\n" + app + "\n</script>");
fs.mkdirSync(path.join(ROOT, "single-file"), { recursive: true });
const W = (p, s) => { fs.writeFileSync(path.join(ROOT, p), s); console.log("wrote", p, Buffer.byteLength(s)); };
W("index.html", site); W("single-file/index.html", single);
