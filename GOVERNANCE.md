# Governance

ACR is intended to become a market standard for auditable AI-authored software changes.

## Principles

1. Evidence over narrative.
2. Git-native operation.
3. Public-by-default privacy.
4. Producer neutrality.
5. Validator-friendly semantics.
6. Small core, explicit extensions.

## Change process

Material changes should start as RFCs under `rfcs/`.

An RFC should include:

- problem statement
- proposed schema or semantic change
- compatibility impact
- privacy and security impact
- validator impact
- examples
- migration guidance

Editorial fixes and example corrections can be merged without a full RFC when they do not change
the normative meaning of the spec.

## Maintainer decisions

Maintainers should reject changes that:

- turn ACR into a transcript archive
- require hosted infrastructure for core validation
- make private evidence public by default
- introduce unverifiable narrative-only fields into the required core
- break producer neutrality without a strong migration case
