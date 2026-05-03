# Privacy

ACR v0.1 is designed to be public and commit-safe by default.

## Do not include by default

- raw prompts
- raw model transcripts
- secrets
- environment variables
- access tokens
- private keys
- full shell output
- authenticated URLs
- unnecessary personal data

## Use references instead

Prefer:

- artifact paths
- artifact hashes
- short summaries
- command names
- exit codes
- policy rule ids
- verification status

## Future private evidence

Future versions may define private evidence bundles. They must be separate from the public ACR core
record and must have explicit retention and access rules.
