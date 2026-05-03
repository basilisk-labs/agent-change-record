# Extension Model

ACR keeps the core schema small and uses extensions for vendor-specific data.

## Extension keys

Extension keys must use reverse-DNS names:

```json
{
  "extensions": {
    "io.agentplane.example": {
      "value": "example"
    }
  }
}
```

## Rules

Extensions must not:

- override core fields
- be required for core validation
- include secrets by default
- change the meaning of `result.merge_ready`

Validators should ignore unknown extensions unless strict vendor-specific validation is explicitly
enabled.
