/**
 * Configuration types for ESLint MCP Server
 */
/**
 * User-provided configuration (JSON file format)
 */
export interface ESLintMCPConfig {
    /** Test execution defaults */
    lintDefaults?: {
        format?: 'summary' | 'detailed';
        timeout?: number;
    };
    /** Server settings */
    server?: {
        verbose?: boolean;
        validatePaths?: boolean;
    };
    /** Security settings */
    safety?: {
        maxFiles?: number;
        requireConfirmation?: boolean;
        allowedPaths?: string | string[];
    };
    /** Discovery settings for list_lintable_files */
    discovery?: {
        lintPatterns?: string[];
        excludePatterns?: string[];
        maxDepth?: number;
    };
}
/**
 * Resolved configuration with all defaults applied
 */
export interface ResolvedESLintMCPConfig {
    lintDefaults: {
        format: 'summary' | 'detailed';
        timeout: number;
    };
    server: {
        verbose: boolean;
        validatePaths: boolean;
    };
    safety: {
        maxFiles: number;
        requireConfirmation: boolean;
        allowedPaths?: string[];
    };
    discovery: {
        lintPatterns: string[];
        excludePatterns: string[];
        maxDepth: number;
    };
}
/**
 * ESLint JSON report format (simplified)
 */
export interface ESLintLintResult {
    filePath: string;
    messages: ESLintLintMessage[];
    errorCount: number;
    warningCount: number;
    fixableErrorCount: number;
    fixableWarningCount: number;
}
export interface ESLintLintMessage {
    ruleId: string | null;
    severity: number;
    message: string;
    line: number;
    column: number;
    nodeType?: string;
    messageId?: string;
    fix?: {
        range: [number, number];
        text: string;
    };
    fixId?: string;
}
/**
 * Structured lint result for AI consumption
 */
export interface StructuredLintResult {
    filePath: string;
    errors: StructuredLintIssue[];
    summary: {
        totalErrors: number;
        totalWarnings: number;
        fixableErrors: number;
        fixableWarnings: number;
    };
}
export interface StructuredLintIssue {
    line: number;
    column: number;
    ruleId: string;
    message: string;
    severity: 'error' | 'warning';
    fixable: boolean;
    fix?: {
        text: string;
    };
}
/**
 * Result of the lint operation
 */
export interface LintFilesResult {
    success: boolean;
    results: StructuredLintResult[];
    summary: {
        filesScanned: number;
        totalErrors: number;
        totalWarnings: number;
        filesWithErrors: number;
    };
    message: string;
}
/**
 * Result of applying fixes
 */
export interface ApplyFixesResult {
    success: boolean;
    filesFixed: number;
    message: string;
    errors?: string[];
}
/**
 * Result of listing lintable files
 */
export interface ListLintableFilesResult {
    success: boolean;
    files: string[];
    message: string;
}
/**
 * Result of setting project root
 */
export interface SetProjectRootResult {
    success: boolean;
    projectRoot: string;
    projectName: string;
    message: string;
}
/**
 * Rule explanation result
 */
export interface ExplainRuleResult {
    success: boolean;
    ruleId: string;
    description: string;
    documentationUrl?: string;
    category?: string;
    message: string;
}
//# sourceMappingURL=config-types.d.ts.map