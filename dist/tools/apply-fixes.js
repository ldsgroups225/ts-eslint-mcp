import { exec } from 'child_process';
import { promisify } from 'util';
import { projectContext } from '../context/project-context.js';
import { securePathResolve, validatePathSecurity } from '../utils/path-security.js';
const execAsync = promisify(exec);
/**
 * Extract JSON array from potentially noisy CLI output.
 * ESLint may output warnings, deprecation notices, or other logs before the JSON.
 */
function extractJsonFromOutput(output) {
    try {
        const parsed = JSON.parse(output);
        if (Array.isArray(parsed))
            return parsed;
        if (parsed.results && Array.isArray(parsed.results))
            return parsed.results;
    }
    catch {
        // Continue to slow path
    }
    const startIndex = output.indexOf('[');
    const endIndex = output.lastIndexOf(']');
    if (startIndex !== -1 && endIndex !== -1 && endIndex > startIndex) {
        const jsonString = output.substring(startIndex, endIndex + 1);
        try {
            const parsed = JSON.parse(jsonString);
            if (Array.isArray(parsed))
                return parsed;
        }
        catch {
            // Continue to error
        }
    }
    throw new Error('Could not find valid JSON in ESLint output.');
}
export const applyFixesTool = {
    name: 'apply_fixes',
    description: 'Automatically fix lint errors using ESLint --fix. This applies safe, auto-fixable rules like formatting, import sorting, and common style issues. Use this after lint_files identifies fixable issues.',
    inputSchema: {
        type: 'object',
        properties: {
            target: {
                type: 'string',
                description: 'File or directory to fix. Relative paths are resolved from the project root.'
            }
        },
        required: ['target']
    }
};
export async function handleApplyFixes(args) {
    try {
        const projectRoot = projectContext.getProjectRoot();
        // Validate and resolve the target path
        validatePathSecurity(args.target);
        const resolvedTarget = securePathResolve(projectRoot, args.target);
        // Run ESLint with --fix AND format json in a single pass
        // ESLint outputs JSON even when --fix is applied, so we get both results and fix status
        const command = `npx eslint --fix --format json "${resolvedTarget}"`;
        let stdout;
        try {
            const result = await execAsync(command, {
                cwd: projectRoot,
                maxBuffer: 10 * 1024 * 1024, // 10MB
                timeout: 120000
            });
            stdout = result.stdout;
        }
        catch (error) {
            // ESLint exits with code 1 if unfixable errors remain, but still outputs valid JSON
            const execError = error;
            if (execError.stdout) {
                stdout = execError.stdout;
            }
            else {
                throw new Error(`ESLint execution failed: ${execError.message || 'Unknown error'}`);
            }
        }
        const results = extractJsonFromOutput(stdout);
        const totalFixableRemaining = results.reduce((sum, r) => sum + r.fixableErrorCount + r.fixableWarningCount, 0);
        const filesFixed = results.filter((r) => r.errorCount > 0 || r.warningCount > 0).length;
        if (totalFixableRemaining > 0) {
            return {
                success: true,
                filesFixed,
                message: `Applied fixes. ${totalFixableRemaining} fixable issue(s) remain (may require manual intervention).`,
                errors: [`${totalFixableRemaining} issues could not be auto-fixed`]
            };
        }
        return {
            success: true,
            filesFixed,
            message: `Successfully fixed lint issues in ${filesFixed} file(s).`
        };
    }
    catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        if (errorMessage.includes('ENOENT') || errorMessage.includes('no such file')) {
            return {
                success: false,
                filesFixed: 0,
                message: `Error: File or directory not found. Please check the path and try again.`
            };
        }
        if (errorMessage.includes('ESLint') && errorMessage.includes('not found')) {
            return {
                success: false,
                filesFixed: 0,
                message: `Error: ESLint not found. Please install ESLint in your project.`
            };
        }
        return {
            success: false,
            filesFixed: 0,
            message: `Fix failed: ${errorMessage}`
        };
    }
}
//# sourceMappingURL=apply-fixes.js.map