# ACR v0.1 Validation Semantics

JSON Schema validation is necessary but not sufficient for merge gates.

## Validation classes

- `schema-valid`: the record matches `spec/v0.1/acr.schema.json`.
- `local-valid`: `schema-valid` plus local evidence hashes, Git object resolution, Git ancestry, and
  record digest validation.
- `ci-valid`: `local-valid` plus merge-gate policy checks for plan, verification, waivers, manual
  overrides, and merge readiness.
- `merge-ready`: `ci-valid` with `result.merge_ready=true`.

Tools MUST NOT treat `schema-valid` as `merge-ready`.

## Merge-ready invariants

A record with `result.merge_ready=true` MUST satisfy all of the following:

1. `plan.status` is `approved` or `waived`.
2. If `plan.status=approved`, at least one `approvals[]` entry has `type=plan_approval` and
   `decision=approved`.
3. If `plan.status=waived`, at least one `approvals[]` entry has `type=plan_waiver`.
4. If `plan.status=approved`, `plan.artifact` is present and `evidence[]` contains a `plan`
   artifact.
5. `verification.status` is `passed`, or `waived` only when the validator explicitly allows
   verification waivers.
6. If `verification.status=passed`, `verification.checks` contains at least one check and
   `evidence[]` contains a `verification_log` artifact.
7. No policy decision has `decision=fail`.
8. No policy decision has `decision=manual_override` unless a `policy_override` approval exists and
   CI policy allows overrides.
9. `integrity.record_digest` is non-null and matches the canonical record digest.
10. All evidence entries exist and match their SHA-256 digests in local and CI validation.
11. `repository.work_commit` resolves and descends from `repository.base_commit` in local and CI
    validation.

## Digest validation

`integrity.record_digest` is computed with SHA-256 over the RFC 8785 JSON Canonicalization Scheme
representation of the record after setting:

- `integrity.record_digest` to `null`
- `integrity.signatures` to `[]`

`record_digest=null` is allowed for drafts, schema fixtures, and records before integrity
finalization. CI validators MUST reject `record_digest=null` when `result.merge_ready=true`.

## Evidence hash validation

Every `evidence[]` item references a repository-relative POSIX path and a SHA-256 digest. Local and
CI validators SHOULD read each referenced artifact from the repository checkout and compare the
computed hash with `evidence[].sha256`.

## Waivers and manual overrides

Waivers and manual overrides are explicit risk decisions, not successful verification.

- `verification.status=waived` requires a `verification_waiver` approval when used for a merge gate.
- `policy.decision=manual_override` requires a `policy_override` approval when used for a merge
  gate.
- CI validators SHOULD reject waivers and manual overrides by default unless repository policy
  explicitly allows them.
