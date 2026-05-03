# GitLab CI

ACR can be validated in merge-request pipelines.

Example shape:

```yaml
acr:
  image: node:22
  script:
    - npm ci
    - npm test
```

Tool-specific integrations should run an ACR CI validator:

```bash
agentplane acr check "$TASK_ID" --mode ci --json
```

The validator should fail when policy, verification, or evidence requirements are not satisfied.
