import type { ESLintLintResult, StructuredLintResult } from "../types/config-types.js";
/**
 * Process raw ESLint JSON output into AI-friendly structured format
 */
export declare function processLintResults(rawResults: ESLintLintResult[]): StructuredLintResult[];
/**
 * Determine output format based on results
 */
export declare function determineFormat(results: StructuredLintResult[], configFormat?: "summary" | "detailed"): "summary" | "detailed";
/**
 * Format results for summary output
 */
export declare function formatSummaryOutput(results: StructuredLintResult[]): string;
/**
 * Format results for detailed output
 */
export declare function formatDetailedOutput(results: StructuredLintResult[]): string;
/**
 * Calculate summary statistics
 */
export declare function calculateSummaryStats(results: StructuredLintResult[]): {
    filesScanned: number;
    totalErrors: number;
    totalWarnings: number;
    filesWithErrors: number;
};
//# sourceMappingURL=output-processor.d.ts.map