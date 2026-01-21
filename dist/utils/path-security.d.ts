/**
 * Security: Validates if a path is safe for file operations
 * @param inputPath - The path to validate
 * @throws Error if path is unsafe
 */
export declare function validatePathSecurity(inputPath: string): void;
/**
 * Security: Safely resolves a path within a project boundary
 * @param projectRoot - The trusted project root directory
 * @param userPath - The user-provided path to resolve
 * @returns Safely resolved absolute path
 * @throws Error if path escapes project boundary
 */
export declare function securePathResolve(projectRoot: string, userPath: string): string;
/**
 * Security: Validates file extension against allowed types
 * @param filePath - Path to validate
 * @param allowedExtensions - Array of allowed extensions
 * @throws Error if extension is not allowed
 */
export declare function validateFileExtension(filePath: string, allowedExtensions: string[]): void;
/**
 * Security: Validates lintable file paths
 * @param filePath - Path to lintable file
 * @throws Error if not a valid lintable file
 */
export declare function validateLintableFilePath(filePath: string): void;
/**
 * Security: Checks if a path exists and is accessible without exposing system info
 * @param filePath - Path to check
 * @returns boolean indicating if path exists and is accessible
 */
export declare function securePathExists(filePath: string): Promise<boolean>;
/**
 * Security: Safely checks if path is a directory
 * @param filePath - Path to check
 * @returns boolean indicating if path is a directory
 */
export declare function secureIsDirectory(filePath: string): Promise<boolean>;
/**
 * Security: Creates a secure temporary file path within project boundary
 * @param projectRoot - Project root directory
 * @param prefix - File prefix
 * @returns Secure temporary file path
 */
export declare function createSecureTempPath(projectRoot: string, prefix: string): string;
//# sourceMappingURL=path-security.d.ts.map