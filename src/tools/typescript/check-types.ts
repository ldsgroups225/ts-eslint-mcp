import { Tool } from '@modelcontextprotocol/sdk/types.js';
import { exec } from 'child_process';
import { promisify } from 'util';
import { projectContext } from '../../context/project-context.js';
import { securePathResolve, validatePathSecurity } from '../../utils/path-security.js';
import {
  parseTscOutput,
  formatTscSummary,
  formatTscDetailed,
  determineTscFormat,
  type TscError
} from '../../utils/tsc-output-processor.js';

const execAsync = promisify(exec);

export const checkTypesTool: Tool = {
  name: 'check_types',
  description: 'Run TypeScript compiler (tsc) to check for type errors across the project. This catches issues that ESLint misses, such as cross-file type mismatches. Essential for refactoring.',
  inputSchema: {
    type: 'object',
    properties: {
      tsconfig: {
        type: 'string',
        description: 'Optional path to tsconfig.json. Defaults to finding one in the project root.'
      },
      format: {
        type: 'string',
        enum: ['summary', 'detailed'],
        description: 'Output format: "summary" (overview) or "detailed" (line-by-line). Auto-detects based on number of issues if not specified.'
      },
      noEmit: {
        type: 'boolean',
        default: true,
        description: 'Do not emit outputs. Default is true.'
      },
      incremental: {
        type: 'boolean',
        default: true,
        description: 'Enable incremental compilation. Default is true.'
      }
    }
  }
};

export interface CheckTypesArgs {
  tsconfig?: string;
  format?: 'summary' | 'detailed';
  noEmit?: boolean;
  incremental?: boolean;
}

export interface CheckTypesResult {
  success: boolean;
  errors: TscError[];
  summary: {
    filesWithErrors: number;
    totalErrors: number;
    totalWarnings: number;
  };
  message: string;
}

export async function handleCheckTypes(args: CheckTypesArgs): Promise<CheckTypesResult> {
  try {
    const projectRoot = projectContext.getProjectRoot();

    // Build tsc command
    let command = 'npx tsc';
    
    if (args.tsconfig) {
      validatePathSecurity(args.tsconfig);
      const resolvedTsconfig = securePathResolve(projectRoot, args.tsconfig);
      command += ` --project "${resolvedTsconfig}"`;
    }

    // Add flags
    if (args.noEmit !== false) {
      command += ' --noEmit';
    }
    if (args.incremental !== false) {
      command += ' --incremental';
    }

    // Run tsc
    let stdout: string;
    let stderr: string;
    
    try {
      const result = await execAsync(command, {
        cwd: projectRoot,
        maxBuffer: 10 * 1024 * 1024, // 10MB
        timeout: 120000
      });
      stdout = result.stdout;
      stderr = result.stderr;
    } catch (error: unknown) {
      const execError = error as { stdout?: string; stderr?: string; message?: string };
      stdout = execError.stdout || '';
      stderr = execError.stderr || '';
    }

    const fullOutput = stdout + stderr;
    const errors = parseTscOutput(fullOutput);
    const format = determineTscFormat(errors, args.format);

    const totalErrors = errors.filter((e: TscError) => e.severity === 'error').length;
    const totalWarnings = errors.filter((e: TscError) => e.severity === 'warning').length;
    const filesWithErrors = new Set(errors.map((e: TscError) => e.filePath)).size;

    const output = format === 'detailed'
      ? formatTscDetailed(errors)
      : formatTscSummary(errors);

    return {
      success: totalErrors === 0,
      errors,
      summary: {
        filesWithErrors,
        totalErrors,
        totalWarnings
      },
      message: output
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    if (errorMessage.includes('ENOENT') || errorMessage.includes('no such file')) {
      return {
        success: false,
        errors: [],
        summary: { filesWithErrors: 0, totalErrors: 0, totalWarnings: 0 },
        message: `Error: TypeScript not found. Please install TypeScript: npm install --save-dev typescript`
      };
    }

    if (errorMessage.includes('tsconfig')) {
      return {
        success: false,
        errors: [],
        summary: { filesWithErrors: 0, totalErrors: 0, totalWarnings: 0 },
        message: `Error: tsconfig.json not found. Create a tsconfig.json in your project root.`
      };
    }

    return {
      success: false,
      errors: [],
      summary: { filesWithErrors: 0, totalErrors: 0, totalWarnings: 0 },
      message: `Type check failed: ${errorMessage}`
    };
  }
}
