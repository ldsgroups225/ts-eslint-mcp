class JSONSchemaValidator {
    static validate(data, schema) {
        const errors = [];
        if (!schema || typeof schema !== 'object') {
            return { valid: true, errors: [] };
        }
        this.validateValue(data, schema, '', errors);
        return { valid: errors.length === 0, errors };
    }
    static validateValue(value, schema, path, errors) {
        if (schema.type) {
            const typeStr = Array.isArray(schema.type) ? schema.type.join(' or ') : schema.type;
            if (!this.validateType(value, schema.type)) {
                errors.push(`${path || 'root'}: Expected ${typeStr}, got ${typeof value}`);
                return;
            }
        }
        if (schema.type === 'object' && typeof value === 'object' && value !== null) {
            this.validateObject(value, schema, path, errors);
        }
        if (schema.type === 'array' && Array.isArray(value)) {
            this.validateArray(value, schema, path, errors);
        }
    }
    static validateType(value, expectedType) {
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
    static validateObject(value, schema, path, errors) {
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
    static validateArray(value, schema, path, errors) {
        if (schema.items) {
            value.forEach((item, index) => {
                this.validateValue(item, schema.items, `${path}[${index}]`, errors);
            });
        }
    }
}
export function createValidationFunction(schema) {
    return (args) => {
        const result = JSONSchemaValidator.validate(args, schema);
        return result.valid;
    };
}
export function createToolPlugin(tool, handler, customValidator) {
    const validator = customValidator || createValidationFunction(tool.inputSchema);
    return { tool, handler, validate: validator };
}
//# sourceMappingURL=plugin-factory.js.map