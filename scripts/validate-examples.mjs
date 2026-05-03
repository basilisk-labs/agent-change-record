import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const schemaPath = path.join(root, "spec/v0.1/acr.schema.json");
const schema = JSON.parse(fs.readFileSync(schemaPath, "utf8"));

const ajv = new Ajv2020({ allErrors: true, strict: true });
addFormats(ajv);
const validate = ajv.compile(schema);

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

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

let failures = 0;

for (const file of [
  ...listJsonFiles(path.join(root, "examples/v0.1")),
  ...listJsonFiles(path.join(root, "tests/v0.1/valid")),
  ...listJsonFiles(path.join(root, "tests/v0.1/schema-valid")),
  ...listJsonFiles(path.join(root, "tests/v0.1/ci-valid")),
  ...listJsonFiles(path.join(root, "tests/v0.1/ci-invalid")),
]) {
  const ok = validate(readJson(file));
  if (!ok) {
    failures += 1;
    console.error(`expected valid: ${path.relative(root, file)}`);
    console.error(validate.errors);
  }
}

for (const file of [
  ...listJsonFiles(path.join(root, "tests/v0.1/invalid")),
  ...listJsonFiles(path.join(root, "tests/v0.1/schema-invalid")),
]) {
  const ok = validate(readJson(file));
  if (ok) {
    failures += 1;
    console.error(`expected invalid: ${path.relative(root, file)}`);
  }
}

if (failures > 0) {
  process.exitCode = 1;
} else {
  console.log("ACR schema examples OK");
}
