import { Tool } from '@modelcontextprotocol/sdk/types.js';
import type { ApplyFixesResult } from '../types/config-types.js';
export declare const applyFixesTool: Tool;
export interface ApplyFixesArgs {
    target: string;
}
export declare function handleApplyFixes(args: ApplyFixesArgs): Promise<ApplyFixesResult>;
//# sourceMappingURL=apply-fixes.d.ts.map