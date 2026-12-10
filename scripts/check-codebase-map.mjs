import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const MAP_PATH = path.join(ROOT, "CODEBASE_MAP.md");
const CHANGELOG_PATH = path.join(ROOT, "CHANGELOG.md");
const AGENTS_PATH = path.join(ROOT, "AGENTS.md");
const MAX_MAP_LINES = 250;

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
const mapLineCount = mapContent.split(/\r?\n/).length;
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

const errors = [];
if (missing.length > 0) {
  errors.push(`Missing from CODEBASE_MAP.md:\n  - ${missing.join("\n  - ")}`);
}
if (stale.length > 0) {
  errors.push(`Stale references in CODEBASE_MAP.md:\n  - ${stale.join("\n  - ")}`);
}
if (mapLineCount > MAX_MAP_LINES) {
  errors.push(
    `CODEBASE_MAP.md exceeds ${MAX_MAP_LINES}-line token budget (${mapLineCount} lines). Summarize older history into CHANGELOG.md.`
  );
}

if (!fs.existsSync(CHANGELOG_PATH)) {
  errors.push("CHANGELOG.md not found at repo root.");
} else {
  const changelog = fs.readFileSync(CHANGELOG_PATH, "utf8");
  if (!/^##\s+/m.test(changelog)) {
    errors.push("CHANGELOG.md must contain at least one '## ' audit entry.");
  }
}

if (!fs.existsSync(AGENTS_PATH)) {
  errors.push("AGENTS.md not found at repo root.");
} else {
  const agents = fs.readFileSync(AGENTS_PATH, "utf8");
  if (
    !agents.includes("<!-- BEGIN:project-codebase-map -->") ||
    !agents.includes("CODEBASE_MAP.md")
  ) {
    errors.push("AGENTS.md is missing the mandatory project-codebase-map protocol block.");
  }
}

if (errors.length > 0) {
  console.error("CODEBASE_MAP.md governance check failed!\n\n" + errors.join("\n\n"));
  process.exit(1);
}

console.log(
  `CODEBASE_MAP.md OK: ${actualFiles.size} tracked files verified, ${mapLineCount}/${MAX_MAP_LINES} lines, CHANGELOG & AGENTS checks passed.`
);
