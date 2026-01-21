import { ToolRegistry } from './tool-registry.js';
import { allPlugins } from './tool-plugins.js';
import type { IToolRegistry, PluginExecutionConfig, ToolPlugin } from './plugin-interface.js';

export function createStandardToolRegistry(config?: PluginExecutionConfig): IToolRegistry {
  const registry = new ToolRegistry(config);

  for (const plugin of allPlugins) {
    registry.register(plugin as ToolPlugin);
  }

  return registry;
}

export { ToolRegistry };
