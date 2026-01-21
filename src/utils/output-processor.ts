import type {
  ESLintLintResult,
  ESLintLintMessage,
  StructuredLintResult,
  StructuredLintIssue,
} from "../types/config-types.js";

/**
 * Process raw ESLint JSON output into AI-friendly structured format
 */
export function processLintResults(rawResults: ESLintLintResult[]): StructuredLintResult[] {
  return rawResults.map((result) => processSingleFileResult(result));
}

/**
 * Process a single file's lint results
 */
function processSingleFileResult(result: ESLintLintResult): StructuredLintResult {
  const issues: StructuredLintIssue[] = result.messages.map((message) =>
    processLintMessage(message)
  );

  return {
    filePath: result.filePath,
    errors: issues,
    summary: {
      totalErrors: result.errorCount,
      totalWarnings: result.warningCount,
      fixableErrors: result.fixableErrorCount,
      fixableWarnings: result.fixableWarningCount,
    },
  };
}

/**
 * Process a single lint message into structured format
 */
function processLintMessage(message: ESLintLintMessage): StructuredLintIssue {
  return {
    line: message.line,
    column: message.column,
    ruleId: message.ruleId || "unknown",
    message: message.message,
    severity: message.severity === 2 ? "error" : "warning",
    fixable: !!message.fix,
    fix: message.fix
      ? {
          text: message.fix.text,
        }
      : undefined,
  };
}

/**
 * Determine output format based on results
 */
export function determineFormat(
  results: StructuredLintResult[],
  configFormat?: "summary" | "detailed"
): "summary" | "detailed" {
  if (configFormat) {
    return configFormat;
  }

  // Auto-detect: if there are many issues, use summary; otherwise detailed
  const totalIssues = results.reduce(
    (sum, r) => sum + r.summary.totalErrors + r.summary.totalWarnings,
    0
  );

  if (totalIssues <= 10) {
    return "detailed";
  }

  return "summary";
}

/**
 * Format results for summary output
 */
export function formatSummaryOutput(results: StructuredLintResult[]): string {
  const totalErrors = results.reduce((sum, r) => sum + r.summary.totalErrors, 0);
  const totalWarnings = results.reduce((sum, r) => sum + r.summary.totalWarnings, 0);
  const filesWithIssues = results.filter(
    (r) => r.summary.totalErrors > 0 || r.summary.totalWarnings > 0
  ).length;

  let output = `Lint Results:\n`;
  output += `  Files scanned: ${results.length}\n`;
  output += `  Files with issues: ${filesWithIssues}\n`;
  output += `  Total errors: ${totalErrors}\n`;
  output += `  Total warnings: ${totalWarnings}\n`;

  if (filesWithIssues > 0) {
    output += `\nFiles with issues:\n`;
    for (const result of results) {
      if (result.summary.totalErrors > 0 || result.summary.totalWarnings > 0) {
        const issues = result.summary.totalErrors + result.summary.totalWarnings;
        output += `  - ${result.filePath}: ${issues} issue(s)`;
        if (result.summary.fixableErrors > 0 || result.summary.fixableWarnings > 0) {
          output += ` (${result.summary.fixableErrors + result.summary.fixableWarnings} fixable)`;
        }
        output += `\n`;
      }
    }
  }

  return output;
}

/**
 * Format results for detailed output
 */
export function formatDetailedOutput(results: StructuredLintResult[]): string {
  let output = "";

  for (const result of results) {
    if (result.errors.length === 0) {
      continue;
    }

    output += `File: ${result.filePath}\n`;
    output += `${"=".repeat(60)}\n`;

    for (const issue of result.errors) {
      const severityIcon = issue.severity === "error" ? "❌" : "⚠️";
      const fixableIcon = issue.fixable ? " 🔧" : "";

      output += `${severityIcon} ${issue.ruleId}`;
      output += ` (${issue.line}:${issue.column})`;
      output += `${fixableIcon}\n`;
      output += `   ${issue.message}\n\n`;
    }
  }

  return output || "No lint issues found.";
}

/**
 * Calculate summary statistics
 */
export function calculateSummaryStats(results: StructuredLintResult[]) {
  return {
    filesScanned: results.length,
    totalErrors: results.reduce((sum, r) => sum + r.summary.totalErrors, 0),
    totalWarnings: results.reduce((sum, r) => sum + r.summary.totalWarnings, 0),
    filesWithErrors: results.filter(
      (r) => r.summary.totalErrors > 0 || r.summary.totalWarnings > 0
    ).length,
  };
}
