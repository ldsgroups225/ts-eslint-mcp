import { Tool } from '@modelcontextprotocol/sdk/types.js';
import { projectContext } from '../context/project-context.js';
import { securePathResolve } from '../utils/path-security.js';
import { findFiles } from '../utils/file-utils.js';
import type { ListLintableFilesResult } from '../types/config-types.js';

export const listFilesTool: Tool = {
  name: 'list_files',
  description: 'Discover source and config files in a project. Returns a list of files matching the specified type filter. Useful for understanding project structure and finding relevant files.',
  inputSchema: {
    type: 'object',
    properties: {
      directory: {
        type: 'string',
        description: 'Directory to search. Defaults to project root if not specified.'
      },
      type: {
        type: 'string',
        enum: ['source', 'config', 'all'],
        default: 'source',
        description: 'File type to search for: "source" (.ts, .js, .tsx, .jsx, .vue, .svelte), "config" (tsconfig.json, eslint.config.js, package.json), or "all" (both).'
      }
    }
  }
};

export interface ListFilesArgs {
  directory?: string;
  type?: 'source' | 'config' | 'all';
}

export async function handleListFiles(args: ListFilesArgs): Promise<ListLintableFilesResult> {
  try {
    const projectRoot = projectContext.getProjectRoot();
    const searchDir = args.directory
      ? securePathResolve(projectRoot, args.directory)
      : projectRoot;

    const fileType = args.type ?? 'source';
    const patterns: string[] = [];
    const excludePatterns = [
      'node_modules',
      'dist',
      '.git',
      '.cache',
      'coverage',
      '*.min.js',
      '*.bundle.js',
    ];

    if (fileType === 'source' || fileType === 'all') {
      patterns.push(
        '**/*.{js,ts,jsx,tsx,mjs,cjs}',
        '**/*.vue',
        '**/*.svelte',
        '**/*.html',
        '**/*.json',
        '**/*.yaml',
        '**/*.yml',
        '**/*.md'
      );
    }

    if (fileType === 'config' || fileType === 'all') {
      patterns.push(
        '**/tsconfig*.json',
        '**/eslint.config.*',
        '**/.eslintrc*',
        '**/package.json',
        '**/vite.config.*',
        '**/next.config.*',
        '**/rollup.config.*',
        '**/webpack.config.*',
        '**/.prettierrc*',
        '**/.editorconfig'
      );
    }

    const files = await findFiles(searchDir, patterns, excludePatterns, 20);

    return {
      success: true,
      files,
      message: `Found ${files.length} file(s) of type "${fileType}"`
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

// Backward compatibility alias
export const listLintableFilesTool = listFilesTool;
export type ListLintableFilesArgs = ListFilesArgs;
export const handleListLintableFiles = handleListFiles;
