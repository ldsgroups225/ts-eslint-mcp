import { Tool } from '@modelcontextprotocol/sdk/types.js';
export interface ToolPlugin<TArgs = unknown, TResult = unknown> {
    readonly tool: Tool;
    readonly handler: (args: TArgs) => Promise<TResult>;
    readonly validate?: (args: unknown) => args is TArgs;
}
export type PluginExecutionResult<T> = {
    success: boolean;
    data?: T;
    error?: {
        message: string;
        stack?: string;
        tool: string;
        arguments: unknown;
        hint?: string;
    };
};
export interface MCPToolResponse {
    content: Array<{
        type: 'text';
        text: string;
    }>;
    _meta?: {
        [x: string]: unknown;
    };
    [x: string]: unknown;
}
export interface IToolRegistry {
    register<TArgs, TResult>(plugin: ToolPlugin<TArgs, TResult>): void;
    execute(name: string, args: unknown): Promise<MCPToolResponse>;
    getTools(): Tool[];
    hasPlugin(name: string): boolean;
    getPluginNames(): string[];
}
export interface PluginExecutionConfig {
    debug?: boolean;
    getErrorHint?: (error: string) => string;
    formatResponse?: <T>(result: PluginExecutionResult<T>) => MCPToolResponse;
}
export declare class PluginValidationError extends Error {
    readonly toolName: string;
    readonly args: unknown;
    constructor(message: string, toolName: string, args: unknown);
}
//# sourceMappingURL=plugin-interface.d.ts.map