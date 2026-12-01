#!/usr/bin/env node
// Minifies the site's own CSS and JS in build/ after react-scripts build. Sources in public/ stay readable.
// Uses terser and cssnano, which come with Create React App. If either is missing it skips quietly, so the build never fails.
const fs = require("fs");
const path = require("path");
const BUILD = path.join(__dirname, "..", "build");
const jobs = [["css/tai.css", "css"], ["css/tai-lead.css", "css"], ["js/tai-lead.js", "js"], ["js/tai-analytics.js", "js"]];

(async () => {
  let terser, postcss, cssnano;
  try { terser = require("terser"); } catch (e) { console.log("minify: terser missing, skipped JS"); }
  try { postcss = require("postcss"); cssnano = require("cssnano"); } catch (e) { console.log("minify: cssnano missing, skipped CSS"); }
  for (const [rel, kind] of jobs) {
    const file = path.join(BUILD, rel);
    if (!fs.existsSync(file)) continue;
    const src = fs.readFileSync(file, "utf8");
    try {
      let out = src;
      if (kind === "js" && terser) out = (await terser.minify(src, { compress: true, mangle: true })).code || src;
      if (kind === "css" && postcss && cssnano) out = (await postcss([cssnano({ preset: "default" })]).process(src, { from: undefined })).css;
      if (out && out.length < src.length) { fs.writeFileSync(file, out); console.log(`minify: ${rel} ${src.length} -> ${out.length} bytes`); }
    } catch (e) { console.log(`minify: ${rel} skipped (${e.message})`); }
  }
})();
