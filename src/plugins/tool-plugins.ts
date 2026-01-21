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
  listLintableFilesTool,
  handleListLintableFiles,
  ListLintableFilesArgs
} from '../tools/list-lintable-files.js';
import {
  explainRuleTool,
  handleExplainRule,
  ExplainRuleArgs
} from '../tools/explain-rule.js';
import type {
  SetProjectRootResult,
  LintFilesResult,
  ApplyFixesResult,
  ListLintableFilesResult,
  ExplainRuleResult
} from '../types/config-types.js';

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

export const listLintableFilesPlugin = createToolPlugin<ListLintableFilesArgs, ListLintableFilesResult>(
  listLintableFilesTool,
  handleListLintableFiles
);

export const explainRulePlugin = createToolPlugin<ExplainRuleArgs, ExplainRuleResult>(
  explainRuleTool,
  handleExplainRule
);

export const allPlugins = [
  setProjectRootPlugin,
  lintFilesPlugin,
  applyFixesPlugin,
  listLintableFilesPlugin,
  explainRulePlugin,
];
