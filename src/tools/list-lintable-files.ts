import { Tool } from '@modelcontextprotocol/sdk/types.js';
import { projectContext } from '../context/project-context.js';
import { securePathResolve } from '../utils/path-security.js';
import { findFiles } from '../utils/file-utils.js';
import type { ListLintableFilesResult } from '../types/config-types.js';

export const listLintableFilesTool: Tool = {
  name: 'list_lintable_files',
  description: 'Discover lintable files in a directory. Returns a list of files that ESLint would process, helping LLMs understand the project structure and avoid running tests on non-lintable files.',
  inputSchema: {
    type: 'object',
    properties: {
      directory: {
        type: 'string',
        description: 'Directory to search for lintable files. Defaults to project root if not specified.'
      }
    }
  }
};

export interface ListLintableFilesArgs {
  directory?: string;
}

export async function handleListLintableFiles(args: ListLintableFilesArgs): Promise<ListLintableFilesResult> {
  try {
    const projectRoot = projectContext.getProjectRoot();
    const searchDir = args.directory
      ? securePathResolve(projectRoot, args.directory)
      : projectRoot;

    // Default lint patterns
    const lintPatterns = [
      '**/*.{js,ts,jsx,tsx,mjs,cjs}',
      '**/*.vue',
      '**/*.svelte',
      '**/*.html',
    ];

    const excludePatterns = [
      'node_modules',
      'dist',
      '.git',
      '.cache',
      'coverage',
    ];

    const files = await findFiles(searchDir, lintPatterns, excludePatterns, 20);

    return {
      success: true,
      files,
      message: `Found ${files.length} lintable file(s)`
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return {
      success: false,
      files: [],
      message: `Failed to list files: ${errorMessage}`
    };
  }
}
