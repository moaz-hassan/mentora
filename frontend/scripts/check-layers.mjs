#!/usr/bin/env node
/**
 * Mentora Frontend 4-Layer Architecture Guard
 * Enforces strict separation between Presentation (app/, components/) and
 * Logic/Data layers (hooks/, lib/apiCalls/, lib/utils/, store/).
 *
 * Usage:
 *   node scripts/check-layers.mjs          (report mode — prints counts)
 *   node scripts/check-layers.mjs --strict (CI mode — exits 1 on any violation)
 */

import fs from "fs";
import path from "path";

const STRICT = process.argv.includes("--strict");
const ROOT = process.cwd();

// Server Components in Next.js App Router are allowed to call lib/server/* data loaders
const SERVER_COMPONENT_ALLOWLIST = new Set([
  "app/page.js",
  "app/(dashboard)/dashboard/admin/layout.js",
  "app/(dashboard)/dashboard/instructor/layout.js",
  "app/chats/layout.js",
  "app/courses/[id]/page.js",
]);

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (["node_modules", ".next", "public"].includes(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (/\.(js|jsx|ts|tsx)$/.test(entry.name)) out.push(full);
  }
  return out;
}

const uiFiles = [
  ...walk(path.join(ROOT, "app")),
  ...walk(path.join(ROOT, "components")),
];
const apiFiles = walk(path.join(ROOT, "lib", "apiCalls"));

const directHttpViolations = [];
const storageViolations = [];
const directApiCallImportViolations = [];
const rawAxiosInApiCalls = [];

for (const file of uiFiles) {
  const rel = path.relative(ROOT, file).split(path.sep).join("/");
  const content = fs.readFileSync(file, "utf8");
  const isServerAllowed = SERVER_COMPONENT_ALLOWLIST.has(rel);

  if (!isServerAllowed) {
    if (
      /\bfetch\s*\(/.test(content) ||
      /from\s+["']axios["']/.test(content) ||
      /NEXT_PUBLIC_API_URL/.test(content)
    ) {
      directHttpViolations.push(rel);
    }

    if (/\blocalStorage\b|\bsessionStorage\b|Cookies\./.test(content)) {
      storageViolations.push(rel);
    }

    if (/from\s+["']@\/lib\/apiCalls\//.test(content)) {
      directApiCallImportViolations.push(rel);
    }
  }
}

for (const file of apiFiles) {
  const rel = path.relative(ROOT, file).split(path.sep).join("/");
  // Server-side data fetchers using next/headers cookies() legitimately use fetch/axios directly
  if (rel.endsWith("getUserDataOnServer.apiCall.js")) continue;
  // Direct third-party uploads to Cloudinary/Supabase use external URLs (not Mentora API)
  if (rel.includes("/cloudinary/") || rel.includes("/supabase/")) continue;

  const content = fs.readFileSync(file, "utf8");
  if (/from\s+["']axios["']/.test(content) || /\bfetch\s*\(/.test(content)) {
    rawAxiosInApiCalls.push(rel);
  }
}

const totalUiViolations =
  directHttpViolations.length +
  storageViolations.length +
  directApiCallImportViolations.length;

console.log(
  `\n🔍 Frontend 4-Layer Architecture Check (${uiFiles.length} UI files, ${apiFiles.length} API files)`
);
console.log(`   • Direct HTTP (fetch/axios/API_URL) in UI : ${directHttpViolations.length}`);
console.log(`   • Direct Storage/Cookies in UI            : ${storageViolations.length}`);
console.log(`   • Direct lib/apiCalls imports in UI       : ${directApiCallImportViolations.length}`);
console.log(`   • Raw axios/fetch bypassing apiClient     : ${rawAxiosInApiCalls.length}`);

if (directHttpViolations.length) {
  console.log("\n  [Direct HTTP in UI]");
  directHttpViolations.forEach((f) => console.log(`    - ${f}`));
}
if (storageViolations.length) {
  console.log("\n  [Direct Storage/Cookies in UI]");
  storageViolations.forEach((f) => console.log(`    - ${f}`));
}
if (directApiCallImportViolations.length) {
  console.log("\n  [Direct lib/apiCalls in UI]");
  directApiCallImportViolations.forEach((f) => console.log(`    - ${f}`));
}
if (rawAxiosInApiCalls.length) {
  console.log("\n  [Raw axios/fetch in lib/apiCalls (should use apiClient)]");
  rawAxiosInApiCalls.slice(0, 20).forEach((f) => console.log(`    - ${f}`));
  if (rawAxiosInApiCalls.length > 20) {
    console.log(`    ... and ${rawAxiosInApiCalls.length - 20} more`);
  }
}

if (STRICT && (totalUiViolations > 0 || rawAxiosInApiCalls.length > 0)) {
  console.error("\n❌ Strict frontend layer check FAILED.");
  process.exit(1);
}

console.log(
  totalUiViolations === 0 && rawAxiosInApiCalls.length === 0
    ? "\n✅ Frontend 4-Layer Architecture Check PASSED with 0 violations!"
    : "\nℹ️  Report complete (run with --strict to enforce 0 violations)."
);
