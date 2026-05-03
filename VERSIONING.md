# Versioning

ACR uses semantic versioning for the specification.

## Version components

```text
MAJOR.MINOR.PATCH
```

- `MAJOR`: incompatible structural or semantic changes.
- `MINOR`: backward-compatible fields, enum values, or extension rules.
- `PATCH`: clarifications, examples, editorial fixes, and schema corrections that do not change
  valid record meaning.

## Compatibility rules

ACR v0.1 validators MUST reject records with an unsupported `acr_version`.

Patch versions within the same minor line SHOULD preserve compatibility. For example, a validator
that supports `0.1.0` should be able to accept `0.1.1` when the schema declares the patch compatible,
but it must not silently accept `0.2.0` or `1.0.0` without explicit support.

## Extension stability

Extensions are outside the core compatibility contract. They must use reverse-DNS keys and must not
override core fields.
