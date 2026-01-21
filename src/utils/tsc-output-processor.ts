/**
 * TypeScript Compiler (tsc) output parsing utilities
 */

export interface TscError {
  filePath: string;
  line: number;
  column: number;
  severity: 'error' | 'warning';
  code: string;
  message: string;
}

export interface TscResult {
  success: boolean;
  errors: TscError[];
  summary: {
    filesWithErrors: number;
    totalErrors: number;
    totalWarnings: number;
  };
  rawOutput: string;
}

// Regex to parse: "src/index.ts(5,10): error TS2322: Message here"
const TSC_ERROR_REGEX = /^(.+?)\((\d+),(\d+)\):\s+(error|warning)\s+(TS\d+):\s+(.*)$/;

/**
 * Parse tsc output into structured format
 */
export function parseTscOutput(stdout: string): TscError[] {
  const lines = stdout.split('\n');
  const errors: TscError[] = [];

  for (const line of lines) {
    const trimmedLine = line.trim();
    if (!trimmedLine) continue;

    const match = trimmedLine.match(TSC_ERROR_REGEX);
    if (match) {
      errors.push({
        filePath: match[1],
        line: parseInt(match[2], 10),
        column: parseInt(match[3], 10),
        severity: match[4] as 'error' | 'warning',
        code: match[5],
        message: match[6]
      });
    }
  }

  return errors;
}

/**
 * Format tsc errors for summary output
 */
export function formatTscSummary(errors: TscError[]): string {
  const totalErrors = errors.filter(e => e.severity === 'error').length;
  const totalWarnings = errors.filter(e => e.severity === 'warning').length;
  const filesWithErrors = new Set(errors.map(e => e.filePath)).size;

  let output = `TypeScript Check Results:\n`;
  output += `  Files with issues: ${filesWithErrors}\n`;
  output += `  Total errors: ${totalErrors}\n`;
  output += `  Total warnings: ${totalWarnings}\n`;

  if (filesWithErrors > 0) {
    output += `\nFiles with issues:\n`;
    const fileErrors = new Map<string, TscError[]>();
    for (const error of errors) {
      const existing = fileErrors.get(error.filePath) || [];
      existing.push(error);
      fileErrors.set(error.filePath, existing);
    }

    for (const [filePath, fileErrorList] of fileErrors) {
      const errorCount = fileErrorList.filter(e => e.severity === 'error').length;
      const warningCount = fileErrorList.filter(e => e.severity === 'warning').length;
      output += `  - ${filePath}: ${errorCount} error(s), ${warningCount} warning(s)\n`;
    }
  }

  return output;
}

/**
 * Format tsc errors for detailed output
 */
export function formatTscDetailed(errors: TscError[]): string {
  if (errors.length === 0) {
    return "No TypeScript errors found.";
  }

  let output = "";

  for (const error of errors) {
    const icon = error.severity === 'error' ? '❌' : '⚠️';
    output += `${icon} ${error.code} (${error.filePath}:${error.line}:${error.column})\n`;
    output += `   ${error.message}\n\n`;
  }

  return output;
}

/**
 * Determine output format based on number of errors
 */
export function determineTscFormat(errors: TscError[], configFormat?: 'summary' | 'detailed'): 'summary' | 'detailed' {
  if (configFormat) {
    return configFormat;
  }

  if (errors.length <= 5) {
    return 'detailed';
  }

  return 'summary';
}
