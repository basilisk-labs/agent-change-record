# Integrity

ACR integrity has three layers.

## 1. Schema integrity

The record must match the JSON Schema for its `acr_version`.

## 2. Evidence integrity

Evidence entries reference repository-relative files and SHA-256 digests.

Local and CI validators should recompute hashes for evidence files and fail when a referenced file
is missing or has a different digest.

## 3. Record integrity

`integrity.record_digest` is computed over the RFC 8785 JSON Canonicalization Scheme representation
of the record with:

- `integrity.record_digest` set to `null`
- `integrity.signatures` set to `[]`

`record_digest=null` is allowed only for schema fixtures, drafts, and records before integrity
finalization. CI validators must reject null digest when `result.merge_ready=true`.

Signatures are optional in v0.1.
