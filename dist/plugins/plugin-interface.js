export class PluginValidationError extends Error {
    toolName;
    args;
    constructor(message, toolName, args) {
        super(message);
        this.toolName = toolName;
        this.args = args;
        this.name = 'PluginValidationError';
    }
}
//# sourceMappingURL=plugin-interface.js.map