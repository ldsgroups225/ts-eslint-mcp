import { exec } from 'child_process';
import { promisify } from 'util';
import { projectContext } from '../context/project-context.js';
import { securePathResolve, validatePathSecurity } from '../utils/path-security.js';
import { processLintResults, determineFormat, formatSummaryOutput, formatDetailedOutput } from '../utils/output-processor.js';
const execAsync = promisify(exec);
/**
 * Extract JSON array from potentially noisy CLI output.
 * ESLint may output warnings, deprecation notices, or other logs before the JSON.
 */
function extractJsonFromOutput(output) {
    // Fast path: try direct parse first (most common case)
    try {
        const parsed = JSON.parse(output);
        if (Array.isArray(parsed)) {
            return parsed;
        }
        if (parsed.results && Array.isArray(parsed.results)) {
            return parsed.results;
        }
    }
    catch {
        // Continue to slow path
    }
    // Slow path: find the JSON array boundaries
    const startIndex = output.indexOf('[');
    const endIndex = output.lastIndexOf(']');
    if (startIndex !== -1 && endIndex !== -1 && endIndex > startIndex) {
        const jsonString = output.substring(startIndex, endIndex + 1);
        try {
            const parsed = JSON.parse(jsonString);
            if (Array.isArray(parsed)) {
                return parsed;
            }
        }
        catch {
            // Continue to error
        }
    }
    throw new Error('Could not find valid JSON in ESLint output. The output may be corrupted or empty.');
}
export const lintFilesTool = {
    name: 'lint_files',
    description: 'Lint files using ESLint and return structured, AI-optimized output. Uses ESLint JSON reporter for clean data that LLMs can easily parse and understand.',
    inputSchema: {
        type: 'object',
        properties: {
            target: {
                type: 'string',
                description: 'File or directory to lint. Relative paths are resolved from the project root.'
            },
            format: {
                type: 'string',
                enum: ['summary', 'detailed'],
                description: 'Output format: "summary" (overview) or "detailed" (line-by-line). Auto-detects based on number of issues if not specified.'
            },
            severity: {
                type: 'string',
                enum: ['all', 'error', 'warning'],
                default: 'all',
                description: 'Filter issues by severity: "all" (errors + warnings), "error" (errors only), "warning" (warnings only).'
            },
            fixableOnly: {
                type: 'boolean',
                default: false,
                description: 'If true, only return issues that can be auto-fixed with --fix.'
            }
        },
        required: ['target']
    }
};
export async function handleLintFiles(args) {
    try {
        const projectRoot = projectContext.getProjectRoot();
        // Validate and resolve the target path
        validatePathSecurity(args.target);
        const resolvedTarget = securePathResolve(projectRoot, args.target);
        // Run ESLint with JSON formatter
        const command = `npx eslint --format json "${resolvedTarget}"`;
        const { stdout } = await execAsync(command, {
            cwd: projectRoot,
            maxBuffer: 10 * 1024 * 1024, // 10MB
            timeout: 60000
        });
        // Parse the JSON output with robust extraction
        const rawResults = extractJsonFromOutput(stdout);
        // Process results into AI-friendly format
        const processedResults = processLintResults(rawResults);
        // Filter by severity if requested
        const severity = args.severity ?? 'all';
        const fixableOnly = args.fixableOnly ?? false;
        const filteredResults = processedResults.map(result => ({
            ...result,
            errors: result.errors.filter(error => {
                // Filter by severity
                if (severity === 'error' && error.severity === 'warning')
                    return false;
                if (severity === 'warning' && error.severity === 'error')
                    return false;
                // Filter by fixable
                if (fixableOnly && !error.fixable)
                    return false;
                return true;
            })
        })).filter(result => result.errors.length > 0);
        // Recalculate stats based on filtered results
        const filteredStats = {
            filesScanned: rawResults.length,
            totalErrors: filteredResults.reduce((sum, r) => sum + r.summary.totalErrors, 0),
            totalWarnings: filteredResults.reduce((sum, r) => sum + r.summary.totalWarnings, 0),
            filesWithErrors: filteredResults.length
        };
        const format = determineFormat(filteredResults, args.format);
        // Generate appropriate output format
        const output = format === 'detailed'
            ? formatDetailedOutput(filteredResults)
            : formatSummaryOutput(filteredResults);
        // Add note about using external tools for warnings
        let note = '';
        if (filteredStats.totalWarnings > 0) {
            note = '\n\nNote: For warnings, you can use web search MCP tools (exa, context7, websearch) to find more information about specific rules and best practices. For example: search for "eslint @typescript-eslint/no-explicit-any best practices" or "eslint rule why use strict equality".';
        }
        return {
            success: true,
            results: filteredResults,
            summary: filteredStats,
            message: output + note
        };
    }
    catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        // Check for common errors
        if (errorMessage.includes('ENOENT') || errorMessage.includes('no such file')) {
            return {
                success: false,
                results: [],
                summary: { filesScanned: 0, totalErrors: 0, totalWarnings: 0, filesWithErrors: 0 },
                message: `Error: File or directory not found. Please check the path and try again.`
            };
        }
        if (errorMessage.includes('ESLint') && errorMessage.includes('not found')) {
            return {
                success: false,
                results: [],
                summary: { filesScanned: 0, totalErrors: 0, totalWarnings: 0, filesWithErrors: 0 },
                message: `Error: ESLint not found. Please install ESLint in your project: npm install --save-dev eslint`
            };
        }
        return {
            success: false,
            results: [],
            summary: { filesScanned: 0, totalErrors: 0, totalWarnings: 0, filesWithErrors: 0 },
            message: `Lint failed: ${errorMessage}`
        };
    }
}
//# sourceMappingURL=lint-files.js.map