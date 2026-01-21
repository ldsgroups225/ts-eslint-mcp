import { Tool } from '@modelcontextprotocol/sdk/types.js';
import {
  IToolRegistry,
  ToolPlugin,
  PluginExecutionResult,
  MCPToolResponse,
  PluginExecutionConfig,
} from './plugin-interface.js';

export class ToolRegistry implements IToolRegistry {
  private plugins = new Map<string, ToolPlugin<unknown, unknown>>();
  private config: PluginExecutionConfig;

  constructor(config: PluginExecutionConfig = {}) {
    this.config = {
      debug: config.debug ?? false,
      getErrorHint: config.getErrorHint ?? this.getDefaultErrorHint,
      formatResponse: config.formatResponse ?? this.formatDefaultResponse,
    };
  }

  register<TArgs, TResult>(plugin: ToolPlugin<TArgs, TResult>): void {
    const toolName = plugin.tool.name;
    if (this.plugins.has(toolName)) {
      throw new Error(`Plugin '${toolName}' is already registered`);
    }
    if (this.config.debug) {
      console.error(`[ToolRegistry] Registering plugin: ${toolName}`);
    }
    this.plugins.set(toolName, plugin as ToolPlugin<unknown, unknown>);
  }

  async execute(name: string, args: unknown): Promise<MCPToolResponse> {
    const plugin = this.plugins.get(name);
    if (!plugin) {
      const error: PluginExecutionResult<never> = {
        success: false,
        error: {
          message: `Unknown tool: ${name}`,
          tool: name,
          arguments: args,
          hint: `Available tools: ${Array.from(this.plugins.keys()).join(', ')}`,
        },
      };
      return this.config.formatResponse!(error);
    }

    if (this.config.debug) {
      console.error(`[ToolRegistry] Executing tool: ${name}`, JSON.stringify(args, null, 2));
    }

    try {
      if (plugin.validate && !plugin.validate(args)) {
        throw new Error(`Invalid arguments for tool '${name}'`);
      }

      const startTime = Date.now();
      const result = await plugin.handler(args);
      const duration = Date.now() - startTime;

      if (this.config.debug) {
        console.error(`[ToolRegistry] Tool '${name}' completed in ${duration}ms`);
      }

      const successResult: PluginExecutionResult<typeof result> = { success: true, data: result };
      return this.config.formatResponse!(successResult);
    } catch (error) {
      const errorDetails = {
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
        tool: name,
        arguments: args,
        hint: this.config.getErrorHint!(error instanceof Error ? error.message : 'Unknown error'),
      };

      const errorResult: PluginExecutionResult<never> = { success: false, error: errorDetails };
      return this.config.formatResponse!(errorResult);
    }
  }

  getTools(): Tool[] {
    return Array.from(this.plugins.values()).map(plugin => plugin.tool);
  }

  hasPlugin(name: string): boolean {
    return this.plugins.has(name);
  }

  getPluginNames(): string[] {
    return Array.from(this.plugins.keys());
  }

  private getDefaultErrorHint(error: string): string {
    if (error.includes("ENOENT")) {
      return "File or directory not found. Check that the path exists and is correct.";
    }
    if (error.includes("project root")) {
      return "Project root not set. Call set_project_root first with the absolute path to your project.";
    }
    if (error.includes("ESLint")) {
      return "ESLint not found. Ensure ESLint is installed in your project.";
    }
    return "An unexpected error occurred. Enable debug mode with ESLINT_MCP_DEBUG=true for more details.";
  }

  private formatDefaultResponse<T>(result: PluginExecutionResult<T>): MCPToolResponse {
    if (result.success) {
      return {
        content: [{ type: 'text', text: JSON.stringify(result.data, null, 2) }],
      };
    } else {
      return {
        content: [{
          type: 'text',
          text: JSON.stringify({
            success: false,
            error: result.error!.message,
            tool: result.error!.tool,
            hint: result.error!.hint,
          }, null, 2)
        }],
      };
    }
  }

  updateConfig(config: Partial<PluginExecutionConfig>): void {
    this.config = { ...this.config, ...config };
  }

  clear(): void {
    this.plugins.clear();
  }

  get size(): number {
    return this.plugins.size;
  }
}
