/**
 * Verifies every Mongoose model's index definitions and detects duplicate
 * index declarations (e.g., both field-level `index: true` / `unique: true`
 * and `schema.index(...)` on the exact same key pattern).
 *
 * Usage: node scripts/verify-indexes.mjs [--strict]
 */
import "../src/models/index.js";
import mongoose from "mongoose";

const strictMode = process.argv.includes("--strict");
const modelNames = mongoose.modelNames().sort();

let totalIndexes = 0;
const duplicates = [];

for (const name of modelNames) {
  const model = mongoose.model(name);
  const indexes = model.schema.indexes();
  const seen = new Map();

  for (const [fields, options] of indexes) {
    totalIndexes += 1;
    const key = JSON.stringify(fields);
    if (seen.has(key)) {
      duplicates.push({ model: name, fields, options });
    } else {
      seen.set(key, options || {});
    }
  }
}

console.log(`📊 Inspected ${modelNames.length} Mongoose models (${totalIndexes} declared indexes).`);

if (duplicates.length > 0) {
  console.warn(`⚠️  Found ${duplicates.length} duplicate index definition(s):`);
  for (const dup of duplicates) {
    console.warn(`   - ${dup.model}: ${JSON.stringify(dup.fields)}`);
  }
  if (strictMode) {
    process.exit(1);
  }
} else {
  console.log("✅ Zero duplicate index definitions found.");
}
