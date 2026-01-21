import { Tool } from '@modelcontextprotocol/sdk/types.js';
import { resolve } from 'path';
import { projectContext } from '../context/project-context.js';

export const setProjectRootTool: Tool = {
  name: 'set_project_root',
  description: 'Set the project root directory for all subsequent operations. This must be called before using other tools to specify which repository to work with.',
  inputSchema: {
    type: 'object',
    properties: {
      path: {
        type: 'string',
        description: 'Absolute path to the project root directory (must start with / on Unix or drive letter on Windows)'
      }
    },
    required: ['path']
  }
};

export interface SetProjectRootArgs {
  path: string;
}

export interface SetProjectRootResult {
  success: boolean;
  projectRoot: string;
  projectName: string;
  message: string;
}

export async function handleSetProjectRoot(args: SetProjectRootArgs): Promise<SetProjectRootResult> {
  try {
    if (!args.path || args.path.trim() === '') {
      throw new Error('Path parameter is required');
    }

    // Use path.resolve() for cross-platform path handling
    // It handles absolute paths (returns them as-is) and relative paths
    // (resolves them against cwd) correctly on all OSs (Unix, Windows)
    const resolvedPath = resolve(args.path.trim());

    await projectContext.setProjectRoot(resolvedPath);
    const projectInfo = projectContext.getProjectInfo();

    if (!projectInfo) {
      throw new Error('Failed to set project root');
    }

    return {
      success: true,
      projectRoot: projectInfo.path,
      projectName: projectInfo.name,
      message: `Project root set to: ${projectInfo.path}`
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return {
      success: false,
      projectRoot: '',
      projectName: '',
      message: `Failed to set project root: ${errorMessage}`
    };
  }
}

export function requireProjectRoot(): string {
  return projectContext.getProjectRoot();
}
