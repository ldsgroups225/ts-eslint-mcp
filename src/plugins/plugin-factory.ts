import { Tool } from '@modelcontextprotocol/sdk/types.js';
import { ToolPlugin } from './plugin-interface.js';

interface ValidationResult {
  valid: boolean;
  errors: string[];
}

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

class JSONSchemaValidator {
  static validate(data: unknown, schema: JSONSchema): ValidationResult {
    const errors: string[] = [];
    if (!schema || typeof schema !== 'object') {
      return { valid: true, errors: [] };
    }
    this.validateValue(data, schema, '', errors);
    return { valid: errors.length === 0, errors };
  }

  private static validateValue(value: unknown, schema: JSONSchema, path: string, errors: string[]): void {
    if (schema.type) {
      const typeStr = Array.isArray(schema.type) ? schema.type.join(' or ') : schema.type;
      if (!this.validateType(value, schema.type)) {
        errors.push(`${path || 'root'}: Expected ${typeStr}, got ${typeof value}`);
        return;
      }
    }
    if (schema.type === 'object' && typeof value === 'object' && value !== null) {
      this.validateObject(value as Record<string, unknown>, schema, path, errors);
    }
    if (schema.type === 'array' && Array.isArray(value)) {
      this.validateArray(value, schema, path, errors);
    }
  }

  private static validateType(value: unknown, expectedType: string | string[]): boolean {
    if (Array.isArray(expectedType)) {
      return expectedType.some(type => this.validateType(value, type));
    }
    switch (expectedType) {
      case 'string': return typeof value === 'string';
      case 'number': return typeof value === 'number';
      case 'integer': return typeof value === 'number' && Number.isInteger(value);
      case 'boolean': return typeof value === 'boolean';
      case 'array': return Array.isArray(value);
      case 'object': return typeof value === 'object' && value !== null && !Array.isArray(value);
      default: return true;
    }
  }

  private static validateObject(value: Record<string, unknown>, schema: JSONSchema, path: string, errors: string[]): void {
    const currentPath = path ? `${path}.` : '';
    if (schema.required && Array.isArray(schema.required)) {
      for (const requiredProp of schema.required) {
        if (!(requiredProp in value)) {
          errors.push(`${currentPath}${requiredProp}: Required property missing`);
        }
      }
    }
    if (schema.properties && typeof schema.properties === 'object') {
      for (const [propName, propSchema] of Object.entries(schema.properties)) {
        if (propName in value) {
          this.validateValue(value[propName], propSchema, `${currentPath}${propName}`, errors);
        }
      }
    }
  }

  private static validateArray(value: unknown[], schema: JSONSchema, path: string, errors: string[]): void {
    if (schema.items) {
      value.forEach((item, index) => {
        this.validateValue(item, schema.items!, `${path}[${index}]`, errors);
      });
    }
  }
}

export function createValidationFunction<T>(schema: JSONSchema): (args: unknown) => args is T {
  return (args: unknown): args is T => {
    const result = JSONSchemaValidator.validate(args, schema);
    return result.valid;
  };
}

export function createToolPlugin<TArgs, TResult>(
  tool: Tool,
  handler: (args: TArgs) => Promise<TResult>,
  customValidator?: (args: unknown) => args is TArgs
): ToolPlugin<TArgs, TResult> {
  const validator = customValidator || createValidationFunction<TArgs>(tool.inputSchema as JSONSchema);
  return { tool, handler, validate: validator };
}
