import { createToolPlugin } from './plugin-factory.js';
import {
  setProjectRootTool,
  handleSetProjectRoot,
  SetProjectRootArgs
} from '../tools/set-project-root.js';
import {
  lintFilesTool,
  handleLintFiles,
  LintFilesArgs
} from '../tools/lint-files.js';
import {
  applyFixesTool,
  handleApplyFixes,
  ApplyFixesArgs
} from '../tools/apply-fixes.js';
import {
  listFilesTool,
  handleListFiles,
  ListFilesArgs
} from '../tools/list-lintable-files.js';
import {
  explainRuleTool,
  handleExplainRule,
  ExplainRuleArgs
} from '../tools/explain-rule.js';
// TypeScript tools
import {
  checkTypesTool,
  handleCheckTypes,
  CheckTypesArgs
} from '../tools/typescript/check-types.js';
import {
  readTsconfigTool,
  handleReadTsconfig,
  ReadTsconfigArgs
} from '../tools/typescript/read-tsconfig.js';
import {
  explainTsErrorTool,
  handleExplainTsError,
  ExplainTsErrorArgs
} from '../tools/typescript/explain-ts-error.js';
import type {
  SetProjectRootResult,
  LintFilesResult,
  ApplyFixesResult,
  ListLintableFilesResult,
  ExplainRuleResult
} from '../types/config-types.js';
import type { TscError } from '../utils/tsc-output-processor.js';
import type { ReadTsconfigResult } from '../tools/typescript/read-tsconfig.js';
import type { ExplainTsErrorResult } from '../tools/typescript/explain-ts-error.js';

// Re-export types
export type { CheckTypesArgs, CheckTypesResult } from '../tools/typescript/check-types.js';
export type { ReadTsconfigArgs, ReadTsconfigResult } from '../tools/typescript/read-tsconfig.js';
export type { ExplainTsErrorArgs, ExplainTsErrorResult } from '../tools/typescript/explain-ts-error.js';

// ESLint Plugins
export const setProjectRootPlugin = createToolPlugin<SetProjectRootArgs, SetProjectRootResult>(
  setProjectRootTool,
  handleSetProjectRoot
);

export const lintFilesPlugin = createToolPlugin<LintFilesArgs, LintFilesResult>(
  lintFilesTool,
  handleLintFiles
);

export const applyFixesPlugin = createToolPlugin<ApplyFixesArgs, ApplyFixesResult>(
  applyFixesTool,
  handleApplyFixes
);

export const listFilesPlugin = createToolPlugin<ListFilesArgs, ListLintableFilesResult>(
  listFilesTool,
  handleListFiles
);

export const explainRulePlugin = createToolPlugin<ExplainRuleArgs, ExplainRuleResult>(
  explainRuleTool,
  handleExplainRule
);

// TypeScript Plugins
export const checkTypesPlugin = createToolPlugin<CheckTypesArgs, { success: boolean; errors: TscError[]; summary: { filesWithErrors: number; totalErrors: number; totalWarnings: number; }; message: string; }>(
  checkTypesTool,
  handleCheckTypes
);

export const readTsconfigPlugin = createToolPlugin<ReadTsconfigArgs, ReadTsconfigResult>(
  readTsconfigTool,
  handleReadTsconfig
);

export const explainTsErrorPlugin = createToolPlugin<ExplainTsErrorArgs, ExplainTsErrorResult>(
  explainTsErrorTool,
  handleExplainTsError
);

// Backward compatibility
export const listLintableFilesPlugin = listFilesPlugin;

export const allPlugins = [
  // Context
  setProjectRootPlugin,
  // ESLint Tools
  lintFilesPlugin,
  applyFixesPlugin,
  listFilesPlugin,
  explainRulePlugin,
  // TypeScript Tools
  checkTypesPlugin,
  readTsconfigPlugin,
  explainTsErrorPlugin,
];
