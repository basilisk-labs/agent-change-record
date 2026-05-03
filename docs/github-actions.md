# GitHub Actions

ACR can be used as a pull-request merge gate.

Example shape:

```yaml
name: ACR

on:
  pull_request:

jobs:
  acr:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm ci
      - run: npm test
```

Tool-specific integrations should run an ACR CI validator, for example:

```bash
agentplane acr check "$TASK_ID" --mode ci --json
```

The check should fail when the ACR is missing, invalid, stale, or not merge-ready.
