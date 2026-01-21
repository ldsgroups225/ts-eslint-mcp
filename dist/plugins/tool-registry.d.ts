import { Tool } from '@modelcontextprotocol/sdk/types.js';
import { IToolRegistry, ToolPlugin, MCPToolResponse, PluginExecutionConfig } from './plugin-interface.js';
export declare class ToolRegistry implements IToolRegistry {
    private plugins;
    private config;
    constructor(config?: PluginExecutionConfig);
    register<TArgs, TResult>(plugin: ToolPlugin<TArgs, TResult>): void;
    execute(name: string, args: unknown): Promise<MCPToolResponse>;
    getTools(): Tool[];
    hasPlugin(name: string): boolean;
    getPluginNames(): string[];
    private getDefaultErrorHint;
    private formatDefaultResponse;
    updateConfig(config: Partial<PluginExecutionConfig>): void;
    clear(): void;
    get size(): number;
}
//# sourceMappingURL=tool-registry.d.ts.map