import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import canonicalize from "canonicalize";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const schema = readJson(path.join(root, "spec/v0.1/acr.schema.json"));
const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
const validateSchema = ajv.compile(schema);

let failures = 0;

for (const file of [
  ...listJsonFiles(path.join(root, "examples/v0.1")),
  ...listJsonFiles(path.join(root, "tests/v0.1/schema-valid")),
  ...listJsonFiles(path.join(root, "tests/v0.1/ci-valid")),
]) {
  const record = readJson(file);
  expectSchemaValid(file, record);
  expectSemanticValid(file, record);
}

for (const file of listJsonFiles(path.join(root, "tests/v0.1/ci-invalid"))) {
  const record = readJson(file);
  expectSchemaValid(file, record);
  const errors = semanticErrors(record);
  if (errors.length === 0) {
    failures += 1;
    console.error(`expected semantic invalid: ${path.relative(root, file)}`);
  }
}

if (failures > 0) {
  process.exitCode = 1;
} else {
  console.log("ACR integrity examples OK");
}

function expectSchemaValid(file, record) {
  if (validateSchema(record)) return;
  failures += 1;
  console.error(
    `schema invalid during integrity check: ${path.relative(root, file)}`,
  );
  console.error(validateSchema.errors);
}

function expectSemanticValid(file, record) {
  const errors = semanticErrors(record);
  if (errors.length === 0) return;
  failures += 1;
  console.error(`semantic invalid: ${path.relative(root, file)}`);
  for (const error of errors) console.error(`- ${error}`);
}

function semanticErrors(record) {
  const errors = [];
  const approvals = Array.isArray(record.approvals) ? record.approvals : [];
  const evidence = Array.isArray(record.evidence) ? record.evidence : [];
  const policy = Array.isArray(record.policy?.decisions)
    ? record.policy.decisions
    : [];
  const checks = Array.isArray(record.verification?.checks)
    ? record.verification.checks
    : [];
  const mergeReady = record.result?.merge_ready === true;

  if (record.integrity?.record_digest !== null) {
    const actual = computeDigest(record);
    if (actual !== record.integrity.record_digest) {
      errors.push("integrity.record_digest does not match canonical record");
    }
  }

  for (const item of evidence) {
    const evidencePath = path.join(root, item.path);
    if (!fs.existsSync(evidencePath)) {
      errors.push(`evidence file is missing: ${item.path}`);
      continue;
    }
    const actual = hashFile(evidencePath);
    if (actual !== item.sha256) {
      errors.push(`evidence hash mismatch: ${item.path}`);
    }
  }

  if (!mergeReady) return errors;

  if (record.integrity?.record_digest === null) {
    errors.push("merge-ready records require non-null record_digest");
  }
  if (record.plan?.status !== "approved" && record.plan?.status !== "waived") {
    errors.push("merge-ready records require approved or waived plan");
  }
  if (record.plan?.status === "approved") {
    if (!record.plan.artifact)
      errors.push("approved merge-ready records require plan.artifact");
    if (
      !approvals.some(
        (item) => item.type === "plan_approval" && item.decision === "approved",
      )
    ) {
      errors.push("approved merge-ready records require plan_approval");
    }
    if (!evidence.some((item) => item.type === "plan")) {
      errors.push("approved merge-ready records require plan evidence");
    }
  }
  if (record.plan?.status === "waived") {
    if (!approvals.some((item) => item.type === "plan_waiver")) {
      errors.push("waived merge-ready records require plan_waiver");
    }
  }
  if (record.verification?.status === "passed") {
    if (checks.length === 0)
      errors.push("passed merge-ready verification requires checks");
    if (!evidence.some((item) => item.type === "verification_log")) {
      errors.push(
        "passed merge-ready records require verification_log evidence",
      );
    }
  } else if (record.verification?.status === "waived") {
    if (!approvals.some((item) => item.type === "verification_waiver")) {
      errors.push("waived verification requires verification_waiver");
    }
  } else {
    errors.push("merge-ready records require passed or waived verification");
  }
  if (evidence.length === 0)
    errors.push("merge-ready records require evidence");
  if (policy.some((item) => item.decision === "fail")) {
    errors.push("merge-ready records cannot contain failed policy decisions");
  }
  if (policy.some((item) => item.decision === "manual_override")) {
    if (!approvals.some((item) => item.type === "policy_override")) {
      errors.push("manual_override requires policy_override approval");
    }
  }
  return errors;
}

function computeDigest(record) {
  const clone = structuredClone(record);
  clone.integrity.record_digest = null;
  clone.integrity.signatures = [];
  const canonical = canonicalize(clone);
  if (typeof canonical !== "string")
    throw new Error("record is not JSON-canonicalizable");
  return `sha256:${createHash("sha256").update(canonical).digest("hex")}`;
}

function hashFile(file) {
  return `sha256:${createHash("sha256").update(fs.readFileSync(file)).digest("hex")}`;
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function listJsonFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((entry) => {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) return listJsonFiles(full);
      if (entry.isFile() && entry.name.endsWith(".json")) return [full];
      return [];
    })
    .sort();
}
