/**
 * Manages the project root context for the MCP server session
 * Ensures all tools operate on the correct repository
 */
declare class ProjectContextManager {
    private projectRoot;
    private isValidated;
    /**
     * Set the project root directory
     * @param absolutePath - Must be an absolute path to a valid project directory
     */
    setProjectRoot(absolutePath: string): Promise<void>;
    /**
     * Check if directory has ESLint configuration
     */
    private hasEslintConfig;
    /**
     * Get the current project root
     * @throws Error if project root has not been set
     */
    getProjectRoot(): string;
    /**
     * Check if project root has been set
     */
    hasProjectRoot(): boolean;
    /**
     * Clear the project root (mainly for testing)
     */
    reset(): void;
    /**
     * Get project info for display
     */
    getProjectInfo(): {
        path: string;
        name: string;
    } | null;
}
export declare const projectContext: ProjectContextManager;
export {};
//# sourceMappingURL=project-context.d.ts.map