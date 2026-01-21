import { Tool } from '@modelcontextprotocol/sdk/types.js';
import type { ListLintableFilesResult } from '../types/config-types.js';
export declare const listLintableFilesTool: Tool;
export interface ListLintableFilesArgs {
    directory?: string;
}
export declare function handleListLintableFiles(args: ListLintableFilesArgs): Promise<ListLintableFilesResult>;
//# sourceMappingURL=list-lintable-files.d.ts.map