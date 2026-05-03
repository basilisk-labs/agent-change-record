# RFC 0001: Agent Change Record v0.1

## Problem

AI-authored changes often arrive with weak review context. Chat transcripts are too large, too
private, and too hard to validate. Commit messages and PR descriptions are too small to carry
policy, verification, and evidence state.

## Proposal

Define ACR v0.1 as a repository-local JSON evidence manifest with a JSON Schema.

The record captures:

- task intent
- plan status
- agent/toolchain identity
- Git base and work commits
- policy decisions
- verification checks
- approvals
- evidence references
- merge readiness

## Key decisions

1. ACR is a projection, not the canonical task source.
2. ACR is Git-native and does not require hosted infrastructure.
3. ACR is public-by-default and must not include prompts or transcripts by default.
4. ACR requires `work_commit`, not the commit containing the ACR file.
5. Schema validation is only the first validation layer; local and CI validators should verify
   evidence.

## Alternatives rejected

### Store full transcripts

Rejected because transcripts are large, private, unstable, and difficult to validate.

### Use a hosted audit service as the core

Rejected because core validation should work in any Git repository.

### Make ACR the task source of truth

Rejected because it would let generated reports drift from actual workflow state.

## Rollout

1. Publish v0.1 schema and examples.
2. Implement producer support in AgentPlane.
3. Add local validation.
4. Add CI merge-gate validation.
5. Evaluate cross-tool adoption.
