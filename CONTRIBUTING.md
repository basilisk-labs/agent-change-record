# Contributing

Contributions are welcome when they improve ACR as a practical, verifiable standard.

## Useful contributions

- schema corrections
- validator test cases
- examples from real review workflows
- privacy and redaction guidance
- CI integration recipes
- RFCs for future versions

## Pull request checklist

- Keep normative changes in `spec/v*/acr.md` and the matching schema.
- Add or update examples when behavior changes.
- Add valid and invalid fixtures for schema changes.
- Run `npm test`.
- Avoid committing prompts, transcripts, secrets, private URLs, or personal data in examples.
- Sign off every commit with `git commit -s`.

## Developer Certificate of Origin

All commits must include a DCO sign-off:

```bash
git commit -s
```

By signing off, you certify that you have the right to submit the contribution under the repository
license. See [`DCO.md`](DCO.md).

Inbound contributions are accepted under Apache-2.0.

## Style

Use direct language. Prefer testable statements over marketing claims.
