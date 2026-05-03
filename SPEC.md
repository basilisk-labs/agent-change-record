# Agent Change Record Specification

This file is the stable entrypoint for the current Agent Change Record specification.

- Current version: ACR v0.1.0
- Normative spec: [`spec/v0.1/acr.md`](spec/v0.1/acr.md)
- JSON Schema: [`spec/v0.1/acr.schema.json`](spec/v0.1/acr.schema.json)
- Examples: [`examples/v0.1/`](examples/v0.1/)

## Normative language

The key words `MUST`, `MUST NOT`, `REQUIRED`, `SHOULD`, `SHOULD NOT`, and `MAY` are to be interpreted
as described in RFC 2119 and RFC 8174 when, and only when, they appear in all capitals.

## Conformance

An implementation conforms to ACR v0.1 when it can:

1. Produce or consume records with `acr_version="0.1.0"`.
2. Validate records against the JSON Schema.
3. Reject unknown top-level fields.
4. Preserve the meaning of all required top-level fields.
5. Ignore unknown extension keys without failing core validation.
6. Avoid emitting prompts, transcripts, secrets, environment variables, credentials, or private
   tokens by default.

Local and CI validators SHOULD go beyond schema validation by checking Git commits, evidence paths,
hashes, approvals, policy decisions, and verification status against the repository that contains
the record.
