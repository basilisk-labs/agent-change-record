# Agent Change Record v0.1

## 1. Purpose

Agent Change Record (ACR) v0.1 is a machine-readable evidence manifest for AI-authored software
changes.

It records:

- task intent
- plan and approval status
- agent and toolchain identity
- Git base and work commits
- permissions and policy decisions
- changed files and risk classification
- verification checks
- approvals and evidence artifacts
- merge readiness
- record integrity metadata

ACR v0.1 is designed for Git repositories, pull requests, merge requests, and local review flows.

## 2. Non-goals

ACR v0.1 does not define:

- hosted dashboards
- private evidence storage
- enterprise policy administration
- raw prompt retention
- raw model transcript retention
- secret scanning semantics
- SARIF, OpenTelemetry, or SBOM mappings

Those can be layered on top of ACR or proposed for later versions.

## 3. Source-of-truth model

ACR is a derived evidence projection. It MUST NOT be treated as the canonical source of task truth.

Producers SHOULD generate ACR from canonical task, plan, approval, verification, policy, finish, and
Git state. Validators SHOULD compare ACR back to those sources in local and CI modes.

Schema validation only proves JSON shape. It does not prove merge readiness. Normative validation
classes and merge-gate invariants are defined in [`validation.md`](validation.md).

## 4. Default path

For AgentPlane-compatible repositories, the default path is:

```text
.agentplane/tasks/<task-id>/acr.json
```

Other producers MAY choose another path, but repository-relative paths are required for evidence
references.

## 5. Git integrity

ACR separates actual work from evidence commits:

```text
base_commit -> work_commit -> evidence_commit
```

`repository.base_commit` and `repository.work_commit` are Git object IDs. They MUST be hexadecimal
object IDs with 7 to 64 characters. Branch names, tags, and pseudo refs belong in `base_ref` and
`work_ref`, not in commit fields.

`repository.work_commit` is REQUIRED. It identifies the implementation change. The ACR file MAY be
committed later in a separate evidence commit.

Validators MUST NOT require `work_commit` to equal the commit that contains the ACR file.

## 6. Top-level fields

Required:

- `acr_version`
- `record_type`
- `record_id`
- `created_at`
- `producer`
- `repository`
- `task`
- `agent`
- `plan`
- `permissions`
- `policy`
- `changes`
- `verification`
- `approvals`
- `evidence`
- `result`
- `integrity`

Optional:

- `extensions`

Unknown top-level fields are forbidden in v0.1.

## 7. Field semantics

### `acr_version`

MUST be `"0.1.0"`.

### `record_type`

MUST be `"agent_change_record"`.

### `record_id`

MUST start with `acr_` and remain stable across repeated validation.

### `created_at`

MUST be an RFC3339 timestamp.

### `producer`

Identifies the tool that produced the record.

Required fields:

- `name`
- `version`

### `repository`

Identifies the Git change.

Required fields:

- `vcs`, fixed to `"git"`
- `base_commit`
- `work_commit`

Optional fields:

- `remote`
- `base_ref`
- `work_ref`
- `change_request`

`work_commit` SHOULD descend from `base_commit` in local and CI validation modes.

### `task`

Describes why the work happened.

Required fields:

- `task_id`
- `title`
- `intent`

### `agent`

Describes the actor and model/toolchain when known.

Required fields:

- `name`
- `agent_type`

Allowed `agent_type` values:

- `coding_agent`
- `human`
- `hybrid`
- `automation`
- `unknown`

Model identity SHOULD be included when known. Unknown values MUST be represented as `"unknown"`
rather than invented.

### `plan`

Describes plan state.

Allowed `status` values:

- `missing`
- `draft`
- `pending_approval`
- `approved`
- `rejected`
- `waived`

If `status` is `approved`, CI validators MUST require a plan approval in `approvals` before
accepting `result.merge_ready=true`.

### `permissions`

Records relevant execution permissions.

Required:

- `network.mode`
- `secrets.access`

Allowed `network.mode` values:

- `disabled`
- `approval_required`
- `allowed`
- `unknown`

Allowed `secrets.access` values:

- `none`
- `approval_required`
- `allowed`
- `unknown`

### `policy`

Records policy decisions.

Each decision requires:

- `rule_id`
- `decision`
- `reason`

Allowed decision values:

- `pass`
- `fail`
- `warning`
- `not_applicable`
- `manual_override`

CI validators SHOULD fail on `fail` and SHOULD reject `manual_override` unless explicitly allowed
and approved.

### `changes`

Summarizes changed files and risk.

All file paths MUST be repository-relative POSIX paths. Absolute paths and `..` path segments are
forbidden.

### `verification`

Records verification status and checks.

Allowed `verification.status` values:

- `passed`
- `failed`
- `partial`
- `not_run`
- `waived`

`passed` MUST include at least one check before a record can be considered merge-ready.

### `approvals`

Records human, role, or system approvals.

Allowed approval types:

- `plan_approval`
- `plan_waiver`
- `protected_path_approval`
- `verification_waiver`
- `policy_override`
- `merge_approval`

### `evidence`

References supporting artifacts by repository-relative path and SHA-256 digest.

Evidence paths MUST NOT be absolute and MUST NOT contain `..`.

### `result`

Records lifecycle result and merge readiness.

`merge_ready=true` requires:

- approved or waived plan
- passed or approved-waived verification
- no failed policy decisions
- no unapproved manual override
- non-null valid `integrity.record_digest`
- evidence required by [`validation.md`](validation.md)

### `integrity`

Records digest metadata.

Allowed values:

- `digest_algorithm`: `sha256`
- `canonicalization`: `rfc8785-jcs`

`record_digest` is computed over RFC 8785 canonicalized JSON with `integrity.record_digest` set to
`null` and `integrity.signatures` set to `[]`.

### `extensions`

Extension keys MUST use reverse-DNS names. Unknown extensions MUST be ignored by default and MUST
NOT override core fields.

## 8. Privacy

ACR v0.1 MUST be safe to commit to Git by default.

Forbidden by default:

- raw prompts
- raw model transcripts
- secrets
- environment variables
- access tokens
- private keys
- full shell output
- authenticated URLs
- unnecessary personal data

## 9. Validation levels

### Schema

Validates JSON shape and enum values.

### Local

Validates schema plus local task, Git, evidence, and digest invariants.

### CI

Validates local mode plus merge-gate expectations.
