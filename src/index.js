import fs from "node:fs";
import path from "node:path";

const SKIP = new Set(["node_modules", ".git", "dist", "coverage"]);

export function scan(dir, threshold = 1024 * 1024, base = dir) {
  const results = [];
  let items;
  try { items = fs.readdirSync(dir, { withFileTypes: true }); } catch { return results; }
  for (const it of items) {
    if (SKIP.has(it.name)) continue;
    const full = path.join(dir, it.name);
    if (it.isDirectory()) results.push(...scan(full, threshold, base));
    else {
      try {
        const s = fs.statSync(full);
        if (s.size >= threshold) results.push({ file: path.relative(base, full), size: s.size });
      } catch {}
    }
  }
  return results;
}

function main(argv) {
  const dir = argv[0] || process.cwd();
  const threshold = argv.includes("--mb") ? parseFloat(argv[argv.indexOf("--mb") + 1]) * 1024 * 1024 : 1024 * 1024;
  const results = scan(dir, threshold);
  if (results.length === 0) { console.log("No large files found."); return { results }; }
  for (const r of results) console.log(`${r.file}  ${(r.size / 1024 / 1024).toFixed(2)} MB`);
  console.log(`\n${results.length} file(s) above threshold.`);
  return { results };
}

export { main };
export default main;
