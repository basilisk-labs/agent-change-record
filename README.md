# Agent Change Record

Agent Change Record (ACR) is a vendor-neutral evidence manifest for AI-authored software changes.

ACR records the task, approved plan, agent identity, Git range, policy decisions, verification
results, evidence hashes, and merge readiness for a change. It is designed to live inside a Git
repository and to be safe for public pull requests by default.

## Why ACR exists

AI coding agents can produce useful changes faster than current review workflows can explain them.
The missing layer is not another chat transcript. Reviewers need a compact, verifiable record that
answers:

- what work was requested
- which plan was approved or waived
- which agent and toolchain performed the work
- what Git range changed
- which policy rules were evaluated
- what verification ran
- whether the change is merge-ready

ACR provides that record as JSON plus a JSON Schema.

## Core principle

ACR is an evidence projection, not a source of truth.

The record should be generated from canonical workflow artifacts such as task state, plans,
approvals, verification logs, policy decisions, and Git history. Validators should compare ACR back
to those artifacts whenever local evidence is available.

## Current version

- Specification: ACR v0.1.0
- Schema: [`spec/v0.1/acr.schema.json`](spec/v0.1/acr.schema.json)
- Human-readable spec: [`spec/v0.1/acr.md`](spec/v0.1/acr.md)
- Versioning: [`VERSIONING.md`](VERSIONING.md)
- Governance: [`GOVERNANCE.md`](GOVERNANCE.md)

## Minimal example

```json
{
  "acr_version": "0.1.0",
  "record_type": "agent_change_record",
  "record_id": "acr_01HXEXAMPLE",
  "created_at": "2026-05-03T12:00:00Z",
  "producer": {
    "name": "agentplane",
    "version": "0.5.0"
  },
  "repository": {
    "vcs": "git",
    "base_commit": "abc123",
    "work_commit": "def456"
  },
  "task": {
    "task_id": "202605030101-ABC123",
    "title": "Implement ACR v0.1",
    "intent": "Add Agent Change Record generation and validation support."
  },
  "agent": {
    "name": "Codex",
    "agent_type": "coding_agent"
  },
  "plan": {
    "status": "approved"
  },
  "permissions": {
    "network": {
      "mode": "disabled"
    },
    "secrets": {
      "access": "none"
    }
  },
  "policy": {
    "decisions": [
      {
        "rule_id": "plan.required",
        "decision": "pass",
        "reason": "Approved plan exists."
      }
    ]
  },
  "changes": {
    "summary": "Added ACR support.",
    "diff_stats": {
      "files_changed": 3,
      "insertions": 240,
      "deletions": 4
    },
    "files": [
      {
        "path": "packages/acr/src/index.ts",
        "status": "added",
        "risk_categories": ["schema", "tooling"]
      }
    ],
    "risk": {
      "level": "medium",
      "categories": ["schema", "tooling"],
      "protected_paths_touched": false
    }
  },
  "verification": {
    "status": "passed",
    "checks": [
      {
        "check_id": "schema",
        "type": "schema_validation",
        "status": "passed"
      }
    ]
  },
  "approvals": [],
  "evidence": [],
  "result": {
    "status": "finished",
    "merge_ready": true
  },
  "integrity": {
    "digest_algorithm": "sha256",
    "record_digest": "sha256:6666666666666666666666666666666666666666666666666666666666666666",
    "canonicalization": "rfc8785-jcs",
    "signatures": []
  }
}
```

## Repository layout

```text
spec/v0.1/          normative ACR v0.1 specification and JSON Schema
examples/v0.1/      example records for common review situations
tests/v0.1/         valid and invalid fixtures
docs/               implementation, privacy, integrity, and CI guidance
rfcs/               design rationale and future proposals
scripts/            repository validation scripts
```

## Validate examples

```bash
npm install
npm test
```

The test suite validates all valid fixtures against the schema and confirms invalid fixtures fail.

## Adoption model

Tools can adopt ACR incrementally:

1. Generate `acr.json` after verified agent work.
2. Validate the record against the v0.1 schema.
3. Add local evidence checks for Git commits, file hashes, approvals, and verification logs.
4. Gate PR/MR merge on `result.merge_ready=true` plus local/CI validation.

## License

This specification is licensed under the Apache License 2.0. See [`LICENSE`](LICENSE).
