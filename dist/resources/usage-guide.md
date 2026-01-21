# ESLint MCP Server

A Model Context Protocol server that provides AI-optimized ESLint tools for LLM assistants.

## Tools

### `set_project_root`
Set the project root directory for all operations.

**Arguments:**
- `path` (required): Absolute path to the project root

**Example:**
```json
{
  "path": "/Users/username/Projects/my-project"
}
```

---

### `lint_files`
Lint files using ESLint and return structured output.

**Arguments:**
- `target` (required): File or directory to lint
- `format` (optional): "summary" or "detailed"

**Example:**
```json
{
  "target": "./src",
  "format": "detailed"
}
```

---

### `apply_fixes`
Automatically fix lint errors using ESLint --fix.

**Arguments:**
- `target` (required): File or directory to fix

**Example:**
```json
{
  "target": "./src/App.tsx"
}
```

---

### `list_lintable_files`
Discover lintable files in a directory.

**Arguments:**
- `directory` (optional): Directory to search

**Example:**
```json
{
  "directory": "./src"
}
```

---

### `explain_rule`
Get an explanation for an ESLint rule.

**Arguments:**
- `ruleId` (required): The ESLint rule ID

**Example:**
```json
{
  "ruleId": "@typescript-eslint/no-explicit-any"
}
```

## Usage

1. Set the project root first:
   ```
   set_project_root({ "path": "/path/to/project" })
   ```

2. Run linting:
   ```
   lint_files({ "target": "./src" })
   ```

3. Apply fixes:
   ```
   apply_fixes({ "target": "./src" })
   ```
