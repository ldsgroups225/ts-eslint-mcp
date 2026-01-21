/**
 * Check if a file exists
 */
export declare function fileExists(filePath: string): Promise<boolean>;
/**
 * Check if a path is a directory
 */
export declare function isDirectory(filePath: string): Promise<boolean>;
/**
 * Read file content
 */
export declare function readFileContent(filePath: string): Promise<string>;
/**
 * Recursively find files matching patterns
 */
export declare function findFiles(dir: string, patterns: string[], excludePatterns?: string[], maxDepth?: number, currentDepth?: number): Promise<string[]>;
//# sourceMappingURL=file-utils.d.ts.map