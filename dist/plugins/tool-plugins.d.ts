import { SetProjectRootArgs } from '../tools/set-project-root.js';
import { LintFilesArgs } from '../tools/lint-files.js';
import { ApplyFixesArgs } from '../tools/apply-fixes.js';
import { ListLintableFilesArgs } from '../tools/list-lintable-files.js';
import { ExplainRuleArgs } from '../tools/explain-rule.js';
import type { SetProjectRootResult, LintFilesResult, ApplyFixesResult, ListLintableFilesResult, ExplainRuleResult } from '../types/config-types.js';
export declare const setProjectRootPlugin: import("./plugin-interface.js").ToolPlugin<SetProjectRootArgs, SetProjectRootResult>;
export declare const lintFilesPlugin: import("./plugin-interface.js").ToolPlugin<LintFilesArgs, LintFilesResult>;
export declare const applyFixesPlugin: import("./plugin-interface.js").ToolPlugin<ApplyFixesArgs, ApplyFixesResult>;
export declare const listLintableFilesPlugin: import("./plugin-interface.js").ToolPlugin<ListLintableFilesArgs, ListLintableFilesResult>;
export declare const explainRulePlugin: import("./plugin-interface.js").ToolPlugin<ExplainRuleArgs, ExplainRuleResult>;
export declare const allPlugins: (import("./plugin-interface.js").ToolPlugin<SetProjectRootArgs, SetProjectRootResult> | import("./plugin-interface.js").ToolPlugin<LintFilesArgs, LintFilesResult> | import("./plugin-interface.js").ToolPlugin<ApplyFixesArgs, ApplyFixesResult> | import("./plugin-interface.js").ToolPlugin<ListLintableFilesArgs, ListLintableFilesResult> | import("./plugin-interface.js").ToolPlugin<ExplainRuleArgs, ExplainRuleResult>)[];
//# sourceMappingURL=tool-plugins.d.ts.map