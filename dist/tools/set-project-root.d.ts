import { Tool } from '@modelcontextprotocol/sdk/types.js';
export declare const setProjectRootTool: Tool;
export interface SetProjectRootArgs {
    path: string;
}
export interface SetProjectRootResult {
    success: boolean;
    projectRoot: string;
    projectName: string;
    message: string;
}
export declare function handleSetProjectRoot(args: SetProjectRootArgs): Promise<SetProjectRootResult>;
export declare function requireProjectRoot(): string;
//# sourceMappingURL=set-project-root.d.ts.map