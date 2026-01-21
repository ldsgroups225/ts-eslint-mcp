# ESLint MCP Examples

This directory contains example workflows demonstrating how to use ESLint MCP tools.

## Example Files

| File | Description |
|------|-------------|
| [basic-usage.json](basic-usage.json) | Simple workflow: set root → list files → lint → fix → verify |
| [batch-linting.json](batch-linting.json) | Lint and fix entire project |
| [rule-explanation.json](rule-explanation.json) | Understand ESLint rules |
| [ai-workflow.json](ai-workflow.json) | Complete AI code review assistant workflow |

## Running Examples

### Using curl (with MCP-compatible server)

```bash
# Set project root
curl -X POST http://localhost:3000/tools/set_project_root \
  -H "Content-Type: application/json" \
  -d '{"path": "/path/to/project"}'

# Lint files
curl -X POST http://localhost:3000/tools/lint_files \
  -H "Content-Type: application/json" \
  -d '{"target": "./src", "format": "detailed"}'
```

### Using MCP Inspector

```bash
npx @modelcontextprotocol/inspector ./dist/index.js
```

### Claude Desktop

Add to your `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "eslint": {
      "command": "node",
      "args": ["/path/to/eslint-mcp/dist/index.js"]
    }
  }
}
```

## Workflow Patterns

### Pattern 1: Quick Lint and Fix

```
set_project_root → lint_files → apply_fixes
```

### Pattern 2: Comprehensive Review

```
set_project_root → list_lintable_files → lint_files → explain_rule (for issues) → apply_fixes → lint_files (verify)
```

### Pattern 3: Pre-commit Hook

```
set_project_root → lint_files → apply_fixes → lint_files (verify)
```

## Common Issues

### "Project root not set"

Make sure to call `set_project_root` first with an absolute path:

```json
{
  "path": "/absolute/path/to/project"
}
```

### "Path escapes project boundary"

Use paths relative to the project root:

```json
{
  "target": "./src/App.tsx"
}
```

### "ESLint not found"

Ensure ESLint is installed in your project:

```bash
npm install --save-dev eslint
```
