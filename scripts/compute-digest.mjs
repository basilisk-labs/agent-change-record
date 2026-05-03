import canonicalize from "canonicalize";
import { createHash } from "node:crypto";
import fs from "node:fs";
import process from "node:process";

const [, , file, ...flags] = process.argv;

if (!file) {
  console.error("usage: node scripts/compute-digest.mjs <acr.json> [--write]");
  process.exit(2);
}

const write = flags.includes("--write");
const record = JSON.parse(fs.readFileSync(file, "utf8"));
const digest = computeDigest(record);

if (write) {
  record.integrity.record_digest = digest;
  fs.writeFileSync(file, `${JSON.stringify(record, null, 2)}\n`);
}

console.log(digest);

export function computeDigest(record) {
  const clone = structuredClone(record);
  clone.integrity.record_digest = null;
  clone.integrity.signatures = [];
  const canonical = canonicalize(clone);
  if (typeof canonical !== "string") {
    throw new Error("record is not JSON-canonicalizable");
  }
  return `sha256:${createHash("sha256").update(canonical).digest("hex")}`;
}
