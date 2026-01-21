# eslint-mcp

> A Model Context Protocol (MCP) server that provides AI-optimized ESLint tools for LLM assistants.

[![npm version](https://img.shields.io/npm/v/eslint-mcp.svg)](https://www.npmjs.com/package/eslint-mcp)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue.svg)](https://www.typescriptlang.org/)

## Overview

ESLint MCP is a server that exposes ESLint functionality through the Model Context Protocol, enabling AI assistants to:

- Lint files with structured, AI-friendly output
- Automatically fix lint errors
- Discover lintable files in a project
- Understand ESLint rules and their violations

## Why eslint-mcp?

Traditional ESLint CLI output is designed for humans, not AI assistants:

```bash
# Raw CLI output (hard for LLMs to parse)
✖ src/App.tsx
  10:15  error  '@typescript-eslint/no-explicit-any'  Error  (42:15)

✖ src/utils/helper.ts
  5:8   warning  'foo' is defined but never used  (no-unused-vars)
```

ESLint MCP provides clean, structured JSON output:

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
        }
      ],
      "summary": {
        "totalErrors": 1,
        "totalWarnings": 0,
        "fixableErrors": 1,
        "fixableWarnings": 0
      }
    }
  ]
}
```

## Features

- **AI-Optimized Output**: Uses ESLint JSON reporter for clean, parseable data
- **Auto-Fix Support**: Automatically applies fixable lint rules
- **Path Security**: OWASP-compliant path validation prevents directory traversal
- **Plugin Architecture**: Extensible tool system following MCP best practices
- **TypeScript**: Full type safety for reliable development

## Installation

### Global Installation

```bash
npm install -g eslint-mcp
```

### Local Installation

```bash
npm install --save-dev eslint-mcp
```

### From Source

```bash
git clone https://github.com/yourusername/eslint-mcp.git
cd eslint-mcp
npm install
npm run build
```

## Quick Start

### 1. Set Project Root

Before using any tools, set the project root:

```json
{
  "name": "set_project_root",
  "arguments": {
    "path": "/absolute/path/to/your/project"
  }
}
```

### 2. Lint Files

Lint a file or directory:

```json
{
  "name": "lint_files",
  "arguments": {
    "target": "./src",
    "format": "detailed"
  }
}
```

### 3. Apply Fixes

Auto-fix lint errors:

```json
{
  "name": "apply_fixes",
  "arguments": {
    "target": "./src/App.tsx"
  }
}
```

## Tools Reference

| Tool | Description |
|------|-------------|
| [`set_project_root`](docs/api.md#set_project_root) | Set project root for all operations |
| [`lint_files`](docs/api.md#lint_files) | Lint files with structured output |
| [`apply_fixes`](docs/api.md#apply_fixes) | Auto-fix lint errors |
| [`list_lintable_files`](docs/api.md#list_lintable_files) | Discover lintable files |
| [`explain_rule`](docs/api.md#explain_rule) | Explain ESLint rules |

See [API Documentation](docs/api.md) for detailed tool specifications.

## Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `ESLINT_MCP_DEBUG` | Enable debug mode | `false` |

```bash
ESLINT_MCP_DEBUG=true npm start
```

### Project Configuration

ESLint MCP works with your existing ESLint configuration. No additional setup required.

```javascript
// eslint.config.js (Flat Config)
export default [
  {
    files: ['**/*.{js,ts,mjs}'],
    rules: {
      // your rules
    }
  }
];
```

## AI Assistant Integration

### Claude Desktop

Add to your `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "eslint": {
      "command": "eslint-mcp",
      "args": ["--prefix", "/path/to/project"]
    }
  }
}
```

### Custom MCP Client

```typescript
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';

const server = new Server({ name: 'my-app' });
const transport = new StdioServerTransport();
await server.connect(transport);

// Call tools
const result = await server.callTool('lint_files', {
  target: './src',
  format: 'detailed'
});
```

## Development

See [Development Guide](docs/development.md) for contributing guidelines.

## Security

See [Security Documentation](docs/security.md) for security considerations.

## Architecture

ESLint MCP follows the plugin architecture pattern inspired by [vitest-mcp](https://github.com/nicoffee/vitest-mcp):

```
src/
├── index.ts              # MCP server entry point
├── plugins/
│   ├── plugin-interface.ts   # Plugin contracts
│   ├── plugin-factory.ts     # Factory pattern
│   └── tool-registry.ts      # Tool execution engine
├── tools/
│   ├── set-project-root.ts   # Context management
│   ├── lint-files.ts         # Core linting
│   ├── apply-fixes.ts        # Auto-fix
│   └── ...
└── utils/
    ├── path-security.ts      # Security utilities
    └── output-processor.ts   # Format utilities
```

## License

MIT License - see [LICENSE](LICENSE) for details.

## Contributing

Contributions are welcome! Please read our [Development Guide](docs/development.md) for contributing guidelines.

## Acknowledgments

- [vitest-mcp](https://github.com/nicoffee/vitest-mcp) for the architecture inspiration
- [Model Context Protocol](https://modelcontextprotocol.io/) for the protocol specification
