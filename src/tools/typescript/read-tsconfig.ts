import { Tool } from '@modelcontextprotocol/sdk/types.js';
import * as ts from 'typescript';
import { join, dirname } from 'path';
import { fileExists } from '../../utils/file-utils.js';
import { projectContext } from '../../context/project-context.js';
import { securePathResolve, validatePathSecurity } from '../../utils/path-security.js';

export const readTsconfigTool: Tool = {
  name: 'read_tsconfig',
  description: 'Read the effective TypeScript configuration (tsconfig.json). Useful for understanding path aliases, strictness settings, and module resolution strategies. Resolves "extends" clauses.',
  inputSchema: {
    type: 'object',
    properties: {
      path: {
        type: 'string',
        description: 'Optional path to a specific tsconfig.json. Defaults to finding one in the project root.'
      }
    }
  }
};

export interface ReadTsconfigArgs {
  path?: string;
}

export interface ReadTsconfigResult {
  success: boolean;
  filePath: string;
  compilerOptions: {
    // Key settings that AI needs to know
    baseUrl?: string;
    paths?: Record<string, string[]>;
    strict?: boolean;
    esModuleInterop?: boolean;
    moduleResolution?: string;
    target?: string;
    module?: string;
    jsx?: string;
    resolveJsonModule?: boolean;
    allowSyntheticDefaultImports?: boolean;
    // All other options
    [key: string]: unknown;
  };
  files?: string[];
  includes?: string[];
  excludes?: string[];
  extends?: string;
  message: string;
}

/**
 * Find tsconfig.json starting from a directory
 */
async function findTsconfig(startDir: string): Promise<string | null> {
  const candidates = [
    join(startDir, 'tsconfig.json'),
    join(startDir, 'tsconfig.app.json'),
    join(startDir, 'tsconfig.lib.json'),
  ];

  for (const candidate of candidates) {
    if (await fileExists(candidate)) {
      return candidate;
    }
  }

  return null;
}

/**
 * Recursively read and resolve tsconfig extends
 */
async function readTsconfigRecursive(filePath: string): Promise<{
  compilerOptions: ts.CompilerOptions;
  files?: string[];
  includes?: string[];
  excludes?: string[];
  extends?: string;
}> {
  const rawConfig = ts.readConfigFile(filePath, ts.sys.readFile);
  const config = ts.parseJsonConfigFileContent(
    rawConfig.config,
    ts.sys,
    dirname(filePath)
  );

  // Check if config extends another config
  const extendsClause = (rawConfig.config as { extends?: string })?.extends;

  let baseConfig: {
    compilerOptions: ts.CompilerOptions;
    files?: string[];
    includes?: string[];
    excludes?: string[];
  } = {
    compilerOptions: config.options,
    files: config.fileNames,
    includes: config.raw.include,
    excludes: config.raw.exclude
  };

  if (extendsClause) {
    try {
      const basePath = join(dirname(filePath), extendsClause);
      const resolvedBase = await findTsconfig(dirname(basePath)) || basePath;
      const base = await readTsconfigRecursive(resolvedBase);
      // Merge: base config values are overridden by current config
      baseConfig = {
        compilerOptions: { ...base.compilerOptions, ...config.options },
        files: config.fileNames.length > 0 ? config.fileNames : base.files,
        includes: config.raw.include && config.raw.include.length > 0 ? config.raw.include : base.includes,
        excludes: config.raw.exclude && config.raw.exclude.length > 0 ? config.raw.exclude : base.excludes,
      };
    } catch {
      // Failed to resolve extends, use current config
    }
  }

  return {
    compilerOptions: baseConfig.compilerOptions,
    files: baseConfig.files,
    includes: baseConfig.includes,
    excludes: baseConfig.excludes,
    extends: extendsClause
  };
}

/**
 * Convert compiler options to a clean object
 */
function cleanCompilerOptions(options: ts.CompilerOptions): Record<string, unknown> {
  const importantKeys = [
    'baseUrl',
    'paths',
    'strict',
    'esModuleInterop',
    'moduleResolution',
    'target',
    'module',
    'jsx',
    'resolveJsonModule',
    'allowSyntheticDefaultImports',
    'declaration',
    'declarationMap',
    'sourceMap',
    'outDir',
    'rootDir',
    'composite',
    'incremental',
    'isolatedModules',
    'verbatimModuleSyntax',
    'moduleDetection',
    'noEmit',
    'skipLibCheck',
    'forceConsistentCasingInFileNames',
    'noFallthroughCasesInSwitch',
    'noUnusedLocals',
    'noUnusedParameters',
    'noImplicitReturns',
    'noImplicitAny',
    'noImplicitThis',
    'strictNullChecks',
    'strictFunctionTypes',
    'strictBindCallApply',
    'useDefineForClassFields'
  ];

  const result: Record<string, unknown> = {};
  
  for (const key of importantKeys) {
    const value = (options as Record<string, unknown>)[key];
    if (value !== undefined) {
      result[key] = value;
    }
  }

  return result;
}

export async function handleReadTsconfig(args: ReadTsconfigArgs): Promise<ReadTsconfigResult> {
  try {
    const projectRoot = projectContext.getProjectRoot();

    let tsconfigPath: string;

    if (args.path) {
      validatePathSecurity(args.path);
      tsconfigPath = securePathResolve(projectRoot, args.path);
    } else {
      const found = await findTsconfig(projectRoot);
      if (!found) {
        return {
          success: false,
          filePath: '',
          compilerOptions: {},
          message: 'Error: No tsconfig.json found in project root.'
        };
      }
      tsconfigPath = found;
    }

    if (!(await fileExists(tsconfigPath))) {
      return {
        success: false,
        filePath: tsconfigPath,
        compilerOptions: {},
        message: `Error: tsconfig.json not found at ${tsconfigPath}`
      };
    }

    const config = await readTsconfigRecursive(tsconfigPath);
    const compilerOptions = cleanCompilerOptions(config.compilerOptions);

    // Format paths alias for display
    const pathsAlias = compilerOptions.paths as Record<string, string[]> | undefined;
    if (pathsAlias) {
      compilerOptions.paths = Object.entries(pathsAlias).reduce((acc, [key, value]) => {
        acc[key] = value;
        return acc;
      }, {} as Record<string, string[]>);
    }

    return {
      success: true,
      filePath: tsconfigPath,
      compilerOptions,
      files: config.files,
      includes: config.includes,
      excludes: config.excludes,
      extends: config.extends,
      message: `Successfully read TypeScript configuration from ${tsconfigPath}`
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return {
      success: false,
      filePath: '',
      compilerOptions: {},
      message: `Failed to read tsconfig: ${errorMessage}`
    };
  }
}
