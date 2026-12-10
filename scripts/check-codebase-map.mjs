import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const MAP_PATH = path.join(ROOT, "CODEBASE_MAP.md");

const ROOT_FILES = [
  "AGENTS.md",
  "CODEBASE_MAP.md",
  "CHANGELOG.md",
  "next.config.ts",
  "package.json",
  "tsconfig.json",
  "eslint.config.mjs",
];

function walkDir(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkDir(full, out);
    } else if (entry.isFile()) {
      out.push(path.relative(ROOT, full).replace(/\\/g, "/"));
    }
  }
  return out;
}

if (!fs.existsSync(MAP_PATH)) {
  console.error("ERROR: CODEBASE_MAP.md not found at repo root.");
  process.exit(1);
}

const actualFiles = new Set([
  ...walkDir(path.join(ROOT, "src")),
  ...walkDir(path.join(ROOT, "scripts")),
  ...ROOT_FILES.filter((f) => fs.existsSync(path.join(ROOT, f))),
]);

const mapContent = fs.readFileSync(MAP_PATH, "utf8");
const pathRegex =
  /`((?:src|scripts)\/[^`]+|AGENTS\.md|CODEBASE_MAP\.md|CHANGELOG\.md|next\.config\.ts|package\.json|tsconfig\.json|eslint\.config\.mjs)`/g;

const documentedFiles = new Set();
for (const match of mapContent.matchAll(pathRegex)) {
  const p = match[1];
  if (p.endsWith("/") || p.includes("*")) continue;
  documentedFiles.add(p);
}

const missing = [...actualFiles].filter((f) => !documentedFiles.has(f)).sort();
const stale = [...documentedFiles].filter((f) => !actualFiles.has(f)).sort();

if (missing.length > 0 || stale.length > 0) {
  console.error("CODEBASE_MAP.md drift detected!");
  if (missing.length > 0) {
    console.error("\nMissing from CODEBASE_MAP.md:");
    for (const f of missing) console.error(`  - ${f}`);
  }
  if (stale.length > 0) {
    console.error("\nStale references in CODEBASE_MAP.md (not on disk):");
    for (const f of stale) console.error(`  - ${f}`);
  }
  process.exit(1);
}

console.log(
  `CODEBASE_MAP.md OK: ${actualFiles.size} tracked files verified (0 missing, 0 stale).`
);
