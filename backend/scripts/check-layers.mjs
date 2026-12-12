/**
 * Enforces the 4-tier clean architecture import boundaries from AGENTS.md:
 *   Routes -> Controllers -> Services -> Repositories -> Models
 *
 * Rules checked:
 *   1. src/controllers/** MUST NOT import src/models/** or src/repositories/**
 *   2. src/services/**, src/sockets/**, src/workers/**, src/cron/** MUST NOT import src/models/**
 *
 * Usage: node scripts/check-layers.mjs [--strict]
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const srcRoot = path.resolve(__dirname, "../src");
const strictMode = process.argv.includes("--strict");

const walk = (dir) => {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walk(full));
    } else if (entry.isFile() && /\.(js|mjs)$/.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
};

const importRegex = /(?:from\s+["']([^"']+)["']|import\s*\(\s*["']([^"']+)["']\s*\))/g;

const checkDir = (subDir, forbiddenPatterns) => {
  const violations = [];
  const files = walk(path.join(srcRoot, subDir));

  for (const file of files) {
    const content = fs.readFileSync(file, "utf8");
    const relFile = path.relative(srcRoot, file).replace(/\\/g, "/");
    let match;
    while ((match = importRegex.exec(content)) !== null) {
      const target = match[1] || match[2];
      for (const { pattern, reason } of forbiddenPatterns) {
        if (pattern.test(target)) {
          violations.push({ file: relFile, target, reason });
        }
      }
    }
  }
  return violations;
};

const controllerViolations = checkDir("controllers", [
  { pattern: /\/models(\/|$)/, reason: "Controllers must not import models directly" },
  { pattern: /\/repositories(\/|$)/, reason: "Controllers must not import repositories directly" },
]);

const serviceLayerViolations = [
  ...checkDir("services", [{ pattern: /\/models(\/|$)/, reason: "Services must use repositories instead of models" }]),
  ...checkDir("sockets", [{ pattern: /\/models(\/|$)/, reason: "Sockets must use services/repositories instead of models" }]),
  ...checkDir("workers", [{ pattern: /\/models(\/|$)/, reason: "Workers must use services/repositories instead of models" }]),
  ...checkDir("cron", [{ pattern: /\/models(\/|$)/, reason: "Cron jobs must use services/repositories instead of models" }]),
];

const allViolations = [...controllerViolations, ...serviceLayerViolations];

console.log(`🔍 4-Tier Layer Check: ${controllerViolations.length} controller violation(s), ${serviceLayerViolations.length} direct-model violation(s).`);
for (const v of allViolations) {
  console.warn(`   - src/${v.file} -> "${v.target}" (${v.reason})`);
}

if (strictMode && allViolations.length > 0) {
  process.exit(1);
}
