# Development Guide

This guide covers setting up a development environment, understanding the codebase, and contributing to eslint-mcp.

## Prerequisites

- Node.js >= 18.0.0
- npm >= 9.0.0
- Git

## Quick Start

### Clone and Install

```bash
git clone https://github.com/yourusername/eslint-mcp.git
cd eslint-mcp
npm install
```

### Build

```bash
npm run build
```

### Run Tests

```bash
npm test
```

### Development Mode

```bash
npm run dev
```

## Project Structure

```
eslint-mcp/
├── src/
│   ├── index.ts              # MCP server entry point
│   ├── plugins/
│   │   ├── plugin-interface.ts   # Plugin contracts
│   │   ├── plugin-factory.ts     # Factory pattern
│   │   ├── tool-registry.ts      # Tool execution engine
│   │   ├── tool-plugins.ts       # Plugin exports
│   │   └── index.ts
│   ├── tools/
│   │   ├── set-project-root.ts   # Context management
│   │   ├── lint-files.ts         # Core linting
│   │   ├── apply-fixes.ts        # Auto-fix
│   │   ├── list-lintable-files.ts # File discovery
│   │   └── explain-rule.ts       # Rule explanations
│   ├── utils/
│   │   ├── path-security.ts      # Security utilities
│   │   ├── file-utils.ts         # File operations
│   │   └── output-processor.ts   # Format utilities
│   ├── types/
│   │   └── config-types.ts       # Type definitions
│   ├── context/
│   │   └── project-context.ts    # Project context
│   └── resources/
│       └── usage-guide.md
├── docs/
│   ├── api.md
│   ├── development.md
│   └── security.md
├── package.json
├── tsconfig.json
└── eslint.config.js
```

## Architecture

### Plugin System

ESLint MCP uses a plugin-based architecture inspired by vitest-mcp:

```typescript
// Plugin interface
interface ToolPlugin<TArgs = unknown, TResult = unknown> {
  readonly tool: Tool;
  readonly handler: (args: TArgs) => Promise<TResult>;
  readonly validate?: (args: unknown) => args is TArgs;
}
```

### Tool Registration

```typescript
// Register a tool
registry.register(
  createToolPlugin(
    toolDefinition,  // Tool schema
    handler,          // Implementation
    validator         // Optional custom validator
  )
);
```

### Execution Flow

```
MCP Request
    ↓
Tool Registry
    ↓
Plugin Validator
    ↓
Plugin Handler
    ↓
Result Formatter
    ↓
MCP Response
```

## Adding a New Tool

### 1. Define Tool Schema

```typescript
// src/tools/my-new-tool.ts
import { Tool } from '@modelcontextprotocol/sdk/types.js';

export const myNewTool: Tool = {
  name: 'my_new_tool',
  description: 'Description of what the tool does',
  inputSchema: {
    type: 'object',
    properties: {
      param1: { type: 'string', description: '...' },
      param2: { type: 'number', description: '...' }
    },
    required: ['param1']
  }
};
```

### 2. Implement Handler

```typescript
export interface MyNewToolArgs {
  param1: string;
  param2?: number;
}

export async function handleMyNewTool(args: MyNewToolArgs) {
  // Implementation
  return { success: true, data: {} };
}
```

### 3. Create Plugin

```typescript
import { createToolPlugin } from '../plugins/plugin-factory.js';

export const myNewToolPlugin = createToolPlugin(
  myNewTool,
  handleMyNewTool
);
```

### 4. Register Plugin

```typescript
// src/plugins/tool-plugins.ts
import { myNewToolPlugin } from '../tools/my-new-tool.js';

export const allPlugins = [
  // ... existing plugins
  myNewToolPlugin,
];
```

## Code Style

### TypeScript

- Use strict TypeScript
- Enable `noImplicitAny`
- Use explicit return types

### Error Handling

```typescript
try {
  const result = await someOperation();
  return { success: true, data: result };
} catch (error) {
  return {
    success: false,
    message: error instanceof Error ? error.message : 'Unknown error'
  };
}
```

### Security

All file paths must be validated:

```typescript
import { securePathResolve } from '../utils/path-security.js';

const safePath = securePathResolve(projectRoot, userPath);
```

## Testing

### Unit Tests

```bash
npm test
```

### Integration Tests

```bash
npm run test:integration
```

### Manual Testing

```bash
# Build
npm run build

# Run with debug
ESLINT_MCP_DEBUG=true node dist/index.js
```

## Debugging

### Enable Debug Mode

```bash
ESLINT_MCP_DEBUG=true npm start
```

### Debug Output

```typescript
console.error(`[ToolName] Debug message`, debugData);
```

## Building

### Production Build

```bash
npm run build
```

### Type Checking

```bash
npm run typecheck
```

### Linting

```bash
npm run lint
```

## CI/CD

### GitHub Actions

The project includes CI workflows for:

- Linting
- Type checking
- Testing
- Building

## Release Process

1. Update version in `package.json`
2. Update CHANGELOG.md
3. Create GitHub release
4. Publish to npm

## Common Issues

### "ESLint not found"

Ensure ESLint is installed in the target project:

```bash
npm install --save-dev eslint
```

### "Path escapes project boundary"

Use relative paths from the project root:

```json
{ "target": "./src" }
```

### "Project root not set"

Call `set_project_root` first:

```json
{ "name": "set_project_root", "arguments": { "path": "/absolute/path" } }
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## Style Guide

### Naming Conventions

| Type | Convention | Example |
|------|------------|---------|
| Tools | snake_case | `lint_files` |
| Files | kebab-case | `set-project-root.ts` |
| Classes | PascalCase | `ProjectContext` |
| Functions | camelCase | `handleLintFiles` |
| Constants | UPPER_SNAKE_CASE | `MAX_PATH_DEPTH` |

### Comments

Use JSDoc for public APIs:

```typescript
/**
 * Processes lint results into AI-friendly format.
 * @param results - Raw ESLint results
 * @returns Processed results
 */
export function processLintResults(results: ESLintLintResult[]): StructuredLintResult[]
```

### Imports

```typescript
// External
import { Server } from '@modelcontextprotocol/sdk/server/index.js';

// Internal
import { projectContext } from '../context/project-context.js';
```
