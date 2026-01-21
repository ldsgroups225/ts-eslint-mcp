# API Reference

Complete documentation for all ESLint MCP tools.

## Table of Contents

- [set_project_root](#set_project_root)
- [lint_files](#lint_files)
- [apply_fixes](#apply_fixes)
- [list_lintable_files](#list_lintable_files)
- [explain_rule](#explain_rule)

---

## set_project_root

Set the project root directory for all subsequent operations. This **must** be called before using any other tools.

### Tool Definition

```json
{
  "name": "set_project_root",
  "description": "Set the project root directory for all subsequent operations. This must be called before using other tools to specify which repository to work with.",
  "inputSchema": {
    "type": "object",
    "properties": {
      "path": {
        "type": "string",
        "description": "Absolute path to the project root directory (must start with / on Unix or drive letter on Windows)"
      }
    },
    "required": ["path"]
  }
}
```

### Arguments

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `path` | string | Yes | Absolute path to the project root |

### Response

```typescript
interface SetProjectRootResult {
  success: boolean;
  projectRoot: string;
  projectName: string;
  message: string;
}
```

### Example

**Request:**
```json
{
  "name": "set_project_root",
  "arguments": {
    "path": "/Users/developer/Projects/my-awesome-project"
  }
}
```

**Response:**
```json
{
  "success": true,
  "projectRoot": "/Users/developer/Projects/my-awesome-project",
  "projectName": "my-awesome-project",
  "message": "Project root set to: /Users/developer/Projects/my-awesome-project"
}
```

### Error Cases

| Error | Cause | Solution |
|-------|-------|----------|
| Path must be absolute | Relative path provided | Use absolute path starting with `/` |
| Directory does not exist | Path is invalid | Verify path exists |
| No ESLint config found | Not a valid project | Ensure ESLint is configured |

---

## lint_files

Lint files using ESLint and return structured, AI-optimized output.

### Tool Definition

```json
{
  "name": "lint_files",
  "description": "Lint files using ESLint and return structured, AI-optimized output. Uses ESLint JSON reporter for clean data that LLMs can easily parse and understand.",
  "inputSchema": {
    "type": "object",
    "properties": {
      "target": {
        "type": "string",
        "description": "File or directory to lint. Relative paths are resolved from the project root."
      },
      "format": {
        "type": "string",
        "enum": ["summary", "detailed"],
        "description": "Output format: \"summary\" (overview) or \"detailed\" (line-by-line). Auto-detects based on number of issues if not specified."
      }
    },
    "required": ["target"]
  }
}
```

### Arguments

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `target` | string | Yes | File or directory to lint |
| `format` | "summary" \| "detailed" | No | Output format (auto-detected if not specified) |

### Response

```typescript
interface LintFilesResult {
  success: boolean;
  results: StructuredLintResult[];
  summary: {
    filesScanned: number;
    totalErrors: number;
    totalWarnings: number;
    filesWithErrors: number;
  };
  message: string;
}

interface StructuredLintResult {
  filePath: string;
  errors: StructuredLintIssue[];
  summary: {
    totalErrors: number;
    totalWarnings: number;
    fixableErrors: number;
    fixableWarnings: number;
  };
}

interface StructuredLintIssue {
  line: number;
  column: number;
  ruleId: string;
  message: string;
  severity: "error" | "warning";
  fixable: boolean;
  fix?: {
    text: string;
  };
}
```

### Example

**Request:**
```json
{
  "name": "lint_files",
  "arguments": {
    "target": "./src/App.tsx",
    "format": "detailed"
  }
}
```

**Response:**
```json
{
  "success": true,
  "results": [
    {
      "filePath": "/project/src/App.tsx",
      "errors": [
        {
          "line": 10,
          "column": 15,
          "ruleId": "@typescript-eslint/no-explicit-any",
          "message": "Unexpected any value in conditional context.",
          "severity": "error",
          "fixable": true
        },
        {
          "line": 42,
          "column": 8,
          "ruleId": "no-unused-vars",
          "message": "'foo' is defined but never used.",
          "severity": "warning",
          "fixable": false
        }
      ],
      "summary": {
        "totalErrors": 1,
        "totalWarnings": 1,
        "fixableErrors": 1,
        "fixableWarnings": 0
      }
    }
  ],
  "summary": {
    "filesScanned": 1,
    "totalErrors": 1,
    "totalWarnings": 1,
    "filesWithErrors": 1
  },
  "message": "File: /project/src/App.tsx\n========================================\n❌ @typescript-eslint/no-explicit-any (10:15) 🔧\n   Unexpected any value in conditional context.\n\n⚠️ no-unused-vars (42:8)\n   'foo' is defined but never used.\n"
}
```

### Output Formats

#### Summary Format

Best for many issues across multiple files:

```
Lint Results:
  Files scanned: 5
  Files with issues: 3
  Total errors: 12
  Total warnings: 8

Files with issues:
  - src/App.tsx: 5 issue(s) (3 fixable)
  - src/utils/helper.ts: 8 issue(s) (5 fixable)
  - src/components/Button.tsx: 7 issue(s) (2 fixable)
```

#### Detailed Format

Best for few issues or focused work:

```
File: /project/src/App.tsx
============================================================
❌ @typescript-eslint/no-explicit-any (10:15) 🔧
   Unexpected any value in conditional context.

⚠️ no-unused-vars (42:8)
   'foo' is defined but never used.
```

---

## apply_fixes

Automatically fix lint errors using ESLint `--fix`.

### Tool Definition

```json
{
  "name": "apply_fixes",
  "description": "Automatically fix lint errors using ESLint --fix. This applies safe, auto-fixable rules like formatting, import sorting, and common style issues.",
  "inputSchema": {
    "type": "object",
    "properties": {
      "target": {
        "type": "string",
        "description": "File or directory to fix. Relative paths are resolved from the project root."
      }
    },
    "required": ["target"]
  }
}
```

### Arguments

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `target` | string | Yes | File or directory to fix |

### Response

```typescript
interface ApplyFixesResult {
  success: boolean;
  filesFixed: number;
  message: string;
  errors?: string[];
}
```

### Example

**Request:**
```json
{
  "name": "apply_fixes",
  "arguments": {
    "target": "./src"
  }
}
```

**Response:**
```json
{
  "success": true,
  "filesFixed": 3,
  "message": "Successfully fixed lint issues in 3 file(s)."
}
```

### Fixable Rules

Common fixable ESLint rules:

| Rule | Category |
|------|----------|
| `semi` | Stylistic |
| `quotes` | Stylistic |
| `indent` | Stylistic |
| `comma-dangle` | Stylistic |
| `object-curly-spacing` | Stylistic |
| `import/order` | Import |
| `no-trailing-spaces` | Stylistic |
| `eol-last` | Stylistic |
| `array-bracket-spacing` | Stylistic |
| `arrow-spacing` | Stylistic |

---

## list_lintable_files

Discover lintable files in a directory.

### Tool Definition

```json
{
  "name": "list_lintable_files",
  "description": "Discover lintable files in a directory. Returns a list of files that ESLint would process.",
  "inputSchema": {
    "type": "object",
    "properties": {
      "directory": {
        "type": "string",
        "description": "Directory to search for lintable files. Defaults to project root if not specified."
      }
    }
  }
}
```

### Arguments

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `directory` | string | No | Directory to search (defaults to project root) |

### Response

```typescript
interface ListLintableFilesResult {
  success: boolean;
  files: string[];
  message: string;
}
```

### Example

**Request:**
```json
{
  "name": "list_lintable_files",
  "arguments": {
    "directory": "./src"
  }
}
```

**Response:**
```json
{
  "success": true,
  "files": [
    "/project/src/App.tsx",
    "/project/src/utils/helper.ts",
    "/project/src/components/Button.tsx",
    "/project/src/hooks/useCustom.ts"
  ],
  "message": "Found 4 lintable file(s)"
}
```

### Search Patterns

Default lint patterns:

- `**/*.{js,ts,jsx,tsx,mjs,cjs}`
- `**/*.vue`
- `**/*.svelte`
- `**/*.html`

Excluded directories:

- `node_modules`
- `dist`
- `.git`
- `.cache`
- `coverage`

---

## explain_rule

Get an explanation for an ESLint rule.

### Tool Definition

```json
{
  "name": "explain_rule",
  "description": "Get an explanation for an ESLint rule. Helps LLMs understand why a rule exists and how to fix violations.",
  "inputSchema": {
    "type": "object",
    "properties": {
      "ruleId": {
        "type": "string",
        "description": "The ESLint rule ID"
      }
    },
    "required": ["ruleId"]
  }
}
```

### Arguments

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `ruleId` | string | Yes | The ESLint rule ID |

### Response

```typescript
interface ExplainRuleResult {
  success: boolean;
  ruleId: string;
  description: string;
  documentationUrl?: string;
  category?: string;
  message: string;
}
```

### Example

**Request:**
```json
{
  "name": "explain_rule",
  "arguments": {
    "ruleId": "@typescript-eslint/no-explicit-any"
  }
}
```

**Response:**
```json
{
  "success": true,
  "ruleId": "@typescript-eslint/no-explicit-any",
  "description": "Disallows use of the \"any\" type which reduces TypeScript type safety benefits.",
  "documentationUrl": "https://typescript-eslint.io/rules/no-explicit-any",
  "category": "TypeScript",
  "message": "Rule: @typescript-eslint/no-explicit-any\nCategory: TypeScript\n\nDisallows use of the \"any\" type which reduces TypeScript type safety benefits.\n\nDocumentation: https://typescript-eslint.io/rules/no-explicit-any"
}
```

### Supported Rules

Common rules with detailed explanations:

| Rule | Category |
|------|----------|
| `@typescript-eslint/no-explicit-any` | TypeScript |
| `@typescript-eslint/no-unused-vars` | TypeScript |
| `@typescript-eslint/explicit-function-return-type` | TypeScript |
| `no-unused-vars` | Best Practices |
| `no-console` | Best Practices |
| `eqeqeq` | Best Practices |
| `semi` | Stylistic |
| `quotes` | Stylistic |
| `import/order` | ES Modules |
| `unused-imports/no-unused-imports` | Best Practices |

---

## Error Handling

All tools return consistent error responses:

```typescript
{
  "success": false,
  "message": "Error description",
  "error": {
    "message": "Detailed error message",
    "tool": "tool_name",
    "hint": "Suggested solution"
  }
}
```

### Common Errors

| Error | Cause | Solution |
|-------|-------|----------|
| "Project root not set" | Context not initialized | Call `set_project_root` first |
| "File not found" | Invalid path | Verify path exists |
| "ESLint not found" | ESLint not installed | `npm install --save-dev eslint` |
| "Path escapes project boundary" | Security violation | Use relative paths from project root |
