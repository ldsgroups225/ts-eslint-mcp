import { createToolPlugin } from './plugin-factory.js';
import { setProjectRootTool, handleSetProjectRoot } from '../tools/set-project-root.js';
import { lintFilesTool, handleLintFiles } from '../tools/lint-files.js';
import { applyFixesTool, handleApplyFixes } from '../tools/apply-fixes.js';
import { listLintableFilesTool, handleListLintableFiles } from '../tools/list-lintable-files.js';
import { explainRuleTool, handleExplainRule } from '../tools/explain-rule.js';
export const setProjectRootPlugin = createToolPlugin(setProjectRootTool, handleSetProjectRoot);
export const lintFilesPlugin = createToolPlugin(lintFilesTool, handleLintFiles);
export const applyFixesPlugin = createToolPlugin(applyFixesTool, handleApplyFixes);
export const listLintableFilesPlugin = createToolPlugin(listLintableFilesTool, handleListLintableFiles);
export const explainRulePlugin = createToolPlugin(explainRuleTool, handleExplainRule);
export const allPlugins = [
    setProjectRootPlugin,
    lintFilesPlugin,
    applyFixesPlugin,
    listLintableFilesPlugin,
    explainRulePlugin,
];
//# sourceMappingURL=tool-plugins.js.map