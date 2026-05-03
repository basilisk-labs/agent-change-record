# CLI Support

ACR-compatible tools should expose producer and validator commands.

Recommended command shape:

```bash
acr generate <task-id> --work-commit <rev> --write
acr validate <task-id-or-path> --mode schema|local|ci
acr check <task-id> --mode ci
acr explain <task-id-or-path>
acr schema --version 0.1
```

## Producer requirements

Producers should:

- derive ACR from canonical workflow artifacts
- write repository-relative evidence paths
- avoid overwriting existing records unless explicitly requested
- emit machine-readable errors
- keep prompts and raw transcripts out of the default public record

## Validator requirements

Validators should support:

- schema validation
- local evidence checks
- CI merge-gate checks
- strict mode for warning-as-failure policies

Schema validation alone is not enough for merge gating.
