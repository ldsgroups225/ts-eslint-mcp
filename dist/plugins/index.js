import { ToolRegistry } from './tool-registry.js';
import { allPlugins } from './tool-plugins.js';
export function createStandardToolRegistry(config) {
    const registry = new ToolRegistry(config);
    for (const plugin of allPlugins) {
        registry.register(plugin);
    }
    return registry;
}
export { ToolRegistry };
//# sourceMappingURL=index.js.map