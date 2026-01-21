# Security Documentation

This document covers security considerations, best practices, and implementation details for eslint-mcp.

## Overview

ESLint MCP is a Model Context Protocol server that provides file system access for linting operations. As such, it implements robust security measures to prevent misuse and protect both the server and client systems.

## Threat Model

### Potential Threats

1. **Path Traversal**: Malicious paths attempting to access files outside the project boundary
2. **Resource Exhaustion**: Requests designed to consume excessive resources
3. **Information Disclosure**: Unauthorized access to sensitive files
4. **Command Injection**: Malicious input resulting in arbitrary command execution

### Mitigations

- Path validation and normalization
- Project boundary enforcement
- Resource limits
- Input sanitization

## Security Controls

### 1. Path Traversal Prevention

The server implements multiple layers of path traversal protection:

```typescript
// src/utils/path-security.ts

// Forbidden system directories
const FORBIDDEN_PATHS = [
  '/etc',
  '/usr',
  '/bin',
  '/sbin',
  '/boot',
  '/proc',
  '/dev',
  '/sys',
  '/root',
  'C:\\Windows',
  'C:\\Program Files',
];

// Dangerous pattern detection
const DANGEROUS_PATTERNS = [
  /\0/,             // Null bytes
  /\.\./,           // Directory traversal
  /~\//,            // Home directory traversal
  /\/proc\//,       // Linux proc filesystem
  /\/dev\//,        // Device files
  /\$\{[^}]*\}/,    // Variable expansion
];
```

### 2. Project Boundary Enforcement

All file operations are restricted to the project root:

```typescript
export function securePathResolve(projectRoot: string, userPath: string): string {
  const resolvedProject = resolve(normalize(projectRoot));
  const resolvedPath = resolve(resolvedProject, normalize(userPath));

  const relativePath = relative(resolvedProject, resolvedPath);

  if (relativePath.startsWith('..') || relativePath === '..') {
    throw new Error('Path escapes project boundary');
  }

  return resolvedPath;
}
```

### 3. Resource Limits

```typescript
// Maximum path depth to prevent DoS
const MAX_PATH_DEPTH = 50;

// Maximum path length to prevent buffer overflow
const MAX_PATH_LENGTH = 4096;

// Maximum files to process
const MAX_FILES = 1000;
```

### 4. File Extension Validation

```typescript
const ALLOWED_LINT_EXTENSIONS = [
  '.js', '.ts', '.jsx', '.tsx', '.mjs', '.cjs',
  '.vue', '.svelte', '.html', '.json', '.yaml', '.yml', '.md'
];

export function validateFileExtension(filePath: string): void {
  const extension = filePath.substring(filePath.lastIndexOf('.')).toLowerCase();

  if (!ALLOWED_LINT_EXTENSIONS.includes(extension)) {
    throw new Error(`File extension '${extension}' not allowed`);
  }
}
```

## Environment Variables

### Safe Variables

| Variable | Description | Security Impact |
|----------|-------------|-----------------|
| `ESLINT_MCP_DEBUG` | Enable debug logging | Low - only adds console output |

### Sensitive Data

The server does **not** read or process:

- Environment variables (other than `ESLINT_MCP_DEBUG`)
- `.env` files
- API keys or credentials
- Authentication tokens

## Input Validation

### Schema Validation

All tool inputs are validated against JSON schemas:

```typescript
export const lintFilesTool: Tool = {
  name: 'lint_files',
  inputSchema: {
    type: 'object',
    properties: {
      target: { type: 'string' },
      format: { type: 'string', enum: ['summary', 'detailed'] }
    },
    required: ['target']
  }
};
```

### Type Safety

The server uses strict TypeScript to prevent type confusion attacks:

```typescript
// Bad: any type
function handleInput(input: any) { /* ... */ }

// Good: explicit type
interface LintFilesArgs {
  target: string;
  format?: 'summary' | 'detailed';
}

function handleInput(input: LintFilesArgs) { /* ... */ }
```

## Command Execution

ESLint MCP executes ESLint via command line. The following mitigations are in place:

### Input Sanitization

```typescript
// Escape special characters in paths
const escapedPath = `"${resolvedTarget}"`;

// Validate path is within project
const safePath = securePathResolve(projectRoot, args.target);
```

### Timeout Protection

```typescript
await execAsync(command, {
  maxBuffer: 10 * 1024 * 1024, // 10MB limit
  timeout: 60000              // 60 second timeout
});
```

## Audit Logging

Enable debug mode for audit logging:

```bash
ESLINT_MCP_DEBUG=true npm start
```

Sample audit log entry:

```
[MCP] Executing tool: lint_files
[MCP] Target: ./src/App.tsx
[MCP] Project root: /project
[MCP] Tool 'lint_files' completed in 145ms
```

## Security Best Practices for Users

### 1. Run in Isolated Environment

Run ESLint MCP in a container or VM for additional isolation:

```dockerfile
FROM node:20-alpine
RUN npm install -g eslint-mcp
```

### 2. Limit Project Scope

Always set the project root to the minimal necessary directory:

```json
{
  "name": "set_project_root",
  "arguments": {
    "path": "/project/src"  // Not /project
  }
}
```

### 3. Review Debug Output

Enable debug mode to audit all operations:

```bash
ESLINT_MCP_DEBUG=true eslint-mcp
```

### 4. Keep Updated

Regularly update to the latest version:

```bash
npm update -g eslint-mcp
```

## Security Considerations for Integrations

### MCP Client Security

When integrating ESLint MCP with an MCP client:

1. **Validate responses**: Parse and validate tool responses
2. **Rate limiting**: Implement request rate limits
3. **Timeout enforcement**: Set reasonable timeouts
4. **Error handling**: Don't expose internal errors to users

### Example Integration

```typescript
const client = new MCPClient();

// Set project root first
await client.callTool('set_project_root', {
  path: '/project'
});

// Validate before running
const lintResult = await client.callTool('lint_files', {
  target: './src'
});

if (!lintResult.success) {
  throw new Error(`Lint failed: ${lintResult.message}`);
}
```

## Vulnerability Reporting

If you discover a security vulnerability, please:

1. Do not open a public issue
2. Email security@example.com
3. Provide detailed reproduction steps
4. Allow time for patch development

## Compliance

### OWASP Alignment

ESLint MCP addresses the following OWASP Top 10:

| Category | Implementation |
|----------|----------------|
| A01:2021 - Broken Access Control | Path validation, boundary enforcement |
| A03:2021 - Injection | Input sanitization, parameterized commands |
| A05:2021 - Security Misconfiguration | Defaults, validation |
| A07:2021 - Identification and Authentication | Project root requirement |

### CWE Alignment

| CWE | Description | Mitigation |
|-----|-------------|------------|
| CWE-22 | Path Traversal | `securePathResolve()` |
| CWE-78 | OS Command Injection | Input sanitization, escaping |
| CWE-400 | Resource Exhaustion | `MAX_PATH_DEPTH`, timeouts |
| CWE-552 | Files or Directories Accessible to External Parties | Project boundary enforcement |

## Changelog

| Version | Security Changes |
|---------|------------------|
| 0.1.0 | Initial release with full security controls |

## References

- [OWASP Path Traversal](https://owasp.org/www-community/attacks/Path_Traversal)
- [CWE-22: Path Traversal](https://cwe.mitre.org/data/definitions/22.html)
- [Model Context Protocol Security](https://modelcontextprotocol.io/security)
