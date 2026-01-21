import { Tool } from '@modelcontextprotocol/sdk/types.js';
import type { LintFilesResult } from '../types/config-types.js';
export declare const lintFilesTool: Tool;
export interface LintFilesArgs {
    target: string;
    format?: 'summary' | 'detailed';
    severity?: 'all' | 'error' | 'warning';
    fixableOnly?: boolean;
}
export declare function handleLintFiles(args: LintFilesArgs): Promise<LintFilesResult>;
//# sourceMappingURL=lint-files.d.ts.map