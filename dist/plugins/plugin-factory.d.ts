import { Tool } from '@modelcontextprotocol/sdk/types.js';
import { ToolPlugin } from './plugin-interface.js';
interface JSONSchema {
    type?: string | string[];
    properties?: Record<string, JSONSchema>;
    required?: string[];
    items?: JSONSchema;
    enum?: unknown[];
    minItems?: number;
    maxItems?: number;
    minLength?: number;
    maxLength?: number;
    pattern?: string;
    minimum?: number;
    maximum?: number;
    additionalProperties?: boolean;
    [key: string]: unknown;
}
export declare function createValidationFunction<T>(schema: JSONSchema): (args: unknown) => args is T;
export declare function createToolPlugin<TArgs, TResult>(tool: Tool, handler: (args: TArgs) => Promise<TResult>, customValidator?: (args: unknown) => args is TArgs): ToolPlugin<TArgs, TResult>;
export {};
//# sourceMappingURL=plugin-factory.d.ts.map